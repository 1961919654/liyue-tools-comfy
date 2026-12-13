# -*- coding: utf-8 -*-
"""LoRA 面板：画布上直接排列 LoRA、拖权重、看缩略图，右侧库面板从 models/loras 里挑。

节点
----
* LiyueLoraPanel  依次加载列表里的 LoRA，输出 MODEL / CLIP / 触发词 / LoRA 组合

HTTP 接口（GET，另有少量 POST 用于上传与保存预设）见 register_routes()。
"""

from __future__ import annotations

import asyncio
import difflib
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path
from urllib.parse import quote

import folder_paths

from .prompt_vault import (
    LORA_EXTS,
    _collect_loras_from_prompt,
    _collect_loras_from_workflow,
    _norm_lora_name,
    read_prompt,
)

PREVIEW_IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp")
PREVIEW_VIDEO_EXTS = (".mp4", ".webm", ".mov", ".mkv")

_PREFIX_RE = re.compile(
    r"^(?:krea2|krea|k2|anima|h3|flux|wan|qwen|moss|hidream|chroma|sdxl|sd15|pony)[_\-\s]+",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# 目录与设置
# ---------------------------------------------------------------------------
def _root() -> Path:
    path = Path(folder_paths.get_user_directory()) / "liyue_lora"
    path.mkdir(parents=True, exist_ok=True)
    return path


def _presets_file() -> Path:
    return _root() / "presets.json"


def _settings_file() -> Path:
    return _root() / "settings.json"


def _thumbs_dir() -> Path:
    path = _root() / "thumbs"
    path.mkdir(parents=True, exist_ok=True)
    return path


def _tmp_dir() -> Path:
    path = _root() / "tmp"
    path.mkdir(parents=True, exist_ok=True)
    return path


def _read_json(path: Path, default):
    try:
        if path.is_file():
            return json.loads(path.read_text("utf-8"))
    except (OSError, ValueError):
        pass
    return default


def _write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), "utf-8")
    os.replace(tmp, path)


def _settings() -> dict:
    data = _read_json(_settings_file(), {})
    return data if isinstance(data, dict) else {}


def _save_settings(data: dict) -> dict:
    merged = _settings()
    merged.update(data or {})
    _write_json(_settings_file(), merged)
    return merged


def _system_proxy() -> str:
    """Windows 系统代理：浏览器能打开 Civitai、Python 却连不上时，多半差在这里。"""
    try:
        import winreg
    except Exception:
        return ""
    try:
        with winreg.OpenKey(
            winreg.HKEY_CURRENT_USER,
            r"Software\Microsoft\Windows\CurrentVersion\Internet Settings",
        ) as key:
            enabled = winreg.QueryValueEx(key, "ProxyEnable")[0]
            server = winreg.QueryValueEx(key, "ProxyServer")[0]
    except OSError:
        return ""
    if not enabled:
        return ""
    server = str(server or "").strip()
    if not server:
        return ""
    if "=" in server:
        parts = {}
        for item in server.split(";"):
            if "=" in item:
                name, value = item.split("=", 1)
                parts[name.strip().lower()] = value.strip()
        server = parts.get("https") or parts.get("http") or ""
    if server and "://" not in server:
        server = "http://" + server
    return server


def _proxy_url() -> str:
    value = str(_settings().get("civitai_proxy") or "").strip()
    if value:
        return value
    for key in ("HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"):
        env = str(os.environ.get(key) or "").strip()
        if env:
            return env
    return _system_proxy()


# ---------------------------------------------------------------------------
# LoRA 列表 / 路径
# ---------------------------------------------------------------------------
def _relative_names() -> list[str]:
    try:
        names = folder_paths.get_filename_list("loras")
    except Exception:
        names = []
    return [str(name).replace("\\", "/") for name in names]


def _safe_relative(raw) -> str | None:
    rel = str(raw or "").replace("\\", "/").strip().lstrip("/")
    if not rel:
        return None
    if any(part in ("..", "") for part in rel.split("/") if part != ""):
        return None
    return rel


def _full_path(rel: str) -> str | None:
    try:
        return folder_paths.get_full_path("loras", rel)
    except Exception:
        return None


def _resolve_lora_path(name: str) -> str | None:
    """完整相对路径 → 补扩展名 → 忽略目录层级按文件名匹配。"""
    normalized = _norm_lora_name(name)
    if not normalized:
        return None

    full = _full_path(normalized)
    if full:
        return full

    if not normalized.lower().endswith(LORA_EXTS):
        for ext in LORA_EXTS:
            full = _full_path(normalized + ext)
            if full:
                return full

    base = Path(normalized).name.lower()
    stem = Path(base).stem
    for rel in _relative_names():
        rel_name = Path(rel).name.lower()
        if rel_name == base or Path(rel_name).stem == stem:
            full = _full_path(rel)
            if full:
                return full
    return None


def _preview_file(full: str) -> str | None:
    base = Path(full)
    for ext in PREVIEW_IMAGE_EXTS + PREVIEW_VIDEO_EXTS:
        candidate = base.with_suffix(ext)
        if candidate.is_file():
            return str(candidate)
    candidate = Path(str(base) + ".preview.png")
    if candidate.is_file():
        return str(candidate)
    return None


_SIZE_CACHE: dict[str, tuple[float, int, int]] = {}


def _preview_size(path: str) -> tuple[int, int]:
    try:
        stamp = os.path.getmtime(path)
    except OSError:
        return 0, 0
    cached = _SIZE_CACHE.get(path)
    if cached and cached[0] == stamp:
        return cached[1], cached[2]
    width = height = 0
    try:
        from PIL import Image

        with Image.open(path) as image:
            width, height = image.size
    except Exception:
        pass
    _SIZE_CACHE[path] = (stamp, width, height)
    return width, height


def _entry(rel: str) -> dict | None:
    full = _full_path(rel)
    if not full:
        return None
    try:
        stat = os.stat(full)
    except OSError:
        return None
    preview = _preview_file(full)
    sidecar = Path(full).with_suffix(".metadata.json")
    parent = str(Path(rel).parent).replace("\\", "/")
    width = height = 0
    is_video = bool(preview and Path(preview).suffix.lower() in PREVIEW_VIDEO_EXTS)
    if preview and not is_video:
        width, height = _preview_size(preview)
    return {
        "name": rel,
        "label": Path(rel).stem,
        "folder": "" if parent == "." else parent,
        "size": stat.st_size,
        "mtime": stat.st_mtime,
        "width": width,
        "height": height,
        "preview": bool(preview),
        "video": is_video,
        "has_meta": sidecar.is_file(),
    }


def _tree_sync() -> dict:
    root = {"name": "", "path": "", "count": 0, "children": {}}
    for rel in _relative_names():
        node = root
        node["count"] += 1
        walked: list[str] = []
        for part in rel.split("/")[:-1]:
            walked.append(part)
            child = node["children"].get(part)
            if child is None:
                child = {"name": part, "path": "/".join(walked), "count": 0, "children": {}}
                node["children"][part] = child
            child["count"] += 1
            node = child

    def finish(node):
        children = sorted(
            (finish(child) for child in node["children"].values()),
            key=lambda item: (-item["count"], item["name"].lower()),
        )
        return {"name": node["name"], "path": node["path"], "count": node["count"], "children": children}

    return finish(root)


def _items_sync(folder: str, search: str, sort: str, reverse: bool) -> list[dict]:
    prefix = str(folder or "").replace("\\", "/").strip("/")
    needle = str(search or "").strip().lower()
    items = []
    for rel in _relative_names():
        if prefix and not rel.startswith(prefix + "/"):
            continue
        if needle and needle not in rel.lower():
            continue
        entry = _entry(rel)
        if entry:
            items.append(entry)

    if sort == "date":
        items.sort(key=lambda item: item["mtime"], reverse=reverse)
    elif sort == "size":
        items.sort(key=lambda item: item["size"], reverse=reverse)
    elif sort == "resolution":
        items.sort(key=lambda item: item["width"] * item["height"], reverse=reverse)
    else:
        items.sort(key=lambda item: item["name"].lower(), reverse=reverse)
    return items


# ---------------------------------------------------------------------------
# 缩略图
# ---------------------------------------------------------------------------
def _ffmpeg_executable() -> str | None:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg")


def _video_thumb(preview: str, target: Path) -> Path:
    """视频预览抽第一帧当缩略图；找不到 ffmpeg 就当作没有预览。"""
    executable = _ffmpeg_executable()
    if not executable:
        raise FileNotFoundError("没有可用的 ffmpeg")
    command = [
        executable, "-y", "-loglevel", "error", "-i", preview,
        "-frames:v", "1", "-vf", "scale=256:-2", str(target),
    ]
    try:
        subprocess.run(command, timeout=25, check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError) as exc:
        raise FileNotFoundError(f"视频抽帧失败：{exc}") from exc
    return target


def _thumb_sync(rel: str) -> Path:
    full = _resolve_lora_path(rel or "")
    if not full:
        raise FileNotFoundError("找不到这个 LoRA")
    preview = _preview_file(full)
    if not preview:
        raise FileNotFoundError("没有预览图")
    stat = os.stat(preview)
    key = hashlib.sha1(f"{preview}|{stat.st_mtime_ns}".encode("utf-8")).hexdigest()[:20]
    target = _thumbs_dir() / f"{key}.jpg"
    if target.is_file():
        return target
    if Path(preview).suffix.lower() in PREVIEW_VIDEO_EXTS:
        return _video_thumb(preview, target)
    try:
        from PIL import Image

        with Image.open(preview) as image:
            image = image.convert("RGB")
            image.thumbnail((256, 256))
            image.save(target, "JPEG", quality=82)
        return target
    except Exception:
        return Path(preview)


# ---------------------------------------------------------------------------
# 元数据 / 触发词
# ---------------------------------------------------------------------------
_META_CACHE: dict[str, tuple[float, dict]] = {}


def _plain_text(value, limit: int = 1500) -> str:
    text = re.sub(r"<[^>]+>", " ", str(value or ""))
    text = html.unescape(text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:limit]


def _number_or_none(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return round(number, 4)


def _read_meta(full: str) -> dict:
    base = Path(full)
    sidecar = base.with_suffix(".metadata.json")
    try:
        stamp = sidecar.stat().st_mtime if sidecar.is_file() else 0.0
    except OSError:
        stamp = 0.0
    cached = _META_CACHE.get(full)
    if cached and cached[0] == stamp:
        return cached[1]

    data = _read_json(sidecar, {}) if sidecar.is_file() else {}
    if not isinstance(data, dict):
        data = {}
    civitai = data.get("civitai") if isinstance(data.get("civitai"), dict) else {}

    triggers = []
    for word in civitai.get("trainedWords") or data.get("trained_words") or []:
        text = str(word or "").strip()
        if text and text not in triggers:
            triggers.append(text)

    meta = {
        "name": base.name,
        "model_name": str(data.get("model_name") or base.stem),
        "base_model": str(data.get("base_model") or civitai.get("baseModel") or ""),
        "triggers": triggers,
        "notes": str(data.get("notes") or ""),
        "sha256": str(data.get("sha256") or ""),
        "from_civitai": bool(data.get("from_civitai")),
        "recommended_weight": _number_or_none(data.get("recommended_weight")),
        "recommended_weight_text": str(data.get("recommended_weight_text") or "").strip(),
        "recommended_weight_source": str(data.get("recommended_weight_source") or "").strip(),
        "description": _plain_text(
            ((civitai.get("model") or {}).get("description") if isinstance(civitai.get("model"), dict) else "")
            or civitai.get("description") or ""
        ),
        "model_type": str(
            ((civitai.get("model") or {}).get("type") if isinstance(civitai.get("model"), dict) else "")
            or ""
        ),
        "stats": civitai.get("stats") if isinstance(civitai.get("stats"), dict) else {},
        "civitai_url": (
            f"https://civitai.com/models/{civitai.get('modelId')}?modelVersionId={civitai.get('id')}"
            if civitai.get("modelId")
            else ""
        ),
    }
    _META_CACHE[full] = (stamp, meta)
    return meta


def _sha256(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


# ---------------------------------------------------------------------------
# Civitai 抓取
# ---------------------------------------------------------------------------
async def _civitai_get(session, url: str, api_key: str, proxy: str = ""):
    headers = {"User-Agent": "liyue-tools-comfy", "Accept": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    import aiohttp

    async with session.get(url, headers=headers, proxy=proxy or None,
                           timeout=aiohttp.ClientTimeout(total=30)) as response:
        if response.status == 404:
            return None
        if response.status in (401, 403):
            raise PermissionError("Civitai 拒绝访问，请在面板设置里填写 API key")
        if response.status == 429:
            raise RuntimeError("Civitai 请求太频繁，稍后再试")
        response.raise_for_status()
        return await response.json()


async def _download_preview(session, url: str, target: Path, proxy: str = "") -> bool:
    import aiohttp

    try:
        async with session.get(url, proxy=proxy or None,
                               timeout=aiohttp.ClientTimeout(total=30)) as response:
            if response.status != 200:
                return False
            data = await response.read()
        target.write_bytes(data)
        return True
    except Exception:
        return False


_WEIGHT_HINT_PATTERNS = (
    r"(?:recommended|suggested|best)\s*(?:weight|strength)\D{0,14}(-?\d(?:\.\d+)?)",
    r"(?:weight|strength)\s*(?:of|:|=|around|about)\s*(-?\d(?:\.\d+)?)",
    r"(?:推荐|建议|最佳)\s*(?:权重|强度)\D{0,10}(-?\d(?:\.\d+)?)",
)


def _guess_weight(description) -> float | None:
    """从 Civitai 描述里找一个稳妥的推荐权重，找不到就不猜。"""
    if not description:
        return None
    plain = html.unescape(re.sub(r"<[^>]+>", " ", str(description)))
    for pattern in _WEIGHT_HINT_PATTERNS:
        match = re.search(pattern, plain, re.IGNORECASE)
        if not match:
            continue
        try:
            value = float(match.group(1))
        except (TypeError, ValueError):
            continue
        if 0.01 <= value <= 2:
            return round(value, 2)
    return None


def _sidecar_payload(full: str, info: dict, sha: str) -> dict:
    base = Path(full)
    try:
        stat = base.stat()
        size, modified = stat.st_size, stat.st_mtime
    except OSError:
        size, modified = 0, 0.0
    model = info.get("model") if isinstance(info.get("model"), dict) else {}
    return {
        "file_name": base.stem,
        "model_name": str(model.get("name") or base.stem),
        "file_path": full,
        "size": size,
        "modified": modified,
        "sha256": sha,
        "base_model": str(info.get("baseModel") or ""),
        "from_civitai": True,
        "civitai": info,
    }


async def _fetch_meta(rel: str) -> dict:
    import aiohttp

    full = _resolve_lora_path(rel or "")
    if not full:
        raise FileNotFoundError("找不到这个 LoRA")
    base = Path(full)
    existing = _read_json(base.with_suffix(".metadata.json"), {})
    if not isinstance(existing, dict):
        existing = {}
    sha = str(existing.get("sha256") or "")
    if not sha:
        sha = await asyncio.to_thread(_sha256, full)

    api_key = str(_settings().get("civitai_api_key") or "")
    proxy = _proxy_url()
    try:
        async with aiohttp.ClientSession() as session:
            info = await _civitai_get(
                session,
                f"https://civitai.com/api/v1/model-versions/by-hash/{sha}",
                api_key,
                proxy,
            )
            if not info:
                # 按文件名搜同名模型页，取第一个 LoRA 的第一个版本
                query = base.stem.replace("_", " ")
                found = await _civitai_get(
                    session,
                    f"https://civitai.com/api/v1/models?query={quote(query, safe='')}&types=LORA&limit=5",
                    api_key,
                    proxy,
                )
                versions = (found or {}).get("items") or []
                for model in versions:
                    model_versions = model.get("modelVersions") or []
                    if model_versions:
                        info = dict(model_versions[0])
                        info["model"] = {
                            "name": model.get("name"),
                            "type": model.get("type"),
                        }
                        break
            if not info:
                return {"success": False, "error": "Civitai 上找不到这个模型"}

            payload = _sidecar_payload(full, info, sha)
            if not existing.get("recommended_weight") and not existing.get("recommended_weight_text"):
                guess = _guess_weight(info.get("description") or "")
                if guess is not None:
                    payload["recommended_weight"] = guess
                    payload["recommended_weight_text"] = f"{guess:g}"
                    payload["recommended_weight_source"] = "civitai"
            merged = dict(existing)
            merged.update(payload)
            _write_json(base.with_suffix(".metadata.json"), merged)

            triggers = [str(word) for word in info.get("trainedWords") or [] if str(word).strip()]
            txt = base.with_suffix(".txt")
            if triggers and not txt.is_file():
                txt.write_text(", ".join(triggers) + "\n", "utf-8")

            if not _preview_file(full):
                images = info.get("images") or []
                url = str((images[0] or {}).get("url") or "") if images else ""
                if url:
                    suffix = Path(url.split("?")[0]).suffix.lower()
                    suffix = suffix if suffix in PREVIEW_IMAGE_EXTS else ".png"
                    await _download_preview(session, url, base.with_suffix(suffix), proxy)
    except (PermissionError, RuntimeError):
        raise
    except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as exc:
        raise RuntimeError(
            "连不上 civitai.com：请检查网络，或在面板右上角 ⚙ 里填写代理地址"
            "（例如 http://127.0.0.1:7890）"
        ) from exc

    _META_CACHE.pop(full, None)
    return {"success": True, "meta": _read_meta(full)}


# ---------------------------------------------------------------------------
# 缺失匹配
# ---------------------------------------------------------------------------
def _match_key(name: str) -> str:
    stem = Path(str(name).replace("\\", "/")).stem.lower()
    stem = _PREFIX_RE.sub("", stem)
    return re.sub(r"[^0-9a-z\u4e00-\u9fff]+", "", stem)


def _match_sync(raw: str) -> dict:
    name = _norm_lora_name(raw)
    if not name:
        return {"name": raw, "exact": None, "normalized": None, "best": None, "candidates": []}

    names = _relative_names()
    lowered = {rel.lower(): rel for rel in names}
    base = Path(name).name.lower()

    exact = lowered.get(name.lower())
    if not exact:
        exact = next((rel for rel in names if Path(rel).name.lower() == base), None)

    key = _match_key(name)
    normalized = next((rel for rel in names if _match_key(rel) == key), None) if key else None

    scored = []
    for rel in names:
        score = difflib.SequenceMatcher(None, key, _match_key(rel)).ratio()
        if score >= 0.6:
            scored.append({"name": rel, "score": round(float(score), 3)})
    scored.sort(key=lambda item: -item["score"])

    return {
        "name": name,
        "exact": exact,
        "normalized": normalized,
        "best": scored[0] if scored and scored[0]["score"] >= 0.85 else None,
        "candidates": scored[:5],
    }


def _civitai_query(raw: str) -> str:
    stem = Path(str(raw or "").replace("\\", "/")).stem
    text = re.sub(r"[-_+.]+", " ", stem)
    return re.sub(r"\s+", " ", text).strip() or str(raw or "").strip()


def _civitai_candidates(query: str, models: list) -> tuple[list[dict], bool]:
    """按文件名与 Civitai 模型名/文件名的相似度排序，只给线索，不自动认定。"""
    key = _match_key(query)
    results = []
    for model in models if isinstance(models, list) else []:
        versions = model.get("modelVersions") or []
        version = versions[0] if versions else {}
        names = [str(model.get("name") or "")]
        for item in versions:
            for file in item.get("files") or []:
                if file.get("name"):
                    names.append(str(file.get("name")))
        best, matched = 0.0, ""
        for candidate in names:
            score = difflib.SequenceMatcher(None, key, _match_key(candidate)).ratio()
            if score > best:
                best, matched = score, candidate
        thumb = ""
        for image in version.get("images") or []:
            if image.get("url") and image.get("type") != "video":
                thumb = str(image.get("url"))
                break
        model_id, version_id = model.get("id"), version.get("id")
        url = f"https://civitai.com/models/{model_id}" if model_id else "https://civitai.com"
        if version_id:
            url += f"?modelVersionId={version_id}"
        stats = model.get("stats") or {}
        creator = model.get("creator") or {}
        results.append({
            "id": model_id,
            "name": str(model.get("name") or ""),
            "creator": str(creator.get("username") or ""),
            "base_model": str(version.get("baseModel") or ""),
            "downloads": int(stats.get("downloadCount") or 0),
            "file": matched,
            "thumb": thumb,
            "url": url,
            "score": round(float(best), 3),
        })
    results.sort(key=lambda item: -item["score"])
    return results[:10], bool(results and results[0]["score"] >= 0.9)


# ---------------------------------------------------------------------------
# 预设
# ---------------------------------------------------------------------------
def _clean_rows(rows) -> list[dict]:
    cleaned = []
    for row in rows if isinstance(rows, list) else []:
        if not isinstance(row, dict):
            continue
        name = _norm_lora_name(row.get("name"))
        if not name:
            continue
        strength = row.get("strength_model", row.get("strength", 1.0))
        clip = row.get("strength_clip", strength)
        try:
            strength = round(float(strength), 4)
        except (TypeError, ValueError):
            strength = 1.0
        try:
            clip = round(float(clip), 4)
        except (TypeError, ValueError):
            clip = strength
        triggers = [str(word) for word in row.get("triggers") or [] if str(word).strip()]
        disabled = [
            str(word).strip() for word in row.get("disabledTriggers") or []
            if str(word).strip()
        ]
        cleaned.append({
            "name": name,
            "strength_model": strength,
            "strength_clip": clip,
            "enabled": row.get("enabled", True) is not False,
            "triggers": triggers,
            "group": str(row.get("group") or "").strip(),
            "disabledTriggers": disabled,
        })
    return cleaned


def _clean_groups(groups) -> list[dict]:
    cleaned = []
    for group in groups if isinstance(groups, list) else []:
        if not isinstance(group, dict):
            continue
        name = str(group.get("name") or "").strip()
        if not name:
            continue
        cleaned.append({
            "name": name,
            "color": str(group.get("color") or ""),
            "ignored": group.get("ignored") is True,
            "collapsed": group.get("collapsed") is True,
        })
    return cleaned


def _norm_folder(value) -> str:
    text = str(value or "").replace("\\", "/").strip().strip("/")
    return "/".join(part.strip() for part in text.split("/") if part.strip())


def _load_folders() -> list[str]:
    data = _read_json(_presets_file(), {})
    folders = data.get("folders") if isinstance(data, dict) else []
    result = []
    for item in folders if isinstance(folders, list) else []:
        name = _norm_folder(item)
        if name and name not in result:
            result.append(name)
    return sorted(result)


def _load_presets() -> list[dict]:
    data = _read_json(_presets_file(), {})
    presets = data.get("presets") if isinstance(data, dict) else data
    result = []
    for item in presets if isinstance(presets, list) else []:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip()
        if not name:
            continue
        result.append({
            "name": name,
            "rows": _clean_rows(item.get("rows")),
            "groups": _clean_groups(item.get("groups")),
            "folder": _norm_folder(item.get("folder")),
            "updated": item.get("updated") or 0,
        })
    result.sort(key=lambda item: item["name"].lower())
    return result


def _save_presets(presets: list[dict], folders=None) -> None:
    if folders is None:
        folders = _load_folders()
    _write_json(_presets_file(), {
        "presets": presets,
        "folders": sorted(set(_norm_folder(item) for item in folders or [] if _norm_folder(item))),
    })


# ---------------------------------------------------------------------------
# 节点
# ---------------------------------------------------------------------------
class LiyueLoraPanel:
    def __init__(self):
        self._cache: dict[str, tuple[float, object, object]] = {}

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "model": ("MODEL",),
                "rows": ("STRING", {"default": "[]", "multiline": False,
                                    "tooltip": "由节点内的 LoRA 列表自动维护，请勿手动编辑。"}),
                "groups": ("STRING", {"default": "[]", "multiline": False,
                                      "tooltip": "由节点内的 LoRA 分组自动维护，请勿手动编辑。"}),
            },
            "optional": {
                "clip": ("CLIP",),
                "skip_missing": ("BOOLEAN", {"default": True,
                                             "tooltip": "关闭后遇到缺失的 LoRA 直接报错。"}),
            },
        }

    RETURN_TYPES = ("MODEL", "CLIP", "STRING", "STRING")
    RETURN_NAMES = ("模型", "CLIP", "触发词", "LoRA组合")
    FUNCTION = "apply"
    CATEGORY = "漓月"
    DESCRIPTION = "画布上的 LoRA 面板：按列表依次加载 LoRA，输出加载后的 MODEL / CLIP、触发词和组合 JSON。"

    @classmethod
    def IS_CHANGED(cls, model=None, rows="[]", groups="[]", clip=None, skip_missing=True):
        try:
            items = json.loads(rows) if isinstance(rows, str) else rows
        except ValueError:
            items = []
        stamps = [str(rows)]
        for row in items if isinstance(items, list) else []:
            if not isinstance(row, dict):
                continue
            full = _resolve_lora_path(str(row.get("name") or ""))
            if not full:
                continue
            try:
                stat = os.stat(full)
                stamps.append(f"{full}|{stat.st_mtime_ns}|{stat.st_size}")
            except OSError:
                continue
            sidecar = Path(full).with_suffix(".metadata.json")
            if sidecar.is_file():
                try:
                    stamps.append(str(sidecar.stat().st_mtime_ns))
                except OSError:
                    pass
        return "|".join(stamps)

    def apply(self, model, rows="[]", groups="[]", clip=None, skip_missing=True):
        try:
            raw = json.loads(rows) if isinstance(rows, str) else rows
        except ValueError:
            raw = []
        items = _clean_rows(raw)

        import comfy.sd
        import comfy.utils

        report = []
        triggers: list[str] = []
        combo: list[dict] = []

        for item in items:
            name = item["name"]
            if not item["enabled"]:
                continue
            strength_model = float(item["strength_model"])
            strength_clip = float(item["strength_clip"])
            combo.append({
                "name": name,
                "strength_model": strength_model,
                "strength_clip": strength_clip,
            })

            full = _resolve_lora_path(name)
            row_triggers = list(_read_meta(full)["triggers"]) if full else []
            if not row_triggers:
                row_triggers = item["triggers"]
            disabled = set(item.get("disabledTriggers") or [])
            for word in row_triggers:
                if word in disabled:
                    continue
                if word not in triggers:
                    triggers.append(word)

            if not full:
                if not skip_missing:
                    raise FileNotFoundError(f"LoRA 不存在：{name}")
                report.append(f"缺失 {name}")
                continue
            if strength_model == 0 and strength_clip == 0:
                report.append(f"跳过 {name}（强度为 0）")
                continue

            try:
                modified = os.path.getmtime(full)
            except OSError:
                modified = 0.0
            cached = self._cache.get(full)
            if cached and cached[0] == modified:
                lora, metadata = cached[1], cached[2]
            else:
                lora, metadata = comfy.utils.load_torch_file(full, safe_load=True, return_metadata=True)
                self._cache[full] = (modified, lora, metadata)

            model, clip = comfy.sd.load_lora_for_models(
                model, clip, lora, strength_model, strength_clip, lora_metadata=metadata
            )
            report.append(f"已加载 {name}（model {strength_model:g} / clip {strength_clip:g}）")

        return (
            model,
            clip,
            ", ".join(triggers),
            json.dumps(combo, ensure_ascii=False),
        )


# ---------------------------------------------------------------------------
# HTTP 接口
# ---------------------------------------------------------------------------
def register_routes():
    from aiohttp import web
    from server import PromptServer

    routes = PromptServer.instance.routes

    def rel_or_error(raw):
        rel = _safe_relative(raw)
        if not rel or not _resolve_lora_path(rel):
            raise FileNotFoundError("找不到这个 LoRA")
        return rel

    @routes.get("/liyue_lora/tree")
    async def tree_get(request):
        try:
            tree = await asyncio.to_thread(_tree_sync)
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.json_response(tree, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/items")
    async def items_get(request):
        folder = str(request.query.get("folder") or "")
        search = str(request.query.get("search") or "")
        sort = str(request.query.get("sort") or "name")
        reverse = str(request.query.get("reverse") or "0") == "1"
        try:
            items = await asyncio.to_thread(_items_sync, folder, search, sort, reverse)
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.json_response({"items": items}, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/thumb")
    async def thumb_get(request):
        try:
            rel = rel_or_error(request.query.get("path"))
            path = await asyncio.to_thread(_thumb_sync, rel)
        except FileNotFoundError as exc:
            return web.json_response({"error": str(exc)}, status=404)
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.FileResponse(path, headers={"Cache-Control": "private, max-age=86400"})

    @routes.get("/liyue_lora/meta")
    async def meta_get(request):
        try:
            rel = str(request.query.get("path") or "")
            full = _resolve_lora_path(rel)
            if not full:
                raise FileNotFoundError("找不到这个 LoRA")
            meta = await asyncio.to_thread(_read_meta, full)
        except FileNotFoundError as exc:
            return web.json_response({"error": str(exc)}, status=404)
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.json_response(meta, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/match")
    async def match_get(request):
        try:
            result = await asyncio.to_thread(_match_sync, request.query.get("name") or "")
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.json_response(result, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/exists")
    async def exists_get(request):
        try:
            names = json.loads(request.query.get("names") or "[]")
        except json.JSONDecodeError:
            return web.json_response({"error": "格式无效"}, status=400)
        if not isinstance(names, list):
            return web.json_response({"error": "格式无效"}, status=400)
        cleaned = [str(name) for name in names[:300] if str(name or "").strip()]
        items = await asyncio.to_thread(
            lambda: [{"name": name, "exists": bool(_resolve_lora_path(name))} for name in cleaned]
        )
        return web.json_response({"items": items}, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/civitai_search")
    async def civitai_search(request):
        import aiohttp

        query = _civitai_query(request.query.get("q") or "")
        if not query:
            return web.json_response({"error": "没有查询词"}, status=400)
        url = (
            "https://civitai.com/api/v1/models"
            f"?query={quote(query, safe='')}&types=LORA&limit=12"
        )
        try:
            async with aiohttp.ClientSession() as session:
                data = await _civitai_get(
                    session, url, str(_settings().get("civitai_api_key") or ""), _proxy_url()
                )
        except PermissionError as exc:
            return web.json_response({"error": str(exc)}, status=403)
        except Exception as exc:
            return web.json_response({"error": f"搜索失败：{exc}"}, status=502)
        results, exact = _civitai_candidates(query, (data or {}).get("items") or [])
        return web.json_response({
            "query": query,
            "results": results,
            "exact": exact,
            "search_url": f"https://civitai.com/search/models?query={quote(query, safe='')}",
        }, headers={"Cache-Control": "no-store"})

    @routes.post("/liyue_lora/meta_save")
    async def meta_save(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "格式无效"}, status=400)
        rel = _safe_relative((data or {}).get("path"))
        full = _resolve_lora_path(rel or "")
        if not full:
            return web.json_response({"error": "找不到这个 LoRA"}, status=404)

        base = Path(full)
        sidecar = base.with_suffix(".metadata.json")
        payload = _read_json(sidecar, {}) if sidecar.is_file() else {}
        if not isinstance(payload, dict):
            payload = {}
        if "notes" in (data or {}):
            payload["notes"] = str(data.get("notes") or "")[:2000]
            payload["notes_set"] = True
        if "recommended_weight" in (data or {}):
            raw = str(data.get("recommended_weight") or "").strip()
            payload.pop("recommended_weight", None)
            payload["recommended_weight_text"] = raw
            payload["recommended_weight_source"] = "manual" if raw else ""
            if raw and not re.fullmatch(
                r"-?\d+(?:\.\d+)?\s*[~\-–—]\s*-?\d+(?:\.\d+)?", raw
            ):
                try:
                    number = float(raw)
                except ValueError:
                    number = None
                if number is not None and -4 <= number <= 4:
                    payload["recommended_weight"] = round(number, 2)
        payload["file_name"] = base.stem
        payload["file_path"] = full
        try:
            stat = base.stat()
            payload["size"] = stat.st_size
            payload["modified"] = stat.st_mtime
        except OSError:
            pass
        try:
            _write_json(sidecar, payload)
        except OSError as exc:
            return web.json_response({"error": f"写入失败：{exc}"}, status=500)
        _META_CACHE.pop(full, None)
        return web.json_response(
            {"success": True, "meta": _read_meta(full)}, headers={"Cache-Control": "no-store"}
        )

    @routes.get("/liyue_lora/fetch")
    async def fetch_get(request):
        try:
            rel = rel_or_error(request.query.get("path"))
            result = await _fetch_meta(rel)
        except FileNotFoundError as exc:
            return web.json_response({"success": False, "error": str(exc)}, status=404)
        except PermissionError as exc:
            return web.json_response({"success": False, "error": str(exc)}, status=403)
        except RuntimeError as exc:
            status = 429 if "频繁" in str(exc) else 500
            return web.json_response({"success": False, "error": str(exc)}, status=status)
        except Exception as exc:
            return web.json_response({"success": False, "error": str(exc)}, status=500)
        return web.json_response(result, headers={"Cache-Control": "no-store"})

    @routes.get("/liyue_lora/presets")
    async def presets_get(request):
        try:
            presets = await asyncio.to_thread(_load_presets)
            folders = await asyncio.to_thread(_load_folders)
        except Exception as exc:
            return web.json_response({"error": str(exc)}, status=500)
        return web.json_response({"presets": presets, "folders": folders},
                                 headers={"Cache-Control": "no-store"})

    @routes.post("/liyue_lora/preset_save")
    async def preset_save(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "配方格式无效"}, status=400)
        name = str((data or {}).get("name") or "").strip()
        if not name:
            return web.json_response({"error": "配方名不能为空"}, status=400)
        rows = _clean_rows((data or {}).get("rows"))
        if not rows:
            return web.json_response({"error": "配方里没有 LoRA"}, status=400)
        groups = _clean_groups((data or {}).get("groups"))
        presets = _load_presets()
        existing = next((item for item in presets if item["name"] == name), None)
        if "folder" in (data or {}):
            folder = _norm_folder((data or {}).get("folder"))
        else:
            folder = existing["folder"] if existing else ""
        folders = _load_folders()
        if folder:
            parts = folder.split("/")
            for index in range(1, len(parts) + 1):
                candidate = "/".join(parts[:index])
                if candidate not in folders:
                    folders.append(candidate)
        presets = [item for item in presets if item["name"] != name]
        presets.append({"name": name, "rows": rows, "groups": groups,
                        "folder": folder, "updated": int(time.time())})
        _save_presets(presets, folders)
        return web.json_response({"success": True, "presets": presets, "folders": sorted(set(folders))})

    @routes.post("/liyue_lora/folder_save")
    async def folder_save(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "格式无效"}, status=400)
        action = str((data or {}).get("action") or "add")
        name = _norm_folder((data or {}).get("name"))
        folders = _load_folders()
        if action == "delete":
            if not name:
                return web.json_response({"error": "文件夹名不能为空"}, status=400)
            parent = name.rsplit("/", 1)[0] if "/" in name else ""
            folders = [item for item in folders
                       if item != name and not item.startswith(name + "/")]
            presets = _load_presets()
            for preset in presets:
                if preset["folder"] == name or preset["folder"].startswith(name + "/"):
                    preset["folder"] = parent
            _save_presets(presets, folders)
            return web.json_response({"success": True, "presets": presets, "folders": folders})
        if not name:
            return web.json_response({"error": "文件夹名不能为空"}, status=400)
        parts = name.split("/")
        for index in range(1, len(parts) + 1):
            candidate = "/".join(parts[:index])
            if candidate not in folders:
                folders.append(candidate)
        _save_presets(_load_presets(), folders)
        return web.json_response({"success": True, "folders": sorted(set(folders))})

    @routes.post("/liyue_lora/preset_delete")
    async def preset_delete(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "配方格式无效"}, status=400)
        name = str((data or {}).get("name") or "").strip()
        presets = [item for item in _load_presets() if item["name"] != name]
        _save_presets(presets)
        return web.json_response({"success": True, "presets": presets})

    @routes.post("/liyue_lora/preset_import")
    async def preset_import(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "配方文件格式无效"}, status=400)
        incoming = (data or {}).get("presets") if isinstance(data, dict) else data
        if not isinstance(incoming, list) or not incoming:
            return web.json_response({"error": "文件里没有配方"}, status=400)
        payload = data if isinstance(data, dict) else {}

        presets = _load_presets()
        names = {item["name"] for item in presets}
        folders = _load_folders()
        dirty = False

        def add_folder(folder: str) -> None:
            nonlocal dirty
            parts = folder.split("/")
            for index in range(1, len(parts) + 1):
                candidate = "/".join(parts[:index])
                if candidate not in folders:
                    folders.append(candidate)
                    dirty = True

        for item in payload.get("folders") or []:
            folder = _norm_folder(item)
            if folder:
                add_folder(folder)

        added = skipped = 0
        for item in incoming:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name") or "").strip()
            rows = _clean_rows(item.get("rows"))
            if not name or not rows:
                continue
            if name in names:
                skipped += 1
                continue
            folder = _norm_folder(item.get("folder"))
            presets.append({
                "name": name,
                "rows": rows,
                "groups": _clean_groups(item.get("groups")),
                "folder": folder,
                "updated": int(time.time()),
            })
            names.add(name)
            added += 1
            dirty = True
            if folder:
                add_folder(folder)

        if dirty:
            presets.sort(key=lambda item: item["name"].lower())
            _save_presets(presets, folders)
        return web.json_response({
            "success": True,
            "added": added,
            "skipped": skipped,
            "presets": presets,
            "folders": sorted(set(folders)),
        })

    @routes.get("/liyue_lora/settings")
    async def settings_get(request):
        data = _settings()
        return web.json_response({
            "civitai_api_key": str(data.get("civitai_api_key") or ""),
            "civitai_proxy": str(data.get("civitai_proxy") or ""),
        }, headers={"Cache-Control": "no-store"})

    @routes.post("/liyue_lora/settings")
    async def settings_save(request):
        try:
            data = await request.json()
        except Exception:
            return web.json_response({"error": "设置格式无效"}, status=400)
        payload = {}
        if "civitai_api_key" in (data or {}):
            payload["civitai_api_key"] = str((data or {}).get("civitai_api_key") or "").strip()
        if "civitai_proxy" in (data or {}):
            payload["civitai_proxy"] = str((data or {}).get("civitai_proxy") or "").strip()
        _save_settings(payload)
        return web.json_response({"success": True, **_settings()})

    @routes.post("/liyue_lora/import")
    async def import_file(request):
        try:
            form = await request.post()
        except Exception:
            return web.json_response({"error": "上传失败"}, status=400)
        upload = form.get("file")
        if upload is None or not getattr(upload, "file", None):
            return web.json_response({"error": "没有收到文件"}, status=400)

        filename = Path(str(getattr(upload, "filename", "") or "upload.bin")).name
        suffix = Path(filename).suffix.lower()
        target = _tmp_dir() / f"{int(time.time() * 1000)}_{filename}"
        try:
            target.write_bytes(upload.file.read())
        except OSError as exc:
            return web.json_response({"error": f"写入失败：{exc}"}, status=500)

        try:
            if suffix == ".json":
                data = json.loads(target.read_text("utf-8", "ignore"))
                workflow = data.get("workflow") if isinstance(data.get("workflow"), dict) else data
                loras = _collect_loras_from_workflow(workflow)
                if not loras and isinstance(data, dict) and data and all(
                    isinstance(value, dict) and "class_type" in value for value in data.values()
                ):
                    loras = _collect_loras_from_prompt(data)
                source = filename
            else:
                info = await asyncio.to_thread(read_prompt, target)
                loras = info.get("loras") or []
                source = info.get("source") or filename
        except Exception as exc:
            return web.json_response({"error": f"解析失败：{exc}"}, status=400)
        finally:
            try:
                target.unlink()
            except OSError:
                pass

        cleaned = _clean_rows([
            {
                "name": item.get("name"),
                "strength_model": item.get("strength_model", 1.0),
                "strength_clip": item.get("strength_clip", item.get("strength_model", 1.0)),
            }
            for item in loras
        ])
        if not cleaned:
            return web.json_response({"error": "没有识别到 LoRA"}, status=400)
        return web.json_response({"success": True, "loras": cleaned, "source": source})


NODE_CLASS_MAPPINGS = {
    "LiyueLoraPanel": LiyueLoraPanel,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "LiyueLoraPanel": "漓月 LoRA 面板",
}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "register_routes"]
