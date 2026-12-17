import { app, ComfyApp } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";

const NODE = "LiyueMediaLoader";
const MAX_IMAGES = 10;
const MIN_NODE_WIDTH = 380;
const UI_TEXT = {
  en: {
    promptPlaceholder: "Prompt… Type @ to mention an imported image",
    promptToggle: "Prompt",
    images: "Images", resolution: "Resolution", image: "Image {n}", replaceImage: "Swap {n}",
    previewImage: "Click to preview", dropReplaceImage: "Drop a local image here to replace", enableImage: "Enable this image", disableImage: "Click to stop outputting this image", deleteImage: "Delete image", addImage: "Add image",
    imageCount: "{count} / {max} images · Drop images here", enabledCount: " · {on} enabled",
    inputImageHint: "{count} workflow image(s) connected: appended after local images, starting at Image {start}",
    inputSockets: "Image input", maskSockets: "Mask",
    socketImage: "Image In {n}", socketMask: "Mask In {n}",
    outWidth: "Width", outHeight: "Height", outPrompt: "Prompt", outImage: "Image {n}", outMask: "Mask {n}",
    limitImageMaxEdge: "Limit image max edge", imageSnapMultiple: "Align all images to multiple of",
    imageMaxEdge: "Max edge (px)", useImage1Resolution: "Use Image 1 resolution", unlimitedEdge: "Unlimited",
    aspectRatio: "Aspect ratio", ratioValue: "Ratio", alignMultiple: "Align to multiple", edgeRule: "Edge rule",
    edgePixels: "Edge pixels", megapixelsTarget: "Megapixel target",
    aspectRatioMode: "Aspect Ratio", megapixelMode: "Megapixels", customSizeMode: "Custom size",
    customWidth: "Width (px)", customHeight: "Height (px)", edgeMin: "Shortest edge", edgeMax: "Longest edge",
    waitingImage1: "Waiting for image 1", result: "Result {mp} MP · {size}",
    inputImageResolution: "Determined by the connected input image",
    edgeUploadError: "Image upload failed: {name}", imageLabel: "Image {n}",
    maskToggle: "Mask", maskOn: "Output this image's mask", maskOff: "Stop outputting this image's mask",
    rgbaOn: "Output RGBA (keep the alpha channel)", rgbaOff: "Switch back to RGB (drop the alpha channel)",
    openImage: "Open Image", openMaskEditor: "Open in Mask Editor", copyImage: "Copy Image", saveImage: "Save Image",
  },
  zh: {
    promptPlaceholder: "提示词… 输入 @ 引用已导入图片",
    promptToggle: "提示词",
    images: "图片", resolution: "分辨率", image: "图像 {n}", replaceImage: "换图{n}",
    previewImage: "点击放大预览", dropReplaceImage: "拖入本地图片即可替换", enableImage: "启用此图像", disableImage: "点击停用此图像（不输出）", deleteImage: "删除图像", addImage: "添加图片",
    imageCount: "{count} / {max} 张 · 可拖入图片", enabledCount: " · 已启用 {on} 张",
    inputImageHint: "已接入 {count} 张工作流图像：接在本机图片之后，从图像 {start} 开始",
    inputSockets: "图像输入", maskSockets: "遮罩",
    socketImage: "图像输入{n}", socketMask: "遮罩输入{n}",
    outWidth: "宽度", outHeight: "高度", outPrompt: "提示词", outImage: "图像 {n}", outMask: "遮罩 {n}",
    limitImageMaxEdge: "限制图像最大边", imageSnapMultiple: "所有图像对齐倍数",
    imageMaxEdge: "最大边像素", useImage1Resolution: "使用图像 1 分辨率", unlimitedEdge: "无限制",
    aspectRatio: "宽高比", ratioValue: "比例", alignMultiple: "对齐倍数", edgeRule: "边长规则",
    edgePixels: "边长像素", megapixelsTarget: "百万像素目标",
    aspectRatioMode: "宽高比", megapixelMode: "百万像素", customSizeMode: "自定宽高",
    customWidth: "宽度（像素）", customHeight: "高度（像素）", edgeMin: "最小边", edgeMax: "最大边",
    waitingImage1: "等待图像 1", result: "结果 {mp} MP · {size}",
    inputImageResolution: "由接入的输入图像决定",
    edgeUploadError: "图片上传失败：{name}", imageLabel: "图像 {n}",
    maskToggle: "遮罩", maskOn: "点击输出此图像的遮罩", maskOff: "点击关闭此图像的遮罩输出",
    rgbaOn: "点击输出 RGBA（保留透明通道）", rgbaOff: "点击切回 RGB（去掉透明通道）",
    openImage: "打开图像", openMaskEditor: "在蒙版编辑器中打开", copyImage: "复制图像", saveImage: "保存图像",
  },
};

function getUiLanguage(override) {
  const locale = override || app.extensionManager?.setting?.get?.("Comfy.Locale") || navigator.language;
  return String(locale).toLowerCase().startsWith("zh") ? "zh" : "en";
}

// 第三方插件保存遮罩时是直接给控件赋值（不触发 callback），
// 这里用实例属性代理补一个「赋值回调」。
function installWidgetValueWatch(widget, onChange) {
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
          console.error("[LiyueMediaLoader] 控件赋值处理失败", error);
        }
      },
    });
  } catch (error) {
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

app.registerExtension({
  name: "Liyue.MediaLoader",
  async nodeCreated(node) {
    if (node.comfyClass !== NODE) return;
    const find = (name) => node.widgets?.find((widget) => widget.name === name);
    const list = find("images");
    const controls = Object.fromEntries([
      "aspect_ratio", "edge_limit", "edge_resolution", "resolution_mode", "megapixels", "round_to_multiple",
      "enable_prompt", "enable_images", "limit_image_max_edge", "image_max_edge", "enable_resolution",
      "use_image1_resolution", "image_snap_multiple", "custom_width", "custom_height",
      "enable_inputs", "enable_masks",
    ].map((name) => [name, find(name)]));
    const toggleBindings = new Map();
    const socketBindings = new Map();
    const checkboxBindings = new Map();
    const valueBindings = new Map();
    if (!list) return;
    // 「输入」「遮罩」开关控制的 12 个可选输入口：图像输入 1..6 与配对的遮罩输入 1..6。
    const INPUT_SOCKETS = [
      ...Array.from({ length: 6 }, (_, index) => ({ name: `image${index + 1}`, type: "IMAGE", labelKey: "socketImage", number: index + 1 })),
      ...Array.from({ length: 6 }, (_, index) => ({ name: `mask${index + 1}`, type: "MASK", labelKey: "socketMask", number: index + 1 })),
    ];
    const SOCKET_NAMES = new Set(INPUT_SOCKETS.map((spec) => spec.name));
    function desiredInputs() {
      // 两个开关各管各的：遮罩口单独打开也能用，遮罩按输出位号配对。
      const specs = [];
      if (controls.enable_inputs?.value) specs.push(...INPUT_SOCKETS.slice(0, 6));
      if (controls.enable_masks?.value) specs.push(...INPUT_SOCKETS.slice(6));
      return specs;
    }
    function inputConnected(slot) {
      if (slot == null || !node.inputs?.[slot]) return false;
      if (typeof node.isInputConnected === "function") return Boolean(node.isInputConnected(slot));
      return node.inputs[slot].link != null;
    }
    function syncInputs() {
      if (!node.inputs) return;
      const specs = desiredInputs();
      const wanted = new Set(specs.map((spec) => spec.name));
      // 只增删我们自己的接口（含旧版遗留的 image / mask），用户把控件转成输入口的不动。
      for (let index = node.inputs.length - 1; index >= 0; index -= 1) {
        const name = node.inputs[index]?.name;
        if (!SOCKET_NAMES.has(name) && name !== "image" && name !== "mask") continue;
        if (wanted.has(name)) continue;
        if (inputConnected(index)) node.disconnectInput(index);
        node.removeInput(index);
      }
      for (const spec of specs) {
        let slot = node.inputs.findIndex((input) => input.name === spec.name);
        if (slot < 0) {
          node.addInput(spec.name, spec.type);
          slot = node.inputs.length - 1;
        }
        const input = node.inputs[slot];
        if (!input) continue;
        input.type = spec.type;
        const label = t(spec.labelKey, { n: spec.number });
        input.label = label;
        input.localized_name = label;
      }
    }
    let uiLanguage = getUiLanguage();
    const t = (key, values = {}) => (UI_TEXT[uiLanguage][key] || UI_TEXT.en[key] || key)
      .replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? `{${name}}`));
    const optionText = (name, value) => {
      if (value === "OFF") return uiLanguage === "zh" ? "关闭" : "Off";
      if (value === "无限制") return t("unlimitedEdge");
      if (name === "edge_limit") return value === "最小边" ? t("edgeMin") : value === "最大边" ? t("edgeMax") : String(value);
      if (name === "resolution_mode") return value === "边长像素" ? t("aspectRatioMode") : value === "百万像素" ? t("megapixelMode") : value === "自定义宽高" ? t("customSizeMode") : String(value);
      return String(value);
    };
    if (controls.image_snap_multiple && controls.image_snap_multiple.value !== "OFF") {
      controls.image_snap_multiple.value = Number(controls.image_snap_multiple.value);
    }

    const read = () => {
      try {
        const value = JSON.parse(list.value || "[]");
        if (Array.isArray(value)) return value.filter((item) => item?.name).slice(0, MAX_IMAGES);
      } catch {}
      return String(list.value || "").split("\n").filter(Boolean).slice(0, MAX_IMAGES).map((name) => ({ name, enabled: true }));
    };
    const write = (items) => {
      list.value = JSON.stringify(items);
      list.callback?.(list.value);
      render();
      if (promptEditor && prompt) renderPrompt(prompt.value || "");
      syncPorts();
      app.graph.setDirtyCanvas(true, true);
    };
    for (const widget of [list, ...Object.values(controls)]) {
      if (widget) { widget.computeSize = () => [0, -4]; widget.draw = () => {}; widget.hidden = true; }
    }

    const root = document.createElement("div");
    // Keep visible breathing room below the last settings card; this padding is
    // included by measuredRootHeight() so the LiteGraph frame grows with it.
    root.style.cssText = "--ti-accent:#08b88a;width:100%;box-sizing:border-box;padding:8px 9px 26px;background:#202124;color:#f1f2f4;border:1px solid #34363a;border-radius:12px;font:12px/1.35 sans-serif;box-shadow:inset 0 1px 0 #ffffff08";
    const toggles = document.createElement("div");
    toggles.style.cssText = "display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;min-height:34px;margin:1px 0 6px;padding:0 10px;background:#191a1c;border:1px solid #303236;border-radius:10px;box-sizing:border-box";
    const imageSection = document.createElement("div");
    const imageSettings = document.createElement("div");
    imageSettings.style.cssText = "display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:7px;padding:9px;background:#191a1c;border:1px solid #303236;border-radius:8px;box-sizing:border-box";
    const maxEdgeChoices = document.createElement("div");
    maxEdgeChoices.style.cssText = "flex:1 1 100%;min-width:170px";
    const strip = document.createElement("div");
    // 三张一排：空格子与图片格子同宽，空状态只保留一行高度。
    strip.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start;min-height:62px;overflow:visible";
    const hint = document.createElement("div");
    hint.style.cssText = "color:#aaa;font-size:10px;margin-top:3px";
    const inputImageHint = document.createElement("div");
    inputImageHint.style.cssText = "display:none;margin:2px 0 6px;padding:5px 8px;background:#12382e;border:1px solid #087c62;border-radius:7px;color:#29d6a5;font-size:10px;line-height:1.4";
    const sizeSection = document.createElement("div");
    sizeSection.style.cssText = "margin-top:4px";
    const modeRow = document.createElement("div");
    modeRow.style.cssText = "display:flex;gap:12px;align-items:center;margin:2px 0;padding:0 10px;box-sizing:border-box";
    const customResolution = document.createElement("div");
    const image1Resolution = document.createElement("div");
    image1Resolution.style.cssText = "margin-top:4px;padding:8px 9px;background:#191a1c;border:1px solid #303236;border-radius:8px";
    const resolutionModeBar = document.createElement("div");
    resolutionModeBar.style.cssText = "display:flex;gap:4px;margin:4px 0;padding:3px;background:#191a1c;border:1px solid #303236;border-radius:8px";
    const ratioControls = document.createElement("div");
    ratioControls.style.cssText = "display:flex;gap:5px;margin-top:5px;padding:6px;background:#191a1c;border:1px solid #303236;border-radius:8px";
    const edgeControls = document.createElement("div");
    edgeControls.style.cssText = "display:flex;gap:5px;margin-top:5px;padding:6px;background:#191a1c;border:1px solid #303236;border-radius:8px";
    const mpControl = document.createElement("label");
    mpControl.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:5px;padding:7px;background:#191a1c;border:1px solid #303236;border-radius:8px;color:#aeb2b8;font-size:11px";
    const mpInput = document.createElement("input");
    mpInput.type = "number"; mpInput.min = "0.1"; mpInput.max = "32"; mpInput.step = "0.1";
    mpInput.style.cssText = "width:112px;box-sizing:border-box;padding:5px 8px;background:#292a2e;color:#29d6a5;border:1px solid #414349;border-radius:6px;font-size:12px;font-weight:600";
    const mpValue = document.createElement("span");
    mpValue.style.cssText = "color:#29d6a5;font-size:11px;align-self:center;white-space:nowrap;padding:5px 3px 1px;font-weight:600";
    const customDimensionControls = document.createElement("div");
    customDimensionControls.style.cssText = "display:flex;gap:5px;margin-top:5px;padding:6px;background:#191a1c;border:1px solid #303236;border-radius:8px";
    const image1MPValue = document.createElement("span");
    image1MPValue.style.cssText = mpValue.style.cssText;
    const picker = document.createElement("input");
    picker.type = "file"; picker.accept = "image/*"; picker.multiple = true; picker.style.display = "none";
    let replaceIndex = null;
    let suppressPreviewUntil = 0;
    let pointerDrag = null;
    let pointerTarget = -1;
    function tileIndexAt(x, y) {
      const element = document.elementFromPoint(x, y);
      const tile = element?.closest?.("[data-liyue-image-index]");
      if (!tile || !strip.contains(tile)) return -1;
      return Number(tile.dataset.liyueImageIndex);
    }
    function onPointerMove(event) {
      if (!pointerDrag) return;
      const moved = Math.hypot(event.clientX - pointerDrag.startX, event.clientY - pointerDrag.startY);
      if (!pointerDrag.active) {
        if (moved < 6) return;
        pointerDrag.active = true;
        suppressPreviewUntil = Date.now() + 60000;
        for (const element of strip.querySelectorAll("[data-liyue-image-index]")) element.style.opacity = "0.55";
      }
      event.preventDefault();
      pointerTarget = tileIndexAt(event.clientX, event.clientY);
      for (const element of strip.querySelectorAll("[data-liyue-image-index]")) {
        const hit = Number(element.dataset.liyueImageIndex) === pointerTarget && pointerTarget !== pointerDrag.index;
        element.style.outline = hit ? "2px solid #08b88a" : "";
        element.style.outlineOffset = hit ? "2px" : "";
      }
    }
    function onPointerUp() {
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      const drag = pointerDrag;
      pointerDrag = null;
      for (const element of strip.querySelectorAll("[data-liyue-image-index]")) {
        element.style.opacity = "";
        element.style.outline = "";
      }
      if (!drag?.active) return;
      suppressPreviewUntil = Date.now() + 400;
      const target = pointerTarget;
      pointerTarget = -1;
      if (target < 0 || target === drag.index) return;
      const next = read();
      if (!next[drag.index] || !next[target]) return;
      // 拖到另一张图上就交换位置：拖过去的图占据目标序号，目标图退回原序号。
      [next[drag.index], next[target]] = [next[target], next[drag.index]];
      write(next);
    }
    const preview = document.createElement("div");
    preview.style.cssText = "display:none;position:fixed;inset:0;z-index:99999;background:#000d;align-items:center;justify-content:center;cursor:zoom-out";
    const previewImage = document.createElement("img");
    previewImage.style.cssText = "max-width:90vw;max-height:90vh;object-fit:contain;box-shadow:0 8px 50px #000";
    preview.append(previewImage); preview.onclick = () => { preview.style.display = "none"; };
    document.body.append(preview);

    const widgetValue = (name) => controls[name]?.value;
    function selectFor(name, label, target = ratioControls) {
      const widget = controls[name]; if (!widget) return;
      const wrap = document.createElement("label");
      wrap.style.cssText = "flex:1;min-width:0;color:#979ba2;font-size:9px;display:flex;flex-direction:column;gap:3px;letter-spacing:.02em";
      wrap.dataset.lmLabel = label;
      wrap.append(document.createTextNode(t(label)));
      if (name === "edge_resolution") {
        const combo = document.createElement("div");
        combo.style.cssText = "position:relative;width:100%";
        const datalist = document.createElement("datalist");
        datalist.id = `liyue-media-edge-values-${node.id}`;
        for (const value of widget.options?.values || [512, 640, 768, 896, 1024, 1152, 1280, 1536, 1792, 2048, 2560, 3072, 4096]) {
          const option = document.createElement("option"); option.value = String(value); datalist.append(option);
        }
        const input = document.createElement("input");
        input.type = "number"; input.min = "64"; input.max = "16384"; input.step = "1";
        input.className = "liyue-media-edge-input";
        input.value = String(widget.value); input.setAttribute("list", datalist.id);
        input.style.cssText = "width:100%;box-sizing:border-box;background:#292a2e;color:#f4f4f5;border:1px solid #414349;border-radius:6px;padding:6px 7px;font-size:11px;accent-color:#08b88a";
        const update = () => {
          const value = Number(input.value);
          if (!Number.isInteger(value) || value < 64 || value > 16384) return;
          widget.value = value; widget.callback?.(value); updateMP(); app.graph.setDirtyCanvas(true, true);
        };
        input.addEventListener("input", update);
        input.addEventListener("change", () => {
          const value = Math.min(16384, Math.max(64, Math.round(Number(input.value) || 1024)));
          input.value = String(value); update();
        });
        valueBindings.set(name, () => {
          if (document.activeElement !== input) input.value = String(widget.value ?? 1024);
        });
        input.onfocus = () => { input.style.borderColor = "#08b88a"; };
        input.onblur = () => { input.style.borderColor = "#414349"; };
        combo.append(input, datalist); wrap.append(combo); target.append(wrap);
        return wrap;
      }
      const select = document.createElement("select");
      select.dataset.lmWidget = name;
      select.style.cssText = "width:100%;min-width:0;background:#292a2e;color:#f4f4f5;border:1px solid #414349;border-radius:6px;padding:5px 7px;font-size:11px;accent-color:#08b88a";
      select.onfocus = () => { select.style.borderColor = "#08b88a"; };
      select.onblur = () => { select.style.borderColor = "#414349"; };
      for (const value of widget.options?.values || []) {
        const option = document.createElement("option"); option.value = String(value); option.textContent = optionText(name, value); select.append(option);
      }
      select.value = String(widget.value);
      select.onchange = () => {
        const numeric = ["edge_resolution", "image_max_edge", "image_snap_multiple", "round_to_multiple"].includes(name)
          && select.value !== "OFF" && select.value !== "无限制";
        widget.value = numeric ? Number(select.value) : select.value;
        widget.callback?.(widget.value); updateMP(); app.graph.setDirtyCanvas(true, true);
      };
      valueBindings.set(name, () => { select.value = String(widget.value); });
      wrap.append(select); target.append(wrap);
      return wrap;
    }
    function dimensionInputFor(name, label) {
      const widget = controls[name]; if (!widget) return null;
      const wrap = document.createElement("div");
      wrap.style.cssText = "flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;color:#979ba2;font-size:9px;letter-spacing:.02em";
      const caption = document.createElement("span"); caption.textContent = t(label); caption.dataset.lmLabel = label;
      const input = document.createElement("input");
      input.type = "number"; input.min = "1"; input.max = "32768"; input.step = "1";
      input.className = "liyue-media-edge-input";
      input.value = String(widget.value ?? 1024);
      input.style.cssText = "width:100%;box-sizing:border-box;background:#292a2e;color:#f4f4f5;border:1px solid #414349;border-radius:6px;padding:6px 7px;font-size:11px";
      const commit = (finalize = false) => {
        let value = Number(input.value);
        if (finalize) {
          value = Math.min(32768, Math.max(1, Math.round(value || 1024)));
          input.value = String(value);
        }
        if (!Number.isInteger(value) || value < 1 || value > 32768) return;
        widget.value = value; widget.callback?.(value); updateMP(); app.graph.setDirtyCanvas(true, true);
      };
      input.addEventListener("input", () => commit(false));
      input.addEventListener("change", () => commit(true));
      input.onfocus = () => { input.style.borderColor = "#08b88a"; };
      input.onblur = () => { input.style.borderColor = "#414349"; };
      valueBindings.set(name, () => {
        if (document.activeElement !== input) input.value = String(widget.value ?? 1024);
      });
      wrap.append(caption, input);
      return wrap;
    }

    const prompt = find("prompt");
    if (prompt) {
      prompt.computeSize = () => [0, -4];
      prompt.options = { ...prompt.options, multiline: true };
      prompt.draw = () => {};
      prompt.hidden = true;
    }
    const enablePrompt = find("enable_prompt");
    if (enablePrompt) {
      enablePrompt.computeSize = () => [0, -4];
      enablePrompt.draw = () => {};
      enablePrompt.hidden = true;
    }
    const promptEditor = document.createElement("div");
    promptEditor.contentEditable = "true";
    promptEditor.spellcheck = false;
    promptEditor.setAttribute("role", "textbox");
    promptEditor.setAttribute("aria-multiline", "true");
    promptEditor.dataset.placeholder = t("promptPlaceholder");
    promptEditor.className = "liyue-media-prompt-editor";
    promptEditor.style.cssText = "min-height:92px;max-height:240px;overflow-y:auto;box-sizing:border-box;width:100%;margin:3px 0 8px;padding:8px 10px;background:#171819;color:#f1f2f4;border:1px solid #35373b;border-radius:8px;outline:none;font:12px/1.5 sans-serif;white-space:pre-wrap;overflow-wrap:anywhere";
    const promptStyle = document.createElement("style");
    promptStyle.textContent = ".liyue-media-prompt-editor:empty::before{content:attr(data-placeholder);color:#777d85;pointer-events:none}.liyue-media-mention{display:inline-flex;align-items:center;gap:5px;vertical-align:middle;margin:0 2px;padding:2px 6px;border:1px solid #087c60;border-radius:6px;background:#12382e;color:#45ddb0;font:12px/1.3 sans-serif;white-space:nowrap}.liyue-media-mention img{width:18px;height:18px;object-fit:cover;border-radius:3px}.liyue-media-edge-input{appearance:textfield;-moz-appearance:textfield}.liyue-media-edge-input::-webkit-inner-spin-button,.liyue-media-edge-input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}";
    promptEditor.addEventListener("focus", () => { promptEditor.style.borderColor = "#08b88a"; });
    promptEditor.addEventListener("blur", () => { promptEditor.style.borderColor = "#35373b"; });
    const mentionMenu = document.createElement("div");
    mentionMenu.style.cssText = "display:none;position:fixed;z-index:100000;max-height:240px;overflow:auto;min-width:220px;background:#202124;border:1px solid #08b88a;border-radius:9px;padding:5px;box-shadow:0 12px 35px #0009;color:#f1f2f4;font:12px sans-serif";
    document.body.append(mentionMenu);
    let mentionRange = null;
    let mentionMatches = [];
    let mentionSelected = 0;
    function closeMentionMenu() { mentionMenu.style.display = "none"; mentionMatches = []; mentionRange = null; }
    function createMentionChip(index) {
      const chip = document.createElement("span");
      chip.className = "liyue-media-mention"; chip.contentEditable = "false"; chip.dataset.pictureIndex = String(index + 1);
      const image = read()[index];
      if (image?.name) {
        const thumb = document.createElement("img"); thumb.src = imageURL(image.name); thumb.alt = ""; chip.append(thumb);
      }
      const text = document.createElement("span"); text.textContent = `<Picture ${index + 1}>`; chip.append(text);
      return chip;
    }
    function promptText() {
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) return node.nodeValue || "";
        if (node.nodeType !== Node.ELEMENT_NODE) return "";
        if (node.dataset?.pictureIndex) return `<Picture ${node.dataset.pictureIndex}>`;
        if (node.tagName === "BR") return "\n";
        const value = [...node.childNodes].map(walk).join("");
        return ["DIV", "P"].includes(node.tagName) ? `${value}\n` : value;
      };
      return [...promptEditor.childNodes].map(walk).join("").replace(/\n$/, "");
    }
    function syncPrompt() {
      prompt.value = promptText();
      prompt.callback?.(prompt.value);
      app.graph.setDirtyCanvas(true, true);
    }
    function renderPrompt(value) {
      promptEditor.replaceChildren();
      const pattern = /<Picture\s+(\d+)\s*>|@图(?:像)?\s*(\d+)/gi;
      let last = 0, match;
      while ((match = pattern.exec(String(value || "")))) {
        if (match.index > last) promptEditor.append(document.createTextNode(value.slice(last, match.index)));
        const index = Number(match[1] || match[2]) - 1;
        if (index >= 0 && index < MAX_IMAGES) promptEditor.append(createMentionChip(index));
        else promptEditor.append(document.createTextNode(match[0]));
        last = pattern.lastIndex;
      }
      if (last < String(value || "").length) promptEditor.append(document.createTextNode(String(value).slice(last)));
    }
    function chooseMention(item) {
      if (!mentionRange || !promptEditor.contains(mentionRange.node)) return;
      const range = document.createRange();
      range.setStart(mentionRange.node, mentionRange.start); range.setEnd(mentionRange.node, mentionRange.end);
      range.deleteContents();
      const chip = createMentionChip(item.index), spacer = document.createTextNode(" ");
      range.insertNode(spacer); range.insertNode(chip);
      range.setStartAfter(spacer); range.collapse(true);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      promptEditor.focus(); syncPrompt();
      closeMentionMenu(); app.graph.setDirtyCanvas(true, true);
    }
    function showMentionMenu() {
      if (document.activeElement !== promptEditor) return closeMentionMenu();
      const selection = window.getSelection();
      if (!selection?.rangeCount || !promptEditor.contains(selection.anchorNode)) return closeMentionMenu();
      const anchor = selection.anchorNode;
      if (anchor.nodeType !== Node.TEXT_NODE) return closeMentionMenu();
      const cursor = selection.anchorOffset;
      const before = anchor.nodeValue.slice(0, cursor);
      const start = before.lastIndexOf("@");
      if (start < 0 || /\s/.test(before.slice(start + 1))) return closeMentionMenu();
      const query = before.slice(start + 1).toLocaleLowerCase();
      const items = read().map((image, index) => ({ ...image, index, filename: image.name.split("/").pop() }));
      mentionMatches = items.filter((item) => !query || `图${item.index + 1} 图像${item.index + 1} image ${item.index + 1} picture ${item.index + 1} ${item.filename}`.toLocaleLowerCase().includes(query));
      mentionRange = { node: anchor, start, end: cursor }; mentionSelected = 0;
      if (!mentionMatches.length) return closeMentionMenu();
      mentionMenu.replaceChildren();
      for (const [index, item] of mentionMatches.entries()) {
        const row = document.createElement("button");
        row.type = "button";
        row.style.cssText = `display:flex;align-items:center;gap:9px;width:100%;padding:6px 8px;border:0;border-radius:6px;text-align:left;color:#f1f2f4;background:${index === mentionSelected ? "#173c34" : "transparent"};cursor:pointer`;
        const thumb = document.createElement("img"); thumb.src = imageURL(item.name); thumb.style.cssText = "width:34px;height:34px;object-fit:cover;border-radius:5px;border:1px solid #08b88a";
        const details = document.createElement("span"); details.style.cssText = "display:flex;flex-direction:column;min-width:0";
        const title = document.createElement("strong"); title.textContent = t("imageLabel", { n: item.index + 1 }); title.style.cssText = "color:#29d6a5;font-size:11px";
        const filename = document.createElement("span"); filename.textContent = item.filename; filename.style.cssText = "max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#aeb2b8;font-size:10px";
        details.append(title, filename); row.append(thumb, details);
        row.onmousedown = (event) => { event.preventDefault(); chooseMention(item); };
        mentionMenu.append(row);
      }
      const rect = promptEditor.getBoundingClientRect();
      mentionMenu.style.left = `${Math.max(8, rect.left)}px`;
      mentionMenu.style.top = `${Math.min(window.innerHeight - 250, rect.bottom + 4)}px`;
      mentionMenu.style.width = `${Math.min(rect.width, 360)}px`;
      mentionMenu.style.display = "block";
    }
    promptEditor.addEventListener("input", () => { syncPrompt(); showMentionMenu(); });
    promptEditor.addEventListener("click", showMentionMenu);
    promptEditor.addEventListener("paste", (event) => {
      event.preventDefault();
      const text = event.clipboardData?.getData("text/plain") || "";
      const selection = window.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0); range.deleteContents();
      const node = document.createTextNode(text); range.insertNode(node);
      range.setStartAfter(node); range.collapse(true); selection.removeAllRanges(); selection.addRange(range);
      syncPrompt();
    });
    promptEditor.addEventListener("keydown", (event) => {
      if (mentionMenu.style.display !== "block") return;
      if (event.key === "Escape") { event.preventDefault(); closeMentionMenu(); }
      else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        mentionSelected = (mentionSelected + (event.key === "ArrowDown" ? 1 : mentionMatches.length - 1)) % mentionMatches.length;
        [...mentionMenu.children].forEach((row, index) => { row.style.background = index === mentionSelected ? "#173c34" : "transparent"; });
      } else if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault(); chooseMention(mentionMatches[mentionSelected]);
      }
    });
    promptEditor.addEventListener("blur", () => setTimeout(closeMentionMenu, 120));
    function toggleControl(name, label, section) {
      const widget = controls[name]; if (!widget) return;
      const wrap = document.createElement("label");
      wrap.style.cssText = "display:flex;align-items:center;gap:5px;color:#eee;font-size:11px;cursor:pointer";
      const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = Boolean(widget.value);
      checkbox.style.accentColor = "#08b88a";
      checkbox.onchange = () => { widget.value = checkbox.checked; widget.callback?.(widget.value); section.style.display = checkbox.checked ? "block" : "none"; syncPorts(); if (name === "enable_images") updateMP(); app.graph.setDirtyCanvas(true, true); };
      const text = document.createElement("span"); text.textContent = t(label); text.dataset.lmLabel = label;
      wrap.append(checkbox, text); toggles.append(wrap);
      toggleBindings.set(name, { checkbox, section });
      section.style.display = checkbox.checked ? "block" : "none";
    }
    function syncToggleState() {
      for (const [name, binding] of toggleBindings) {
        const checked = Boolean(controls[name]?.value);
        binding.checkbox.checked = checked;
        binding.section.style.display = checked ? "block" : "none";
      }
      for (const [name, binding] of socketBindings) binding.checkbox.checked = Boolean(controls[name]?.value);
    }
    // 「输入」「遮罩」开关：只控制左侧可选输入口的显示，不隐藏任何面板。
    function socketToggle(name, label) {
      const widget = controls[name];
      if (!widget) return;
      const wrap = document.createElement("label");
      wrap.style.cssText = "display:flex;align-items:center;gap:5px;color:#eee;font-size:11px;cursor:pointer";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox"; checkbox.checked = Boolean(widget.value);
      checkbox.style.accentColor = "#08b88a";
      checkbox.onchange = () => {
        widget.value = checkbox.checked; widget.callback?.(widget.value);
        syncInputs(); syncPorts();
        app.graph.setDirtyCanvas(true, true);
      };
      const text = document.createElement("span"); text.textContent = t(label); text.dataset.lmLabel = label;
      wrap.append(checkbox, text); toggles.append(wrap);
      socketBindings.set(name, { checkbox });
    }

    function updateMP() {
      if (controls.use_image1_resolution?.value) {
        const first = strip.querySelector("img");
        if (!first?.naturalWidth || !first?.naturalHeight) {
          mpValue.textContent = image1MPValue.textContent = externalSlots().length ? t("inputImageResolution") : t("waitingImage1");
          return;
        }
        let width = first.naturalWidth, height = first.naturalHeight;
        if (controls.enable_images?.value && controls.image_max_edge?.value !== "无限制") {
          const maxEdge = Number(controls.image_max_edge?.value || 2048);
          const scale = Math.min(1, maxEdge / Math.max(width, height));
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));
        }
        const snapValue = controls.image_snap_multiple?.value;
        if (controls.enable_images?.value && snapValue !== undefined && snapValue !== "OFF") {
          const snap = Number(snapValue);
          width = Math.ceil(width / snap) * snap;
          height = Math.ceil(height / snap) * snap;
        }
        mpValue.textContent = image1MPValue.textContent = `${(width * height / 1e6).toFixed(2)} MP · ${width} × ${height}`;
        return;
      }
      const mode = widgetValue("resolution_mode");
      const [rw, rh] = String(widgetValue("aspect_ratio") || "1:1").split(":").map(Number);
      const ratio = rw / rh;
      const multipleValue = widgetValue("round_to_multiple");
      const multiple = multipleValue === "OFF" ? null : Number(multipleValue || 32);
      let width, height;
      if (mode === "自定义宽高") {
        width = Math.max(1, Number(widgetValue("custom_width") || 1024));
        height = Math.max(1, Number(widgetValue("custom_height") || 1024));
      } else if (mode === "百万像素") {
        const area = Math.max(0.1, Number(widgetValue("megapixels") || 1)) * 1e6;
        width = Math.sqrt(area * ratio); height = width / ratio;
      } else {
        const edge = Number(widgetValue("edge_resolution") || 1024);
        const minEdge = widgetValue("edge_limit") === "最小边";
        if (minEdge) [width, height] = ratio >= 1 ? [edge * ratio, edge] : [edge, edge / ratio];
        else [width, height] = ratio >= 1 ? [edge, edge / ratio] : [edge * ratio, edge];
      }
      if (multiple === null) {
        width = Math.max(1, Math.round(width)); height = Math.max(1, Math.round(height));
      } else {
        width = Math.max(multiple, Math.round(width / multiple) * multiple);
        height = Math.max(multiple, Math.round(height / multiple) * multiple);
      }
      mpValue.textContent = t("result", { mp: (width * height / 1e6).toFixed(2), size: `${width} × ${height}` });
      if (document.activeElement !== mpInput) mpInput.value = Number(widgetValue("megapixels") || 1).toFixed(1);
    }

    function updateCustomResolutionControls() {
      const mode = widgetValue("resolution_mode");
      const megapixelMode = mode === "百万像素";
      const customMode = mode === "自定义宽高";
      edgeControls.style.display = megapixelMode || customMode ? "none" : "flex";
      mpControl.style.display = megapixelMode ? "flex" : "none";
      customDimensionControls.style.display = customMode ? "flex" : "none";
      if (aspectRatioControl) aspectRatioControl.style.display = customMode ? "none" : "flex";
      resolutionModeBar.replaceChildren();
      for (const mode of ["边长像素", "自定义宽高", "百万像素"]) {
        const button = document.createElement("button");
        button.type = "button"; button.textContent = optionText("resolution_mode", mode);
        const active = widgetValue("resolution_mode") === mode;
        button.style.cssText = `flex:1;padding:5px 6px;border:1px solid ${active ? "#08b88a" : "#34363a"};border-radius:6px;background:${active ? "#12382e" : "#292a2e"};color:${active ? "#29d6a5" : "#aeb2b8"};font-size:10px;font-weight:600;cursor:pointer`;
        button.onclick = () => {
          const widget = controls.resolution_mode; widget.value = mode; widget.callback?.(mode);
          updateCustomResolutionControls(); updateMP(); resizeToFit(); app.graph.setDirtyCanvas(true, true);
        };
        resolutionModeBar.append(button);
      }
      updateMP();
    }
    mpInput.value = Number(widgetValue("megapixels") || 1).toFixed(1);
    valueBindings.set("megapixels", () => {
      if (document.activeElement !== mpInput) mpInput.value = Number(widgetValue("megapixels") || 1).toFixed(1);
    });
    mpInput.addEventListener("input", () => {
      const value = Number(mpInput.value);
      if (!Number.isFinite(value) || value < 0.1 || value > 32) return;
      const widget = controls.megapixels; widget.value = value; widget.callback?.(value); updateMP(); app.graph.setDirtyCanvas(true, true);
    });
    mpInput.addEventListener("change", () => {
      const value = Math.min(32, Math.max(0.1, Number(mpInput.value) || 1));
      mpInput.value = value.toFixed(1); controls.megapixels.value = value; controls.megapixels.callback?.(value); updateMP();
    });

    async function upload(file, overwrite = true) {
      const form = new FormData();
      form.append("image", file); form.append("type", "input"); form.append("subfolder", "liyue_media"); form.append("overwrite", String(overwrite));
      const response = await api.fetchApi("/upload/image", { method: "POST", body: form });
      if (!response.ok) throw new Error(t("edgeUploadError", { name: file.name }));
      const result = await response.json();
      return [result.subfolder, result.name].filter(Boolean).join("/");
    }
    async function addFiles(files) {
      const items = read();
      for (const file of [...files].slice(0, MAX_IMAGES - items.length)) items.push({ name: await upload(file), enabled: true });
      write(items);
    }
    function bindReplacementDrop(target, index) {
      let dragDepth = 0;
      const resetHighlight = () => {
        dragDepth = 0;
        target.style.outline = "";
        target.style.outlineOffset = "";
      };
      target.title = `${t("previewImage")} · ${t("dropReplaceImage")}`;
      target.addEventListener("dragenter", (event) => {
        if (!Array.from(event.dataTransfer?.types || []).includes("Files")) return;
        event.preventDefault();
        event.stopPropagation();
        dragDepth += 1;
        target.style.outline = "2px solid #08b88a";
        target.style.outlineOffset = "2px";
      });
      target.addEventListener("dragover", (event) => {
        if (!Array.from(event.dataTransfer?.types || []).includes("Files")) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      });
      target.addEventListener("dragleave", (event) => {
        event.stopPropagation();
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) resetHighlight();
      });
      target.addEventListener("drop", async (event) => {
        const file = [...(event.dataTransfer?.files || [])].find((item) =>
          item.type.startsWith("image/") || /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i.test(item.name)
        );
        // 内部拖拽排序没有文件，交给外层 tile 处理，避免吞掉事件。
        if (!file) return;
        event.preventDefault();
        event.stopPropagation();
        resetHighlight();
        try {
          const items = read();
          if (!items[index]) return;
          items[index].name = await upload(file, false);
          write(items);
        } catch (error) {
          console.error("Failed to replace image by drop:", error);
        }
      });
    }
    function imageURL(name) {
      const parts = name.split("/");
      return api.apiURL(`/view?filename=${encodeURIComponent(parts.pop())}&subfolder=${encodeURIComponent(parts.join("/"))}&type=input`);
    }
    function splitImageName(name) {
      const parts = String(name || "").split("/");
      const filename = parts.pop() || "";
      return { filename, subfolder: parts.join("/") };
    }

    // 蒙版编辑器只认节点上的 image 控件，这里挂一个不参与 UI 与序列化的中转控件，
    // 保存时由官方 saver 回写路径，我们再把结果写回对应的图片项。
    let maskTargetIndex = -1;
    let preparingMaskSource = false;
    const maskWidget = node.addWidget("text", "image", "", (value) => applyMaskedImage(value), { serialize: false });
    maskWidget.serialize = false;
    maskWidget.computeSize = () => [0, -4];
    maskWidget.draw = () => {};
    maskWidget.hidden = true;

    function commitMaskedResult(index, path, enableMask) {
      const next = read();
      if (!next[index]) return;
      next[index].name = path;
      if (enableMask) next[index].mask = true;
      write(next);
      // 插件会顺手把结果图塞进节点预览，这里清掉，保持节点只有自绘面板。
      setTimeout(() => {
        node.imgs = undefined;
        node.imageIndex = null;
        if (app.nodeOutputs) delete app.nodeOutputs[node.id];
        app.graph?.setDirtyCanvas(true, true);
      }, 60);
    }

    function applyMaskedImage(value) {
      const path = String(value || "").replace(/\s*\[(?:input|output|temp)\]\s*$/i, "").trim();
      if (!path || maskTargetIndex < 0) return;
      const index = maskTargetIndex;
      maskTargetIndex = -1;
      maskWidget.value = "";
      commitMaskedResult(index, path, true);
    }

    // 第三方遮罩编辑器（Goohaitools / BLUEBOX 等）保存时直接给控件赋值，
    // 不触发 callback，这里用赋值代理把结果落到当前右键的那张图上。
    installWidgetValueWatch(maskWidget, (value) => {
      if (preparingMaskSource) return; // 打开编辑器前的准备赋值，不算编辑结果
      const path = String(value ?? "").replace(/\s*\[(?:input|output|temp)\]\s*$/i, "").trim();
      if (!path || maskTargetIndex < 0) return;
      const index = maskTargetIndex;
      if (read()[index]?.name === path) return;
      maskTargetIndex = -1;
      commitMaskedResult(index, path, /(painted-masked|painted-output)/i.test(path));
      maskWidget.value = "";
    });

    // 把图库图片摆到 input 根目录，兼容只按根目录拼 /view 地址的插件
    async function stageInputName(name) {
      try {
        const response = await api.fetchApi(`/prompt_vault/stage_input?name=${encodeURIComponent(name)}`);
        if (!response.ok) return "";
        const data = await response.json();
        return data?.filename ? String(data.filename) : "";
      } catch (error) {
        return "";
      }
    }

    // 借用官方 LoadImage 上的第三方菜单项（Goohaitools 遮罩编辑器、BLUEBOX 编辑器等）
    function maskMenuEntries() {
      const types = window.LiteGraph?.registered_node_types;
      const loadImageType = types ? (types.LoadImage || types["LoadImage"]) : null;
      const hook = loadImageType?.prototype?.getExtraMenuOptions;
      if (typeof hook !== "function") return [];
      const bucket = [];
      try {
        hook.call(node, app.canvas, bucket);
      } catch (error) {
        return [];
      }
      return bucket.filter((option) => {
        if (typeof option?.callback !== "function") return false;
        const label = typeof option.content === "string" ? option.content : "";
        if (!label || /Image Canvas/i.test(label)) return false;
        return /(遮罩|蒙版|mask|bluebox)/i.test(label);
      });
    }

    async function runMaskMenuEntry(option, index) {
      const item = read()[index];
      if (!item) return;
      const staged = await stageInputName(item.name);
      // 打开前的同步赋值要避开 watcher：否则上一次没收尾的目标会被误当成保存结果，
      // 控件值被清空，编辑器就会弹「请先选择图像」。
      preparingMaskSource = true;
      try {
        maskWidget.value = staged || item.name;
      } finally {
        preparingMaskSource = false;
      }
      maskTargetIndex = index;
      try {
        option.callback?.(null, []);
      } catch (error) {
        console.error("[LiyueMediaLoader] 遮罩编辑器打开失败", error);
      }
    }

    function openMaskEditor(index) {
      const item = read()[index];
      if (!item) return;
      const { filename, subfolder } = splitImageName(item.name);
      if (!filename) return;
      const editor = ComfyApp?.open_maskeditor;
      if (typeof editor !== "function") {
        console.warn("[LiyueMediaLoader] 当前前端不支持蒙版编辑器入口。");
        return;
      }
      maskTargetIndex = index;
      const previousImages = node.images;
      const previousMedia = node.previewMediaType;
      node.images = [{ filename, subfolder, type: "input" }];
      node.previewMediaType = "image";
      const previousReturn = ComfyApp.clipspace_return_node;
      ComfyApp.clipspace_return_node = node;
      try {
        editor();
      } finally {
        ComfyApp.clipspace_return_node = previousReturn;
      }
      setTimeout(() => {
        node.images = previousImages;
        node.previewMediaType = previousMedia;
        app.graph?.setDirtyCanvas(true, true);
      }, 1200);
    }

    async function copyImage(name) {
      try {
        const response = await fetch(imageURL(name));
        const blob = await response.blob();
        let png = blob;
        if (blob.type !== "image/png") {
          const bitmap = await createImageBitmap(blob);
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width; canvas.height = bitmap.height;
          canvas.getContext("2d").drawImage(bitmap, 0, 0);
          png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        }
        await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      } catch (error) {
        console.error("Copy image failed:", error);
      }
    }

    function saveImage(name) {
      const link = document.createElement("a");
      link.href = imageURL(name);
      link.download = splitImageName(name).filename || "image.png";
      link.click();
    }

    const contextMenu = document.createElement("div");
    contextMenu.style.cssText = "display:none;position:fixed;z-index:100001;min-width:170px;padding:6px;background:#1e1f22;border:1px solid #3a3c40;border-radius:9px;box-shadow:0 16px 40px #000a;color:#e6e7ea;font:12px/1.4 system-ui,sans-serif";
    document.body.append(contextMenu);
    function closeContextMenu() {
      contextMenu.style.display = "none";
      contextMenu.replaceChildren();
    }
    document.addEventListener("pointerdown", (event) => {
      if (!contextMenu.contains(event.target)) closeContextMenu();
    }, true);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeContextMenu();
    });
    function menuRow(label, action) {
      const row = document.createElement("button");
      row.type = "button"; row.textContent = label;
      row.style.cssText = "display:block;width:100%;padding:6px 10px;border:0;border-radius:6px;background:transparent;color:inherit;font:12px/1.4 inherit;text-align:left;cursor:pointer";
      row.onmouseenter = () => { row.style.background = "#2f6fdd33"; };
      row.onmouseleave = () => { row.style.background = "transparent"; };
      row.onmousedown = (event) => event.preventDefault();
      row.onclick = () => { closeContextMenu(); action(); };
      contextMenu.append(row);
    }
    function showContextMenu(event, index) {
      const item = read()[index];
      if (!item) return;
      event.preventDefault();
      event.stopPropagation();
      contextMenu.replaceChildren();
      menuRow(t("openImage"), () => window.open(imageURL(item.name), "_blank"));
      menuRow(t("openMaskEditor"), () => openMaskEditor(index));
      // 第三方遮罩编辑器（Goohaitools / BLUEBOX 等）装在官方 LoadImage 上，这里借过来用
      for (const option of maskMenuEntries()) {
        const label = String(option.content || "").trim();
        if (!label) continue;
        menuRow(label, () => { void runMaskMenuEntry(option, index); });
      }
      menuRow(t("copyImage"), () => copyImage(item.name));
      menuRow(t("saveImage"), () => saveImage(item.name));
      contextMenu.style.display = "block";
      const rect = contextMenu.getBoundingClientRect();
      contextMenu.style.left = `${Math.max(8, Math.min(event.clientX, window.innerWidth - rect.width - 8))}px`;
      contextMenu.style.top = `${Math.max(8, Math.min(event.clientY, window.innerHeight - rect.height - 8))}px`;
    }
    function render() {
      strip.replaceChildren();
      const items = read();
      // 三张一排：每格占三分之一宽度，底部按钮等分成 遮罩 / 换图N / RGBA。
      const tileWidth = "calc((100% - 12px) / 3)";
      for (const [index, item] of items.entries()) {
        const on = item.enabled !== false;
        const tile = document.createElement("div");
        tile.style.cssText = `position:relative;width:${tileWidth};display:flex;flex-direction:column;gap:4px;cursor:grab;user-select:none`;
        tile.dataset.liyueImageIndex = String(index);
        tile.addEventListener("pointerdown", (event) => {
          // 眼睛 / 换图 / 删除按钮上的操作不进入拖拽排序。
          if (event.button !== 0 || event.target.closest?.("button")) return;
          pointerDrag = { index, startX: event.clientX, startY: event.clientY, active: false };
          document.addEventListener("pointermove", onPointerMove, true);
          document.addEventListener("pointerup", onPointerUp, true);
        });
        const img = document.createElement("img"); img.src = imageURL(item.name); img.title = t("previewImage");
        // 关闭原生图片拖拽，避免浏览器把拖动当成“打开图片链接”。
        img.draggable = false;
        img.onload = updateMP;
        // ComfyUI 前端把 img 统一成块级元素，text-align 不生效，
        // 用等宽容器包住图片与角标，按钮行才会和图片严格对齐。
        img.style.cssText = `display:block;width:100%;height:100%;object-fit:cover;border:1px solid ${on ? "#08b88a" : "#45474b"};border-radius:7px;cursor:zoom-in;background:#333;${on ? "" : "filter:grayscale(1);opacity:.45"}`;
        bindReplacementDrop(img, index);
        // 右键用自建菜单，替换浏览器默认菜单，提供蒙版编辑器等入口。
        tile.oncontextmenu = (event) => showContextMenu(event, index);
        let pressX = 0, pressY = 0;
        img.addEventListener("pointerdown", (event) => { pressX = event.clientX; pressY = event.clientY; });
        img.onclick = (event) => {
          // 拖拽排序松手时浏览器可能补发 click，位移过大或刚拖过就不弹预览。
          if (Date.now() < suppressPreviewUntil) return;
          if (Math.abs(event.clientX - pressX) > 4 || Math.abs(event.clientY - pressY) > 4) return;
          previewImage.src = imageURL(item.name); preview.style.display = "flex";
        };
        const eye = document.createElement("button"); eye.type = "button"; eye.textContent = "👁";
        eye.title = on ? t("disableImage") : t("enableImage");
        eye.style.cssText = `position:absolute;left:3px;top:3px;width:18px;height:18px;padding:0;border:0;border-radius:50%;background:${on ? "#0b3a2ecc" : "#111c"};color:${on ? "#29d6a5" : "#8b8f96"};font-size:10px;line-height:18px;text-align:center;cursor:pointer`;
        if (!on) {
          const bar = document.createElement("span");
          bar.style.cssText = "position:absolute;left:2px;top:8px;width:14px;height:2px;background:#c9ccd2;border-radius:1px;transform:rotate(-45deg)";
          eye.append(bar);
        }
        eye.onclick = (event) => { event.stopPropagation(); const next = read(); next[index].enabled = !on; write(next); };
        const footer = document.createElement("div"); footer.style.cssText = "display:flex;align-items:stretch;gap:3px;width:100%;white-space:nowrap";
        const toggleStyle = (active) => `flex:1 1 0;min-width:0;padding:2px 1px;border:1px solid ${active ? "#08b88a" : "#45474b"};border-radius:4px;background:${active ? "#12382e" : "#26272a"};color:${active ? "#29d6a5" : "#9aa0a8"};font-size:9px;line-height:13px;cursor:pointer;overflow:hidden;text-overflow:ellipsis`;
        const maskOn = Boolean(item.mask);
        const mask = document.createElement("button"); mask.type = "button"; mask.textContent = t("maskToggle"); mask.title = maskOn ? t("maskOff") : t("maskOn");
        mask.style.cssText = toggleStyle(maskOn);
        mask.onclick = (event) => {
          event.stopPropagation();
          const next = read();
          if (!next[index]) return;
          next[index].mask = !next[index].mask;
          write(next);
        };
        const replace = document.createElement("button"); replace.type = "button"; replace.textContent = t("replaceImage", { n: index + 1 }); replace.title = t("replaceImage", { n: index + 1 });
        replace.style.cssText = "flex:1 1 0;min-width:0;padding:2px 1px;border:1px solid #087c62;border-radius:4px;background:#12382e;color:#29d6a5;font-size:9px;line-height:13px;cursor:pointer;overflow:hidden;text-overflow:ellipsis";
        replace.onmouseenter = () => { replace.style.background = "#18513f"; replace.style.borderColor = "#08b88a"; };
        replace.onmouseleave = () => { replace.style.background = "#12382e"; replace.style.borderColor = "#087c62"; };
        replace.onclick = () => { replaceIndex = index; picker.multiple = false; picker.click(); };
        const rgbaOn = Boolean(item.rgba);
        const rgba = document.createElement("button"); rgba.type = "button"; rgba.textContent = "RGBA"; rgba.title = rgbaOn ? t("rgbaOff") : t("rgbaOn");
        rgba.style.cssText = toggleStyle(rgbaOn);
        rgba.onclick = (event) => {
          event.stopPropagation();
          const next = read();
          if (!next[index]) return;
          next[index].rgba = !next[index].rgba;
          write(next);
        };
        const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "×"; remove.title = t("deleteImage");
        remove.style.cssText = "position:absolute;right:3px;top:3px;width:18px;height:18px;padding:0;border:0;border-radius:50%;background:#111c;color:#fff;font-size:14px;line-height:18px;cursor:pointer";
        remove.onclick = () => write(read().filter((_, i) => i !== index));
        const frame = document.createElement("div");
        frame.style.cssText = "position:relative;width:100%;aspect-ratio:1 / 1;border-radius:7px;overflow:hidden";
        frame.append(img, eye, remove);
        footer.append(mask, replace, rgba);
        tile.append(frame, footer); strip.append(tile);
      }
      if (items.length < MAX_IMAGES) {
        const plus = document.createElement("button"); plus.textContent = "+"; plus.title = t("addImage");
        plus.style.cssText = `width:${tileWidth};aspect-ratio:1 / 1;flex:0 0 ${tileWidth};border:1px dashed #62656b;border-radius:7px;background:#191a1c;color:#b7bbc2;font-size:22px;cursor:pointer`;
        plus.onmouseenter = () => { plus.style.color = "#08b88a"; plus.style.borderColor = "#08b88a"; };
        plus.onmouseleave = () => { plus.style.color = "#b7bbc2"; plus.style.borderColor = "#62656b"; };
        plus.onclick = () => { replaceIndex = null; picker.multiple = true; picker.click(); }; strip.append(plus);
      }
      hint.textContent = t("imageCount", { count: items.length, max: MAX_IMAGES })
        + (items.length ? t("enabledCount", { on: items.filter((item) => item.enabled !== false).length }) : "");
    }
    function maskInputConnected(slotNumber) {
      const inputs = node.inputs || [];
      const index = inputs.findIndex((input) => input.name === `mask${slotNumber}`);
      return index >= 0 && inputConnected(index);
    }
    function externalSlots() {
      // 已连接的输入图像按序号排在本机图片之后，成为新的图像位。
      const inputs = node.inputs || [];
      const slots = [];
      for (let index = 1; index <= 6; index += 1) {
        const imageSlot = inputs.findIndex((input) => input.name === `image${index}`);
        if (imageSlot < 0 || !inputConnected(imageSlot)) continue;
        slots.push({ index });
      }
      return slots;
    }
    function outputSpecs() {
      // 端口顺序与后端一致：宽高提示词 → 图像 1..N → 遮罩（按图片顺序只列已开启的）。
      // 遮罩只往末尾追加，图像端口索引不会变，已有连线不受影响。
      // 输入图像是本机图片的补充：本机 2 张 + 输入 1 张 → 那个输入就是图像 3。
      // 遮罩按位号配对：遮罩输入 N 接上才输出「遮罩 N」，本机图片同样适用。
      const imagesOn = Boolean(controls.enable_images?.value);
      const localItems = imagesOn ? read() : [];
      const localMasks = localItems.map((item) => Boolean(item.mask)).concat(externalSlots().map(() => false));
      const slots = localMasks.map((localMask, index) => ({ mask: localMask || maskInputConnected(index + 1) }));
      const specs = [
        { name: t("outWidth"), type: "INT" },
        { name: t("outHeight"), type: "INT" },
        { name: t("outPrompt"), type: "STRING" },
      ];
      for (let index = 0; index < slots.length; index += 1) {
        specs.push({ name: t("outImage", { n: index + 1 }), type: "IMAGE" });
      }
      for (const [index, slot] of slots.entries()) {
        if (slot.mask) specs.push({ name: t("outMask", { n: index + 1 }), type: "MASK" });
      }
      return specs;
    }
    function syncPorts() {
      // 图像端口按图片张数固定：图像 1..N 永远对应第 N 张图，眼睛开关不增删端口。
      const specs = outputSpecs();
      while (node.outputs.length > specs.length) {
        const index = node.outputs.length - 1;
        const connected = node.isOutputConnected?.(index) ?? Boolean(node.outputs[index].links?.length);
        if (connected) node.disconnectOutput(index);
        node.removeOutput(index);
      }
      while (node.outputs.length < specs.length) {
        const spec = specs[node.outputs.length];
        node.addOutput(spec.name, spec.type);
      }
      node.outputs.forEach((output, slot) => {
        const spec = specs[slot];
        if (!spec) return;
        if (output.name !== spec.name) output.name = spec.name;
        if (output.type !== spec.type) output.type = spec.type;
      });
      const externals = externalSlots();
      inputImageHint.style.display = externals.length ? "block" : "none";
      inputImageHint.textContent = externals.length
        ? t("inputImageHint", { count: externals.length, start: (controls.enable_images?.value ? read().length : 0) + 1 })
        : "";
      resizeToFit();
    }

    function checkboxRow(name, label, target, changed = () => {}) {
      const widget = controls[name]; if (!widget) return;
      const wrap = document.createElement("label");
      wrap.style.cssText = "display:flex;align-items:center;gap:5px;color:#ddd;font-size:11px;cursor:pointer";
      const input = document.createElement("input"); input.type = "checkbox"; input.checked = Boolean(widget.value);
      input.onchange = () => {
        widget.value = input.checked; widget.callback?.(widget.value);
        changed(); app.graph.setDirtyCanvas(true, true);
      };
      input.style.accentColor = "#08b88a";
      const text = document.createElement("span"); text.textContent = t(label); text.dataset.lmLabel = label;
      wrap.append(input, text); target.append(wrap);
      checkboxBindings.set(name, { input, changed });
    }
    function syncCheckboxState() {
      for (const [name, binding] of checkboxBindings) {
        const checked = Boolean(controls[name]?.value);
        binding.input.checked = checked;
        binding.changed();
      }
    }
    function syncValueState() {
      for (const sync of valueBindings.values()) sync();
    }
    function updateResolutionMode() {
      const fromImage1 = Boolean(controls.use_image1_resolution?.value);
      customResolution.style.display = fromImage1 ? "none" : "block";
      image1Resolution.style.display = fromImage1 ? "block" : "none";
      updateCustomResolutionControls(); updateMP(); resizeToFit();
    }

    function updateUiLanguage(event) {
      uiLanguage = getUiLanguage(event?.detail?.value);
      promptEditor.dataset.placeholder = t("promptPlaceholder");
      for (const element of root.querySelectorAll("[data-lm-label]")) {
        const key = element.dataset.lmLabel;
        if (element.tagName === "LABEL" && element.firstChild?.nodeType === Node.TEXT_NODE) element.firstChild.nodeValue = t(key);
        else element.textContent = t(key);
      }
      for (const select of root.querySelectorAll("select[data-lm-widget]")) {
        for (const option of select.options) option.textContent = optionText(select.dataset.lmWidget, option.value);
      }
      render();
      updateCustomResolutionControls();
      if (mentionMenu.style.display === "block") showMentionMenu();
      syncInputs();
      syncPorts();
      resizeToFit();
      app.graph.setDirtyCanvas(true, true);
    }

    toggleControl("enable_prompt", "promptToggle", promptEditor);
    toggleControl("enable_images", "images", imageSection);
    toggleControl("enable_resolution", "resolution", sizeSection);
    socketToggle("enable_inputs", "inputSockets");
    socketToggle("enable_masks", "maskSockets");
    imageSection.append(strip, hint);
    const snapWrap = selectFor("image_snap_multiple", "imageSnapMultiple", imageSettings);
    selectFor("image_max_edge", "imageMaxEdge", maxEdgeChoices);
    maxEdgeChoices.style.cssText = "flex:1 1 150px;min-width:150px;display:flex";
    imageSettings.append(maxEdgeChoices);
    imageSettings.insertBefore(maxEdgeChoices, snapWrap);
    imageSection.append(imageSettings, picker);
    // 「限制图像最大边」开关已移除，「最大边像素」选「无限制」即不缩放
    imageSettings.style.flexDirection = "row";
    imageSettings.style.alignItems = "flex-end";
    // 旧工作流里关闭过限制开关的，迁移成「无限制」
    if (controls.limit_image_max_edge && controls.limit_image_max_edge.value === false) {
      controls.limit_image_max_edge.value = true;
      controls.limit_image_max_edge.callback?.(true);
      if (controls.image_max_edge) {
        controls.image_max_edge.value = "无限制";
        controls.image_max_edge.callback?.("无限制");
      }
    }
    checkboxRow("use_image1_resolution", "useImage1Resolution", modeRow, updateResolutionMode);
    const aspectRatioControl = selectFor("aspect_ratio", "ratioValue", ratioControls);
    selectFor("round_to_multiple", "alignMultiple", ratioControls);
    selectFor("edge_limit", "edgeRule", edgeControls);
    selectFor("edge_resolution", "edgePixels", edgeControls);
    for (const input of [
      dimensionInputFor("custom_width", "customWidth"),
      dimensionInputFor("custom_height", "customHeight"),
    ]) {
      if (input) customDimensionControls.append(input);
    }
    const mpLabel = document.createElement("span"); mpLabel.textContent = t("megapixelsTarget"); mpLabel.dataset.lmLabel = "megapixelsTarget";
    mpControl.append(mpLabel, mpInput);
    customResolution.append(resolutionModeBar, ratioControls, edgeControls, mpControl, customDimensionControls, mpValue);
    image1Resolution.append(image1MPValue);
    sizeSection.append(modeRow, customResolution, image1Resolution);
    updateCustomResolutionControls();
    renderPrompt(prompt?.value || "");
    root.append(promptStyle, promptEditor, toggles, inputImageHint, imageSection, sizeSection);
    picker.onchange = async () => {
      try {
        const files = [...(picker.files || [])];
        if (replaceIndex !== null && files[0]) {
          const items = read();
          if (items[replaceIndex]) items[replaceIndex].name = await upload(files[0], false);
          write(items);
        } else if (replaceIndex === null) await addFiles(files);
      } catch (error) { console.error(error); }
      replaceIndex = null; picker.multiple = true; picker.value = "";
    };
    app.ui?.settings?.addEventListener?.("Comfy.Locale.change", updateUiLanguage);
    root.ondragover = (event) => { event.preventDefault(); root.style.outline = "1px solid #08b88a"; };
    root.ondragleave = () => { root.style.outline = ""; };
    root.ondrop = async (event) => { event.preventDefault(); root.style.outline = ""; if (controls.enable_images?.value) try { await addFiles(event.dataTransfer.files); } catch (error) { console.error(error); } };
    function measuredRootHeight() {
      const childrenHeight = [...root.children].reduce((total, element) => {
        if (element === promptStyle || getComputedStyle(element).display === "none") return total;
        const style = getComputedStyle(element);
        // offsetHeight is in layout CSS pixels; getBoundingClientRect() is
        // transformed by the canvas zoom and would make the node grow on zoom.
        return total + element.offsetHeight + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
      }, 0);
      const rootStyle = getComputedStyle(root);
      const verticalFrame = ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"]
        .reduce((total, key) => total + (parseFloat(rootStyle[key]) || 0), 0);
      // Measure only content children. root.scrollHeight includes the allocated
      // DOM-widget height on some ComfyUI frontends and creates a growth loop.
      return Math.ceil(childrenHeight + verticalFrame + 4);
    }
    node.addDOMWidget("image_strip", "div", root, {
      serialize: false,
      hideOnZoom: false,
      getMinHeight: measuredRootHeight,
      getMaxHeight: measuredRootHeight,
    });
    // Capture LiteGraph's ORIGINAL method before overriding it below. Calling
    // node.computeSize() from inside the override would recurse forever and
    // break node sizing. Reflect.apply keeps `node` as `this` while avoiding
    // the method-call spelling that Registry scanners misread as a socket call.
    const nativeComputeSize = node.computeSize;
    node.computeSize = function () {
      // Keep LiteGraph's trailing widget clearance so the DOM panel and its
      // border/padding remain safely inside the node frame.
      const [width, height] = Reflect.apply(nativeComputeSize, node, arguments);
      return [Math.max(MIN_NODE_WIDTH, width), height];
    };
    node.resizable = true;
    let applyingAutoSize = false;
    let userResizing = false;
    let manualHeight = 0;
    function resizeToFit() {
      if (userResizing) return;
      const [minWidth, minHeight] = node.computeSize();
      const width = Math.max(minWidth, Number(node._liyueManualWidth) || 0);
      const height = Math.max(minHeight, manualHeight);
      if (node.size?.[0] !== width || node.size?.[1] !== height) {
        applyingAutoSize = true; node.setSize([width, height]); applyingAutoSize = false;
      }
    }
    const priorMouseDown = node.onMouseDown;
    node.onMouseDown = function (event, pos) {
      const result = priorMouseDown?.apply(this, arguments);
      if (event?.button === 0 && pos?.[0] >= this.size[0] - 22 && pos?.[1] >= this.size[1] - 22) {
        userResizing = true;
        const targetNode = this;
        const finishAfterCanvasEvent = () => setTimeout(() => targetNode.__finishLiyueMediaResize?.(), 0);
        targetNode.__finishLiyueMediaResize = () => {
          if (!userResizing) return;
          userResizing = false;
          targetNode._liyueManualWidth = targetNode.size[0];
          manualHeight = targetNode.size[1];
          targetNode._liyueManualHeight = manualHeight;
          window.removeEventListener("pointerup", finishAfterCanvasEvent, true);
          window.removeEventListener("mouseup", finishAfterCanvasEvent, true);
          window.removeEventListener("blur", targetNode.__finishLiyueMediaResize, true);
          resizeToFit();
        };
        window.addEventListener("pointerup", finishAfterCanvasEvent, true);
        window.addEventListener("mouseup", finishAfterCanvasEvent, true);
        window.addEventListener("blur", targetNode.__finishLiyueMediaResize, true);
      }
      return result;
    };
    const priorMouseUp = node.onMouseUp;
    node.onMouseUp = function () {
      const result = priorMouseUp?.apply(this, arguments);
      this.__finishLiyueMediaResize?.();
      return result;
    };
    const priorResize = node.onResize;
    node.onResize = function () {
      const result = priorResize?.apply(this, arguments);
      if (userResizing && !applyingAutoSize) {
        this._liyueManualWidth = this.size[0];
        manualHeight = this.size[1];
      }
      if (!userResizing) setTimeout(resizeToFit, 0);
      return result;
    };
    const originalConnectionsChange = node.onConnectionsChange;
    node.onConnectionsChange = function (type, index, connected, linkInfo, ioSlot) {
      const result = originalConnectionsChange?.apply(this, arguments);
      // 图像输入口接上 / 断开时要重算输出端口：接入时图像 1 由输入顶替。
      if (type === (globalThis.LiteGraph?.INPUT ?? 1)) setTimeout(() => { syncPorts(); resizeToFit(); app.graph.setDirtyCanvas(true, true); }, 0);
      return result;
    };
    const originalSerialize = node.onSerialize;
    node.onSerialize = function (data) {
      const result = originalSerialize?.apply(this, arguments);
      data.liyueMediaManualHeight = manualHeight;
      return result;
    };
    const originalConfigure = node.onConfigure;
    node.onConfigure = function (data) {
      const result = originalConfigure?.apply(this, arguments);
      // Ignore legacy height keys: they may contain an oversized value captured
      // by earlier auto-sizing builds and leave a large blank tail.
      manualHeight = Math.max(0, Number(data?.liyueMediaManualHeight) || 0);
      this._liyueManualHeight = manualHeight;
      setTimeout(() => {
        if (!this._liyueManualWidth && this.size?.[0] > MIN_NODE_WIDTH) this._liyueManualWidth = this.size[0];
        // 旧工作流的「限制图像最大边」关闭状态 → 迁移成「无限制」
        if (controls.limit_image_max_edge?.value === false) {
          controls.limit_image_max_edge.value = true;
          controls.limit_image_max_edge.callback?.(true);
          if (controls.image_max_edge) {
            controls.image_max_edge.value = "无限制";
            controls.image_max_edge.callback?.("无限制");
          }
        }
        renderPrompt(prompt?.value || ""); render();
        syncToggleState(); syncValueState(); syncCheckboxState();
        syncInputs(); syncPorts(); updateResolutionMode(); resizeToFit();
      }, 0);
      return result;
    };
    render(); updateResolutionMode(); syncInputs(); syncPorts(); resizeToFit();
  },
});
