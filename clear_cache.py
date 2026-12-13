# -*- coding: utf-8 -*-
"""清理释放：任意内容透传，同时按开关清理模型与执行缓存。

机制与 ComfyUI-Manager 顶部按钮一致，底层向 prompt_queue 写入标志位：
  - 清除模型 -> {"unload_models": true}
  - 清除缓存 -> {"unload_models": true, "free_memory": true}
"""

from server import PromptServer


class ClearCacheLiyue:
    """任意内容透传 + 按开关清理模型 / 执行缓存。"""

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "任意内容": ("*",),
                "清除缓存": ("BOOLEAN", {"default": True}),
                "清除模型": ("BOOLEAN", {"default": True}),
            }
        }

    RETURN_TYPES = ("*",)
    FUNCTION = "clear_cache"
    CATEGORY = "漓月"
    OUTPUT_NODE = False
    DESCRIPTION = "透传任意输入，并按开关释放模型缓存与执行缓存。"

    def clear_cache(self, 任意内容, 清除缓存, 清除模型):
        try:
            prompt_queue = PromptServer.instance.prompt_queue
            if 清除模型:
                prompt_queue.set_flag("unload_models", True)
            if 清除缓存:
                prompt_queue.set_flag("free_memory", True)
        except Exception:
            # 无队列时静默跳过，避免影响透传
            pass

        return (任意内容,)


NODE_CLASS_MAPPINGS = {
    "LiyueClearCache": ClearCacheLiyue,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "LiyueClearCache": "清理释放",
}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS"]
