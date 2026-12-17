import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const NODE_NAMES = new Set(["LiyueGalleryLoadImage"]);
const PAGE_SIZE = 60;

// 中英文案：节点控件在创建时取一次，面板每次打开时重新取。
function isEnglishUi() {
  const locale = app.ui?.settings?.getSettingValue?.("Comfy.Locale") ?? navigator.language ?? "en";
  return !String(locale).toLowerCase().startsWith("zh");
}
const tr = (zh, en) => (isEnglishUi() ? en : zh);

const STYLE = `
.pv-mask {
  position: fixed; inset: 0; z-index: 100000;
  display: none; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, .65); backdrop-filter: blur(2px);
}
.pv-dialog {
  position: relative;
  width: min(1180px, 96vw); height: min(820px, 92vh);
  min-width: min(760px, 96vw); min-height: min(460px, 92vh);
  max-width: 98vw; max-height: 96vh;
  display: flex; flex-direction: column; gap: 10px;
  padding: 12px 14px; box-sizing: border-box;
  background: var(--comfy-menu-bg, #1c1c1c);
  border: 1px solid var(--border-color, #3a3a3a);
  border-radius: 12px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, .6);
  color: var(--input-text, #e6e6e6);
  font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
  overflow: hidden;
}
.pv-resize { position: absolute; z-index: 3; }
.pv-resize-e { top: 10px; right: 0; width: 6px; height: calc(100% - 20px); cursor: ew-resize; }
.pv-resize-s { left: 10px; bottom: 0; height: 6px; width: calc(100% - 20px); cursor: ns-resize; }
.pv-resize-se {
  right: 2px; bottom: 2px; width: 18px; height: 18px; border-radius: 3px;
  cursor: nwse-resize; opacity: .5;
  background:
    linear-gradient(135deg, transparent 0 55%, #9a9a9a 55% 62%, transparent 62% 70%, #9a9a9a 70% 77%, transparent 77% 85%, #9a9a9a 85% 92%, transparent 92%);
}
.pv-resize-se:hover { opacity: 1; }
.pv-head { display: flex; align-items: center; justify-content: space-between; }
.pv-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.pv-close {
  width: 28px; height: 28px; border-radius: 6px; cursor: pointer;
  background: transparent; color: inherit; border: 1px solid transparent;
  font-size: 18px; line-height: 1;
}
.pv-close:hover { border-color: #555; background: #ffffff10; }
.pv-btn {
  padding: 6px 10px; border-radius: 7px; cursor: pointer; white-space: nowrap;
  background: var(--comfy-input-bg, #2a2a2a); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d);
}
.pv-btn:hover:not(:disabled) { border-color: #5b9dff; color: #fff; }
.pv-btn:disabled { opacity: .45; cursor: default; }
.pv-search {
  flex: 1 1 auto; min-width: 120px; padding: 6px 10px; border-radius: 7px;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d); outline: none;
}
.pv-count { opacity: .6; font-variant-numeric: tabular-nums; font-size: 12px; }
.pv-body { flex: 1 1 auto; display: flex; gap: 12px; min-height: 0; }

.pv-tree {
  width: 210px; flex: 0 0 210px; overflow-y: auto; min-height: 0;
  border-right: 1px solid #ffffff12; padding-right: 8px;
}
.pv-tree-head { display: flex; align-items: center; justify-content: space-between; padding: 2px 4px 6px; }
.pv-tree-actions { display: flex; align-items: center; gap: 2px; }
.pv-tree-title {
  font-size: 11px; text-transform: uppercase; letter-spacing: .6px; opacity: .45;
}
.pv-tree-add {
  width: 22px; height: 22px; border-radius: 5px; cursor: pointer;
  background: transparent; color: #9bbcff; border: 1px solid transparent;
  font-size: 15px; line-height: 1; padding: 0;
}
.pv-tree-add:hover { border-color: #555; background: #ffffff10; }
.pv-tree-item {
  display: flex; align-items: center; gap: 5px;
  padding: 4px 6px; border-radius: 6px; cursor: pointer;
  color: #cfcfcf; font-size: 12px; user-select: none;
}
.pv-tree-item:hover { background: #ffffff10; color: #fff; }
.pv-tree-item.is-active { background: #2f6fdd33; color: #fff; }
.pv-tree-item.is-drop { background: #2f6fdd55; outline: 1px dashed #5b9dff; }
.pv-tree-arrow {
  width: 12px; flex: 0 0 12px; text-align: center;
  opacity: .7; font-size: 10px;
}
.pv-tree-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-tree-count { font-size: 10px; opacity: .5; font-variant-numeric: tabular-nums; }
.pv-tree-add-item {
  width: 16px; flex: 0 0 16px; text-align: center; font-size: 12px;
  color: #9bbcff; opacity: 0; cursor: pointer; transition: opacity .12s;
}
.pv-tree-item:hover .pv-tree-add-item { opacity: .95; }
.pv-tree-del {
  width: 14px; flex: 0 0 14px; text-align: center; font-size: 13px;
  color: #ff9b9b; opacity: 0; cursor: pointer; transition: opacity .12s;
}
.pv-tree-item:hover .pv-tree-del { opacity: .95; }
.pv-tree-empty { padding: 14px 6px; opacity: .4; font-size: 12px; }

.pv-main {
  flex: 1 1 auto; min-width: 0; min-height: 0; overflow: hidden;
  display: flex; flex-direction: column; gap: 8px;
}
.pv-masonry {
  flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden;
  display: flex; align-items: flex-start; gap: 8px; padding: 2px 2px 6px;
}
.pv-col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.pv-masonry.is-grid {
  display: grid; align-content: start; gap: 8px;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
}
.pv-masonry.is-grid .pv-card { display: flex; flex-direction: column; }
.pv-masonry.is-grid .pv-card img { aspect-ratio: 1 / 1; object-fit: cover; }
.pv-masonry.is-grid .pv-card-meta { flex: 1 1 auto; }
.pv-card {
  margin: 0; padding: 3px;
  border: 2px solid transparent; border-radius: 8px;
  background: #ffffff05; cursor: pointer;
}
.pv-card:hover { border-color: #5b9dff66; }
.pv-card.is-active { border-color: #5b9dff; box-shadow: 0 0 0 2px #5b9dff33; }
.pv-card.is-selected { border-color: #ff9b5b; box-shadow: 0 0 0 2px #ff9b5b44; }
.pv-folder-cover {
  aspect-ratio: 1 / 1; border-radius: 6px; overflow: hidden;
  background: #171717; display: grid; gap: 2px;
  grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
}
.pv-masonry.is-grid .pv-folder-cover img { aspect-ratio: auto; }
.pv-folder-cover img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  border-radius: 0; background: #171717;
}
.pv-folder-cover img:only-child { grid-area: 1 / 1 / 3 / 3; }
.pv-folder-empty {
  grid-area: 1 / 1 / 3 / 3; display: flex;
  align-items: center; justify-content: center;
  color: #7d7d7d; font-size: 11px;
}
.pv-folder-card:hover { border-color: #5b9dff66; }
.pv-btn-danger { color: #ffb3b3; }
.pv-btn-danger:not(:disabled):hover { border-color: #ff7b7b; color: #fff; }
.pv-card img { width: 100%; display: block; border-radius: 6px; background: #111; }
.pv-card.is-broken img { min-height: 90px; }
.pv-card-meta { padding: 4px 2px 0; font-size: 10px; color: #8f8f8f; line-height: 1.5; }
.pv-card-name { color: #c8c8c8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-tag {
  display: inline-block; margin-left: 4px; padding: 0 4px;
  border-radius: 3px; background: #2f6fdd55; color: #cfe0ff; font-size: 9px;
}
.pv-empty { padding: 34px 10px; text-align: center; opacity: .55; column-span: all; }
.pv-bottom { display: flex; gap: 8px; align-items: center; }
.pv-bottom .pv-btn { flex: 0 0 auto; padding: 6px 16px; }
.pv-view-toggle, .pv-order-toggle {
  flex: 0 0 auto; width: 30px;
  display: inline-flex; align-items: center; justify-content: center;
}
.pv-bottom .pv-view-toggle, .pv-bottom .pv-order-toggle { padding: 6px 0; }
.pv-sort {
  flex: 0 0 auto; padding: 6px 8px; border-radius: 7px; cursor: pointer;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d); outline: none; font-size: 12px;
}
.pv-sort:hover { border-color: #5b9dff; }
.pv-sort option { background: #262626; color: #e6e6e6; }

.pv-side {
  width: 330px; flex: 0 0 330px; display: flex; flex-direction: column; gap: 8px;
  border-left: 1px solid #ffffff12; padding-left: 12px; min-height: 0;
}
.pv-preview {
  flex: 0 1 auto; height: 220px; min-height: 120px;
  border-radius: 8px; overflow: hidden;
  background: #111; display: flex; align-items: center; justify-content: center;
}
.pv-preview img { max-width: 100%; max-height: 100%; object-fit: contain; }
.pv-label {
  font-size: 11px; text-transform: uppercase; letter-spacing: .6px;
  opacity: .45; margin-top: 2px;
}
.pv-prompt-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.pv-copy-btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 2px 4px; border: none; border-radius: 4px; background: transparent;
  color: inherit; opacity: .45; cursor: pointer;
}
.pv-copy-btn:hover { opacity: 1; background: #ffffff14; }
.pv-copy-btn:disabled { opacity: .18; cursor: default; background: transparent; }
.pv-prompt-blocks {
  flex: 1 1 auto; min-height: 180px;
  display: flex; flex-direction: column; gap: 6px;
  overflow: hidden;
}
.pv-prompt-block {
  flex: 1 1 0; min-height: 86px; overflow: hidden;
  display: flex; flex-direction: column; gap: 4px;
}
.pv-prompt-block.is-negative { flex: 0 0 96px; min-height: 96px; }
.pv-prompt-block.is-negative .pv-prompt-box { min-height: 0; }
.pv-prompt-box {
  flex: 1 1 0; min-height: 0; overflow-y: auto; white-space: pre-wrap;
  word-break: break-word; font-size: 12px; line-height: 1.55;
  background: #ffffff08; border-radius: 7px; padding: 8px;
}
.pv-prompt-box.is-empty, .pv-loras.is-empty { opacity: .45; font-style: italic; }
.pv-head-actions { display: flex; align-items: center; gap: 4px; }
.pv-dialog.is-full {
  width: 100vw !important; height: 100vh !important;
  max-width: 100vw; max-height: 100vh;
  border-radius: 0; border: none;
}
.pv-loras {
  flex: 0 1 auto; min-height: 0; max-height: 30vh; overflow-y: auto;
  background: #ffffff08; border-radius: 7px; padding: 6px 8px;
  font-size: 12px; display: flex; flex-direction: column; gap: 4px;
}
.pv-dialog.is-full .pv-loras { max-height: 36vh; }
.pv-dialog.is-full .pv-preview { height: 34vh; }
.pv-lora-row { display: flex; align-items: flex-start; gap: 6px; min-width: 0; }
.pv-lora-name {
  flex: 1 1 auto; min-width: 0; line-height: 1.35;
  white-space: normal; word-break: break-all; color: #d6d6d6;
}
.pv-lora-strength { flex: 0 0 auto; font-size: 10px; opacity: .65; font-variant-numeric: tabular-nums; }
.pv-footer {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  border-top: 1px solid #ffffff12; padding-top: 9px;
}
.pv-selected { font-size: 12px; opacity: .65; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-confirm {
  padding: 7px 16px; border-radius: 7px; cursor: pointer; white-space: nowrap;
  background: #2f6fdd; color: #fff; border: 1px solid #2f6fdd; font-weight: 600;
}
.pv-confirm:hover { background: #3b7be8; }
.pv-confirm:disabled { opacity: .45; cursor: default; }
`;

function installStyle() {
  if (document.getElementById("pv-panel-style")) return;
  const style = document.createElement("style");
  style.id = "pv-panel-style";
  style.textContent = STYLE;
  document.head.appendChild(style);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const ICON_COPY =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const ICON_DONE =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const ICON_MASONRY =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="10" rx="1"/><rect x="14" y="3" width="7" height="6" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>';
const ICON_GRID =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function makeCopyButton(getText) {
  const button = el("button", "pv-copy-btn");
  button.type = "button";
  button.title = tr("复制", "Copy");
  button.disabled = true;
  button.innerHTML = ICON_COPY;
  button.addEventListener("click", async (event) => {
    event.stopPropagation();
    const text = String(getText() || "").trim();
    if (!text) return;
    await copyToClipboard(text);
    button.innerHTML = ICON_DONE;
    button.title = tr("已复制", "Copied");
    setTimeout(() => {
      button.innerHTML = ICON_COPY;
      button.title = tr("复制", "Copy");
    }, 1200);
  });
  return button;
}

function imageUrl(route) {
  try {
    if (typeof api.apiURL === "function") return api.apiURL(route);
  } catch (error) {
    /* 旧前端没有 apiURL 时退回原路径 */
  }
  return route;
}

function baseName(path) {
  return String(path || "").split(/[\\/]/).pop() || "";
}

function isImageFile(file) {
  return !!file && (file.type?.startsWith("image/")
    || /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i.test(file.name || ""));
}

function joinPath(root, relative) {
  const base = String(root || "").replace(/[\\/]+$/, "");
  const tail = String(relative || "").replace(/^[\\/]+/, "").replace(/\//g, "\\");
  return tail ? `${base}\\${tail}` : base;
}

function formatSize(bytes) {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = Number(bytes);
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatDate(timestamp) {
  const date = new Date(Number(timestamp || 0) * 1000);
  if (Number.isNaN(date.getTime())) return "";
  const pad = value => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// ---------------------------------------------------------------------------
// 节点预览图（自定义区域）的右键菜单：打开 / 复制 / 保存 / 查看元数据
// ---------------------------------------------------------------------------
let imageMenu = null;
let imageMenuCleanup = null;

function closeImageMenu() {
  imageMenuCleanup?.();
  imageMenuCleanup = null;
  imageMenu?.remove();
  imageMenu = null;
}

async function copyImageToClipboard(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    const png = blob.type === "image/png" ? blob : await blobToPng(blob);
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
  } catch (error) {
    alert(tr(`复制图像失败：${error?.message || error}`, `Copy image failed: ${error?.message || error}`));
  }
}

async function blobToPng(blob) {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close?.();
  return await new Promise((resolve, reject) => {
    canvas.toBlob(result => (result ? resolve(result) : reject(new Error(tr("图像编码失败", "Image encoding failed")))), "image/png");
  });
}

function saveImageFile(url, name) {
  const link = document.createElement("a");
  link.href = url;
  link.download = name || "image";
  document.body.append(link);
  link.click();
  link.remove();
}

function openImageMenu(event, path, node) {
  closeImageMenu();
  const menu = el("div", "pv-img-menu");
  const item = (label, action) => {
    const button = el("button", null, label);
    button.type = "button";
    button.onclick = () => {
      closeImageMenu();
      void action();
    };
    menu.append(button);
  };
  const fileUrl = imageUrl(`/prompt_vault/file?path=${encodeURIComponent(path)}`);
  item(tr("打开图像", "Open Image"), () => { window.open(fileUrl, "_blank", "noopener"); });
  item(tr("复制图像", "Copy Image"), () => copyImageToClipboard(fileUrl));
  item(tr("保存图像", "Save Image"), () => saveImageFile(fileUrl, baseName(path)));
  menu.append(el("div", "pv-img-menu-sep"));
  item(tr("查看元数据", "View Metadata"), () => showImageMetadata(path));

  // 同时把节点自身的扩展菜单项（BLUEBOX / SAM 等插件注入的）合并进来
  try {
    const extras = [];
    node?.getExtraMenuOptions?.(app.canvas, extras);
    for (const option of extras) {
      const label = typeof option?.content === "string" ? option.content : "";
      if (!label || typeof option.callback !== "function") continue;
      if (/(打开图像|复制图像|保存图像|查看元数据|Open Image|Copy Image|Save Image|View Metadata)/.test(label)) continue;
      item(label, () => option.callback(null, []));
    }
  } catch (error) {
    /* 插件菜单获取失败时忽略 */
  }

  document.body.append(menu);
  const rect = menu.getBoundingClientRect();
  const pad = 6;
  menu.style.left = `${Math.max(pad, Math.min(event.clientX, window.innerWidth - rect.width - pad))}px`;
  menu.style.top = `${Math.max(pad, Math.min(event.clientY, window.innerHeight - rect.height - pad))}px`;
  imageMenu = menu;

  const onPointerDown = current => { if (!menu.contains(current.target)) closeImageMenu(); };
  const onKeyDown = current => {
    if (current.key === "Escape") {
      current.stopPropagation();
      closeImageMenu();
    }
  };
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("keydown", onKeyDown, true);
  imageMenuCleanup = () => {
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("keydown", onKeyDown, true);
  };
}

async function showImageMetadata(path) {
  const mask = el("div", "pv-meta-mask");
  const dialog = el("div", "pv-meta-dialog");
  const head = el("div", "pv-meta-head");
  head.append(el("h3", null, tr("图像元数据", "Image metadata")));
  const closeButton = el("button", "pv-close", "×");
  closeButton.type = "button";
  head.append(closeButton);
  const body = el("div", "pv-meta-body");
  body.append(el("div", "pv-meta-label", tr("正在读取…", "Loading…")));
  dialog.append(head, body);
  mask.append(dialog);
  document.body.append(mask);

  const closeDialog = () => {
    document.removeEventListener("keydown", onKeyDown, true);
    mask.remove();
  };
  const onKeyDown = current => {
    if (current.key === "Escape") {
      current.stopPropagation();
      closeDialog();
    }
  };
  closeButton.onclick = closeDialog;
  mask.addEventListener("click", current => { if (current.target === mask) closeDialog(); });
  document.addEventListener("keydown", onKeyDown, true);

  try {
    const response = await api.fetchApi(`/prompt_vault/prompt?path=${encodeURIComponent(path)}`);
    const info = await response.json();
    if (!response.ok) throw new Error(info.error || tr("读取失败", "Read failed"));
    body.replaceChildren();

    const facts = el("div", "pv-meta-facts");
    const addFact = (label, value) => {
      if (value === undefined || value === null || value === "") return;
      facts.append(el("span", "pv-meta-label", label), el("span", null, String(value)));
    };
    addFact(tr("文件", "File"), baseName(path));
    addFact(tr("模型", "Model"), info.checkpoint);
    addFact(tr("种子", "Seed"), info.seed);
    addFact(tr("来源", "Source"), info.source);
    if (facts.childElementCount) body.append(facts);

    const addText = (label, text) => {
      const section = el("div", "pv-meta-section");
      section.append(el("div", "pv-meta-label", label));
      section.append(el("div", "pv-meta-text", String(text || "").trim() || tr("无", "None")));
      body.append(section);
    };
    addText(tr("正向提示词", "Positive prompt"), info.positive);
    addText(tr("负向提示词", "Negative prompt"), info.negative);
    const loras = Array.isArray(info.loras) ? info.loras : [];
    addText("LoRA", loras.map(lora => {
      const strength = Number(lora.strength_model ?? 1);
      return `${lora.name}  ${Number.isFinite(strength) ? strength.toFixed(2) : "1.00"}`;
    }).join("\n"));
  } catch (error) {
    body.replaceChildren(el("div", "pv-meta-text", tr(`读取元数据失败：${error?.message || error}`, `Failed to read metadata: ${error?.message || error}`)));
  }
}

// ---------------------------------------------------------------------------
// 节点外观：按钮 + 已选图片预览
// ---------------------------------------------------------------------------
// 拦截控件赋值：ComfyUI 插件保存遮罩时直接写 widget.value，不触发 callback，
// 这里用实例属性代理补一个「赋值回调」。
function installImageValueWatch(widget, onChange) {
  let internal = widget.value;
  let chainDescriptor = null;
  let target = Object.getPrototypeOf(widget);
  while (target && target !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(target, "value");
    if (descriptor) {
      chainDescriptor = descriptor;
      break;
    }
    target = Object.getPrototypeOf(target);
  }
  if (!chainDescriptor) {
    chainDescriptor = Object.getOwnPropertyDescriptor(widget, "value");
  }
  const read = chainDescriptor?.get
    ? () => chainDescriptor.get.call(widget)
    : () => internal;
  const write = chainDescriptor?.set
    ? (value) => chainDescriptor.set.call(widget, value)
    : (value) => { internal = value; };
  try {
    Object.defineProperty(widget, "value", {
      configurable: true,
      enumerable: true,
      get: read,
      set(value) {
        write(value);
        try {
          onChange(value);
        } catch (error) {
          console.error("[liyue-prompt-comfy] 遮罩结果回传失败", error);
        }
      },
    });
  } catch (error) {
    // 无法代理时退回轮询，保证遮罩结果仍能同步到 mask_path
    let last = String(widget.value ?? "");
    setInterval(() => {
      const current = String(widget.value ?? "");
      if (current === last) return;
      last = current;
      try {
        onChange(current);
      } catch (inner) {
        /* 忽略 */
      }
    }, 400);
  }
}

function installNode(node) {
  installStyle();
  const pathWidget = node.widgets?.find(widget => widget.name === "image_path");
  if (!pathWidget) return;

  pathWidget.computeSize = () => [0, -4];
  pathWidget.draw = () => {};
  if (pathWidget.inputEl) pathWidget.inputEl.style.display = "none";
  if (pathWidget.element) pathWidget.element.style.display = "none";

  // 遮罩编辑器保存后的文件路径（input/clipspace 下的 painted 图片）
  const maskPathWidget = node.widgets?.find(widget => widget.name === "mask_path");
  if (maskPathWidget) {
    maskPathWidget.computeSize = () => [0, -4];
    maskPathWidget.draw = () => {};
    if (maskPathWidget.inputEl) maskPathWidget.inputEl.style.display = "none";
    if (maskPathWidget.element) maskPathWidget.element.style.display = "none";
  }

  // 兼容节点（类名含 LoadImage）额外维护一个 image 控件，供 BLUEBOX 等插件读取
  const classKey = String(node.comfyClass || node.type || "").toLowerCase();
  const wantsViewImage = classKey.includes("loadimage");
  let imageWidget = null;
  if (wantsViewImage) {
    imageWidget = node.widgets?.find(widget => widget.name === "image") || null;
    if (!imageWidget) {
      imageWidget = node.addWidget("text", "image", "", () => {}, { serialize: true });
    }
    imageWidget.computeSize = () => [0, -4];
    imageWidget.draw = () => {};
    if (imageWidget.inputEl) imageWidget.inputEl.style.display = "none";
    if (imageWidget.element) imageWidget.element.style.display = "none";
    // 遮罩编辑器保存时是直接给 image 控件赋值（不触发 callback），
    // 所以这里用属性代理接住赋值，把 painted 结果转存到 mask_path。
    installImageValueWatch(imageWidget, (value) => {
      const text = String(value ?? "").replace(/\s*\[(?:input|output|temp)\]\s*$/i, "").trim();
      if (!text || !/(painted-masked|painted-output|clipspace-mask)/i.test(text)) return;
      if (!maskPathWidget) return;
      if (String(maskPathWidget.value || "") === text) return;
      maskPathWidget.value = text;
      try {
        maskPathWidget.callback?.(text);
      } catch (error) {
        /* 忽略 widget 回调异常 */
      }
      node.setDirtyCanvas?.(true, false);
      app.graph?.setDirtyCanvas?.(true, true);
    });
  }

  async function stageForView(path) {
    if (!imageWidget) return;
    try {
      const response = await api.fetchApi(
        `/prompt_vault/stage_for_view?path=${encodeURIComponent(path)}`
      );
      if (!response.ok) return;
      const data = await response.json();
      if (data.filename) {
        imageWidget.value = data.filename;
        node.setDirtyCanvas?.(true, false);
        // Nodes 2.0 的预览来自执行输出缓存，这里同步一份，选中后立即显示
        try {
          if (app.nodeOutputs) {
            app.nodeOutputs[node.id] = {
              images: [{ filename: data.filename, subfolder: "", type: "input" }],
            };
            app.canvas?.setDirty?.(true, true);
          }
        } catch (error) {
          /* 输出缓存不可写时忽略 */
        }
      }
    } catch (error) {
      /* 插件读取不到时忽略 */
    }
  }

  const button = node.addWidget("button", tr("打开图库面板", "Open gallery panel"), null, () => openPanel(node, pathWidget), { serialize: false });
  button.serialize = false;

  // 换图时清掉上一张图画的遮罩，避免遮罩与图片尺寸/内容对不上
  node.__pvClearMask = () => {
    if (!maskPathWidget?.value) return;
    maskPathWidget.value = "";
    try {
      maskPathWidget.callback?.("");
    } catch (error) {
      /* 忽略 widget 回调异常 */
    }
    node.setDirtyCanvas?.(true, false);
  };

  let hasImage = false;
  // 只用一张官方样式预览图：登记到 node.imgs，由前端原生渲染并接管右键菜单
  const previewImage = document.createElement("img");
  previewImage.decoding = "async";

  let currentPath = "";
  function updatePreview(path) {
    const text = String(path || "").trim();
    if (text === currentPath) return;
    currentPath = text;
    const next = !!text;
    const changed = next !== hasImage;
    hasImage = next;
    if (!text) {
      previewImage.removeAttribute("src");
      delete previewImage.dataset.fileUrl;
      if (imageWidget) imageWidget.value = "";
      node.imgs = [];
      try {
        if (app.nodeOutputs) delete app.nodeOutputs[node.id];
      } catch (error) {
        /* 忽略 */
      }
    } else {
      const fileUrl = imageUrl(`/prompt_vault/file?path=${encodeURIComponent(text)}`);
      previewImage.dataset.fileUrl = fileUrl;
      previewImage.src = fileUrl;
      node.imgs = [previewImage];
      node.imageIndex = 0;
      void stageForView(text);
    }
    if (changed) {
      node.setSize([node.size[0], hasImage ? 360 : 96]);
      node.setDirtyCanvas(true, true);
    }
  }

  node.__pvPathWidget = pathWidget;
  node.__pvUpdatePreview = updatePreview;
  node.__pvStageForView = stageForView;
  updatePreview(pathWidget.value);

  async function loadDroppedFile(file) {
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    form.append("type", "input");
    form.append("subfolder", "prompt_vault");
    let data;
    try {
      const response = await api.fetchApi("/upload/image", { method: "POST", body: form });
      if (!response.ok) {
        alert(tr("图片上传失败", "Image upload failed"));
        return;
      }
      data = await response.json();
    } catch (error) {
      alert(tr(`图片上传失败：${error}`, `Image upload failed: ${error}`));
      return;
    }
    try {
      const resolved = await api.fetchApi(`/prompt_vault/stage_path?name=${encodeURIComponent(data.name)}`);
      const info = await resolved.json();
      if (!resolved.ok || !info.path) {
        alert(info.error || tr("获取图片路径失败", "Failed to resolve the image path"));
        return;
      }
      pathWidget.value = info.path;
      try {
        pathWidget.callback?.(info.path);
      } catch (error) {
        /* 忽略 widget 回调异常 */
      }
      node.__pvClearMask?.();
      node.__pvUpdatePreview?.(info.path);
      node.setDirtyCanvas(true, true);
    } catch (error) {
      alert(tr(`获取图片路径失败：${error}`, `Failed to resolve the image path: ${error}`));
    }
  }

  node.onDragOver = function () { return true; };
  const dragDrop = node.onDragDrop;
  node.onDragDrop = function (event) {
    const file = [...(event.dataTransfer?.files || [])].find(isImageFile);
    if (!file) return dragDrop?.apply(this, arguments) ?? false;
    void loadDroppedFile(file);
    return true;
  };

  node.setSize([Math.max(node.size?.[0] ?? 320, 360), hasImage ? 360 : 96]);
}

// ---------------------------------------------------------------------------
// 图库面板（全局单例）
// ---------------------------------------------------------------------------
let PANEL = null;
let CURRENT = null;

function ensurePanel() {
  if (PANEL) return PANEL;
  installStyle();

  const mask = el("div", "pv-mask");
  const dialog = el("div", "pv-dialog");

  const head = el("div", "pv-head");
  head.append(el("h3", null, tr("漓月 · 图库", "Liyue · Gallery")));
  const closeButton = el("button", "pv-close", "×");
  closeButton.title = tr("关闭", "Close");
  const fullscreenButton = el("button", "pv-close", "⛶");
  fullscreenButton.title = tr("网页全屏", "Fullscreen");
  const headActions = el("div", "pv-head-actions");
  headActions.append(fullscreenButton, closeButton);
  head.append(headActions);

  const body = el("div", "pv-body");

  const tree = el("aside", "pv-tree");
  const treeHead = el("div", "pv-tree-head");
  treeHead.append(el("div", "pv-tree-title", tr("文件夹", "Folders")));
  const treeActions = el("div", "pv-tree-actions");
  const addSourceButton = el("button", "pv-tree-add", "＋");
  addSourceButton.title = tr("添加图库文件夹", "Add gallery folder");
  const refreshTreeButton = el("button", "pv-tree-add", "↻");
  refreshTreeButton.title = tr("刷新文件夹", "Refresh folders");
  treeActions.append(addSourceButton, refreshTreeButton);
  treeHead.append(treeActions);
  tree.append(treeHead);

  const main = el("div", "pv-main");
  const masonry = el("div", "pv-masonry");
  const bottomBar = el("div", "pv-bottom");
  const searchInput = el("input", "pv-search");
  searchInput.type = "search";
  searchInput.placeholder = tr("搜索文件名…", "Search file name…");
  const countLabel = el("span", "pv-count", "0 / 0");
  const viewButton = el("button", "pv-btn pv-view-toggle");
  viewButton.type = "button";
  const sortSelect = el("select", "pv-sort");
  sortSelect.title = tr("排序方式", "Sort by");
  for (const [value, label] of [
    ["date", tr("修改日期", "Modified")], ["name", tr("文件名", "Name")],
    ["size", tr("文件大小", "File size")], ["resolution", tr("分辨率", "Resolution")],
  ]) {
    const option = el("option", null, label);
    option.value = value;
    sortSelect.append(option);
  }
  const orderButton = el("button", "pv-btn pv-order-toggle");
  orderButton.type = "button";
  const deleteButton = el("button", "pv-btn pv-btn-danger", tr("删除", "Delete"));
  deleteButton.title = tr("删除选中的图片（Ctrl 多选 / Shift 连选）", "Delete selected images (Ctrl multi-select / Shift range)");
  deleteButton.disabled = true;
  const refreshButton = el("button", "pv-btn", "↻");
  refreshButton.title = tr("刷新图库", "Refresh gallery");
  bottomBar.append(searchInput, viewButton, sortSelect, orderButton,
    countLabel, deleteButton, refreshButton);
  main.append(masonry, bottomBar);

  const side = el("aside", "pv-side");
  const previewBox = el("div", "pv-preview");
  const previewImage = el("img");
  previewBox.append(previewImage);
  side.append(previewBox);

  let currentPositive = "";
  let currentNegative = "";
  const positiveCopyButton = makeCopyButton(() => currentPositive);
  const negativeCopyButton = makeCopyButton(() => currentNegative);

  const promptBlocks = el("div", "pv-prompt-blocks");
  const positiveBlock = el("div", "pv-prompt-block is-positive");
  const positiveHead = el("div", "pv-prompt-head");
  positiveHead.append(el("div", "pv-label", tr("正向提示词", "Positive prompt")), positiveCopyButton);
  positiveBlock.append(positiveHead);
  const positiveBox = el("div", "pv-prompt-box is-empty", tr("选择中间图片后显示正向提示词。", "Select an image in the middle to show its positive prompt."));
  positiveBlock.append(positiveBox);
  const negativeBlock = el("div", "pv-prompt-block is-negative");
  const negativeHead = el("div", "pv-prompt-head");
  negativeHead.append(el("div", "pv-label", tr("负向提示词", "Negative prompt")), negativeCopyButton);
  negativeBlock.append(negativeHead);
  const negativeBox = el("div", "pv-prompt-box is-empty", tr("这张图没有负向提示词。", "This image has no negative prompt."));
  negativeBlock.append(negativeBox);
  promptBlocks.append(positiveBlock, negativeBlock);
  side.append(promptBlocks);

  side.append(el("div", "pv-label", "LoRA"));
  const loraBox = el("div", "pv-loras is-empty", tr("选择图片后显示所用 LoRA。", "Select an image to show its LoRAs."));
  side.append(loraBox);

  const footer = el("div", "pv-footer");
  const selectedLabel = el("span", "pv-selected", tr("未选择图片", "No image selected"));
  const confirmButton = el("button", "pv-confirm", tr("使用这张图", "Use this image"));
  confirmButton.disabled = true;
  footer.append(selectedLabel, confirmButton);
  side.append(footer);

  body.append(tree, main, side);

  const fileInput = el("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.multiple = true;
  fileInput.hidden = true;

  dialog.append(head, body, fileInput);

  const resizeE = el("div", "pv-resize pv-resize-e");
  const resizeS = el("div", "pv-resize pv-resize-s");
  const resizeSE = el("div", "pv-resize pv-resize-se");
  resizeSE.title = tr("拖动调整面板大小", "Drag to resize the panel");
  dialog.append(resizeE, resizeS, resizeSE);

  function saveSize() {
    try {
      localStorage.setItem("pv.panel.size", JSON.stringify({
        width: dialog.style.width,
        height: dialog.style.height,
      }));
    } catch (error) {
      /* 无痕模式等场景忽略 */
    }
  }

  function restoreSize() {
    try {
      const raw = localStorage.getItem("pv.panel.size");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.width) dialog.style.width = data.width;
      if (data.height) dialog.style.height = data.height;
    } catch (error) {
      /* 损坏数据忽略 */
    }
  }

  function attachResize(handle, directions) {
    handle.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = dialog.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const startWidth = rect.width;
      const startHeight = rect.height;
      const move = moveEvent => {
        if (directions.includes("e")) {
          const maxWidth = window.innerWidth - 32;
          const width = Math.max(Math.min(760, maxWidth), Math.min(maxWidth, startWidth + moveEvent.clientX - startX));
          dialog.style.width = `${width}px`;
        }
        if (directions.includes("s")) {
          const maxHeight = window.innerHeight - 32;
          const height = Math.max(Math.min(460, maxHeight), Math.min(maxHeight, startHeight + moveEvent.clientY - startY));
          dialog.style.height = `${height}px`;
        }
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        saveSize();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
  }

  attachResize(resizeE, "e");
  attachResize(resizeS, "s");
  attachResize(resizeSE, "es");
  restoreSize();

  mask.append(dialog);
  document.body.append(mask);

  const state = {
    source: "output", folder: "", query: "", offset: 0, total: 0, busy: false,
    importTarget: "", selected: new Set(), lastPath: "",
    view: "masonry", sort: "date", order: "desc",
  };
  const panel = {
    mask, state, selectedPath: "", sources: [], expanded: new Set([""]), items: [],
    lang: isEnglishUi() ? "en" : "zh",
  };
  let searchTimer = 0;

  // 恢复上次的视图与排序偏好
  try {
    state.view = localStorage.getItem("pv.view") === "grid" ? "grid" : "masonry";
    const savedSort = localStorage.getItem("pv.sort");
    if (["date", "name", "size", "resolution"].includes(savedSort)) state.sort = savedSort;
    const savedOrder = localStorage.getItem("pv.order");
    if (savedOrder === "asc" || savedOrder === "desc") state.order = savedOrder;
  } catch (error) {
    /* 本地存储不可用时使用默认值 */
  }

  function savePrefs() {
    try {
      localStorage.setItem("pv.view", state.view);
      localStorage.setItem("pv.sort", state.sort);
      localStorage.setItem("pv.order", state.order);
    } catch (error) {
      /* 无痕模式等场景忽略 */
    }
  }

  function applyView() {
    const grid = state.view === "grid";
    masonry.classList.toggle("is-grid", grid);
    viewButton.innerHTML = grid ? ICON_MASONRY : ICON_GRID;
    viewButton.title = grid ? tr("切换为瀑布流视图", "Switch to masonry view") : tr("切换为平铺视图", "Switch to grid view");
    sortSelect.value = state.sort;
    orderButton.textContent = state.order === "asc" ? "↑" : "↓";
    orderButton.title = state.order === "asc"
      ? tr("当前升序，点击切换为降序", "Ascending; click to switch to descending")
      : tr("当前降序，点击切换为升序", "Descending; click to switch to ascending");
  }

  applyView();

  let promptToken = 0;

  function currentSource() {
    return panel.sources.find(source => source.id === state.source) || null;
  }

  function refreshFooter() {
    selectedLabel.textContent = panel.selectedPath ? baseName(panel.selectedPath) : tr("未选择图片", "No image selected");
    selectedLabel.title = panel.selectedPath || "";
    confirmButton.disabled = !panel.selectedPath;
  }

  function refreshSelection() {
    for (const cell of masonry.querySelectorAll(".pv-card")) {
      cell.classList.toggle("is-active", cell.dataset.path === panel.selectedPath);
      cell.classList.toggle("is-selected", state.selected.has(cell.dataset.path));
    }
    deleteButton.disabled = state.selected.size === 0;
    deleteButton.textContent = state.selected.size
      ? tr(`删除 (${state.selected.size})`, `Delete (${state.selected.size})`)
      : tr("删除", "Delete");
  }

  // 连选按「从左往右」的加载顺序（panel.items）取区间，瀑布流不会再选成竖列
  function selectRange(fromPath, toPath) {
    const order = panel.items.map(item => item.path);
    const from = order.indexOf(fromPath);
    const to = order.indexOf(toPath);
    if (from < 0 || to < 0) return;

    const start = Math.min(from, to);
    const end = Math.max(from, to);
    state.selected.clear();
    for (let index = start; index <= end; index += 1) {
      state.selected.add(order[index]);
    }
  }

  function showInfo(info) {
    const loras = Array.isArray(info.loras) ? info.loras : [];
    const positive = String(info.positive || "").trim();
    const negative = String(info.negative || "").trim();
    currentPositive = positive;
    currentNegative = negative;
    positiveBox.textContent = positive || tr("这张图没有正向提示词。", "This image has no positive prompt.");
    positiveBox.classList.toggle("is-empty", !positive);
    positiveCopyButton.disabled = !positive;
    negativeBox.textContent = negative || tr("这张图没有负向提示词。", "This image has no negative prompt.");
    negativeBox.classList.toggle("is-empty", !negative);
    negativeCopyButton.disabled = !negative;

    loraBox.innerHTML = "";
    if (!loras.length) {
      loraBox.append(el("div", null, tr("这张图没有 LoRA 信息。", "This image has no LoRA info.")));
      loraBox.classList.add("is-empty");
    } else {
      loraBox.classList.remove("is-empty");
      for (const lora of loras) {
        const row = el("div", "pv-lora-row");
        const name = String(lora.name || "");
        const strength = Number(lora.strength_model ?? 1);
        const nameNode = el("span", "pv-lora-name", baseName(name));
        nameNode.title = name;
        row.append(nameNode);
        row.append(el("span", "pv-lora-strength",
          Number.isFinite(strength) ? strength.toFixed(2) : "1.00"));
        loraBox.append(row);
      }
    }
  }

  async function showPrompt(path) {
    const token = ++promptToken;
    try {
      const response = await api.fetchApi(`/prompt_vault/prompt?path=${encodeURIComponent(path)}`);
      const data = await response.json();
      if (token !== promptToken) return;
      if (!response.ok) {
        positiveBox.textContent = data.error || tr("读取提示词失败", "Failed to read the prompt");
        positiveBox.classList.add("is-empty");
        negativeBox.textContent = "—";
        negativeBox.classList.add("is-empty");
        loraBox.innerHTML = "";
        loraBox.append(el("div", null, data.error || tr("读取失败", "Read failed")));
        loraBox.classList.add("is-empty");
        return;
      }
      showInfo(data);
    } catch (error) {
      if (token === promptToken) {
        positiveBox.textContent = String(error);
        positiveBox.classList.add("is-empty");
      }
    }
  }

  function selectItem(item) {
    panel.selectedPath = item.path;
    previewImage.src = imageUrl(`/prompt_vault/file?path=${encodeURIComponent(item.path)}`);
    refreshSelection();
    refreshFooter();
    void showPrompt(item.path);
  }

  function makeCard(item) {
    const card = el("div", "pv-card");
    card.dataset.path = item.path;
    card.title = item.rel || item.name;
    const image = el("img");
    image.loading = "lazy";
    image.decoding = "async";
    image.src = imageUrl(`/prompt_vault/thumb?path=${encodeURIComponent(item.path)}&v=${item.mtime}&s=1024`);
    image.addEventListener("error", () => card.classList.add("is-broken"));
    card.append(image);

    const meta = el("div", "pv-card-meta");
    const dimensions = item.width && item.height ? `${item.width} × ${item.height}` : "";
    const top = el("div");
    top.append(document.createTextNode(dimensions || "—"));
    if (item.has_prompt) top.append(el("span", "pv-tag", "TXT"));
    meta.append(top);
    meta.append(el("div", "pv-card-name", item.name || baseName(item.path)));
    const bottom = [formatSize(item.size), formatDate(item.mtime)].filter(Boolean).join("  ·  ");
    if (bottom) meta.append(el("div", null, bottom));
    card.append(meta);

    card.addEventListener("click", event => {
      if (event.shiftKey && state.lastPath) {
        selectRange(state.lastPath, item.path);
        selectItem(item);
        return;
      }

      if (event.ctrlKey || event.metaKey) {
        if (state.selected.has(item.path)) state.selected.delete(item.path);
        else state.selected.add(item.path);
        state.lastPath = item.path;
        refreshSelection();
        return;
      }

      state.selected.clear();
      state.selected.add(item.path);
      state.lastPath = item.path;
      selectItem(item);
    });
    card.addEventListener("dblclick", () => {
      selectItem(item);
      applySelection();
    });
    return card;
  }

  function folderCount(path) {
    const stack = [...((currentSource()?.folders) || [])];
    while (stack.length) {
      const node = stack.pop();
      if (node.path === path) return node.count ?? null;
      if (Array.isArray(node.children)) stack.push(...node.children);
    }
    return null;
  }

  function enterFolder(path) {
    state.folder = path;
    const parts = path.split("/");
    for (let index = 1; index <= parts.length; index += 1) {
      panel.expanded.add(`${state.source}:${parts.slice(0, index).join("/")}`);
    }
    panel.expanded.add(`src:${state.source}`);
    renderForest(panel.sources);
    void loadItems(true);
  }

  function makeFolderCard(folder) {
    const card = el("div", "pv-card pv-folder-card");
    card.title = folder.name;
    const cover = el("div", "pv-folder-cover");
    const covers = Array.isArray(folder.covers) ? folder.covers.slice(0, 4) : [];
    if (covers.length) {
      for (const path of covers) {
        const image = el("img");
        image.loading = "lazy";
        image.decoding = "async";
        image.src = imageUrl(`/prompt_vault/thumb?path=${encodeURIComponent(path)}&s=512`);
        cover.append(image);
      }
    } else {
      cover.append(el("div", "pv-folder-empty", tr("空文件夹", "Empty folder")));
    }
    card.append(cover);

    const meta = el("div", "pv-card-meta");
    meta.append(el("div", "pv-card-name", folder.name));
    const count = folderCount(folder.path);
    if (count !== null) meta.append(el("div", null, tr(`${count} 项`, `${count} items`)));
    card.append(meta);

    card.addEventListener("click", () => enterFolder(folder.path));
    return card;
  }

  function appendFolderCard(folder) {
    const card = makeFolderCard(folder);
    if (state.view === "grid") {
      masonry.append(card);
      return;
    }
    if (!masonryLayout.cols.length) resetMasonry();
    let target = 0;
    for (let index = 1; index < masonryLayout.heights.length; index += 1) {
      if (masonryLayout.heights[index] < masonryLayout.heights[target]) target = index;
    }
    masonryLayout.cols[target].append(card);
    masonryLayout.heights[target] += masonryLayout.colWidth + 54;
  }

  // 瀑布流：按「从左往右」的顺序把卡片放进当前最短的一列
  const COL_GAP = 8;
  const MIN_COL_WIDTH = 140;
  let masonryLayout = { cols: [], heights: [], colWidth: 0 };

  function columnCount(width) {
    return Math.max(1, Math.floor((width + COL_GAP) / (MIN_COL_WIDTH + COL_GAP)));
  }

  function estimateCardHeight(item, colWidth) {
    const ratio = item.width && item.height ? item.height / item.width : 1;
    const imageWidth = Math.max(40, colWidth - 10);
    return imageWidth * ratio + 54;
  }

  function resetMasonry() {
    masonry.innerHTML = "";
    masonryLayout = { cols: [], heights: [], colWidth: 0 };
    const width = masonry.clientWidth || 600;
    const count = columnCount(width);
    masonryLayout.colWidth = Math.max(60, (width - COL_GAP * (count - 1)) / count);
    for (let index = 0; index < count; index += 1) {
      const column = el("div", "pv-col");
      masonry.append(column);
      masonryLayout.cols.push(column);
      masonryLayout.heights.push(0);
    }
  }

  function appendCard(item) {
    const card = makeCard(item);
    if (state.view === "grid") {
      masonry.append(card);
      return;
    }
    if (!masonryLayout.cols.length) resetMasonry();
    let target = 0;
    for (let index = 1; index < masonryLayout.heights.length; index += 1) {
      if (masonryLayout.heights[index] < masonryLayout.heights[target]) target = index;
    }
    masonryLayout.cols[target].append(card);
    masonryLayout.heights[target] += estimateCardHeight(item, masonryLayout.colWidth);
  }

  function rebuildCards() {
    masonry.innerHTML = "";
    masonryLayout = { cols: [], heights: [], colWidth: 0 };
    if (state.view === "grid") {
      for (const item of panel.items) masonry.append(makeCard(item));
      return;
    }
    resetMasonry();
    for (const item of panel.items) appendCard(item);
  }

  function showEmpty(text) {
    masonry.innerHTML = "";
    masonryLayout = { cols: [], heights: [], colWidth: 0 };
    if (state.view === "grid") {
      masonry.append(el("div", "pv-empty", text));
      return;
    }
    resetMasonry();
    masonryLayout.cols[0].append(el("div", "pv-empty", text));
  }

  function toggleExpanded(key) {
    if (panel.expanded.has(key)) panel.expanded.delete(key);
    else panel.expanded.add(key);
    renderForest(panel.sources);
  }

  function isActive(sourceId, folder) {
    return state.source === sourceId && state.folder === (folder || "");
  }

  function renderFolders(source, nodes, depth) {
    for (const node of nodes) {
      const key = `${source.id}:${node.path}`;
      const hasChildren = (node.children || []).length > 0;
      const expanded = panel.expanded.has(key);
      const row = el("div", "pv-tree-item");
      row.style.paddingLeft = `${8 + depth * 13}px`;
      if (isActive(source.id, node.path)) row.classList.add("is-active");
      const arrow = el("span", "pv-tree-arrow", hasChildren ? (expanded ? "▾" : "▸") : "");
      row.append(arrow);
      row.append(el("span", "pv-tree-name", node.name));
      row.append(el("span", "pv-tree-count", String(node.count ?? 0)));
      const addItem = el("span", "pv-tree-add-item", "＋");
      addItem.title = tr("导入图片到这个文件夹", "Import images into this folder");
      addItem.addEventListener("click", event => {
        event.stopPropagation();
        importTo(joinPath(source.path, node.path));
      });
      row.append(addItem);
      row.addEventListener("click", event => {
        if (event.target === arrow && hasChildren) {
          toggleExpanded(key);
          return;
        }
        state.source = source.id;
        state.folder = node.path;
        if (hasChildren && !panel.expanded.has(key)) panel.expanded.add(key);
        renderForest(panel.sources);
        void loadItems(true);
      });
      row.dataset.dropTarget = joinPath(source.path, node.path);
      tree.append(row);
      if (hasChildren && expanded) renderFolders(source, node.children, depth + 1);
    }
  }

  function renderForest(sources) {
    tree.innerHTML = "";
    tree.append(treeHead);
    if (!sources.length) {
      tree.append(el("div", "pv-tree-empty", tr("还没有图库", "No gallery yet")));
      return;
    }
    for (const source of sources) {
      const key = `src:${source.id}`;
      const hasChildren = (source.folders || []).length > 0;
      const expanded = panel.expanded.has(key);
      const row = el("div", "pv-tree-item");
      row.style.paddingLeft = "6px";
      if (isActive(source.id, "")) row.classList.add("is-active");
      const arrow = el("span", "pv-tree-arrow", hasChildren ? (expanded ? "▾" : "▸") : "");
      row.append(arrow);
      row.append(el("span", "pv-tree-name", source.name));
      row.append(el("span", "pv-tree-count", String(source.total ?? 0)));
      if (source.removable) {
        const remove = el("span", "pv-tree-del", "−");
        remove.title = tr("移除这个图库", "Remove this gallery");
        remove.addEventListener("click", event => {
          event.stopPropagation();
          void removeSource(source);
        });
        row.append(remove);
      }
      const addItem = el("span", "pv-tree-add-item", "＋");
      addItem.title = tr("导入图片到这个图库", "Import images into this gallery");
      addItem.addEventListener("click", event => {
        event.stopPropagation();
        importTo(source.path);
      });
      row.append(addItem);
      row.addEventListener("click", event => {
        if (event.target === arrow && hasChildren) {
          toggleExpanded(key);
          return;
        }
        state.source = source.id;
        state.folder = "";
        if (hasChildren && !panel.expanded.has(key)) panel.expanded.add(key);
        renderForest(panel.sources);
        void loadItems(true);
      });
      row.dataset.dropTarget = source.path;
      tree.append(row);
      if (hasChildren && expanded) renderFolders(source, source.folders, 1);
    }
  }

  async function loadForest() {
    try {
      const response = await api.fetchApi("/prompt_vault/forest");
      const data = await response.json();
      if (!response.ok) {
        panel.sources = [];
        renderForest([]);
        return;
      }
      panel.sources = data.sources || [];
      if (!panel.sources.some(source => source.id === state.source)) {
        state.source = panel.sources[0]?.id || "output";
        state.folder = "";
      }
      renderForest(panel.sources);
    } catch (error) {
      panel.sources = [];
      renderForest([]);
    }
  }

  async function removeSource(source) {
    if (!source.removable) return;
    if (!window.confirm(tr(`从图库列表移除「${source.name}」？（不会删除文件夹里的图片）`, `Remove "${source.name}" from the gallery list? (Images in the folder are kept)`))) return;
    try {
      const response = await api.fetchApi(`/prompt_vault/source_remove?id=${encodeURIComponent(source.id)}`);
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || tr("移除失败", "Remove failed"));
        return;
      }
      if (state.source === source.id) {
        state.source = "output";
        state.folder = "";
      }
      await loadForest();
      await loadItems(true);
    } catch (error) {
      alert(tr(`移除失败：${error}`, `Remove failed: ${error}`));
    }
  }

  async function loadItems(reset) {
    if (state.busy) return;
    state.busy = true;
    try {
      if (reset) {
        state.offset = 0;
        masonry.scrollTop = 0;
        panel.items = [];
        state.selected.clear();
        state.lastPath = "";
        rebuildCards();
        refreshSelection();
      }
      const url = `/prompt_vault/items?source=${encodeURIComponent(state.source)}`
        + `&folder=${encodeURIComponent(state.folder)}`
        + `&q=${encodeURIComponent(state.query)}&offset=${state.offset}&limit=${PAGE_SIZE}`
        + `&sort=${encodeURIComponent(state.sort)}&order=${encodeURIComponent(state.order)}`;
      const response = await api.fetchApi(url);
      const data = await response.json();
      if (!response.ok) {
        showEmpty(data.error || tr("图库加载失败", "Failed to load the gallery"));
        countLabel.textContent = "0 / 0";
        return;
      }
      const items = data.items || [];
      const folders = reset ? (data.folders || []) : [];
      state.total = Number(data.total) || 0;
      state.offset += items.length;
      if (reset && folders.length) {
        for (const folder of folders) appendFolderCard(folder);
      }
      if (reset && !items.length && !folders.length) {
        showEmpty(tr("这个文件夹还没有图片。", "This folder has no images yet."));
      }
      for (const item of items) {
        panel.items.push(item);
        appendCard(item);
      }
      countLabel.textContent = `${state.offset} / ${state.total}`;
      refreshSelection();
      // 内容不足一屏时自动补下一页，保证能继续滚动
      if (items.length && state.offset < state.total && masonry.scrollHeight <= masonry.clientHeight + 20) {
        setTimeout(() => void loadItems(false), 0);
      }
    } catch (error) {
      showEmpty(tr(`加载失败：${error}`, `Load failed: ${error}`));
    } finally {
      state.busy = false;
    }
  }

  function importTo(folderPath) {
    const source = currentSource();
    state.importTarget = folderPath || (source ? source.path : "");
    fileInput.click();
  }

  async function handleFiles(files) {
    if (!files.length) return;
    const target = state.importTarget || (currentSource() ? currentSource().path : "");
    for (const file of files) {
      const form = new FormData();
      form.append("image", file);
      form.append("type", "input");
      form.append("subfolder", "prompt_vault");
      const response = await api.fetchApi("/upload/image", { method: "POST", body: form });
      if (!response.ok) {
        alert(tr(`导入 ${file.name} 失败`, `Failed to import ${file.name}`));
        continue;
      }
      const data = await response.json();
      if (target && data.name) {
        const moved = await api.fetchApi(
          `/prompt_vault/import?name=${encodeURIComponent(data.name)}&dest=${encodeURIComponent(target)}`
        );
        if (!moved.ok) {
          const payload = await moved.json().catch(() => ({}));
          alert(payload.error || tr(`导入 ${file.name} 到目标文件夹失败`, `Failed to import ${file.name} into the target folder`));
        }
      }
    }
    await loadForest();
    await loadItems(true);
  }

  function fallbackDropTarget() {
    const source = currentSource();
    if (!source) return "";
    return state.folder ? joinPath(source.path, state.folder) : source.path;
  }

  function applySelection() {
    if (!CURRENT || !panel.selectedPath) return;
    const { node, pathWidget } = CURRENT;
    pathWidget.value = panel.selectedPath;
    try {
      pathWidget.callback?.(panel.selectedPath);
    } catch (error) {
      /* 回调异常不影响选择 */
    }
    node.__pvClearMask?.();
    node.__pvUpdatePreview?.(panel.selectedPath);
    node.setDirtyCanvas(true, true);
    closePanel();
  }

  function closePanel() {
    mask.style.display = "none";
    CURRENT = null;
  }

  panel.loadForest = loadForest;
  panel.loadItems = loadItems;

  closeButton.addEventListener("click", closePanel);
  fullscreenButton.addEventListener("click", () => {
    const full = dialog.classList.toggle("is-full");
    fullscreenButton.title = full ? tr("退出全屏", "Exit fullscreen") : tr("网页全屏", "Fullscreen");
    fullscreenButton.textContent = full ? "⤡" : "⛶";
  });
  mask.addEventListener("mousedown", event => {
    if (event.target === mask) closePanel();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mask.style.display === "flex") closePanel();
  });
  confirmButton.addEventListener("click", applySelection);

  let dropRow = null;
  function clearDropHighlight() {
    if (dropRow) dropRow.classList.remove("is-drop");
    dropRow = null;
  }

  function onPanelDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    const row = event.target?.closest?.(".pv-tree-item") || null;
    if (row !== dropRow) {
      if (dropRow) dropRow.classList.remove("is-drop");
      dropRow = row;
      if (dropRow) dropRow.classList.add("is-drop");
    }
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  }

  async function filesFromEntries(entries) {
    const files = [];
    const walk = async entry => {
      if (entry.isFile) {
        const file = await new Promise(resolve => entry.file(resolve, () => resolve(null)));
        if (file) files.push(file);
        return;
      }
      if (entry.isDirectory) {
        const reader = entry.createReader();
        while (true) {
          const batch = await new Promise(resolve => reader.readEntries(resolve, () => resolve([])));
          if (!batch.length) break;
          for (const child of batch) await walk(child);
        }
      }
    };
    for (const entry of entries) await walk(entry);
    return files;
  }

  function onPanelDrop(event) {
    event.preventDefault();
    event.stopPropagation();

    const row = event.target?.closest?.(".pv-tree-item") || null;
    const target = row?.dataset?.dropTarget || fallbackDropTarget();
    clearDropHighlight();

    const transfer = event.dataTransfer;
    const entries = [];
    for (const item of [...(transfer?.items || [])]) {
      const entry = item.webkitGetAsEntry?.();
      if (entry) entries.push(entry);
    }

    const collect = async () => {
      // 拖入单个文件夹：浏览器拿不到绝对路径，弹系统选择框按「引用」注册
      const directories = entries.filter(entry => entry.isDirectory);
      if (directories.length === 1 && entries.length === 1) {
        const folder = (window.prompt(
          tr(`浏览器无法读取拖入文件夹「${directories[0].name}」的完整路径。请粘贴该文件夹的绝对路径（仅引用，不复制）：`,
            `The browser cannot read the full path of "${directories[0].name}". Paste the absolute path of the folder (referenced only, not copied):`),
          ""
        ) || "").trim();
        if (folder) await addSource(folder);
        return;
      }

      const files = entries.length
        ? await filesFromEntries(entries)
        : [...(transfer?.files || [])];
      const images = files.filter(isImageFile);
      if (!images.length || !target) return;
      state.importTarget = target;
      void handleFiles(images);
    };
    void collect();
  }

  function onPanelDragLeave(event) {
    if (!mask.contains(event.relatedTarget)) clearDropHighlight();
  }

  mask.addEventListener("dragover", onPanelDragOver, true);
  mask.addEventListener("drop", onPanelDrop, true);
  mask.addEventListener("dragleave", onPanelDragLeave, true);

  viewButton.addEventListener("click", () => {
    state.view = state.view === "grid" ? "masonry" : "grid";
    applyView();
    savePrefs();
    rebuildCards();
    refreshSelection();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    savePrefs();
    void loadItems(true);
  });

  orderButton.addEventListener("click", () => {
    state.order = state.order === "asc" ? "desc" : "asc";
    applyView();
    savePrefs();
    void loadItems(true);
  });

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = searchInput.value.trim();
      void loadItems(true);
    }, 300);
  });

  masonry.addEventListener("scroll", () => {
    if (state.busy || state.offset >= state.total) return;
    if (masonry.scrollTop + masonry.clientHeight >= masonry.scrollHeight - 240) {
      void loadItems(false);
    }
  });

  refreshButton.addEventListener("click", async () => {
    refreshButton.disabled = true;
    try {
      await loadForest();
      await loadItems(true);
    } finally {
      refreshButton.disabled = false;
    }
  });

  refreshTreeButton.addEventListener("click", async () => {
    refreshTreeButton.disabled = true;
    try {
      await loadForest();
    } finally {
      refreshTreeButton.disabled = false;
    }
  });

  // 面板宽度变化时按新列宽重新分配瀑布流，保持「从左往右」的顺序
  let layoutTimer = 0;
  const layoutObserver = new ResizeObserver(() => {
    clearTimeout(layoutTimer);
    layoutTimer = setTimeout(() => {
      if (state.view !== "masonry" || !panel.items.length) return;
      const ratio = masonry.scrollTop / Math.max(1, masonry.scrollHeight);
      rebuildCards();
      masonry.scrollTop = ratio * Math.max(1, masonry.scrollHeight);
      refreshSelection();
    }, 150);
  });
  layoutObserver.observe(masonry);

  async function addSource(folder) {
    try {
      const response = await api.fetchApi(`/prompt_vault/source_add?path=${encodeURIComponent(folder)}`);
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || tr("添加图库失败", "Failed to add the gallery"));
        return;
      }
      state.source = data.source?.id || state.source;
      state.folder = "";
      panel.expanded = new Set([`src:${state.source}`]);
      await loadForest();
      await loadItems(true);
    } catch (error) {
      alert(tr(`添加图库失败：${error}`, `Failed to add the gallery: ${error}`));
    }
  }

  addSourceButton.addEventListener("click", async () => {
    const folder = (window.prompt(tr("请粘贴图库文件夹的绝对路径（仅引用，不复制）：", "Paste the absolute path of the gallery folder (referenced only, not copied):"), "") || "").trim();
    if (folder) await addSource(folder);
  });

  async function deleteSelected() {
    const paths = [...state.selected];
    if (!paths.length) return;
    if (!window.confirm(tr(`删除选中的 ${paths.length} 张图片？同名 txt/json 会一起删除，无法恢复。`, `Delete the ${paths.length} selected image(s)? Same-name txt/json files are removed too and cannot be recovered.`))) return;

    deleteButton.disabled = true;
    let failed = 0;
    for (const path of paths) {
      try {
        const response = await api.fetchApi(`/prompt_vault/delete?path=${encodeURIComponent(path)}`);
        if (!response.ok) failed += 1;
      } catch (error) {
        failed += 1;
      }
    }

    if (paths.includes(panel.selectedPath)) {
      panel.selectedPath = "";
      previewImage.removeAttribute("src");
      refreshFooter();
    }
    state.selected.clear();
    state.lastIndex = -1;
    if (failed) alert(tr(`有 ${failed} 张删除失败`, `${failed} image(s) failed to delete`));
    await loadForest();
    await loadItems(true);
  }

  deleteButton.addEventListener("click", () => void deleteSelected());

  fileInput.addEventListener("change", async () => {
    const files = [...(fileInput.files || [])];
    fileInput.value = "";
    if (!files.length) return;
    await handleFiles(files);
  });

  PANEL = panel;
  return panel;
}

function openPanel(node, pathWidget) {
  // 语言切换后重建成新面板，否则单例面板里的文案还是旧语言。
  if (PANEL && PANEL.lang !== (isEnglishUi() ? "en" : "zh")) {
    PANEL.mask.remove();
    PANEL = null;
  }
  const panel = ensurePanel();
  CURRENT = { node, pathWidget };
  panel.selectedPath = String(pathWidget.value || "");
  panel.mask.style.display = "flex";
  panel.state.query = "";
  panel.state.folder = "";
  panel.state.offset = 0;
  panel.state.importTarget = "";
  const search = panel.mask.querySelector(".pv-search");
  if (search) search.value = "";
  refreshPreview(panel);
  panel.expanded.add(`src:${panel.state.source}`);
  void panel.loadForest().then(() => panel.loadItems(true));
}

// 给 LoRA 面板复用：打开图库，选中图片后把路径交给回调，不写回任何节点。
export function openGalleryPicker(onPick) {
  const stub = { __pvUpdatePreview() {}, setDirtyCanvas() {} };
  openPanel(stub, { value: "", callback: onPick });
}

function refreshPreview(panel) {
  const preview = panel.mask.querySelector(".pv-preview img");
  if (!preview) return;
  preview.removeAttribute("src");
  if (panel.selectedPath) {
    preview.src = imageUrl(`/prompt_vault/file?path=${encodeURIComponent(panel.selectedPath)}`);
  }
}

// ---------------------------------------------------------------------------
// Goohaitools 遮罩编辑器：只在节点类型名精确等于 LoadImage / LoadImageOutput
// 时才注入菜单，本节点类型名不同，这里借用它的菜单项并接管点击前的准备。
// ---------------------------------------------------------------------------
function borrowGuhaiMaskEntry(node, canvas) {
  const types = typeof window !== "undefined" ? window.LiteGraph?.registered_node_types : null;
  const loadImageType = types ? (types.LoadImage || types["LoadImage"]) : null;
  const hook = loadImageType?.prototype?.getExtraMenuOptions;
  if (typeof hook !== "function") return null;
  const bucket = [];
  try {
    hook.call(node, canvas, bucket);
  } catch (error) {
    return null;
  }
  return bucket.find(item => String(item?.className || "").includes("guhai-mask-menu-entry")) || null;
}

async function prepareMaskEditorSource(node) {
  const imageWidget = node.widgets?.find(widget => widget.name === "image");
  if (!imageWidget) return;
  const maskPathWidget = node.widgets?.find(widget => widget.name === "mask_path");
  const maskValue = String(maskPathWidget?.value || "").trim();
  if (maskValue) {
    // 再次打开时以已保存的遮罩结果为基础，编辑器才能续画
    imageWidget.value = maskValue;
    return;
  }
  if (imageWidget.value) return;
  const path = String(node.__pvPathWidget?.value || "").trim();
  if (path && typeof node.__pvStageForView === "function") {
    await node.__pvStageForView(path);
  }
}

app.registerExtension({
  name: "liyue.tools.comfy",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (!NODE_NAMES.has(nodeData.name)) return;
    const created = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      created?.apply(this, arguments);
      if (this.__pvPanel) return;
      this.__pvPanel = true;
      try {
        installNode(this);
      } catch (error) {
        console.error("[liyue-prompt-comfy] 节点初始化失败", error);
      }
    };
    const configured = nodeType.prototype.onConfigure;
    nodeType.prototype.onConfigure = function () {
      configured?.apply(this, arguments);
      setTimeout(() => {
        this.setDirtyCanvas(true, true);
        this.__pvUpdatePreview?.(this.__pvPathWidget?.value);
      }, 60);
    };
    const extraMenu = nodeType.prototype.getExtraMenuOptions;
    nodeType.prototype.getExtraMenuOptions = function (canvas, options) {
      const result = extraMenu?.apply(this, arguments);
      try {
        const entry = borrowGuhaiMaskEntry(this, canvas);
        if (entry && Array.isArray(options)) {
          const owner = this;
          const place = Math.min(2, options.length);
          const callback = entry.callback;
          entry.callback = async () => {
            await prepareMaskEditorSource(owner);
            callback?.call(owner);
          };
          options.splice(place, 0, entry);
        }
      } catch (error) {
        console.error("[liyue-prompt-comfy] 遮罩编辑器菜单注入失败", error);
      }
      return result;
    };
  },
});
