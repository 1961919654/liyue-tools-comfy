# -*- coding: utf-8 -*-
"""漓月工具节点：提示词图库 + 媒体加载 + 提示词载入。"""

from .prompt_vault import (
    NODE_CLASS_MAPPINGS as _PROMPT_VAULT_NODES,
    NODE_DISPLAY_NAME_MAPPINGS as _PROMPT_VAULT_NAMES,
)
from .media_loader import (
    NODE_CLASS_MAPPINGS as _MEDIA_LOADER_NODES,
    NODE_DISPLAY_NAME_MAPPINGS as _MEDIA_LOADER_NAMES,
)
from .prompt_loader import (
    NODE_CLASS_MAPPINGS as _PROMPT_LOADER_NODES,
    NODE_DISPLAY_NAME_MAPPINGS as _PROMPT_LOADER_NAMES,
)

try:
    from . import routes as _routes  # noqa: F401
except Exception:
    _routes = None

try:
    from .prompt_assets import register_routes as _register_prompt_assets
    _register_prompt_assets()
except Exception as _error:
    print(f"[LiyueTools] 提示词资产接口注册失败：{_error}")

NODE_CLASS_MAPPINGS = {**_PROMPT_VAULT_NODES, **_MEDIA_LOADER_NODES, **_PROMPT_LOADER_NODES}
NODE_DISPLAY_NAME_MAPPINGS = {**_PROMPT_VAULT_NAMES, **_MEDIA_LOADER_NAMES, **_PROMPT_LOADER_NAMES}

WEB_DIRECTORY = "./web"

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]
