# -*- coding: utf-8 -*-
"""触发词开关：按勾选过滤上游触发词，输出启用中的词。

输入 ``trigger_words`` 一般接「漓月 LoRA 面板」的触发词输出，也可以手动填写。
前端会把检测到的词渲染成勾选列表，勾选状态存在 ``state`` 里随工作流保存。
"""

from __future__ import annotations

import json
import re


class LiyueTriggerToggle:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "group_mode": ("BOOLEAN", {
                    "default": False,
                    "tooltip": "关闭时逐词开关；开启后用连续两个逗号分隔的词组整体开关。",
                }),
                "default_active": ("BOOLEAN", {
                    "default": True,
                    "tooltip": "新出现的触发词默认是否勾选。",
                }),
                "allow_strength_adjustment": ("BOOLEAN", {
                    "default": False,
                    "tooltip": "开启后可在节点里用滚轮调整单个触发词的强度，输出为 (词:1.10)。",
                }),
                "state": ("STRING", {
                    "default": "{}",
                    "multiline": False,
                    "tooltip": "由节点内的勾选列表自动维护，请勿手动编辑。",
                }),
            },
            "optional": {
                "trigger_words": ("STRING", {
                    "forceInput": True,
                    "tooltip": "接「漓月 LoRA 面板」的触发词输出。",
                }),
            },
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("过滤触发词",)
    FUNCTION = "apply"
    CATEGORY = "漓月"
    DESCRIPTION = "按勾选过滤触发词，输出启用中的词；可接漓月 LoRA 面板的触发词输出。"

    @classmethod
    def IS_CHANGED(cls, trigger_words="", group_mode=False, default_active=True,
                   allow_strength_adjustment=False, state="{}"):
        return f"{trigger_words}|{group_mode}|{default_active}|{allow_strength_adjustment}|{state}"

    def apply(self, trigger_words="", group_mode=False, default_active=True,
              allow_strength_adjustment=False, state="{}"):
        text = str(trigger_words or "")
        try:
            mapping = json.loads(state) if isinstance(state, str) else {}
        except (TypeError, ValueError):
            mapping = {}
        if not isinstance(mapping, dict):
            mapping = {}

        if group_mode:
            units = [unit.strip() for unit in re.split(r",{2,}", text) if unit.strip()]
        else:
            units = [word.strip() for word in text.split(",") if word.strip()]

        output = []
        seen = set()
        for unit in units:
            if unit in seen:
                continue
            seen.add(unit)
            entry = mapping.get(unit, default_active)
            active = default_active
            strength = 1.0
            if isinstance(entry, dict):
                active = entry.get("active", default_active) is not False
                try:
                    strength = float(entry.get("strength", 1.0))
                except (TypeError, ValueError):
                    strength = 1.0
            else:
                active = entry is not False
            if not active:
                continue
            if allow_strength_adjustment and abs(strength - 1.0) > 1e-6:
                output.append(f"({unit}:{strength:.2f})")
            else:
                output.append(unit)
        return (", ".join(output),)


NODE_CLASS_MAPPINGS = {
    "LiyueTriggerToggle": LiyueTriggerToggle,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "LiyueTriggerToggle": "触发词开关",
}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS"]
