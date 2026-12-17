# -*- coding: utf-8 -*-
"""媒体加载：提示词 + 最多十张图像 + 输出尺寸，一个节点出宽高、提示词与图像。

来源
----
参考 shiguanggougouo/Time-image 的 PromptImageResolution（Time・Prompt + Images + Resolution），
抽取为独立节点并改名为「媒体加载」。
"""

from __future__ import annotations

import json
import math
import re

import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

import nodes

_RESAMPLING = {
    "lanczos": Image.Resampling.LANCZOS,
    "bicubic": Image.Resampling.BICUBIC,
    "hamming": Image.Resampling.HAMMING,
    "bilinear": Image.Resampling.BILINEAR,
    "box": Image.Resampling.BOX,
    "nearest": Image.Resampling.NEAREST,
}


def _reflection_indices(length, before, after, device):
    """Indices matching OpenCV BORDER_REFLECT_101 (edge pixel is not repeated)."""
    coords = torch.arange(-before, length + after, device=device)
    if length <= 1:
        return torch.zeros_like(coords)
    period = 2 * (length - 1)
    folded = torch.remainder(coords, period)
    return torch.where(folded < length, folded, period - folded).long()


def _resize_geometry(width, height, target_width, target_height, fit):
    if fit in ("smart_fill", "letterbox"):
        scale = min(target_width / width, target_height / height)
        return max(1, int(width * scale)), max(1, int(height * scale))
    if fit == "crop":
        scale = max(target_width / width, target_height / height)
        return max(target_width, int(width * scale)), max(target_height, int(height * scale))
    return target_width, target_height


def _fit_mask(mask, target_width, target_height, fit, resized_width, resized_height):
    # mask shape: [B,H,W]. Nearest-neighbor keeps mask values and boundaries intact.
    mask = F.interpolate(mask.unsqueeze(1).float(), size=(resized_height, resized_width), mode="nearest").squeeze(1)
    if fit == "crop":
        left = (resized_width - target_width) // 2
        top = (resized_height - target_height) // 2
        return mask[:, top:top + target_height, left:left + target_width]

    if fit in ("smart_fill", "letterbox"):
        pad_w = target_width - resized_width
        pad_h = target_height - resized_height
        left, top = pad_w // 2, pad_h // 2
        right, bottom = pad_w - left, pad_h - top
        if fit == "letterbox":
            return F.pad(mask, (left, right, top, bottom), mode="constant", value=0)
        yi = _reflection_indices(resized_height, top, bottom, mask.device)
        xi = _reflection_indices(resized_width, left, right, mask.device)
        return mask.index_select(1, yi).index_select(2, xi)

    return mask


class _ImageMaskResize:
    """仅供「媒体加载」内部使用的图像/遮罩对齐工具，不注册为独立节点。"""

    def resize_image_mask(self, image, fit, method, round_to_multiple, mask=None):
        if image.ndim != 4 or image.shape[-1] not in (1, 3, 4):
            raise ValueError(f"Expected IMAGE [B,H,W,C] with 1, 3, or 4 channels; got {tuple(image.shape)}")
        if mask is not None and mask.ndim != 3:
            raise ValueError(f"Expected MASK [B,H,W]; got {tuple(mask.shape)}")
        if fit not in ("smart_fill", "letterbox", "crop", "fill"):
            raise ValueError(f"Unknown fit mode: {fit}")
        if method not in _RESAMPLING:
            raise ValueError(f"Unknown resampling method: {method}")

        batch, orig_h, orig_w, channels = image.shape
        multiple = int(round_to_multiple)
        if multiple < 1:
            raise ValueError("round_to_multiple must be positive")
        target_w = math.ceil(orig_w / multiple) * multiple
        target_h = math.ceil(orig_h / multiple) * multiple

        resized_w, resized_h = _resize_geometry(orig_w, orig_h, target_w, target_h, fit)
        if mask is None:
            # ComfyUI masks use zero for an unselected/unmasked area.
            mask_out = torch.zeros((batch, target_h, target_w), device=image.device, dtype=image.dtype)
        else:
            if mask.shape[0] == 1 and batch > 1:
                mask = mask.expand(batch, -1, -1)
            elif mask.shape[0] != batch:
                raise ValueError(f"Image batch is {batch}, but mask batch is {mask.shape[0]}")
            if mask.shape[-2:] != (orig_h, orig_w):
                mask = F.interpolate(mask.unsqueeze(1).float(), size=(orig_h, orig_w), mode="nearest").squeeze(1)
            mask_out = _fit_mask(mask, target_w, target_h, fit, resized_w, resized_h)

        pil_filter = _RESAMPLING[method]
        image_out = []
        for frame in image:
            frame_np = frame.detach().to(device="cpu", dtype=torch.float32).clamp(0, 1).numpy()
            frame_np = np.round(frame_np * 255).astype(np.uint8)
            if channels == 1:
                pil_image = Image.fromarray(frame_np[:, :, 0], mode="L")
            else:
                pil_image = Image.fromarray(frame_np)
            if pil_image.size != (resized_w, resized_h):
                pil_image = pil_image.resize((resized_w, resized_h), pil_filter)

            if fit == "crop":
                left = (resized_w - target_w) // 2
                top = (resized_h - target_h) // 2
                pil_image = pil_image.crop((left, top, left + target_w, top + target_h))
            elif fit == "letterbox":
                canvas = Image.new(pil_image.mode, (target_w, target_h), 0)
                left = (target_w - resized_w) // 2
                top = (target_h - resized_h) // 2
                canvas.paste(pil_image, (left, top))
                pil_image = canvas
            elif fit == "smart_fill":
                arr = np.asarray(pil_image)
                pad_w, pad_h = target_w - resized_w, target_h - resized_h
                left, top = pad_w // 2, pad_h // 2
                right, bottom = pad_w - left, pad_h - top
                yi = _reflection_indices(resized_h, top, bottom, torch.device("cpu")).numpy()
                xi = _reflection_indices(resized_w, left, right, torch.device("cpu")).numpy()
                arr = arr[yi][:, xi]
                pil_image = Image.fromarray(arr)

            arr = np.asarray(pil_image).astype(np.float32) / 255.0
            if channels == 1:
                arr = arr[:, :, None]
            image_out.append(torch.from_numpy(np.ascontiguousarray(arr)))

        image_out = torch.stack(image_out).to(device=image.device, dtype=image.dtype)
        if mask is not None:
            mask_out = mask_out.to(device=mask.device, dtype=mask.dtype)
        return (image_out, mask_out, target_w, target_h)


_ASPECTS = {
    "1:1": (1, 1), "3:2": (3, 2), "2:3": (2, 3),
    "4:3": (4, 3), "3:4": (3, 4), "16:9": (16, 9),
    "9:16": (9, 16), "2:1": (2, 1), "1:2": (1, 2),
    "21:9": (21, 9), "9:21": (9, 21),
}


class MediaLoader:
    """媒体加载：提示词、最多十张可选图像，以及输出尺寸选择器。

    ``@图N`` / ``@图像N`` 会转换成 ``<Picture N>``；图像输出端口按启用数量动态增减。
    """

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "prompt": ("STRING", {"multiline": True, "default": ""}),
                "aspect_ratio": (list(_ASPECTS), {"default": "1:1"}),
                "edge_limit": (["最小边", "最大边"], {"default": "最大边"}),
                "edge_resolution": ("INT", {"default": 1024, "min": 64, "max": 16384, "step": 1}),
                "resolution_mode": (["边长像素", "自定义宽高", "百万像素"], {"default": "边长像素"}),
                "megapixels": ("FLOAT", {"default": 1.0, "min": 0.1, "max": 32.0, "step": 0.1}),
                "round_to_multiple": (["OFF", 8, 16, 32, 64], {"default": 32}),
                "enable_images": ("BOOLEAN", {"default": False}),
                "limit_image_max_edge": ("BOOLEAN", {"default": True}),
                "image_max_edge": ([512, 640, 768, 896, 1024, 1280, 1536, 1792, 2048, 2560, 3072, 4096, "无限制"], {"default": 2048}),
                "enable_resolution": ("BOOLEAN", {"default": False}),
                "use_image1_resolution": ("BOOLEAN", {"default": False}),
                "image_snap_multiple": (["OFF", 8, 16, 32, 64], {"default": "OFF"}),
                "images": ("STRING", {"default": "", "multiline": True}),
                # 保留在末尾，兼容源节点已有工作流的控件顺序。
                "custom_width": ("INT", {"default": 1024, "min": 1, "max": 32768, "step": 1}),
                "custom_height": ("INT", {"default": 1024, "min": 1, "max": 32768, "step": 1}),
                "enable_prompt": ("BOOLEAN", {"default": True}),
                "enable_inputs": ("BOOLEAN", {"default": False}),
                "enable_masks": ("BOOLEAN", {"default": False}),
            },
            # 可选输入：工作流内生成的图像追加在本机图片之后，没接也不报错。
            "optional": {
                **{
                    f"image{i}": ("IMAGE", {"tooltip": "工作流内生成的图像，追加在本机图片之后。"})
                    for i in range(1, 7)
                },
                **{
                    f"mask{i}": ("MASK", {"tooltip": "与同序号图像输入配对；接上才输出对应遮罩。"})
                    for i in range(1, 7)
                },
            },
        }

    # 图像在前、遮罩在后，返回长度随实际启用项变化：
    # 这样图像端口索引保持 3 起不变（旧工作流不用重连），遮罩端口只在末尾追加。
    # 上限：本机 10 张 + 输入 6 张，遮罩同理，共 32 个可变端口。
    RETURN_TYPES = ("INT", "INT", "STRING") + ("*",) * 32
    RETURN_NAMES = ("宽度", "高度", "提示词") + tuple(f"图像 {i}" for i in range(1, 17)) + tuple(f"遮罩 {i}" for i in range(1, 17))
    FUNCTION = "build"
    CATEGORY = "漓月"
    DESCRIPTION = "H3图片加载器：从本机导入最多十张图片，并可追加最多六张工作流内生成的图像（可带遮罩），输出宽高、提示词、图像与可选遮罩，支持宽高比 / 边长 / 百万像素 / 自定义尺寸。"

    def build(self, prompt, aspect_ratio, edge_limit, edge_resolution,
              resolution_mode="边长像素", megapixels=1.0, round_to_multiple=32,
              enable_images=False, limit_image_max_edge=False,
              image_max_edge=2048, enable_resolution=False,
              use_image1_resolution=False, image_snap_multiple="OFF", images="",
              custom_width=1024, custom_height=1024, enable_prompt=True,
              enable_inputs=False, enable_masks=False, **kwargs):
        if aspect_ratio not in _ASPECTS:
            raise ValueError(f"Unknown aspect ratio: {aspect_ratio}")
        if resolution_mode not in ("边长像素", "百万像素", "自定义宽高"):
            raise ValueError(f"Unknown resolution mode: {resolution_mode}")
        if round_to_multiple != "OFF" and int(round_to_multiple) not in (8, 16, 32, 64):
            raise ValueError("分辨率对齐倍数必须是 OFF、8、16、32 或 64。")
        try:
            image_items = json.loads(images) if images else []
        except (TypeError, json.JSONDecodeError):
            image_items = [{"name": name, "enabled": True} for name in images.splitlines() if name.strip()]
        local_items = image_items[:10]
        # 工作流输入做本机图片的补充：本机 2 张 + 输入 1 张 → 输入就是图像 3；
        # 本机没有图片时，第一张输入就是图像 1。
        externals = []
        for index in range(1, 7):
            tensor = kwargs.get(f"image{index}")
            if tensor is None:
                continue
            externals.append({"external": True, "image": tensor})
        items = (local_items if enable_images else []) + externals
        loaded = []
        masks = []
        first_image = None
        if not items and local_items and enable_resolution and use_image1_resolution:
            first_image, _ = nodes.LoadImage().load_image(local_items[0]["name"])
        for index, item in enumerate(items):
            slot = index + 1
            # 遮罩输入按输出位号配对：遮罩 3 对应图像 3，本机图片和输入图片一视同仁。
            provided = kwargs.get(f"mask{slot}")
            enabled = bool(item.get("enabled", True))
            wants_mask = provided is not None or bool(item.get("mask", False))
            needs_for_resolution = enable_resolution and use_image1_resolution and index == 0
            tensor = None
            mask = None
            if item.get("external"):
                tensor, mask = self._prepare_input(
                    item["image"], limit_image_max_edge, image_max_edge, image_snap_multiple, provided,
                )
            elif enabled or wants_mask or needs_for_resolution:
                tensor, mask = nodes.LoadImage().load_image(item["name"])
                if provided is not None:
                    mask = provided
                limit_edge = limit_image_max_edge and str(image_max_edge) != "无限制"
                if limit_edge and enable_images:
                    tensor, mask = self._limit_long_edge(tensor, int(image_max_edge), mask)
                if enable_images and image_snap_multiple != "OFF":
                    snap = int(image_snap_multiple)
                    if snap not in (8, 16, 32, 64):
                        raise ValueError("图像对齐倍数必须是 OFF、8、16、32 或 64。")
                    tensor, mask, _, _ = _ImageMaskResize().resize_image_mask(
                        tensor, fit="smart_fill", method="lanczos", round_to_multiple=snap,
                        mask=mask,
                    )
            if provided is not None and tensor is not None:
                mask = self._fit_mask(mask, tensor)
            if not item.get("external") and tensor is not None and item.get("rgba"):
                tensor = self._with_alpha(tensor, mask)
            if index == 0:
                first_image = tensor
            loaded.append(tensor if enabled else None)
            if wants_mask:
                masks.append(mask)

        if enable_resolution and use_image1_resolution:
            if first_image is None:
                raise ValueError("启用‘使用图像 1 分辨率’时，请先导入图像 1。")
            height, width = first_image.shape[1:3]
        else:
            ratio_w, ratio_h = _ASPECTS[aspect_ratio] if enable_resolution else (1, 1)
            ratio = ratio_w / ratio_h
            multiple = round_to_multiple if enable_resolution else 32
            if enable_resolution and resolution_mode == "自定义宽高":
                width = max(1, int(custom_width))
                height = max(1, int(custom_height))
            elif enable_resolution and resolution_mode == "百万像素":
                area = max(0.1, float(megapixels)) * 1_000_000
                width = math.sqrt(area * ratio)
                height = width / ratio
            else:
                edge = int(edge_resolution) if enable_resolution else 1024
                if enable_resolution and edge_limit == "最小边":
                    width, height = (edge * ratio, edge) if ratio >= 1 else (edge, edge / ratio)
                else:
                    width, height = (edge, edge / ratio) if ratio >= 1 else (edge * ratio, edge)
            if multiple == "OFF":
                width = max(1, int(math.floor(width + 0.5)))
                height = max(1, int(math.floor(height + 0.5)))
            else:
                multiple = int(multiple)
                width = max(multiple, int(math.floor(width / multiple + 0.5)) * multiple)
                height = max(multiple, int(math.floor(height / multiple + 0.5)) * multiple)
        prompt = re.sub(r"@图(?:像)?\s*(\d+)", r"<Picture \1>", prompt)
        # 端口位置按图片序号固定，停用的图像输出为 None，连线保持不变；
        # 遮罩按图片顺序追加在图像之后，只输出勾选了遮罩的图片。
        return (width, height, prompt, *loaded, *masks)

    @staticmethod
    def _with_alpha(image, mask):
        """输出四通道：alpha = 1 - 遮罩；没有可用遮罩时按全不透明处理。"""
        if image.shape[-1] == 4:
            return image
        batch, height, width = image.shape[0], image.shape[1], image.shape[2]
        if mask is not None and tuple(mask.shape[-2:]) == (height, width):
            alpha = (1.0 - mask.to(device=image.device, dtype=image.dtype)).unsqueeze(-1)
            if alpha.shape[0] == 1 and batch > 1:
                alpha = alpha.expand(batch, -1, -1, -1)
            if alpha.shape[0] == batch:
                return torch.cat([image[..., :3], alpha], dim=-1)
        alpha = torch.ones((batch, height, width, 1), dtype=image.dtype, device=image.device)
        return torch.cat([image[..., :3], alpha], dim=-1)

    @staticmethod
    def _fit_mask(mask, image):
        """接入遮罩的尺寸和图像不一致时对齐到图像尺寸。"""
        if mask is None or tuple(mask.shape[-2:]) == tuple(image.shape[1:3]):
            return mask
        return F.interpolate(
            mask.unsqueeze(1).float(), size=tuple(image.shape[1:3]), mode="nearest",
        ).squeeze(1)

    def _prepare_input(self, image, limit_max_edge, max_edge, snap_multiple, mask=None):
        """工作流图像输入：按本机图片同一套规则限边 / 对齐，遮罩随图同步缩放。"""
        if limit_max_edge and str(max_edge) != "无限制":
            image, mask = self._limit_long_edge(image, int(max_edge), mask)
        if snap_multiple != "OFF":
            snap = int(snap_multiple)
            if snap not in (8, 16, 32, 64):
                raise ValueError("图像对齐倍数必须是 OFF、8、16、32 或 64。")
            image, mask, _, _ = _ImageMaskResize().resize_image_mask(
                image, fit="smart_fill", method="lanczos", round_to_multiple=snap, mask=mask,
            )
        return image, mask

    @staticmethod
    def _limit_long_edge(image, max_edge, mask=None):
        if max_edge < 1:
            raise ValueError("图像最大边必须大于 0")
        height, width = image.shape[1:3]
        long_edge = max(width, height)
        if long_edge <= max_edge:
            return image, mask
        scale = max_edge / long_edge
        target_width = max(1, int(round(width * scale)))
        target_height = max(1, int(round(height * scale)))
        resized = F.interpolate(
            image.movedim(-1, 1), size=(target_height, target_width),
            mode="bicubic", align_corners=False, antialias=True,
        ).movedim(1, -1)
        if mask is not None:
            mask = F.interpolate(
                mask.unsqueeze(1).float(), size=(target_height, target_width), mode="nearest",
            ).squeeze(1)
        return resized.clamp(0, 1), mask


NODE_CLASS_MAPPINGS = {
    "LiyueMediaLoader": MediaLoader,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "LiyueMediaLoader": "H3图片加载器",
}
