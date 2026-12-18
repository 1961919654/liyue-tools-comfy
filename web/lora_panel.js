import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { openGalleryPicker } from "./prompt_vault.js";

const NODE_NAME = "LiyueLoraPanel";
const GALLERY_NODE = "LiyueGalleryLoadImage";
const MAX_ROWS_HEIGHT = 320;

const TEXT = {
  zh: {
    title: "漓月 LoRA 面板",
    openLibrary: "打开 LoRA 库",
    emptyHint: "点下面的「打开 LoRA 库」，从 models/loras 里挑模型加入列表。",
    library: "漓月 · LoRA 库",
    folders: "文件夹",
    search: "搜索文件名…",
    sortDate: "修改日期",
    sortName: "文件名",
    sortSize: "文件大小",
    sortResolution: "分辨率",
    viewGrid: "平铺视图",
    viewMasonry: "瀑布流视图",
    sortOrder: "切换升序 / 降序",
    add: "加入当前节点",
    addHint: "已选 {n} 个",
    savePreset: "保存为配方",
    fromGallery: "从图库导入",
    scanMissing: "扫描画布缺失",
    refresh: "刷新",
    presets: "配方",
    detail: "详情",
    baseModelLabel: "底模：",
    detailEmpty: "选中中间的 LoRA 或左侧配方后显示详情",
    detailTriggers: "触发词",
    detailNotes: "备注",
    detailDescription: "模型介绍",
    detailRecommended: "推荐权重",
    detailSourceCivitai: "来自 Civitai",
    detailSourceLocal: "本地信息",
    noNotes: "无备注",
    loading: "读取中…",
    newFolder: "新建文件夹",
    deleteFolder: "删除当前文件夹",
    rootFolder: "根目录",
    saveTo: "保存到：{name}",
    moveToFolder: "移动到…",
    folderName: "文件夹名称（可用 / 分隔）",
    folderDeleteConfirm: "删除文件夹「{name}」？里面的配方会回到上一级。",
    recipeRowRemove: "从配方移除",
    presetEmpty: "还没有配方。排好一组 LoRA 后点「保存为配方」。",
    presetRows: "{n} 条",
    presetApply: "单击选中；拖到文件夹可移动",
    empty: "没有匹配的 LoRA",
    settings: "设置",
    apiKey: "Civitai API Key（可留空，留空只读本地信息）",
    showKey: "显示 Key",
    hideKey: "隐藏 Key",
    proxyLabel: "代理地址（可选，如 http://127.0.0.1:7890）",
    save: "保存",
    cancel: "取消",
    promptName: "给这个配方起个名字",
    confirmDelete: "删除配方「{name}」？",
    delete: "删除",
    added: "已加入 {n} 个 LoRA",
    replaced: "已用 {n} 个 LoRA 替换列表",
    saved: "配方已保存",
    deleted: "配方已删除",
    fetched: "已抓取 Civitai 信息",
    fetchFailed: "抓取失败：{error}",
    noLora: "没有识别到 LoRA",
    importFailed: "导入失败：{error}",
    imported: "已从图片导入 {n} 个 LoRA",
    noTarget: "画布上没有 LoRA 面板节点",
    createOne: "已自动新建一个 LoRA 面板节点",
    sendToPanel: "发送 LoRA 组合到面板",
    sendEmpty: "这个节点还没有选图",
    scanTitle: "画布缺失的 LoRA",
    scanEmpty: "画布上没有缺失的 LoRA",
    scanResult: "发现 {n} 个缺失",
    colNode: "节点",
    colMissing: "缺失的 LoRA",
    colCandidate: "本地候选",
    replace: "替换",
    autoFix: "一键修复全部同名",
    close: "关闭",
    badName: "名字不能为空",
    noRows: "列表是空的，先加 LoRA",
    missing: "缺失",
    find: "去找",
    findTitle: "去 Civitai 找：{name}",
    findLoading: "正在搜索 Civitai…",
    findHint: "本地没有这个文件。下面是 Civitai 的搜索结果，相似度仅供参考，请自己确认是不是同一个模型，再点右侧链接下载。",
    findExact: "找到高度匹配的结果，仍请确认后再下载",
    findEmpty: "Civitai 上没有搜到结果。可以自己搜索：{query}",
    findFail: "搜索失败：{msg}",
    searchSite: "在 Civitai 搜索这个文件名",
    fixAll: "已修复 {n} 个引用",
    fixed: "已替换为 {name}",
    filterFolder: "全部文件夹",
    fetching: "正在抓取…",
    copyTriggers: "触发词已复制",
    triggersNone: "无触发词",
    noPreview: "无预览图",
    selectedN: "已选 {n} 项",
    batch: "批量",
    replaceLora: "替换 LoRA",
    duplicate: "复制",
    toNewGroup: "组成新配方",
    moveToGroup: "移入配方",
    recipeName: "配方名称",
    recipeCreated: "已保存配方「{name}」",
    exportRecipes: "导出配方",
    importRecipes: "导入配方",
    exportDone: "已导出 {n} 个配方",
    exportEmpty: "还没有配方，没有可导出的内容",
    importDone: "导入完成：新增 {n} 个，跳过 {m} 个同名",
    importBad: "这不是配方文件",
    importFailed: "导入失败：{msg}",
    addedToRecipe: "已把 {n} 项加入配方「{name}」",
    applyRecipe: "套用到节点",
    replaceRecipe: "替换节点列表",
    expand: "展开",
    collapse: "收起",
    recipeAddCurrent: "加入当前配方",
    choosePanel: "选择目标面板",
    panelOption: "面板 #{id} · {n} 条",
    enable: "启用",
    disable: "停用",
    setWeight: "统一权重",
    weightPrompt: "输入权重（-2 ~ 2）",
    replaceHint: "在库里选一个 LoRA 替换所选",
    replaceDone: "已替换 {n} 项",
    details: "信息",
    notes: "备注",
    notesSaved: "备注已保存",
    triggerTitle: "触发词（勾选=参与输出）",
    recommended: "推荐权重",
    recommendedSaved: "推荐权重已保存",
    openCivitai: "打开 Civitai",
    fillInfo: "补全信息",
    filling: "补全中 {done}/{total}",
    fillDone: "补全完成：成功 {ok}，跳过 {skip}",
    fillStopped: "补全暂停：{error}（剩 {left} 条）",
    noMissingMeta: "没有需要补全的条目",
    setWeightDone: "已设置 {n} 项权重",
    duplicateDone: "已复制 {n} 项",
    delDone: "已删除 {n} 项",
  },
  en: {
    title: "Liyue LoRA Panel",
    openLibrary: "Open LoRA library",
    emptyHint: "Click “Open LoRA library” below and pick models from models/loras.",
    library: "Liyue · LoRA Library",
    folders: "Folders",
    search: "Search filename…",
    sortDate: "Modified date",
    sortName: "Filename",
    sortSize: "File size",
    sortResolution: "Resolution",
    viewGrid: "Grid view",
    viewMasonry: "Masonry view",
    sortOrder: "Toggle ascending / descending",
    add: "Add to node",
    addHint: "{n} selected",
    savePreset: "Save recipe",
    fromGallery: "Import from gallery",
    scanMissing: "Scan canvas",
    refresh: "Refresh",
    presets: "Recipes",
    detail: "Details",
    baseModelLabel: "Base model: ",
    detailEmpty: "Select a LoRA in the middle or a recipe on the left",
    detailTriggers: "Trigger words",
    detailNotes: "Notes",
    detailDescription: "Description",
    detailRecommended: "Recommended weight",
    detailSourceCivitai: "From Civitai",
    detailSourceLocal: "Local info",
    noNotes: "No notes",
    loading: "Loading…",
    newFolder: "New folder",
    deleteFolder: "Delete current folder",
    rootFolder: "Root",
    saveTo: "Save to: {name}",
    moveToFolder: "Move to…",
    folderName: "Folder name (use / for nesting)",
    folderDeleteConfirm: "Delete folder “{name}”? Its recipes move to the parent.",
    recipeRowRemove: "Remove from recipe",
    presetEmpty: "No recipes yet. Arrange a set of LoRAs and click “Save recipe”.",
    presetRows: "{n} items",
    presetApply: "Click to select; drag onto a folder to move",
    empty: "No matching LoRA",
    settings: "Settings",
    apiKey: "Civitai API key (optional, local metadata only when empty)",
    showKey: "Show key",
    hideKey: "Hide key",
    proxyLabel: "Proxy (optional, e.g. http://127.0.0.1:7890)",
    save: "Save",
    cancel: "Cancel",
    promptName: "Name this recipe",
    confirmDelete: "Delete recipe “{name}”?",
    delete: "Delete",
    added: "{n} LoRA(s) added",
    replaced: "List replaced with {n} LoRA(s)",
    saved: "Recipe saved",
    deleted: "Recipe deleted",
    fetched: "Civitai info fetched",
    fetchFailed: "Fetch failed: {error}",
    noLora: "No LoRA found",
    importFailed: "Import failed: {error}",
    imported: "{n} LoRA(s) imported from image",
    noTarget: "No LoRA panel on the canvas",
    createOne: "A LoRA panel node was created",
    sendToPanel: "Send LoRA set to panel",
    sendEmpty: "No image selected on this node",
    scanTitle: "Missing LoRAs on canvas",
    scanEmpty: "No missing LoRA on the canvas",
    scanResult: "{n} missing",
    colNode: "Node",
    colMissing: "Missing LoRA",
    colCandidate: "Local candidate",
    replace: "Replace",
    autoFix: "Fix all same-name",
    close: "Close",
    badName: "Name cannot be empty",
    noRows: "The list is empty, add LoRAs first",
    missing: "missing",
    find: "Find",
    findTitle: "Find on Civitai: {name}",
    findLoading: "Searching Civitai…",
    findHint: "This file is missing locally. Results below are Civitai matches; similarity is only a hint. Verify before downloading from the link.",
    findExact: "A close match was found — still verify before downloading",
    findEmpty: "Nothing found on Civitai. You can search manually: {query}",
    findFail: "Search failed: {msg}",
    searchSite: "Search Civitai for this filename",
    fixAll: "{n} reference(s) fixed",
    fixed: "Replaced with {name}",
    filterFolder: "All folders",
    fetching: "Fetching…",
    copyTriggers: "Trigger words copied",
    triggersNone: "No trigger words",
    noPreview: "No preview",
    selectedN: "{n} selected",
    batch: "Batch",
    replaceLora: "Replace LoRA",
    duplicate: "Duplicate",
    toNewGroup: "Save as new recipe",
    moveToGroup: "Add to recipe",
    recipeName: "Recipe name",
    enable: "Enable",
    disable: "Disable",
    setWeight: "Set weight",
    weightPrompt: "Weight (-2 ~ 2)",
    replaceHint: "Pick a LoRA in the library to replace the selection",
    replaceDone: "{n} item(s) replaced",
    details: "Details",
    notes: "Notes",
    notesSaved: "Notes saved",
    triggerTitle: "Trigger words (checked = emitted)",
    recommended: "Recommended weight",
    recommendedSaved: "Recommended weight saved",
    openCivitai: "Open on Civitai",
    fillInfo: "Fill metadata",
    filling: "Filling {done}/{total}",
    fillDone: "Done: {ok} filled, {skip} skipped",
    fillStopped: "Paused: {error} ({left} left)",
    noMissingMeta: "Nothing to fill",
    setWeightDone: "Weight set for {n} item(s)",
    duplicateDone: "Duplicated {n} item(s)",
    delDone: "Deleted {n} item(s)",
    recipeCreated: "Recipe “{name}” saved",
    exportRecipes: "Export recipes",
    importRecipes: "Import recipes",
    exportDone: "Exported {n} recipe(s)",
    exportEmpty: "No recipes to export",
    importDone: "Import done: {n} added, {m} duplicate(s) skipped",
    importBad: "This is not a recipe file",
    importFailed: "Import failed: {msg}",
    addedToRecipe: "{n} item(s) added to recipe “{name}”",
    applyRecipe: "Apply to node",
    replaceRecipe: "Replace node list",
    expand: "Expand",
    collapse: "Collapse",
    recipeAddCurrent: "Add to recipe",
    choosePanel: "Choose target panel",
    panelOption: "Panel #{id} · {n} item(s)",
  },
};

function language() {
  const locale = app.ui?.settings?.getSettingValue?.("Comfy.Locale")
    ?? globalThis.navigator?.language
    ?? "en";
  return String(locale).toLowerCase().startsWith("zh") ? "zh" : "en";
}

function strings() {
  return TEXT[language()];
}

function fmt(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    values && key in values ? String(values[key]) : match);
}

const STYLE = `
.ll-mask {
  position: fixed; inset: 0; z-index: 99990;
  display: none; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, .65); backdrop-filter: blur(2px);
}
.ll-mask.is-open { display: flex; }
.ll-dialog {
  width: min(1240px, 97vw); height: min(840px, 93vh);
  display: flex; flex-direction: column; gap: 10px;
  padding: 12px 14px; box-sizing: border-box;
  background: var(--comfy-menu-bg, #1c1c1c);
  border: 1px solid var(--border-color, #3a3a3a); border-radius: 12px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, .6);
  color: var(--input-text, #e6e6e6);
  font: 13px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
  overflow: hidden;
}
.ll-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ll-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.ll-head-actions { display: flex; align-items: center; gap: 4px; }
.ll-icon {
  width: 28px; height: 28px; border-radius: 6px; cursor: pointer;
  background: transparent; color: inherit; border: 1px solid transparent;
  font-size: 16px; line-height: 1;
}
.ll-icon:hover { border-color: #555; background: #ffffff10; }
.ll-btn {
  padding: 6px 10px; border-radius: 7px; cursor: pointer; white-space: nowrap;
  background: var(--comfy-input-bg, #2a2a2a); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d);
}
.ll-btn:hover:not(:disabled) { border-color: #5b9dff; color: #fff; }
.ll-btn:disabled { opacity: .45; cursor: default; }
.ll-primary {
  padding: 7px 16px; border-radius: 7px; cursor: pointer; font-weight: 600;
  background: #2f6fdd; color: #fff; border: 1px solid #2f6fdd;
}
.ll-primary:hover:not(:disabled) { background: #3b7be8; }
.ll-primary:disabled { opacity: .45; cursor: default; }
.ll-body { flex: 1 1 auto; display: flex; gap: 12px; min-height: 0; }
.ll-col-tree {
  width: 250px; flex: 0 0 250px; min-height: 0; display: flex; flex-direction: column; gap: 8px;
  border-right: 1px solid #ffffff12; padding-right: 10px;
}
.ll-tree-wrap { flex: 1 1 48%; min-height: 0; overflow-y: auto; }
.ll-presets-section {
  flex: 1 1 52%; min-height: 0; display: flex; flex-direction: column; gap: 5px;
  border-top: 1px solid #ffffff12; padding-top: 8px;
}
.ll-col-main { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.ll-col-detail {
  width: 330px; flex: 0 0 330px; min-height: 0; display: flex; flex-direction: column; gap: 8px;
  border-left: 1px solid #ffffff12; padding-left: 12px; overflow: hidden;
}
.ll-detail-body {
  flex: 1 1 auto; min-height: 0; overflow-y: auto;
  display: flex; flex-direction: column; gap: 8px;
}
.ll-detail-bar {
  flex: 0 0 auto; display: flex; flex-direction: column; gap: 6px;
  padding-top: 8px; border-top: 1px solid #ffffff12;
}
.ll-detail-bar .ll-primary { width: 100%; padding: 9px 12px; font-size: 13px; }
.ll-detail-preview {
  width: 100%; max-height: 220px; object-fit: contain; border-radius: 8px; background: #111;
}
.ll-detail-title { font-size: 13px; font-weight: 600; color: #e6e6e6; word-break: break-all; }
.ll-detail-facts { display: flex; flex-direction: column; gap: 3px; font-size: 11px; opacity: .75; word-break: break-all; }
.ll-detail-triggers { display: flex; flex-wrap: wrap; gap: 4px; }
.ll-detail-chip {
  font-size: 10px; padding: 1px 6px; border-radius: 4px;
  background: #8a5bd044; color: #e6d6ff;
}
.ll-detail-block {
  font-size: 12px; line-height: 1.55; white-space: pre-wrap; word-break: break-word;
  background: #ffffff08; border-radius: 7px; padding: 7px 9px; color: #d6d6d6;
}
.ll-detail-block.is-empty { opacity: .45; font-style: italic; }
.ll-detail-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.ll-detail-actions .ll-btn { padding: 4px 8px; font-size: 11px; }
.ll-detail-list { display: flex; flex-direction: column; gap: 3px; }
.ll-detail-row { display: flex; gap: 8px; font-size: 11px; color: #c8c8c8; }
.ll-detail-row.is-off { opacity: .45; }
.ll-detail-row-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-detail-row-weight { flex: 0 0 auto; opacity: .7; font-variant-numeric: tabular-nums; }
.ll-label { font-size: 11px; text-transform: uppercase; letter-spacing: .6px; opacity: .45; }
.ll-tree-item {
  display: flex; align-items: center; gap: 5px; padding: 4px 6px;
  border-radius: 6px; cursor: pointer; color: #cfcfcf; font-size: 12px; user-select: none;
}
.ll-tree-item:hover { background: #ffffff10; color: #fff; }
.ll-tree-item.is-active { background: #2f6fdd33; color: #fff; }
.ll-tree-arrow { width: 12px; flex: 0 0 12px; text-align: center; opacity: .7; font-size: 10px; }
.ll-tree-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-tree-count { font-size: 10px; opacity: .5; font-variant-numeric: tabular-nums; }
.ll-search {
  padding: 6px 10px; border-radius: 7px; flex: 1 1 auto; min-width: 80px;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d); outline: none;
}
.ll-search-row { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.ll-toolbar-btn {
  width: 32px; flex: 0 0 32px; padding: 6px 0; text-align: center;
  display: inline-flex; align-items: center; justify-content: center;
}
.ll-sort {
  flex: 0 0 auto; padding: 6px 8px; border-radius: 7px; cursor: pointer;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d); outline: none; font-size: 12px;
}
.ll-sort option { background: #262626; color: #e6e6e6; }
.ll-grid {
  flex: 1 1 auto; min-height: 0; overflow-y: auto;
  display: grid; align-content: start; gap: 8px;
  grid-template-columns: repeat(auto-fill, minmax(128px, 1fr));
}
.ll-grid.is-masonry { display: block; column-width: 128px; column-gap: 8px; }
.ll-grid.is-masonry .ll-card {
  display: inline-block; width: 100%; margin: 0 0 8px; break-inside: avoid;
}
.ll-grid.is-masonry .ll-card-img { aspect-ratio: auto; height: auto; }
.ll-grid.is-masonry .ll-card.is-broken::before { aspect-ratio: 1 / 1; }
.ll-card {
  position: relative; padding: 3px; border-radius: 8px; cursor: pointer;
  border: 2px solid transparent; background: #ffffff05;
}
.ll-card:hover { border-color: #5b9dff66; }
.ll-card.is-selected { border-color: #ff9b5b; box-shadow: 0 0 0 2px #ff9b5b44; }
.ll-card-img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 6px; display: block; background: #141414; }
.ll-card.is-broken .ll-card-img { display: none; }
.ll-card.is-broken::before {
  content: "LoRA"; display: flex; align-items: center; justify-content: center;
  aspect-ratio: 1 / 1; border-radius: 6px; background: #1a1a1a; color: #666; font-size: 12px;
}
.ll-card-name {
  padding-top: 3px; font-size: 11px; color: #c8c8c8;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ll-card-badges { display: flex; gap: 4px; padding-top: 2px; }
.ll-badge { font-size: 9px; padding: 0 4px; border-radius: 3px; background: #2f6fdd55; color: #cfe0ff; }
.ll-badge.is-trigger { background: #8a5bd055; color: #e6d6ff; }
.ll-fetch {
  position: absolute; top: 6px; right: 6px; width: 22px; height: 22px;
  border-radius: 5px; border: 1px solid #ffffff22; background: #00000099;
  color: #cfe0ff; font-size: 12px; cursor: pointer; opacity: 0; transition: opacity .12s;
}
.ll-card:hover .ll-fetch { opacity: 1; }
.ll-fetch:hover { background: #2f6fdd; color: #fff; }
.ll-preset {
  display: flex; flex-direction: column; gap: 4px; padding: 6px 8px;
  border-radius: 7px; background: #ffffff08; cursor: pointer; user-select: none;
}
.ll-preset:hover { background: #ffffff14; }
.ll-preset.is-selected { background: #2f6fdd22; outline: 1px solid #5b9dff55; }
.ll-preset-head { display: flex; align-items: center; gap: 6px; }
.ll-preset-actions { display: flex; gap: 6px; padding-top: 2px; flex-wrap: wrap; }
.ll-preset-actions .ll-btn { flex: 1 1 0; padding: 4px 6px; font-size: 11px; }
.ll-preset-row-del {
  flex: 0 0 16px; width: 16px; height: 16px; border: none; border-radius: 3px;
  background: transparent; color: #ff9b9b; cursor: pointer; font-size: 12px; line-height: 1;
  opacity: .55;
}
.ll-preset-row-del:hover { opacity: 1; background: #ffffff14; }
.ll-preset-folder { font-size: 11px; opacity: .55; padding: 0 2px 2px; }
.ll-folder-head {
  display: flex; align-items: center; gap: 5px; padding: 4px 6px;
  border-radius: 6px; cursor: pointer; user-select: none; color: #cfcfcf; font-size: 12px;
}
.ll-folder-head:hover { background: #ffffff10; }
.ll-folder-head.is-active { background: #2f6fdd2e; color: #fff; }
.ll-folder-arrow { width: 10px; flex: 0 0 10px; text-align: center; font-size: 10px; opacity: .7; }
.ll-folder-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-folder-count { font-size: 10px; opacity: .5; }
.ll-folder-del {
  flex: 0 0 16px; width: 16px; height: 16px; border: none; border-radius: 3px;
  background: transparent; color: #ff9b9b; cursor: pointer; font-size: 12px; line-height: 1;
  opacity: .5;
}
.ll-folder-del:hover { opacity: 1; background: #ffffff14; }
.ll-folder-head.is-drop { background: #2f6fdd66; outline: 1px dashed #5b9dff; }
.ll-preset-list.is-drop-root { outline: 1px dashed #5b9dff55; outline-offset: -2px; }
.ll-preset[draggable="true"] { cursor: grab; }
.ll-row-thumb-fallback {
  display: flex; align-items: center; justify-content: center;
  color: #777; font-size: 12px; border-radius: 5px; background: #1a1a1a;
}
.ll-preset-name { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-preset-count { font-size: 10px; opacity: .55; }
.ll-preset-del {
  width: 18px; height: 18px; border-radius: 4px; border: none; cursor: pointer;
  background: transparent; color: #ff9b9b; opacity: 0; font-size: 13px; line-height: 1;
}
.ll-preset:hover .ll-preset-del { opacity: 1; }
.ll-preset-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }.ll-empty { padding: 28px 10px; text-align: center; opacity: .5; grid-column: 1 / -1; }
.ll-foot { display: flex; align-items: center; gap: 8px; border-top: 1px solid #ffffff12; padding-top: 9px; }
.ll-foot .ll-spacer { flex: 1 1 auto; }
.ll-count { font-size: 12px; opacity: .6; font-variant-numeric: tabular-nums; }
.ll-rows { display: flex; flex-direction: column; gap: 4px; padding: 2px 0; }
.ll-row {
  display: flex; align-items: center; gap: 6px; padding: 3px 4px;
  border-radius: 6px; background: #ffffff07; min-height: 38px; box-sizing: border-box;
}
.ll-row.is-off { opacity: .45; }
.ll-row-thumb { width: 34px; height: 34px; border-radius: 5px; object-fit: cover; background: #171717; flex: 0 0 34px; }
.ll-row-name {
  flex: 1 1 auto; min-width: 0; font-size: 11px; color: #d6d6d6;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.ll-row-weight { flex: 0 0 92px; width: 92px; cursor: pointer; accent-color: #5b9dff; }
.ll-row-num {
  flex: 0 0 48px; width: 48px; padding: 2px 4px; border-radius: 4px; text-align: center;
  background: var(--comfy-input-bg, #262626); color: inherit; font-size: 11px;
  border: 1px solid var(--border-color, #3d3d3d); outline: none;
}
.ll-row-toggle { flex: 0 0 auto; cursor: pointer; accent-color: #5b9dff; }
.ll-row-del {
  flex: 0 0 20px; width: 20px; height: 20px; border-radius: 4px; border: none;
  background: transparent; color: #ff9b9b; cursor: pointer; font-size: 13px; line-height: 1;
}
.ll-row-del:hover { background: #ffffff14; }
.ll-row-empty { font-size: 11px; opacity: .5; padding: 8px 4px; }
.ll-modal-mask {
  position: fixed; inset: 0; z-index: 100010; display: flex;
  align-items: center; justify-content: center; background: rgba(0, 0, 0, .55);
}
.ll-modal {
  width: min(420px, 92vw); padding: 14px 16px; border-radius: 10px;
  background: var(--comfy-menu-bg, #1e1e1e); border: 1px solid #3a3a3a;
  color: var(--input-text, #e6e6e6); font: 13px/1.5 system-ui, sans-serif;
  display: flex; flex-direction: column; gap: 10px;
}
.ll-modal input {
  padding: 7px 9px; border-radius: 7px; outline: none;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d);
}
.ll-modal-actions { display: flex; justify-content: flex-end; gap: 8px; }
.ll-scan-list {
  max-height: 52vh; overflow-y: auto; display: flex; flex-direction: column; gap: 6px;
}
.ll-scan-row {
  display: flex; align-items: center; gap: 8px; padding: 6px 8px;
  border-radius: 6px; background: #ffffff08;
}
.ll-scan-node { font-size: 11px; opacity: .55; flex: 0 0 auto; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-scan-name { flex: 1 1 auto; font-size: 12px; color: #ffb3b3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-scan-cand { font-size: 11px; opacity: .8; flex: 0 0 auto; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-scan-empty { opacity: .6; padding: 16px; text-align: center; }
.ll-rows-toolbar {
  display: flex; align-items: center; gap: 6px; padding: 1px 2px 4px;
  font-size: 11px; color: #9a9a9a;
}
.ll-rows-toolbar .ll-spacer { flex: 1 1 auto; }
.ll-tool-btn {
  padding: 2px 8px; border-radius: 5px; cursor: pointer; font-size: 11px;
  background: #ffffff0d; color: #cfe0ff; border: 1px solid #ffffff1f;
}
.ll-tool-btn:hover { border-color: #5b9dff; color: #fff; }
.ll-row.is-selected { outline: 1px solid #ff9b5b; background: #ff9b5b14; }
.ll-row.is-drop-before { box-shadow: 0 -2px 0 #5b9dff; }
.ll-row.is-drop-after { box-shadow: 0 2px 0 #5b9dff; }
.ll-row-badge {
  flex: 0 0 auto; padding: 0 5px; height: 18px; line-height: 17px; border-radius: 4px;
  font-size: 10px; cursor: pointer; background: #8a5bd044; color: #e6d6ff;
  border: 1px solid #8a5bd066;
}
.ll-row-badge:hover { background: #8a5bd0; color: #fff; }
.ll-row-more {
  flex: 0 0 20px; width: 20px; height: 20px; border-radius: 4px; border: none;
  background: transparent; color: #9a9a9a; cursor: pointer; font-size: 12px; line-height: 1;
}
.ll-row-more:hover { background: #ffffff14; color: #fff; }
.ll-dropzone {
  padding: 8px; border: 1px dashed #ffffff1f; border-radius: 6px;
  text-align: center; font-size: 10px; color: #7a7a7a; margin-top: 4px;
}
.ll-dropzone.is-over { border-color: #5b9dff; color: #cfe0ff; }
.ll-menu {
  position: fixed; z-index: 100020; min-width: 150px; padding: 5px;
  border-radius: 8px; background: var(--comfy-menu-bg, #222); border: 1px solid #3d3d3d;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .5); font: 12px/1.5 system-ui, sans-serif;
}
.ll-menu-title { padding: 3px 8px 5px; font-size: 10px; opacity: .5; }
.ll-menu-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 5px 8px; border-radius: 5px; cursor: pointer; color: #ddd;
}
.ll-menu-item:hover { background: #2f6fdd44; color: #fff; }
.ll-menu-item.is-danger { color: #ffb3b3; }
.ll-menu-item.is-danger:hover { background: #a33a3a55; }
.ll-menu-sep { height: 1px; margin: 4px 6px; background: #ffffff14; }
.ll-menu-sub { font-size: 10px; opacity: .5; }
.ll-modal textarea {
  min-height: 76px; resize: vertical; padding: 7px 9px; border-radius: 7px;
  background: var(--comfy-input-bg, #262626); color: inherit;
  border: 1px solid var(--border-color, #3d3d3d); outline: none; font: 12px/1.5 system-ui, sans-serif;
}
.ll-trigger-list {
  max-height: 180px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px;
  background: #ffffff08; border-radius: 7px; padding: 6px 8px;
}
.ll-trigger-item { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.ll-trigger-item input { accent-color: #5b9dff; }
.ll-popup-facts { display: flex; flex-direction: column; gap: 3px; font-size: 11px; opacity: .75; }
.ll-popup-row { display: flex; gap: 8px; align-items: center; }
.ll-popup-row .ll-label { margin: 0; }
.ll-badge-ignored { font-size: 9px; padding: 0 4px; border-radius: 3px; background: #a33a3a55; color: #ffc9c9; }
.ll-row.is-missing { background: #ff9b5b12; }
.ll-row.is-missing .ll-row-name { color: #ffb27a; }
.ll-row-find {
  flex: 0 0 auto; padding: 0 6px; height: 20px; border-radius: 4px; cursor: pointer;
  font-size: 10px; background: #ff9b5b2a; color: #ffcfae; border: 1px solid #ff9b5b66;
}
.ll-row-find:hover { background: #ff9b5b; color: #241505; }
.ll-find { display: flex; flex-direction: column; gap: 8px; max-height: 56vh; overflow-y: auto; }
.ll-find-hint, .ll-find-exact, .ll-find-empty, .ll-find-loading { font-size: 11px; opacity: .7; line-height: 1.5; }
.ll-find-exact { color: #8fe08f; opacity: 1; }
.ll-find-list { display: flex; flex-direction: column; gap: 6px; }
.ll-find-row {
  display: flex; align-items: center; gap: 8px; padding: 6px; border-radius: 7px;
  background: #ffffff08; border: 1px solid transparent;
}
.ll-find-row.is-exact { border-color: #4f9d4f66; background: #4f9d4f14; }
.ll-find-thumb { width: 44px; height: 44px; border-radius: 6px; object-fit: cover; background: #171717; flex: 0 0 44px; }
.ll-find-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.ll-find-name { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-find-sub, .ll-find-file { font-size: 10px; opacity: .6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-find-score { flex: 0 0 auto; font-size: 11px; color: #cfe0ff; font-variant-numeric: tabular-nums; }
.ll-find-open { flex: 0 0 auto; text-decoration: none; }
.ll-find-search { font-size: 11px; color: #8ab4ff; text-decoration: underline; align-self: flex-start; }
`;

function installStyle() {
  if (document.getElementById("ll-panel-style")) return;
  const style = document.createElement("style");
  style.id = "ll-panel-style";
  style.textContent = STYLE;
  document.head.appendChild(style);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function toast(message, success = false) {
  const element = el("div", null, String(message));
  Object.assign(element.style, {
    position: "fixed", right: "22px", bottom: "22px", zIndex: "100000",
    maxWidth: "460px", padding: "10px 14px", borderRadius: "7px",
    color: "#fff", background: success ? "#207a45" : "#823b34",
    boxShadow: "0 7px 24px rgba(0,0,0,.4)", font: "13px/1.45 sans-serif",
    whiteSpace: "pre-wrap",
  });
  document.body.appendChild(element);
  setTimeout(() => element.remove(), 3200);
}

function imageUrl(route) {
  try {
    if (typeof api.apiURL === "function") return api.apiURL(route);
  } catch (error) {
    /* 旧前端没有 apiURL 时退回原路径 */
  }
  return route;
}

function thumbUrl(entry) {
  const version = Math.round(Number(entry?.mtime || 0));
  return imageUrl(
    `/liyue_lora/thumb?path=${encodeURIComponent(entry?.name || "")}&v=${version}`
  );
}

async function getJson(url) {
  const response = await api.fetchApi(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error || `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function postJson(url, payload) {
  const response = await api.fetchApi(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

// ---------------------------------------------------------------------------
// 小对话框
// ---------------------------------------------------------------------------
function openModal({ title, body, confirmText, onConfirm, danger }) {
  const text = strings();
  const mask = el("div", "ll-modal-mask");
  const dialog = el("div", "ll-modal");
  dialog.append(el("div", null, title));
  if (body) dialog.append(body);
  const actions = el("div", "ll-modal-actions");
  const cancel = el("button", "ll-btn", text.cancel);
  cancel.type = "button";
  const confirm = el("button", "ll-primary", confirmText || text.save);
  confirm.type = "button";
  if (danger) {
    confirm.style.background = "#a33";
    confirm.style.borderColor = "#a33";
  }
  actions.append(cancel, confirm);
  dialog.append(actions);
  mask.append(dialog);
  document.body.append(mask);

  const close = () => {
    document.removeEventListener("keydown", onKey, true);
    mask.remove();
  };
  const onKey = event => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  };
  cancel.onclick = close;
  mask.addEventListener("mousedown", event => {
    if (event.target === mask) close();
  });
  confirm.onclick = async () => {
    const result = onConfirm?.();
    if (result === false) return;
    await result;
    close();
  };
  document.addEventListener("keydown", onKey, true);
  return { close, dialog, mask };
}

function askName({ title, value = "", onConfirm }) {
  const input = el("input");
  input.type = "text";
  input.value = value;
  input.placeholder = strings().promptName;
  const modal = openModal({
    title,
    body: input,
    onConfirm: async () => {
      const name = input.value.trim();
      if (!name) {
        toast(strings().badName);
        return false;
      }
      await onConfirm(name);
    },
  });
  setTimeout(() => {
    input.focus();
    input.select();
  }, 30);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      modal.dialog.querySelector(".ll-primary")?.click();
    }
  });
  return modal;
}

// ---------------------------------------------------------------------------
// 节点数据
// ---------------------------------------------------------------------------
function readRows(node) {
  try {
    const value = JSON.parse(node.__llRowsWidget?.value || "[]");
    if (!Array.isArray(value)) return [];
    return value
      .filter(row => row && typeof row.name === "string")
      .map(row => ({
        ...row,
        group: typeof row.group === "string" ? row.group : "",
        disabledTriggers: Array.isArray(row.disabledTriggers) ? row.disabledTriggers : [],
      }));
  } catch (error) {
    return [];
  }
}

function writeRows(node, rows) {
  if (!node.__llRowsWidget) return;
  node.__llRowsWidget.value = JSON.stringify(rows);
  node.__llRender?.();
  node.setDirtyCanvas?.(true, true);
}

function roundWeight(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : 1;
}

async function fillTriggers(node, names) {
  for (const name of names) {
    try {
      const meta = await getJson(`/liyue_lora/meta?path=${encodeURIComponent(name)}`);
      node.__llMeta?.set(name, meta);
      const triggers = Array.isArray(meta.triggers) ? meta.triggers : [];
      if (!triggers.length) {
        node.__llRender?.();
        continue;
      }
      const rows = readRows(node);
      const row = rows.find(item => item.name === name);
      if (!row) continue;
      row.triggers = triggers;
      writeRows(node, rows);
    } catch (error) {
      /* 没有元数据时保持原样 */
    }
  }
}

function mergeRows(base, extra) {
  const merged = (base || []).map(row => ({ ...row }));
  for (const item of extra || []) {
    const found = merged.find(row => row.name === item.name);
    if (found) {
      found.strength_model = item.strength_model;
      found.strength_clip = item.strength_clip;
      found.enabled = item.enabled !== false;
    } else {
      merged.push({ ...item, group: "", disabledTriggers: item.disabledTriggers || [] });
    }
  }
  return merged;
}

function addRows(node, items, { replace = false, group = "" } = {}) {
  if (!node) return 0;
  const rows = replace ? [] : readRows(node);
  const fresh = [];
  for (const item of items || []) {
    const name = String(item?.name || "").replace(/\\/g, "/").trim();
    if (!name) continue;
    const strength = roundWeight(item.strength_model ?? item.strength ?? 1);
    const clip = roundWeight(item.strength_clip ?? strength);
    const rowGroup = typeof item.group === "string" ? item.group : group;
    const existing = rows.find(row => row.name === name);
    if (existing) {
      existing.strength_model = strength;
      existing.strength_clip = clip;
      existing.enabled = true;
      if (rowGroup) existing.group = rowGroup;
      if (Array.isArray(item.triggers) && item.triggers.length) {
        existing.triggers = item.triggers;
      }
      continue;
    }
    rows.push({
      name,
      strength_model: strength,
      strength_clip: clip,
      enabled: item.enabled !== false,
      triggers: Array.isArray(item.triggers) ? item.triggers : [],
      group: rowGroup,
      disabledTriggers: Array.isArray(item.disabledTriggers) ? item.disabledTriggers : [],
    });
    fresh.push(name);
  }
  writeRows(node, rows);
  if (fresh.length) void fillTriggers(node, fresh);
  return fresh.length;
}

function installedPanels() {
  const found = [];
  for (const node of app.graph?._nodes || []) {
    if (node.comfyClass === NODE_NAME || node.type === NODE_NAME) found.push(node);
  }
  return found;
}

function findTargetPanel() {
  const selected = Object.values(app.canvas?.selected_nodes || {});
  for (const node of selected) {
    if (node.comfyClass === NODE_NAME || node.type === NODE_NAME) return node;
  }
  const panels = installedPanels();
  if (panels.length) return panels[0];
  return null;
}

function ensurePanelNode() {
  const existing = findTargetPanel();
  if (existing) return existing;
  const created = globalThis.LiteGraph?.createNode?.(NODE_NAME);
  if (!created) return null;
  created.pos = [120, 160];
  app.graph.add(created);
  app.canvas?.setDirty?.(true, true);
  toast(strings().createOne, true);
  return created;
}

// ---------------------------------------------------------------------------
// 节点内 LoRA 列表
// ---------------------------------------------------------------------------
let ROW_MENU = null;

function rowMeta(node, name) {
  return node.__llMeta?.get(name) || null;
}

async function loadRowMeta(node, name) {
  if (!node.__llMeta) node.__llMeta = new Map();
  if (!node.__llMetaPending) node.__llMetaPending = new Set();
  if (node.__llMeta.has(name) || node.__llMetaPending.has(name)) return;
  node.__llMetaPending.add(name);
  try {
    const meta = await getJson(`/liyue_lora/meta?path=${encodeURIComponent(name)}`);
    node.__llMeta.set(name, meta);
  } catch (error) {
    node.__llMeta.set(name, {});
  } finally {
    node.__llMetaPending.delete(name);
    node.__llRender?.();
  }
}

function recommendedLabel(meta) {
  if (!meta) return "";
  if (meta.recommended_weight_text) return String(meta.recommended_weight_text);
  if (meta.recommended_weight !== null && meta.recommended_weight !== undefined) {
    return String(Number(meta.recommended_weight));
  }
  return "";
}

function numericRecommended(meta) {
  if (!meta) return null;
  if (meta.recommended_weight !== null && meta.recommended_weight !== undefined) {
    const value = Number(meta.recommended_weight);
    if (Number.isFinite(value)) return value;
  }
  const text = String(meta.recommended_weight_text || "");
  const match = text.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function askValue({ title, value = "", placeholder = "", onConfirm }) {
  const input = el("input");
  input.type = "text";
  input.value = value;
  input.placeholder = placeholder;
  const modal = openModal({
    title,
    body: input,
    onConfirm: async () => {
      const text = input.value.trim();
      if (!text) {
        toast(strings().badName);
        return false;
      }
      await onConfirm(text);
    },
  });
  setTimeout(() => {
    input.focus();
    input.select();
  }, 30);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      modal.dialog.querySelector(".ll-primary")?.click();
    }
  });
  return modal;
}

function closeRowMenu() {
  ROW_MENU?.remove();
  ROW_MENU = null;
}

function openRowMenu(node, event, indices) {
  closeRowMenu();
  const text = strings();
  const menu = el("div", "ll-menu");
  const rows = readRows(node);
  const picked = indices.filter(index => rows[index]);
  if (!picked.length) return;

  const addItem = (label, action, { danger = false, sub = "" } = {}) => {
    const item = el("div", `ll-menu-item${danger ? " is-danger" : ""}`);
    item.append(el("span", null, label));
    if (sub) item.append(el("span", "ll-menu-sub", sub));
    item.addEventListener("click", () => {
      closeRowMenu();
      action();
    });
    menu.append(item);
    return item;
  };

  menu.append(el("div", "ll-menu-title", fmt(text.selectedN, { n: picked.length })));
  addItem(text.replaceLora, () => openLibrary(node, { replace: picked }));
  addItem(text.duplicate, () => {
    const rowsNow = readRows(node);
    const copies = picked.map(index => ({ ...rowsNow[index] }));
    const last = Math.max(...picked);
    rowsNow.splice(last + 1, 0, ...copies);
    node.__llSelected?.clear();
    writeRows(node, rowsNow);
    toast(fmt(text.duplicateDone, { n: copies.length }), true);
  });
  menu.append(el("div", "ll-menu-sep"));
  addItem(text.toNewGroup, () => {
    askName({
      title: text.recipeName,
      onConfirm: async name => {
        const rowsNow = readRows(node);
        const items = picked.map(index => rowsNow[index]).filter(Boolean);
        if (!items.length) return;
        try {
          await postJson("/liyue_lora/preset_save", { name, rows: items });
          toast(fmt(text.recipeCreated, { name }), true);
        } catch (error) {
          toast(error?.message || error);
        }
      },
    });
  });
  addItem(text.moveToGroup, () => {
    void (async () => {
      let presets = [];
      try {
        presets = (await getJson("/liyue_lora/presets")).presets || [];
      } catch (error) {
        toast(error?.message || error);
        return;
      }
      if (!presets.length) {
        toast(text.presetEmpty);
        return;
      }
      const body = el("div");
      body.style.display = "grid";
      body.style.gap = "5px";
      let modal = null;
      for (const preset of presets) {
        const button = el("button", "ll-btn",
          `${preset.name} · ${fmt(text.presetRows, { n: preset.rows.length })}`);
        button.type = "button";
        button.addEventListener("click", async () => {
          const rowsNow = readRows(node);
          const items = picked.map(index => rowsNow[index]).filter(Boolean);
          const merged = mergeRows(preset.rows, items);
          try {
            await postJson("/liyue_lora/preset_save", { name: preset.name, rows: merged });
            modal?.close();
            toast(fmt(text.addedToRecipe, { n: items.length, name: preset.name }), true);
          } catch (error) {
            toast(error?.message || error);
          }
        });
        body.append(button);
      }
      modal = openModal({ title: text.moveToGroup, body, confirmText: text.close, onConfirm: async () => {} });
    })();
  });
  menu.append(el("div", "ll-menu-sep"));
  addItem(text.enable, () => {
    const rowsNow = readRows(node);
    picked.forEach(index => {
      if (rowsNow[index]) rowsNow[index].enabled = true;
    });
    writeRows(node, rowsNow);
  });
  addItem(text.disable, () => {
    const rowsNow = readRows(node);
    picked.forEach(index => {
      if (rowsNow[index]) rowsNow[index].enabled = false;
    });
    writeRows(node, rowsNow);
  });
  addItem(text.setWeight, () => {
    askValue({
      title: text.weightPrompt,
      placeholder: "0.8",
      onConfirm: async value => {
        const strength = roundWeight(value);
        const rowsNow = readRows(node);
        picked.forEach(index => {
          if (!rowsNow[index]) return;
          rowsNow[index].strength_model = strength;
          rowsNow[index].strength_clip = strength;
        });
        writeRows(node, rowsNow);
        toast(fmt(text.setWeightDone, { n: picked.length }), true);
      },
    });
  });
  menu.append(el("div", "ll-menu-sep"));
  addItem(text.delete, () => {
    const rowsNow = readRows(node);
    const kept = rowsNow.filter((_, index) => !picked.includes(index));
    node.__llSelected?.clear();
    writeRows(node, kept);
    toast(fmt(text.delDone, { n: picked.length }), true);
  }, { danger: true });

  document.body.append(menu);
  const rect = menu.getBoundingClientRect();
  const pad = 8;
  menu.style.left = `${Math.max(pad, Math.min(event.clientX, window.innerWidth - rect.width - pad))}px`;
  menu.style.top = `${Math.max(pad, Math.min(event.clientY, window.innerHeight - rect.height - pad))}px`;
  ROW_MENU = menu;
  const close = current => {
    if (current.type === "mousedown" && menu.contains(current.target)) return;
    document.removeEventListener("mousedown", close, true);
    document.removeEventListener("keydown", onKey, true);
    closeRowMenu();
  };
  const onKey = current => {
    if (current.key === "Escape") {
      current.stopPropagation();
      close(current);
    }
  };
  setTimeout(() => {
    document.addEventListener("mousedown", close, true);
    document.addEventListener("keydown", onKey, true);
  }, 0);
}

function ensureRowExistence(node) {
  if (!node.__llExists) node.__llExists = new Map();
  if (!node.__llChecking) node.__llChecking = new Set();
  const pending = [];
  for (const row of readRows(node)) {
    if (!row.name || node.__llExists.has(row.name) || node.__llChecking.has(row.name)) continue;
    node.__llChecking.add(row.name);
    pending.push(row.name);
  }
  if (!pending.length) return;
  getJson(`/liyue_lora/exists?names=${encodeURIComponent(JSON.stringify(pending.slice(0, 200)))}`)
    .then(data => {
      for (const item of data.items || []) node.__llExists.set(item.name, !!item.exists);
      for (const name of pending) if (!node.__llExists.has(name)) node.__llExists.set(name, true);
    })
    .catch(() => {
      for (const name of pending) node.__llExists.set(name, true);
    })
    .finally(() => {
      for (const name of pending) node.__llChecking.delete(name);
      node.__llRender?.();
    });
}

async function openCivitaiFind(rawName) {
  const text = strings();
  const display = String(rawName).split("/").pop() || rawName;
  const body = el("div", "ll-find");
  body.append(el("div", "ll-find-loading", text.findLoading));
  const modal = openModal({
    title: fmt(text.findTitle, { name: display }),
    body,
    confirmText: text.close,
    onConfirm: async () => {},
  });
  modal.dialog.querySelector(".ll-primary").textContent = text.close;

  let data;
  try {
    data = await getJson(`/liyue_lora/civitai_search?q=${encodeURIComponent(rawName)}`);
  } catch (error) {
    body.replaceChildren(el("div", "ll-find-empty", fmt(text.findFail, { msg: error?.message || error })));
    return;
  }

  body.replaceChildren();
  if (data.exact) body.append(el("div", "ll-find-exact", text.findExact));
  body.append(el("div", "ll-find-hint", text.findHint));

  const results = Array.isArray(data.results) ? data.results : [];
  if (!results.length) {
    body.append(el("div", "ll-find-empty", fmt(text.findEmpty, { query: data.query || display })));
  } else {
    const list = el("div", "ll-find-list");
    for (const item of results) {
      const row = el("div", `ll-find-row${item.score >= 0.9 ? " is-exact" : ""}`);
      if (item.thumb) {
        const img = el("img", "ll-find-thumb");
        img.loading = "lazy";
        img.src = item.thumb;
        img.onerror = () => img.remove();
        row.append(img);
      }
      const info = el("div", "ll-find-info");
      info.append(el("div", "ll-find-name", item.name || "—"));
      const meta = [
        item.creator,
        item.base_model,
        item.downloads ? `${Number(item.downloads).toLocaleString()} ↓` : "",
      ].filter(Boolean).join(" · ");
      if (meta) info.append(el("div", "ll-find-sub", meta));
      if (item.file) info.append(el("div", "ll-find-file", item.file));
      row.append(info, el("div", "ll-find-score", `${Math.round((item.score || 0) * 100)}%`));
      const link = el("a", "ll-btn ll-find-open", text.openCivitai);
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      row.append(link);
      list.append(row);
    }
    body.append(list);
  }

  const search = el("a", "ll-find-search", text.searchSite);
  search.href = data.search_url || `https://civitai.com/search/models?query=${encodeURIComponent(display)}`;
  search.target = "_blank";
  search.rel = "noopener noreferrer";
  body.append(search);
}

function openRowDetails(node, index) {
  const rows = readRows(node);
  const row = rows[index];
  if (!row) return;
  const text = strings();
  const body = el("div");
  body.style.display = "flex";
  body.style.flexDirection = "column";
  body.style.gap = "8px";

  const facts = el("div", "ll-popup-facts");
  const meta = rowMeta(node, row.name);
  if (meta) {
    facts.append(el("div", null, meta.model_name || row.name));
    if (meta.base_model) facts.append(el("div", null, language() === "zh" ? `底模：${meta.base_model}` : `Base model: ${meta.base_model}`));
    if (meta.civitai_url) {
      const link = el("button", "ll-btn", text.openCivitai);
      link.type = "button";
      link.style.alignSelf = "flex-start";
      link.addEventListener("click", () => window.open(meta.civitai_url, "_blank", "noopener"));
      facts.append(link);
    }
  } else {
    facts.append(el("div", null, row.name));
    void loadRowMeta(node, row.name);
  }
  body.append(facts);

  body.append(el("div", "ll-label", text.notes));
  const notes = el("textarea");
  notes.value = meta?.notes || "";
  notes.placeholder = text.notes;
  body.append(notes);

  body.append(el("div", "ll-label", text.recommended));
  const recommended = el("input");
  recommended.type = "text";
  recommended.placeholder = "0.8 / 0.5~1.5";
  recommended.value = recommendedLabel(meta);
  body.append(recommended);

  const triggers = Array.isArray(meta?.triggers) ? meta.triggers : (row.triggers || []);
  if (triggers.length) {
    body.append(el("div", "ll-label", text.triggerTitle));
    const list = el("div", "ll-trigger-list");
    for (const word of triggers) {
      const item = el("label", "ll-trigger-item");
      const box = el("input");
      box.type = "checkbox";
      box.checked = !(row.disabledTriggers || []).includes(word);
      box.addEventListener("change", () => {
        const rowsNow = readRows(node);
        const current = rowsNow[index];
        if (!current) return;
        const disabled = new Set(current.disabledTriggers || []);
        if (box.checked) disabled.delete(word);
        else disabled.add(word);
        current.disabledTriggers = Array.from(disabled);
        writeRows(node, rowsNow);
      });
      item.append(box, el("span", null, word));
      list.append(item);
    }
    body.append(list);
  }

  const modal = openModal({
    title: row.name.split("/").pop() || row.name,
    body,
    onConfirm: async () => {
      const payload = { path: row.name, notes: notes.value };
      const wanted = recommended.value.trim();
      if (wanted !== recommendedLabel(meta)) payload.recommended_weight = wanted;
      try {
        const data = await postJson("/liyue_lora/meta_save", payload);
        node.__llMeta?.set(row.name, data.meta || {});
        toast(text.notesSaved, true);
        node.__llRender?.();
      } catch (error) {
        toast(error?.message || error);
        return false;
      }
    },
  });
  modal.dialog.querySelector(".ll-primary").textContent = text.save;
}

function moveRows(node, indices, targetIndex, after, group) {
  const rows = readRows(node);
  const picked = indices.filter(index => rows[index]);
  if (!picked.length) return;
  const moving = picked.map(index => rows[index]);
  const target = targetIndex === null || targetIndex === undefined ? null : rows[targetIndex];
  const targetName = target ? target.name : null;
  const targetGroup = group !== undefined ? group : (target ? target.group : "");
  moving.forEach(row => { row.group = targetGroup; });
  const pickedSet = new Set(picked);
  const rest = rows.filter((_, index) => !pickedSet.has(index));
  let at = rest.length;
  if (targetName) {
    const found = rest.findIndex(row => row.name === targetName);
    if (found >= 0) at = found + (after ? 1 : 0);
  }
  rest.splice(at, 0, ...moving);
  node.__llSelected?.clear();
  writeRows(node, rest);
}

function installNode(node) {
  if (node._llInstalled) return;
  installStyle();

  const rowsWidget = node.widgets?.find(widget => widget.name === "rows");
  const groupsWidget = node.widgets?.find(widget => widget.name === "groups");
  if (!rowsWidget) return;
  node._llInstalled = true;
  node.__llRowsWidget = rowsWidget;
  node.__llGroupsWidget = groupsWidget || null;
  node.__llSelected = new Set();
  node.__llMeta = new Map();
  // 旧工作流没有 groups 字段，控件值可能是布尔或空值，这里统一成 JSON 数组
  if (groupsWidget) {
    const raw = groupsWidget.value;
    if (typeof raw !== "string" || !raw.trim().startsWith("[")) groupsWidget.value = "[]";
  }
  for (const widget of [rowsWidget, groupsWidget]) {
    if (!widget) continue;
    widget.computeSize = () => [0, -4];
    widget.draw = () => {};
    if (widget.inputEl) widget.inputEl.style.display = "none";
    if (widget.element) widget.element.style.display = "none";
  }

  const container = el("div", "ll-rows");
  container.style.width = "100%";
  container.style.boxSizing = "border-box";
  container.style.maxHeight = `${MAX_ROWS_HEIGHT + 60}px`;
  container.style.overflowY = "auto";

  function rowHeight() {
    const rows = readRows(node);
    return Math.min(MAX_ROWS_HEIGHT + 60, Math.max(84, 28 + rows.length * 44 + 8));
  }

  const domWidget = node.addDOMWidget?.("liyue_lora_rows", "div", container, {
    serialize: false,
    hideOnZoom: false,
  });
  if (domWidget) {
    domWidget.width = null;
    domWidget.computeSize = width => [width, rowHeight()];
  }

  function makeRow(row, index) {
    const line = el("div", "ll-row");
    const missing = node.__llExists?.get(row.name) === false;
    if (missing) line.classList.add("is-missing");
    if (row.enabled === false) line.classList.add("is-off");
    if (node.__llSelected.has(index)) line.classList.add("is-selected");
    line.draggable = true;

    line.addEventListener("dragstart", event => {
      if (!node.__llSelected.has(index)) {
        node.__llSelected.clear();
        node.__llSelected.add(index);
        node.__llRender?.();
      }
      node.__llDragIndices = Array.from(node.__llSelected);
      event.dataTransfer.setData("text/plain", String(index));
      event.dataTransfer.effectAllowed = "move";
    });
    line.addEventListener("dragover", event => {
      event.preventDefault();
      event.stopPropagation();
      const rect = line.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      line.classList.toggle("is-drop-after", after);
      line.classList.toggle("is-drop-before", !after);
    });
    line.addEventListener("dragleave", () => {
      line.classList.remove("is-drop-before", "is-drop-after");
    });
    line.addEventListener("drop", event => {
      event.preventDefault();
      event.stopPropagation();
      line.classList.remove("is-drop-before", "is-drop-after");
      const rect = line.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      const indices = node.__llDragIndices?.length ? node.__llDragIndices : [Number(event.dataTransfer.getData("text/plain"))];
      if (!indices.every(Number.isFinite)) return;
      moveRows(node, indices, index, after);
    });

    const thumb = el("img", "ll-row-thumb");
    thumb.loading = "lazy";
    thumb.src = thumbUrl({ name: row.name, mtime: 0 });
    thumb.onerror = () => {
      if (!thumb.dataset.retried) {
        thumb.dataset.retried = "1";
        thumb.src = thumbUrl({ name: row.name, mtime: Date.now() });
        return;
      }
      const initial = (row.name.split("/").pop() || "L").trim().charAt(0).toUpperCase() || "L";
      thumb.replaceWith(el("div", "ll-row-thumb ll-row-thumb-fallback", initial));
    };
    line.append(thumb);

    const meta = rowMeta(node, row.name);
    if (!meta) void loadRowMeta(node, row.name);

    const name = el("div", "ll-row-name", row.name.split("/").pop() || row.name);
    name.title = row.triggers?.length
      ? `${row.name}\n${row.triggers.join(", ")}`
      : row.name;
    line.append(name);

    const badgeText = recommendedLabel(meta);
    if (badgeText) {
      const badge = el("button", "ll-row-badge", badgeText);
      badge.type = "button";
      badge.title = strings().recommended;
      badge.addEventListener("click", event => {
        event.stopPropagation();
        const value = numericRecommended(meta);
        if (value === null) {
          openRowDetails(node, index);
          return;
        }
        const rowsNow = readRows(node);
        if (!rowsNow[index]) return;
        rowsNow[index].strength_model = value;
        rowsNow[index].strength_clip = value;
        writeRows(node, rowsNow);
      });
      line.append(badge);
    }

    if (missing) {
      const find = el("button", "ll-row-find", strings().find);
      find.type = "button";
      find.title = strings().find;
      find.addEventListener("pointerdown", event => event.stopPropagation());
      find.addEventListener("click", event => {
        event.stopPropagation();
        void openCivitaiFind(row.name);
      });
      line.append(find);
    }

    const slider = el("input", "ll-row-weight");
    slider.type = "range";
    slider.min = "-2";
    slider.max = "2";
    slider.step = "0.01";
    slider.value = String(row.strength_model ?? 1);

    const number = el("input", "ll-row-num");
    number.type = "number";
    number.step = "0.05";
    number.value = Number(row.strength_model ?? 1).toFixed(2);

    const syncWeight = value => {
      const rowsNow = readRows(node);
      if (!rowsNow[index]) return;
      const strength = roundWeight(value);
      rowsNow[index].strength_model = strength;
      rowsNow[index].strength_clip = strength;
      slider.value = String(strength);
      number.value = strength.toFixed(2);
      writeRows(node, rowsNow);
    };
    slider.addEventListener("pointerdown", event => event.stopPropagation());
    slider.addEventListener("click", event => event.stopPropagation());
    slider.addEventListener("input", () => {
      number.value = Number(slider.value).toFixed(2);
      const rowsNow = readRows(node);
      if (!rowsNow[index]) return;
      const strength = roundWeight(slider.value);
      rowsNow[index].strength_model = strength;
      rowsNow[index].strength_clip = strength;
      node.__llRowsWidget.value = JSON.stringify(rowsNow);
      node.setDirtyCanvas?.(true, true);
    });
    slider.addEventListener("change", () => syncWeight(slider.value));
    number.addEventListener("pointerdown", event => event.stopPropagation());
    number.addEventListener("change", () => syncWeight(number.value));
    line.append(slider, number);

    const toggle = el("input", "ll-row-toggle");
    toggle.type = "checkbox";
    toggle.checked = row.enabled !== false;
    toggle.title = row.enabled === false ? strings().missing : "";
    toggle.addEventListener("pointerdown", event => event.stopPropagation());
    toggle.addEventListener("click", event => event.stopPropagation());
    toggle.addEventListener("change", () => {
      const rowsNow = readRows(node);
      if (!rowsNow[index]) return;
      rowsNow[index].enabled = toggle.checked;
      writeRows(node, rowsNow);
    });
    line.append(toggle);

    const more = el("button", "ll-row-more", "⋯");
    more.type = "button";
    more.title = strings().details;
    more.addEventListener("pointerdown", event => event.stopPropagation());
    more.addEventListener("click", event => {
      event.stopPropagation();
      openRowDetails(node, index);
    });
    line.append(more);

    const remove = el("button", "ll-row-del", "×");
    remove.type = "button";
    remove.title = strings().delete;
    remove.addEventListener("pointerdown", event => event.stopPropagation());
    remove.addEventListener("click", event => {
      event.stopPropagation();
      const rowsNow = readRows(node);
      rowsNow.splice(index, 1);
      node.__llSelected.clear();
      writeRows(node, rowsNow);
    });
    line.append(remove);

    line.addEventListener("click", event => {
      if (event.target.closest("input,button")) return;
      if (event.shiftKey && node.__llLastIndex >= 0) {
        const start = Math.min(node.__llLastIndex, index);
        const end = Math.max(node.__llLastIndex, index);
        for (let i = start; i <= end; i += 1) node.__llSelected.add(i);
      } else if (event.ctrlKey || event.metaKey) {
        if (node.__llSelected.has(index)) node.__llSelected.delete(index);
        else node.__llSelected.add(index);
      } else if (node.__llSelected.size === 1 && node.__llSelected.has(index)) {
        node.__llSelected.clear();
      } else {
        node.__llSelected.clear();
        node.__llSelected.add(index);
      }
      node.__llLastIndex = index;
      node.__llRender?.();
      node.setDirtyCanvas?.(true, true);
    });
    line.addEventListener("contextmenu", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!node.__llSelected.has(index)) {
        node.__llSelected.clear();
        node.__llSelected.add(index);
        node.__llRender?.();
      }
      const indices = Array.from(node.__llSelected).sort((a, b) => a - b);
      openRowMenu(node, event, indices);
    });

    return line;
  }

  function render() {
    void ensureRowExistence(node);
    const rows = readRows(node);
    const previousScroll = container.scrollTop;
    container.replaceChildren();

    const toolbar = el("div", "ll-rows-toolbar");
    if (node.__llSelected.size) {
      toolbar.append(el("div", "ll-spacer"));
      toolbar.append(el("span", null, fmt(strings().selectedN, { n: node.__llSelected.size })));
      const batch = el("button", "ll-tool-btn", strings().batch);
      batch.type = "button";
      batch.addEventListener("click", event => {
        event.stopPropagation();
        const rect = batch.getBoundingClientRect();
        void openRowMenu(node, { clientX: rect.left, clientY: rect.bottom + 4 }, Array.from(node.__llSelected).sort((a, b) => a - b));
      });
      toolbar.append(batch);
    }
    toolbar.addEventListener("click", event => event.stopPropagation());
    container.append(toolbar);

    if (!rows.length) {
      container.append(el("div", "ll-row-empty", strings().emptyHint));
      grow();
      return;
    }

    const indexOf = new Map(rows.map((row, index) => [row.name + "#" + index, index]));
    rows.forEach((row, index) => container.append(makeRow(row, index)));

    if (node.__llSelected.size) {
      const valid = Array.from(node.__llSelected).filter(index => index < rows.length);
      node.__llSelected = new Set(valid);
    }
    requestAnimationFrame(() => {
      container.scrollTop = previousScroll;
    });
    grow();
  }

  function grow() {
    requestAnimationFrame(() => {
      try {
        const size = node.size || [0, 0];
        const width = Math.max(Number(size[0] || 0), 380);
        const computed = node.computeSize?.();
        const target = Math.max(160, Number(computed?.[1]) || rowHeight() + 130);
        let height = Number(size[1] || 0);
        if (height < target || height > target + 60) height = target;
        if (width !== Number(size[0] || 0) || height !== Number(size[1] || 0)) {
          node.setSize([width, height]);
        }
        const widget = node.widgets?.find(item => item.name === "liyue_lora_rows");
        if (widget) {
          widget.width = null;
          node.setDirtyCanvas?.(true, true);
        }
      } catch (error) {
        /* 布局失败时忽略 */
      }
    });
  }

  node.__llRender = render;

  const previousConfigure = node.onConfigure;
  node.onConfigure = function () {
    const result = previousConfigure?.apply(this, arguments);
    node.__llSelected?.clear();
    requestAnimationFrame(() => render());
    return result;
  };

  node.addWidget("button", strings().openLibrary, null, () => openLibrary(node), { serialize: false });
  render();
}

// ---------------------------------------------------------------------------
// 库面板
// ---------------------------------------------------------------------------
let PANEL = null;
let CURRENT_NODE = null;

function panelState() {
  return {
    folder: "",
    query: "",
    sort: "name",
    reverse: false,
    view: "grid",
    items: [],
    selected: new Set(),
    lastIndex: -1,
    presets: [],
    expanded: new Set(),
    selectedPreset: null,
    folders: [],
    currentFolder: "",
    collapsedFolders: new Set(),
    dragPreset: null,
    detail: null,
    expandedPreset: null,
  };
}

function ensurePanel() {
  if (PANEL) return PANEL;
  installStyle();
  const text = strings();
  const state = panelState();
  try {
    const savedView = localStorage.getItem("ll.panel.view");
    if (savedView === "masonry" || savedView === "grid") state.view = savedView;
    const savedSort = localStorage.getItem("ll.panel.sort");
    if (savedSort) state.sort = savedSort;
    state.reverse = localStorage.getItem("ll.panel.reverse") === "1";
  } catch (error) {
    /* 无痕模式等场景忽略 */
  }

  const mask = el("div", "ll-mask");
  const dialog = el("div", "ll-dialog");

  const head = el("div", "ll-head");
  head.append(el("h3", null, text.library));
  const actions = el("div", "ll-head-actions");
  const settingsButton = el("button", "ll-icon", "⚙");
  settingsButton.type = "button";
  settingsButton.title = text.settings;
  const fullscreenButton = el("button", "ll-icon", "⛶");
  fullscreenButton.type = "button";
  const closeButton = el("button", "ll-icon", "×");
  closeButton.type = "button";
  closeButton.title = text.close;
  actions.append(settingsButton, fullscreenButton, closeButton);
  head.append(actions);

  const body = el("div", "ll-body");

  const left = el("aside", "ll-col-tree");
  const treeWrap = el("div", "ll-tree-wrap");
  treeWrap.append(el("div", "ll-label", text.folders));
  const treeList = el("div");
  treeWrap.append(treeList);
  left.append(treeWrap);

  const main = el("div", "ll-col-main");
  const searchRow = el("div", "ll-search-row");
  const searchInput = el("input", "ll-search");
  searchInput.type = "search";
  searchInput.placeholder = text.search;
  const viewButton = el("button", "ll-btn ll-toolbar-btn");
  viewButton.type = "button";
  const sortSelect = el("select", "ll-sort");
  for (const [value, label] of [
    ["date", text.sortDate],
    ["name", text.sortName],
    ["size", text.sortSize],
    ["resolution", text.sortResolution],
  ]) {
    const option = el("option", null, label);
    option.value = value;
    sortSelect.append(option);
  }
  const orderButton = el("button", "ll-btn ll-toolbar-btn");
  orderButton.type = "button";
  searchRow.append(searchInput, viewButton, sortSelect, orderButton);
  const grid = el("div", "ll-grid");
  main.append(searchRow, grid);

  sortSelect.value = state.sort;

  function updateToolbar() {
    viewButton.textContent = state.view === "masonry" ? "▥" : "▦";
    viewButton.title = state.view === "masonry" ? text.viewMasonry : text.viewGrid;
    orderButton.textContent = state.reverse ? "↑" : "↓";
    orderButton.title = text.sortOrder;
  }

  viewButton.addEventListener("click", () => {
    state.view = state.view === "masonry" ? "grid" : "masonry";
    try {
      localStorage.setItem("ll.panel.view", state.view);
    } catch (error) {
      /* 忽略 */
    }
    updateToolbar();
    renderGrid();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    try {
      localStorage.setItem("ll.panel.sort", state.sort);
    } catch (error) {
      /* 忽略 */
    }
    void loadItems();
  });

  orderButton.addEventListener("click", () => {
    state.reverse = !state.reverse;
    try {
      localStorage.setItem("ll.panel.reverse", state.reverse ? "1" : "0");
    } catch (error) {
      /* 忽略 */
    }
    updateToolbar();
    void loadItems();
  });

  updateToolbar();

  const presetsSection = el("div", "ll-presets-section");
  const presetHead = el("div", "ll-head");
  presetHead.append(el("div", "ll-label", text.presets));
  const presetHeadActions = el("div", "ll-head-actions");
  const recipeImportButton = el("button", "ll-icon", "⇩");
  recipeImportButton.type = "button";
  recipeImportButton.title = text.importRecipes;
  const recipeExportButton = el("button", "ll-icon", "⇧");
  recipeExportButton.type = "button";
  recipeExportButton.title = text.exportRecipes;
  const folderAddButton = el("button", "ll-icon", "＋");
  folderAddButton.type = "button";
  folderAddButton.title = text.newFolder;
  const folderDeleteButton = el("button", "ll-icon", "×");
  folderDeleteButton.type = "button";
  folderDeleteButton.title = text.deleteFolder;
  presetHeadActions.append(
    recipeImportButton, recipeExportButton, folderAddButton, folderDeleteButton);
  presetHead.append(presetHeadActions);
  const folderLabel = el("div", "ll-preset-folder", fmt(text.saveTo, { name: text.rootFolder }));
  const presetList = el("div", "ll-preset-list");
  const presetHint = el("div", "ll-label", text.presetApply);
  const recipeFileInput = el("input");
  recipeFileInput.type = "file";
  recipeFileInput.accept = ".json,application/json";
  recipeFileInput.style.display = "none";
  presetsSection.append(presetHead, folderLabel, presetList, presetHint, recipeFileInput);
  left.append(presetsSection);

  recipeExportButton.addEventListener("click", async () => {
    try {
      const data = await getJson("/liyue_lora/presets");
      const presets = data.presets || [];
      if (!presets.length) {
        toast(text.exportEmpty);
        return;
      }
      const payload = {
        app: "liyue-tools-comfy",
        kind: "lora-recipes",
        version: 1,
        exported: new Date().toISOString(),
        folders: data.folders || [],
        presets,
      };
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = el("a");
      link.href = url;
      link.download = `liyue-recipes-${stamp}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(fmt(text.exportDone, { n: presets.length }), true);
    } catch (error) {
      toast(fmt(text.importFailed, { msg: error?.message || error }));
    }
  });

  recipeImportButton.addEventListener("click", () => recipeFileInput.click());
  recipeFileInput.addEventListener("change", async () => {
    const file = recipeFileInput.files?.[0];
    recipeFileInput.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const presets = Array.isArray(parsed) ? parsed : parsed?.presets;
      if (!Array.isArray(presets)) throw new Error(text.importBad);
      const data = await postJson("/liyue_lora/preset_import", {
        presets,
        folders: Array.isArray(parsed?.folders) ? parsed.folders : [],
      });
      state.presets = data.presets || [];
      state.folders = data.folders || [];
      renderPresets();
      toast(fmt(text.importDone, { n: data.added || 0, m: data.skipped || 0 }), true);
    } catch (error) {
      toast(fmt(text.importFailed, { msg: error?.message || error }));
    }
  });

  const detailColumn = el("aside", "ll-col-detail");
  detailColumn.append(el("div", "ll-label", text.detail));
  const detailBody = el("div", "ll-detail-body");
  const detailBar = el("div", "ll-detail-bar");
  const detailApply = el("button", "ll-primary", text.applyRecipe);
  detailApply.type = "button";
  detailApply.disabled = true;
  const detailReplace = el("button", "ll-primary", text.replaceRecipe);
  detailReplace.type = "button";
  detailReplace.disabled = true;
  detailBar.append(detailApply, detailReplace);
  detailColumn.append(detailBody, detailBar);

  function currentRecipe() {
    if (state.detail?.type !== "recipe") return null;
    return state.presets.find(item => item.name === state.detail.name) || null;
  }

  function updateDetailBar() {
    const preset = currentRecipe();
    detailApply.disabled = !preset;
    detailReplace.disabled = !preset;
  }

  detailApply.addEventListener("click", () => {
    const preset = currentRecipe();
    if (!preset) return;
    if (!CURRENT_NODE) {
      toast(text.noTarget);
      return;
    }
    applyPreset(preset, false);
  });

  detailReplace.addEventListener("click", () => {
    const preset = currentRecipe();
    if (!preset) return;
    if (!CURRENT_NODE) {
      toast(text.noTarget);
      return;
    }
    applyPreset(preset, true);
  });

  presetList.addEventListener("dragover", event => {
    if (!state.dragPreset) return;
    event.preventDefault();
    presetList.classList.add("is-drop-root");
  });
  presetList.addEventListener("dragleave", event => {
    if (event.target !== presetList) return;
    presetList.classList.remove("is-drop-root");
  });
  presetList.addEventListener("drop", event => {
    if (!state.dragPreset) return;
    event.preventDefault();
    presetList.classList.remove("is-drop-root");
    const name = state.dragPreset;
    state.dragPreset = null;
    void movePresetToFolder(name, "");
  });

  body.append(left, main, detailColumn);

  const foot = el("div", "ll-foot");
  const countLabel = el("span", "ll-count", "0");
  const spacer1 = el("div", "ll-spacer");
  const savePresetButton = el("button", "ll-btn", text.savePreset);
  savePresetButton.type = "button";
  const galleryButton = el("button", "ll-btn", text.fromGallery);
  galleryButton.type = "button";
  const scanButton = el("button", "ll-btn", text.scanMissing);
  scanButton.type = "button";
  const fillButton = el("button", "ll-btn", text.fillInfo);
  fillButton.type = "button";
  const refreshButton = el("button", "ll-btn", "↻");
  refreshButton.type = "button";
  refreshButton.title = text.refresh;
  const addButton = el("button", "ll-primary", text.add);
  addButton.type = "button";
  addButton.disabled = true;
  const recipeButton = el("button", "ll-primary", text.recipeAddCurrent);
  recipeButton.type = "button";
  recipeButton.disabled = true;
  foot.append(countLabel, spacer1, savePresetButton, galleryButton, fillButton,
    scanButton, refreshButton, recipeButton, addButton);

  dialog.append(head, body, foot);
  mask.append(dialog);
  document.body.append(mask);

  function setCount() {
    countLabel.textContent = fmt(text.addHint, { n: state.selected.size });
    addButton.textContent = state.picker ? text.replaceHint : text.add;
    addButton.disabled = state.selected.size === 0;
    recipeButton.disabled = !state.selectedPreset || state.selected.size === 0;
  }

  function cardFor(entry) {
    const card = el("div", "ll-card");
    card.dataset.name = entry.name;
    if (state.selected.has(entry.name)) card.classList.add("is-selected");
    const image = el("img", "ll-card-img");
    image.loading = "lazy";
    image.src = thumbUrl(entry);
    image.onerror = () => {
      if (!image.dataset.retried) {
        image.dataset.retried = "1";
        image.src = imageUrl(
          `/liyue_lora/thumb?path=${encodeURIComponent(entry.name)}&v=${Date.now()}`
        );
        return;
      }
      card.classList.add("is-broken");
    };
    const name = el("div", "ll-card-name", entry.label || entry.name);
    name.title = entry.name;
    const badges = el("div", "ll-card-badges");
    if (entry.has_meta) badges.append(el("span", "ll-badge", "Civitai"));
    card.append(image, name, badges);

    const fetchButton = el("button", "ll-fetch", "☁");
    fetchButton.type = "button";
    fetchButton.title = "Civitai";
    fetchButton.addEventListener("click", async event => {
      event.stopPropagation();
      fetchButton.disabled = true;
      fetchButton.textContent = "…";
      try {
        const data = await getJson(`/liyue_lora/fetch?path=${encodeURIComponent(entry.name)}`);
        if (data.success === false) throw new Error(data.error || "?");
        entry.has_meta = true;
        toast(strings().fetched, true);
        const refreshed = await getJson(`/liyue_lora/items?folder=${encodeURIComponent(state.folder)}` +
          `&search=${encodeURIComponent(state.query)}&sort=${state.sort}&reverse=${state.reverse ? 1 : 0}`);
        state.items = refreshed.items || [];
        renderGrid();
      } catch (error) {
        toast(fmt(strings().fetchFailed, { error: error?.message || error }));
        fetchButton.disabled = false;
        fetchButton.textContent = "☁";
      }
    });
    card.append(fetchButton);
    return card;
  }

  function renderGrid() {
    grid.replaceChildren();
    grid.classList.toggle("is-masonry", state.view === "masonry");
    if (!state.items.length) {
      grid.append(el("div", "ll-empty", text.empty));
      return;
    }
    for (const entry of state.items) grid.append(cardFor(entry));
  }

  function renderTreeNodes(nodes, depth) {
    for (const node of nodes) {
      const item = el("div", "ll-tree-item");
      if (state.folder === node.path && node.path) item.classList.add("is-active");
      item.append(el("div", "ll-tree-arrow", node.children?.length
        ? (state.expanded.has(node.path) ? "▾" : "▸") : ""));
      item.append(el("div", "ll-tree-name", node.name || text.filterFolder));
      item.append(el("div", "ll-tree-count", String(node.count)));
      item.style.paddingLeft = `${4 + depth * 12}px`;
      item.addEventListener("click", event => {
        if (event.target.classList.contains("ll-tree-arrow") && node.children?.length) {
          if (state.expanded.has(node.path)) state.expanded.delete(node.path);
          else state.expanded.add(node.path);
          renderTree();
          return;
        }
        state.folder = node.path || "";
        state.selected.clear();
        setCount();
        renderTree();
        void loadItems();
      });
      treeList.append(item);
      if (node.children?.length && state.expanded.has(node.path)) {
        renderTreeNodes(node.children, depth + 1);
      }
    }
  }

  let treeRoot = null;
  function renderTree() {
    treeList.replaceChildren();
    if (treeRoot) renderTreeNodes([treeRoot], 0);
  }

  async function loadTree() {
    try {
      treeRoot = await getJson("/liyue_lora/tree");
      renderTree();
    } catch (error) {
      toast(fmt(strings().fetchFailed, { error: error?.message || error }));
    }
  }

  async function loadItems() {
    try {
      const data = await getJson(
        `/liyue_lora/items?folder=${encodeURIComponent(state.folder)}` +
        `&search=${encodeURIComponent(state.query)}&sort=${state.sort}&reverse=${state.reverse ? 1 : 0}`
      );
      state.items = data.items || [];
      renderGrid();
    } catch (error) {
      toast(fmt(strings().fetchFailed, { error: error?.message || error }));
    }
  }

  async function loadPresets() {
    try {
      const data = await getJson("/liyue_lora/presets");
      state.presets = data.presets || [];
      state.folders = data.folders || [];
      if (state.selectedPreset && !state.presets.some(item => item.name === state.selectedPreset)) {
        state.selectedPreset = null;
      }
      renderPresets();
      setCount();
    } catch (error) {
      toast(fmt(strings().fetchFailed, { error: error?.message || error }));
    }
  }

  function applyPreset(preset, replace) {
    const node = CURRENT_NODE;
    const rows = Array.isArray(preset.rows) ? preset.rows : [];
    if (!node || !rows.length) {
      toast(text.noRows);
      return;
    }
    const prepared = rows.map(row => ({
      name: row.name,
      strength_model: row.strength_model,
      strength_clip: row.strength_clip,
      enabled: row.enabled !== false,
      triggers: row.triggers || [],
      group: "",
      disabledTriggers: Array.isArray(row.disabledTriggers) ? row.disabledTriggers : [],
    }));
    if (replace) {
      writeRows(node, prepared);
      toast(fmt(text.replaced, { n: prepared.length }), true);
      return;
    }
    const added = addRows(node, prepared);
    toast(fmt(text.added, { n: added }), true);
  }

  async function removePresetRow(preset, index) {
    if (!preset || preset.rows.length <= 1) {
      toast(text.noRows);
      return;
    }
    const rows = preset.rows.filter((_, rowIndex) => rowIndex !== index);
    try {
      const data = await postJson("/liyue_lora/preset_save", {
        name: preset.name,
        rows,
        folder: preset.folder || "",
      });
      state.presets = data.presets || [];
      if (Array.isArray(data.folders)) state.folders = data.folders;
      renderPresets();
      toast(text.deleted, true);
    } catch (error) {
      toast(error?.message || error);
    }
  }

  function setPicker(replaceIndices) {
    state.picker = Array.isArray(replaceIndices) && replaceIndices.length ? replaceIndices : null;
    setCount();
  }

  function buildFolderTree(folders) {
    const root = new Map();
    for (const path of folders || []) {
      let level = root;
      const acc = [];
      for (const part of String(path).split("/")) {
        if (!part) continue;
        acc.push(part);
        const key = acc.join("/");
        if (!level.has(key)) level.set(key, { path: key, name: part, children: new Map() });
        level = level.get(key).children;
      }
    }
    const convert = map => Array.from(map.values())
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(item => ({ path: item.path, name: item.name, children: convert(item.children) }));
    return convert(root);
  }

  async function movePresetToFolder(name, folder) {
    const preset = state.presets.find(item => item.name === name);
    if (!preset) return;
    if ((preset.folder || "") === (folder || "")) return;
    try {
      const data = await postJson("/liyue_lora/preset_save", {
        name: preset.name,
        rows: preset.rows,
        folder: folder || "",
      });
      state.presets = data.presets || [];
      if (Array.isArray(data.folders)) state.folders = data.folders;
      renderPresets();
      toast(text.saved, true);
    } catch (error) {
      toast(error?.message || error);
    }
  }

  function movePresetFolder(preset) {
    const body = el("div");
    body.style.display = "grid";
    body.style.gap = "4px";
    let modal = null;
    for (const folder of [""].concat(state.folders || [])) {
      const button = el("button", "ll-btn", folder || text.rootFolder);
      button.type = "button";
      button.addEventListener("click", async () => {
        try {
          const data = await postJson("/liyue_lora/preset_save", {
            name: preset.name,
            rows: preset.rows,
            folder,
          });
          state.presets = data.presets || [];
          if (Array.isArray(data.folders)) state.folders = data.folders;
          modal?.close();
          renderPresets();
          toast(text.saved, true);
        } catch (error) {
          toast(error?.message || error);
        }
      });
      body.append(button);
    }
    modal = openModal({ title: text.moveToFolder, body, confirmText: text.close, onConfirm: async () => {} });
  }

  function presetCard(preset) {
    const item = el("div", "ll-preset");
    item.draggable = true;
    item.addEventListener("dragstart", event => {
      state.dragPreset = preset.name;
      event.dataTransfer.setData("text/plain", preset.name);
      event.dataTransfer.effectAllowed = "move";
    });
    item.addEventListener("dragend", () => {
      state.dragPreset = null;
    });
    item.addEventListener("dragover", event => {
      if (!state.dragPreset || state.dragPreset === preset.name) return;
      event.preventDefault();
      event.stopPropagation();
    });
    item.addEventListener("drop", event => {
      if (!state.dragPreset || state.dragPreset === preset.name) return;
      event.preventDefault();
      event.stopPropagation();
      const name = state.dragPreset;
      state.dragPreset = null;
      void movePresetToFolder(name, preset.folder || "");
    });
    const selected = state.selectedPreset === preset.name;
    if (selected) item.classList.add("is-selected");
    const headRow = el("div", "ll-preset-head");
    headRow.append(el("div", "ll-preset-name", preset.name));
    headRow.append(el("div", "ll-preset-count", fmt(text.presetRows, { n: preset.rows.length })));
    const remove = el("button", "ll-preset-del", "×");
    remove.type = "button";
    remove.addEventListener("click", event => {
      event.stopPropagation();
      openModal({
        title: fmt(strings().confirmDelete, { name: preset.name }),
        confirmText: strings().delete,
        danger: true,
        onConfirm: async () => {
          try {
            const data = await postJson("/liyue_lora/preset_delete", { name: preset.name });
            state.presets = data.presets || [];
            if (state.selectedPreset === preset.name) state.selectedPreset = null;
            renderPresets();
            setCount();
            toast(strings().deleted, true);
          } catch (error) {
            toast(error?.message || error);
          }
        },
      });
    });
    headRow.append(remove);
    item.append(headRow);

    if (selected) {
      const actions = el("div", "ll-preset-actions");
      const expanded = state.expandedPreset === preset.name;
      const expandButton = el("button", "ll-btn", expanded ? text.collapse : text.expand);
      expandButton.type = "button";
      expandButton.addEventListener("click", event => {
        event.stopPropagation();
        state.expandedPreset = expanded ? null : preset.name;
        renderPresets();
      });
      const moveButton = el("button", "ll-btn", text.moveToFolder);
      moveButton.type = "button";
      moveButton.addEventListener("click", event => {
        event.stopPropagation();
        movePresetFolder(preset);
      });
      actions.append(expandButton, moveButton);
      item.append(actions);
      if (expanded) {
        const list = el("div", "ll-detail-list");
        preset.rows.forEach((row, index) => {
          const line = el("div", `ll-detail-row${row.enabled === false ? " is-off" : ""}`);
          line.append(el("div", "ll-detail-row-name", row.name.split("/").pop() || row.name));
          line.append(el("div", "ll-detail-row-weight", Number(row.strength_model ?? 1).toFixed(2)));
          const drop = el("button", "ll-preset-row-del", "×");
          drop.type = "button";
          drop.title = text.recipeRowRemove;
          drop.addEventListener("click", event => {
            event.stopPropagation();
            void removePresetRow(preset, index);
          });
          line.append(drop);
          line.title = row.name;
          list.append(line);
        });
        item.append(list);
      }
    }

    item.addEventListener("click", () => {
      state.selectedPreset = selected ? null : preset.name;
      state.detail = selected ? null : { type: "recipe", name: preset.name };
      renderPresets();
      setCount();
    });
    return item;
  }

  function renderPresets() {
    presetList.replaceChildren();
    folderLabel.textContent = fmt(text.saveTo, { name: state.currentFolder || text.rootFolder });
    const folders = Array.from(new Set([
      ...(state.folders || []),
      ...state.presets.map(preset => preset.folder).filter(Boolean),
    ]));
    if (!state.presets.length && !folders.length) {
      presetList.append(el("div", "ll-empty", text.presetEmpty));
      return;
    }
    for (const preset of state.presets.filter(item => !item.folder)) {
      presetList.append(presetCard(preset));
    }

    const renderFolder = (node, depth) => {
      const collapsed = state.collapsedFolders.has(node.path);
      const head = el("div", `ll-folder-head${state.currentFolder === node.path ? " is-active" : ""}`);
      head.style.paddingLeft = `${6 + depth * 12}px`;
      const arrow = el("span", "ll-folder-arrow", collapsed ? "▸" : "▾");
      arrow.addEventListener("click", event => {
        event.stopPropagation();
        if (collapsed) state.collapsedFolders.delete(node.path);
        else state.collapsedFolders.add(node.path);
        renderPresets();
      });
      head.append(
        arrow,
        el("span", "ll-folder-name", node.name),
        el("span", "ll-folder-count",
          String(state.presets.filter(preset => preset.folder === node.path).length)),
      );
      const folderDel = el("button", "ll-folder-del", "×");
      folderDel.type = "button";
      folderDel.title = text.deleteFolder;
      folderDel.addEventListener("click", event => {
        event.stopPropagation();
        openModal({
          title: fmt(text.folderDeleteConfirm, { name: node.path }),
          confirmText: text.delete,
          danger: true,
          onConfirm: async () => {
            try {
              const data = await postJson("/liyue_lora/folder_save", {
                action: "delete",
                name: node.path,
              });
              state.folders = data.folders || [];
              state.presets = data.presets || [];
              if (state.currentFolder === node.path
                || state.currentFolder.startsWith(node.path + "/")) {
                state.currentFolder = "";
              }
              renderPresets();
              toast(text.deleted, true);
            } catch (error) {
              toast(error?.message || error);
            }
          },
        });
      });
      head.append(folderDel);
      head.addEventListener("click", () => {
        state.currentFolder = state.currentFolder === node.path ? "" : node.path;
        state.collapsedFolders.delete(node.path);
        renderPresets();
      });
      head.addEventListener("dragover", event => {
        if (!state.dragPreset) return;
        event.preventDefault();
        event.stopPropagation();
        head.classList.add("is-drop");
      });
      head.addEventListener("dragleave", () => head.classList.remove("is-drop"));
      head.addEventListener("drop", event => {
        if (!state.dragPreset) return;
        event.preventDefault();
        event.stopPropagation();
        head.classList.remove("is-drop");
        const name = state.dragPreset;
        state.dragPreset = null;
        void movePresetToFolder(name, node.path);
      });
      presetList.append(head);
      if (collapsed) return;
      for (const child of node.children) renderFolder(child, depth + 1);
      for (const preset of state.presets.filter(item => item.folder === node.path)) {
        presetList.append(presetCard(preset));
      }
    };
    for (const node of buildFolderTree(folders)) renderFolder(node, 0);
    void renderDetail();
  }

  let detailToken = 0;

  async function renderDetail() {
    const token = ++detailToken;
    detailBody.replaceChildren();
    updateDetailBar();
    const detail = state.detail;
    if (!detail) {
      detailBody.append(el("div", "ll-empty", text.detailEmpty));
      return;
    }

    if (detail.type === "recipe") {
      const preset = state.presets.find(item => item.name === detail.name);
      if (!preset) {
        detailBody.append(el("div", "ll-empty", text.detailEmpty));
        return;
      }
      detailBody.append(el("div", "ll-detail-title", preset.name));
      detailBody.append(el("div", "ll-label", fmt(text.presetRows, { n: preset.rows.length })));
      const list = el("div", "ll-detail-list");
      preset.rows.forEach((row, index) => {
        const line = el("div", `ll-detail-row${row.enabled === false ? " is-off" : ""}`);
        line.append(el("div", "ll-detail-row-name", row.name.split("/").pop() || row.name));
        line.append(el("div", "ll-detail-row-weight", Number(row.strength_model ?? 1).toFixed(2)));
        const drop = el("button", "ll-preset-row-del", "×");
        drop.type = "button";
        drop.title = text.recipeRowRemove;
        drop.addEventListener("click", () => void removePresetRow(preset, index));
        line.append(drop);
        line.title = row.name;
        list.append(line);
      });
      detailBody.append(list);
      return;
    }

    const entry = state.items.find(item => item.name === detail.name) || {
      name: detail.name,
      label: detail.name,
      mtime: 0,
      has_meta: false,
    };
    detailBody.append(el("div", "ll-empty", text.loading));
    let meta = null;
    try {
      meta = await getJson(`/liyue_lora/meta?path=${encodeURIComponent(entry.name)}`);
    } catch (error) {
      meta = null;
    }
    if (token !== detailToken) return;
    detailBody.replaceChildren();

    const image = el("img", "ll-detail-preview");
    image.loading = "lazy";
    image.src = thumbUrl(entry);
    image.onerror = () => image.replaceWith(
      el("div", "ll-detail-preview ll-row-thumb-fallback", "LoRA")
    );
    detailBody.append(image);

    detailBody.append(el("div", "ll-detail-title", meta?.model_name || entry.label || entry.name));
    const facts = el("div", "ll-detail-facts");
    if (meta?.base_model) facts.append(el("div", null, `${text.baseModelLabel}${meta.base_model}`));
    facts.append(el("div", null,
      meta?.from_civitai ? text.detailSourceCivitai : text.detailSourceLocal));
    facts.append(el("div", null, entry.name));
    if (meta?.model_type) facts.append(el("div", null, meta.model_type));
    const stats = meta?.stats || {};
    const statParts = [];
    if (Number.isFinite(Number(stats.downloadCount))) statParts.push(`↓ ${stats.downloadCount}`);
    if (Number.isFinite(Number(stats.thumbsUpCount))) statParts.push(`♥ ${stats.thumbsUpCount}`);
    if (statParts.length) facts.append(el("div", null, statParts.join("  ·  ")));
    detailBody.append(facts);

    if (meta?.civitai_url) {
      const open = el("button", "ll-btn", text.openCivitai);
      open.type = "button";
      open.addEventListener("click", () => window.open(meta.civitai_url, "_blank", "noopener"));
      const actions = el("div", "ll-detail-actions");
      actions.append(open);
      detailBody.append(actions);
    }

    if (meta?.description) {
      detailBody.append(el("div", "ll-label", text.detailDescription));
      detailBody.append(el("div", "ll-detail-block", meta.description));
    }

    detailBody.append(el("div", "ll-label", text.detailTriggers));
    const triggers = Array.isArray(meta?.triggers) ? meta.triggers : [];
    if (triggers.length) {
      const chips = el("div", "ll-detail-triggers");
      for (const word of triggers) chips.append(el("span", "ll-detail-chip", word));
      detailBody.append(chips);
    } else {
      detailBody.append(el("div", "ll-detail-block is-empty", text.triggersNone));
    }

    detailBody.append(el("div", "ll-label", text.detailNotes));
    detailBody.append(el("div",
      `ll-detail-block${meta?.notes ? "" : " is-empty"}`, meta?.notes || text.noNotes));

    detailBody.append(el("div", "ll-label", text.detailRecommended));
    const recommended = recommendedLabel(meta);
    detailBody.append(el("div",
      `ll-detail-block${recommended ? "" : " is-empty"}`, recommended || "—"));

    if (!entry.has_meta) {
      const fetchButton = el("button", "ll-btn", text.fetchInfo);
      fetchButton.type = "button";
      fetchButton.addEventListener("click", async () => {
        fetchButton.disabled = true;
        try {
          await getJson(`/liyue_lora/fetch?path=${encodeURIComponent(entry.name)}`);
          entry.has_meta = true;
          const data = await getJson(
            `/liyue_lora/items?folder=${encodeURIComponent(state.folder)}` +
            `&search=${encodeURIComponent(state.query)}&sort=${state.sort}&reverse=${state.reverse ? 1 : 0}`
          );
          state.items = data.items || [];
          renderGrid();
          toast(strings().fetched, true);
          void renderDetail();
        } catch (error) {
          toast(fmt(strings().fetchFailed, { error: error?.message || error }));
          fetchButton.disabled = false;
        }
      });
      const actions = el("div", "ll-detail-actions");
      actions.append(fetchButton);
      detailBody.append(actions);
    }
  }

  // 选择逻辑：单击切换，Ctrl 加选，Shift 区间
  grid.addEventListener("click", event => {
    const card = event.target.closest?.(".ll-card");
    if (!card) return;
    const name = card.dataset.name;
    const index = state.items.findIndex(entry => entry.name === name);
    if (index < 0) return;
    if (event.shiftKey && state.lastIndex >= 0) {
      const start = Math.min(state.lastIndex, index);
      const end = Math.max(state.lastIndex, index);
      for (let i = start; i <= end; i += 1) state.selected.add(state.items[i].name);
    } else if (event.ctrlKey || event.metaKey) {
      if (state.selected.has(name)) state.selected.delete(name);
      else state.selected.add(name);
    } else {
      state.selected.clear();
      state.selected.add(name);
    }
    state.lastIndex = index;
    for (const element of grid.querySelectorAll(".ll-card")) {
      element.classList.toggle("is-selected", state.selected.has(element.dataset.name));
    }
    state.detail = { type: "lora", name };
    void renderDetail();
    setCount();
  });

  grid.addEventListener("dblclick", event => {
    const card = event.target.closest?.(".ll-card");
    if (!card) return;
    const entry = state.items.find(item => item.name === card.dataset.name);
    if (!entry || !CURRENT_NODE) return;
    addRows(CURRENT_NODE, [{ name: entry.name, strength_model: 1, strength_clip: 1 }]);
    toast(fmt(text.added, { n: 1 }), true);
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim();
    state.selected.clear();
    setCount();
    void loadItems();
  });

  addButton.addEventListener("click", async () => {
    if (!CURRENT_NODE) {
      toast(text.noTarget);
      return;
    }
    const entries = state.items.filter(entry => state.selected.has(entry.name));
    if (!entries.length) return;
    if (state.picker?.length) {
      const rowsNow = readRows(CURRENT_NODE);
      const targets = state.picker.slice().sort((a, b) => a - b);
      let index = 0;
      for (const target of targets) {
        const entry = entries[index];
        if (!entry) break;
        if (!rowsNow[target]) continue;
        CURRENT_NODE.__llMeta?.delete(rowsNow[target].name);
        rowsNow[target].name = entry.name;
        rowsNow[target].triggers = [];
        index += 1;
      }
      while (index < entries.length) {
        rowsNow.push({
          name: entries[index].name,
          strength_model: 1,
          strength_clip: 1,
          enabled: true,
          triggers: [],
          group: "",
          disabledTriggers: [],
        });
        index += 1;
      }
      state.picker = null;
      setPicker(null);
      writeRows(CURRENT_NODE, rowsNow);
      for (const entry of entries) {
        CURRENT_NODE.__llMeta?.delete(entry.name);
        void loadRowMeta(CURRENT_NODE, entry.name);
      }
      toast(fmt(text.replaceDone, { n: Math.min(targets.length, entries.length) }), true);
      closePanel();
      state.selected.clear();
      return;
    }
    const items = entries.map(entry => ({ name: entry.name, strength_model: 1, strength_clip: 1 }));
    const added = addRows(CURRENT_NODE, items);
    toast(fmt(text.added, { n: added }), true);
    state.selected.clear();
    setCount();
    for (const element of grid.querySelectorAll(".ll-card")) {
      element.classList.remove("is-selected");
    }
  });

  recipeButton.addEventListener("click", async () => {
    if (!state.selectedPreset) {
      toast(text.presetEmpty);
      return;
    }
    const preset = state.presets.find(item => item.name === state.selectedPreset);
    if (!preset) {
      state.selectedPreset = null;
      setCount();
      return;
    }
    const entries = state.items.filter(entry => state.selected.has(entry.name));
    if (!entries.length) return;
    const additions = entries.map(entry => ({ name: entry.name, strength_model: 1, strength_clip: 1 }));
    const merged = mergeRows(preset.rows, additions);
    try {
      const data = await postJson("/liyue_lora/preset_save", {
        name: preset.name,
        rows: merged,
        folder: preset.folder || "",
      });
      state.presets = data.presets || [];
      if (Array.isArray(data.folders)) state.folders = data.folders;
      renderPresets();
      toast(fmt(text.addedToRecipe, { n: additions.length, name: preset.name }), true);
      state.selected.clear();
      setCount();
      for (const element of grid.querySelectorAll(".ll-card")) {
        element.classList.remove("is-selected");
      }
    } catch (error) {
      toast(error?.message || error);
    }
  });

  savePresetButton.addEventListener("click", () => {
    if (!CURRENT_NODE) {
      toast(text.noTarget);
      return;
    }
    const rows = readRows(CURRENT_NODE);
    if (!rows.length) {
      toast(text.noRows);
      return;
    }
    askName({
      title: strings().promptName,
      onConfirm: async name => {
        try {
          const data = await postJson("/liyue_lora/preset_save", {
            name,
            rows,
            folder: state.currentFolder,
          });
          state.presets = data.presets || [];
          if (Array.isArray(data.folders)) state.folders = data.folders;
          state.selectedPreset = name;
          renderPresets();
          toast(strings().saved, true);
        } catch (error) {
          toast(error?.message || error);
        }
      },
    });
  });

  galleryButton.addEventListener("click", () => {
    openGalleryPicker(async path => {
      try {
        const info = await getJson(`/prompt_vault/prompt?path=${encodeURIComponent(path)}`);
        const loras = Array.isArray(info.loras) ? info.loras : [];
        if (!loras.length) {
          toast(strings().noLora);
          return;
        }
        const target = CURRENT_NODE || ensurePanelNode();
        if (!target) {
          toast(text.noTarget);
          return;
        }
        const added = addRows(target, loras);
        toast(fmt(text.imported, { n: added }), true);
      } catch (error) {
        toast(fmt(text.importFailed, { error: error?.message || error }));
      }
    });
  });

  scanButton.addEventListener("click", () => void scanCanvas());

  fillButton.addEventListener("click", async () => {
    if (fillButton.disabled) return;
    const targets = state.items.filter(entry => !entry.has_meta);
    if (!targets.length) {
      toast(text.noMissingMeta, true);
      return;
    }
    fillButton.disabled = true;
    let ok = 0;
    let skip = 0;
    let done = 0;
    let stopped = false;
    for (const entry of targets) {
      try {
        const data = await getJson(`/liyue_lora/fetch?path=${encodeURIComponent(entry.name)}`);
        if (data.success === false) skip += 1;
        else {
          ok += 1;
          entry.has_meta = true;
        }
      } catch (error) {
        if (error?.status === 429) {
          stopped = true;
          toast(fmt(text.fillStopped, {
            error: error.message || error,
            left: targets.length - done,
          }));
          break;
        }
        skip += 1;
      }
      done += 1;
      countLabel.textContent = fmt(text.filling, { done, total: targets.length });
      await new Promise(resolve => setTimeout(resolve, 1200));
    }
    fillButton.disabled = false;
    if (stopped) {
      countLabel.textContent = "0";
      setCount();
      void loadItems();
      return;
    }
    countLabel.textContent = fmt(text.fillDone, { ok, skip });
    toast(fmt(text.fillDone, { ok, skip }), true);
    void loadItems();
    setTimeout(() => setCount(), 2600);
  });

  refreshButton.addEventListener("click", () => {
    void loadTree();
    void loadItems();
    void loadPresets();
  });

  folderAddButton.addEventListener("click", () => {
    askName({
      title: text.folderName,
      onConfirm: async name => {
        try {
          const data = await postJson("/liyue_lora/folder_save", { action: "add", name });
          state.folders = data.folders || [];
          const normalized = String(name).replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
          state.currentFolder = normalized;
          state.collapsedFolders.delete(normalized);
          renderPresets();
          toast(text.saved, true);
        } catch (error) {
          toast(error?.message || error);
        }
      },
    });
  });

  folderDeleteButton.addEventListener("click", () => {
    if (!state.currentFolder) {
      toast(text.rootFolder);
      return;
    }
    openModal({
      title: fmt(text.folderDeleteConfirm, { name: state.currentFolder }),
      confirmText: text.delete,
      danger: true,
      onConfirm: async () => {
        try {
          const data = await postJson("/liyue_lora/folder_save", {
            action: "delete",
            name: state.currentFolder,
          });
          state.folders = data.folders || [];
          state.presets = data.presets || [];
          state.currentFolder = "";
          renderPresets();
          toast(text.deleted, true);
        } catch (error) {
          toast(error?.message || error);
        }
      },
    });
  });

  settingsButton.addEventListener("click", () => {
    const box = el("div");
    box.style.display = "grid";
    box.style.gap = "6px";
    const keyWrap = el("div");
    keyWrap.style.cssText = "position:relative;display:flex;align-items:center";
    const keyInput = el("input");
    keyInput.type = "password";
    keyInput.placeholder = strings().apiKey;
    keyInput.style.cssText = "flex:1;min-width:0;padding-right:30px;box-sizing:border-box";
    const keyEye = el("button", null, "👁");
    keyEye.type = "button";
    keyEye.title = strings().showKey;
    keyEye.style.cssText = "position:absolute;right:4px;top:50%;transform:translateY(-50%);width:22px;height:22px;padding:0;border:0;background:none;color:#c9ccd2;font-size:11px;line-height:22px;text-align:center;cursor:pointer;opacity:.6";
    keyEye.addEventListener("click", (event) => {
      event.preventDefault();
      const show = keyInput.type === "password";
      keyInput.type = show ? "text" : "password";
      keyEye.style.opacity = show ? "1" : ".6";
      keyEye.title = show ? strings().hideKey : strings().showKey;
    });
    keyWrap.append(keyInput, keyEye);
    const proxyInput = el("input");
    proxyInput.type = "text";
    proxyInput.placeholder = "http://127.0.0.1:7890";
    box.append(
      el("div", "ll-label", "Civitai API Key"),
      keyWrap,
      el("div", "ll-label", strings().proxyLabel),
      proxyInput,
    );
    void getJson("/liyue_lora/settings").then(data => {
      keyInput.value = data.civitai_api_key || "";
      proxyInput.value = data.civitai_proxy || "";
    }).catch(() => {});
    openModal({
      title: strings().settings,
      body: box,
      onConfirm: async () => {
        try {
          await postJson("/liyue_lora/settings", {
            civitai_api_key: keyInput.value.trim(),
            civitai_proxy: proxyInput.value.trim(),
          });
          toast(strings().saved, true);
        } catch (error) {
          toast(error?.message || error);
        }
      },
    });
  });

  closeButton.addEventListener("click", closePanel);
  fullscreenButton.addEventListener("click", () => {
    const full = dialog.classList.toggle("is-full");
    fullscreenButton.textContent = full ? "⤡" : "⛶";
    if (full) {
      dialog.style.width = "100vw";
      dialog.style.height = "100vh";
    } else {
      dialog.style.width = "";
      dialog.style.height = "";
    }
  });
  mask.addEventListener("mousedown", event => {
    if (event.target === mask) closePanel();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mask.classList.contains("is-open")) {
      if (document.querySelector(".ll-modal-mask")) return;
      event.stopPropagation();
      closePanel();
    }
  }, true);

  function closePanel() {
    mask.classList.remove("is-open");
  }

  PANEL = {
    mask, dialog, state,
    loadTree, loadItems, loadPresets,
    renderGrid, renderDetail, setCount, setPicker,
  };
  renderGrid();
  return PANEL;
}

function openLibrary(node, options = {}) {
  installStyle();
  const panel = ensurePanel();
  CURRENT_NODE = node || null;
  panel.state.selected.clear();
  panel.state.query = "";
  panel.state.picker = null;
  panel.state.selectedPreset = null;
  panel.state.currentFolder = "";
  panel.state.detail = null;
  panel.mask.querySelector(".ll-search").value = "";
  panel.renderDetail();
  panel.setPicker(Array.isArray(options.replace) ? options.replace : null);
  panel.setCount();
  panel.mask.classList.add("is-open");
  void panel.loadTree();
  void panel.loadItems();
  void panel.loadPresets();
}

// ---------------------------------------------------------------------------
// 画布缺失扫描
// ---------------------------------------------------------------------------
function eachCanvasNode(visitor) {
  const seen = new Set();
  const walk = graph => {
    for (const node of graph?._nodes || []) {
      if (seen.has(node)) continue;
      seen.add(node);
      visitor(node);
      const sub = node.subgraph;
      if (sub && sub !== graph) walk(sub);
    }
  };
  walk(app.graph);
}

function collectLoraRefs() {
  const refs = [];
  eachCanvasNode(node => {
    if (node.mode === 2 || node.mode === 4) return;
    for (const widget of node.widgets || []) {
      const name = String(widget?.name || "");
      const value = widget?.value;
      if (typeof value !== "string" || !value.trim()) continue;
      if (["none", "null", "undefined", "无"].includes(value.trim().toLowerCase())) continue;
      if (/^lora(_name)?(_\d+)?$/i.test(name) || /lora_name/i.test(name)) {
        refs.push({ node, widget, kind: "widget", value: value.trim() });
        continue;
      }
      if (value.includes("<lora:")) {
        const regex = /<lora:([^:>]+):/gi;
        let match;
        while ((match = regex.exec(value)) !== null) {
          refs.push({ node, widget, kind: "tag", value: match[1].trim() });
        }
      }
    }
  });
  return refs;
}

async function scanCanvas() {
  const text = strings();
  const refs = collectLoraRefs();
  const unique = new Map();
  for (const ref of refs) {
    if (!unique.has(ref.value)) unique.set(ref.value, []);
    unique.get(ref.value).push(ref);
  }
  if (!unique.size) {
    toast(text.scanEmpty, true);
    return;
  }

  const results = [];
  for (const [name, group] of unique) {
    try {
      const match = await getJson(`/liyue_lora/match?name=${encodeURIComponent(name)}`);
      if (match.exact || match.normalized) continue;
      results.push({ name, match, group });
    } catch (error) {
      /* 单个查询失败不影响整体 */
    }
  }

  const body = el("div", "ll-scan-list");
  if (!results.length) {
    body.append(el("div", "ll-scan-empty", text.scanEmpty));
  } else {
    for (const result of results) {
      const row = el("div", "ll-scan-row");
      row.append(el("div", "ll-scan-node", result.group[0].node.title || result.group[0].node.type || ""));
      row.append(el("div", "ll-scan-name", result.name));
      const best = result.match.best || result.match.candidates?.[0] || null;
      row.append(el("div", "ll-scan-cand", best ? best.name : "—"));
      const findBtn = el("button", "ll-tool-btn", text.find);
      findBtn.type = "button";
      findBtn.addEventListener("click", () => {
        void openCivitaiFind(result.name);
      });
      row.append(findBtn);
      const button = el("button", "ll-btn", text.replace);
      button.type = "button";
      button.disabled = !best;
      button.addEventListener("click", () => {
        if (!best) return;
        for (const ref of result.group) replaceRef(ref, best.name);
        row.remove();
        toast(fmt(strings().fixed, { name: best.name }), true);
      });
      row.append(button);
      body.append(row);
    }
  }

  const modal = openModal({
    title: results.length ? fmt(text.scanResult, { n: results.length }) : text.scanTitle,
    body,
    confirmText: text.close,
    onConfirm: async () => {},
  });
  // 关闭按钮直接收起
  modal.dialog.querySelector(".ll-primary").textContent = text.close;
}

function replaceRef(ref, newName) {
  try {
    if (ref.kind === "widget") {
      ref.widget.value = newName;
      ref.widget.callback?.(newName);
    } else {
      const current = String(ref.widget.value || "");
      const stem = newName.split("/").pop().replace(/\.[^.]+$/, "");
      ref.widget.value = current.replace(
        new RegExp(`<lora:${escapeRegExp(ref.value)}:`, "gi"),
        `<lora:${stem}:`
      );
      ref.widget.callback?.(ref.widget.value);
    }
    ref.node.setDirtyCanvas?.(true, true);
    ref.node.graph?.setDirtyCanvas?.(true, true);
  } catch (error) {
    /* 引用替换失败时忽略 */
  }
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ---------------------------------------------------------------------------
// 图库提取 → LoRA 面板
// ---------------------------------------------------------------------------
function choosePanelTarget() {
  const panels = installedPanels();
  if (panels.length <= 1) return Promise.resolve(panels[0] || null);
  const text = strings();
  return new Promise(resolve => {
    const body = el("div");
    body.style.display = "grid";
    body.style.gap = "5px";
    let modal = null;
    for (const panel of panels) {
      const count = readRows(panel).length;
      const button = el("button", "ll-btn", fmt(text.panelOption, { id: panel.id, n: count }));
      button.type = "button";
      button.addEventListener("click", () => {
        modal?.close();
        resolve(panel);
      });
      body.append(button);
    }
    modal = openModal({
      title: text.choosePanel,
      body,
      confirmText: text.close,
      onConfirm: async () => {
        resolve(null);
      },
    });
    modal.dialog.querySelector(".ll-btn")?.addEventListener("click", () => resolve(null));
  });
}

async function sendGalleryToPanel(galleryNode) {
  const text = strings();
  const pathWidget = galleryNode.widgets?.find(widget => widget.name === "image_path");
  const path = String(pathWidget?.value || "").trim();
  if (!path) {
    toast(text.sendEmpty);
    return;
  }
  try {
    const info = await getJson(`/prompt_vault/prompt?path=${encodeURIComponent(path)}`);
    const loras = Array.isArray(info.loras) ? info.loras : [];
    if (!loras.length) {
      toast(text.noLora);
      return;
    }
    const target = installedPanels().length
      ? await choosePanelTarget()
      : ensurePanelNode();
    if (!target) {
      toast(text.noTarget);
      return;
    }
    const added = addRows(target, loras);
    if (!added) {
      toast(text.noRows);
      return;
    }
    toast(fmt(text.added, { n: added }), true);
  } catch (error) {
    toast(fmt(text.importFailed, { error: error?.message || error }));
  }
}

// ---------------------------------------------------------------------------
// 拖入图片 / 工作流导入
// ---------------------------------------------------------------------------
const IMPORT_EXTS = new Set(["png", "webp", "jpg", "jpeg", "gif", "avif", "json"]);

function extensionOf(filename) {
  const parts = String(filename || "").toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() : "";
}

function supportedFile(file) {
  return !!file && IMPORT_EXTS.has(extensionOf(file.name));
}

async function importFile(node, file) {
  const text = strings();
  if (!supportedFile(file)) return;
  try {
    const form = new FormData();
    form.append("file", file, file.name);
    const response = await api.fetchApi("/liyue_lora/import", { method: "POST", body: form });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data?.error || `HTTP ${response.status}`);
    const added = addRows(node, data.loras || []);
    toast(fmt(text.imported, { n: added }), true);
  } catch (error) {
    toast(fmt(text.importFailed, { error: error?.message || error }));
  }
}

function installDropCapture() {
  if (window._liyueLoraDropInstalled) return;
  window._liyueLoraDropInstalled = true;

  const nodeAt = event => {
    const point = app.canvas?.convertEventToCanvasOffset?.(event);
    if (!Array.isArray(point)) return null;
    const node = app.canvas.graph?.getNodeOnPos?.(point[0], point[1]) ?? null;
    return node?.comfyClass === NODE_NAME || node?.type === NODE_NAME ? node : null;
  };

  document.addEventListener("dragover", event => {
    const file = Array.from(event.dataTransfer?.files || []).find(supportedFile);
    if (!file || !nodeAt(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, true);

  document.addEventListener("drop", event => {
    const file = Array.from(event.dataTransfer?.files || []).find(supportedFile);
    if (!file) return;
    const node = nodeAt(event);
    if (!node?._llInstalled) return;
    event.preventDefault();
    event.stopPropagation();
    void importFile(node, file);
  }, true);
}

// ---------------------------------------------------------------------------
// 注册
// ---------------------------------------------------------------------------
app.registerExtension({
  name: "Liyue.LoraPanel",

  setup() {
    installDropCapture();
    app.ui?.settings?.addEventListener?.("Comfy.Locale.change", () => {
      for (const node of app.graph?._nodes || []) {
        if (node.comfyClass === NODE_NAME || node.type === NODE_NAME) {
          node.title = strings().title;
          node.setDirtyCanvas?.(true, true);
        }
      }
    });
  },

  beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData?.name === NODE_NAME) {
      const previous = nodeType.prototype.onNodeCreated;
      nodeType.prototype.onNodeCreated = function () {
        previous?.apply(this, arguments);
        installNode(this);
        this.title = strings().title;
      };
      return;
    }

    if (nodeData?.name === GALLERY_NODE) {
      const previous = nodeType.prototype.onNodeCreated;
      nodeType.prototype.onNodeCreated = function () {
        previous?.apply(this, arguments);
        if (this._llGalleryButton) return;
        this._llGalleryButton = true;
        this.addWidget("button", strings().sendToPanel, null,
          () => void sendGalleryToPanel(this), { serialize: false });
      };
    }
  },
});
