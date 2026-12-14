import { api } from "/scripts/api.js";
import { app } from "/scripts/app.js";
import { openPromptAssets } from "./prompt_assets.mjs?v=20261214-group-caret";

const NODE_NAME = "LiyuePromptLoader";
const ACCEPT = ".png,.webp,.jpg,.jpeg,.gif,.avif,.mp4,.mov,.mkv,.webm,.avi,.m4v,.json,image/*,video/*,application/json";
const EXTENSIONS = new Set(["png", "webp", "jpg", "jpeg", "gif", "avif", "mp4", "mov", "mkv", "webm", "avi", "m4v", "json"]);
const ACTION_COUNT = 5;
const ACTION_MARGIN = 10;
const ACTION_GAP = 5;

const PROMPT_TEXT = {
    en: {
        title: "Prompt Load",
        prompt: "Prompt",
        output: "prompt",
        tooltip: "Edit directly, or drop a workflow image, video, or JSON file onto the node to import its prompt.",
        importFile: "Import file",
        assets: "Asset prompts",
        copy: "Copy",
        paste: "Paste",
        clear: "Delete",
        copied: "Prompt copied.",
        pasted: "Clipboard text pasted.",
        cleared: "Prompt cleared.",
        alreadyEmpty: "The prompt is already empty.",
        emptyClipboard: "The clipboard does not contain text.",
        copyFailed: (error) => `Copy failed: ${error}`,
        pasteFailed: (error) => `Paste failed: ${error}`,
        unsupported: "Unsupported file type. The current prompt was not changed.",
        noPrompt: "No usable prompt was found. The current prompt was not changed.",
        edited: "The prompt was edited while the file was being read; the result was not applied automatically.",
        imported: (source) => `Imported: ${source}`,
        failed: (error) => `Import failed: ${error}. The current prompt was not changed.`,
    },
    zh: {
        title: "提示词载入",
        prompt: "提示词",
        output: "提示词",
        tooltip: "可直接编辑，或把带工作流的图片、视频、JSON 拖入节点自动导入提示词。",
        importFile: "导入文件",
        assets: "资产提示词",
        copy: "复制",
        paste: "粘贴",
        clear: "删除",
        copied: "提示词已复制。",
        pasted: "剪贴板内容已粘贴。",
        cleared: "提示词已清空。",
        alreadyEmpty: "提示词本来就是空的。",
        emptyClipboard: "剪贴板中没有文本内容。",
        copyFailed: (error) => `复制失败：${error}`,
        pasteFailed: (error) => `粘贴失败：${error}`,
        unsupported: "不支持该文件类型，原提示词未改变。",
        noPrompt: "没有识别到可用提示词，原内容未改变。",
        edited: "识别期间提示词已被编辑，结果没有自动覆盖。",
        imported: (source) => `已导入：${source}`,
        failed: (error) => `导入失败：${error}。原提示词未改变。`,
    },
};

function language() {
    const locale = app.ui?.settings?.getSettingValue?.("Comfy.Locale")
        ?? globalThis.navigator?.language
        ?? "en";
    return String(locale).toLowerCase().startsWith("zh") ? "zh" : "en";
}

function strings() {
    return PROMPT_TEXT[language()];
}

function extensionOf(filename) {
    const parts = String(filename || "").toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() : "";
}

function supported(file) {
    return !!file && EXTENSIONS.has(extensionOf(file.name));
}

function toast(message, success = false) {
    const element = document.createElement("div");
    element.textContent = message;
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

function setPrompt(node, widget, text) {
    widget.value = String(text || "");
    widget.callback?.(widget.value);
    node.graph?.setDirtyCanvas?.(true, true);
    app.graph?.setDirtyCanvas?.(true, true);
}

async function copyPrompt(widget) {
    const text = strings();
    try {
        await navigator.clipboard.writeText(String(widget.value ?? ""));
        toast(text.copied, true);
    } catch (error) {
        toast(text.copyFailed(error?.message || error));
    }
}

async function pastePrompt(node, widget) {
    const text = strings();
    try {
        const value = await navigator.clipboard.readText();
        if (!value) {
            toast(text.emptyClipboard);
            return;
        }
        setPrompt(node, widget, value);
        toast(text.pasted, true);
    } catch (error) {
        toast(text.pasteFailed(error?.message || error));
    }
}

function clearPrompt(node, widget) {
    const text = strings();
    if (!String(widget.value ?? "").trim()) {
        toast(text.alreadyEmpty);
        return;
    }
    setPrompt(node, widget, "");
    toast(text.cleared, true);
}

function actionButtonWidth(width) {
    return Math.max(1, (width - ACTION_MARGIN * 2 - ACTION_GAP * (ACTION_COUNT - 1)) / ACTION_COUNT);
}

function actionIndexAt(width, x) {
    const buttonWidth = actionButtonWidth(width);
    for (let index = 0; index < ACTION_COUNT; index += 1) {
        const left = ACTION_MARGIN + index * (buttonWidth + ACTION_GAP);
        if (x >= left && x <= left + buttonWidth) return index;
    }
    return Math.min(ACTION_COUNT - 1, Math.max(0, Math.floor(x / Math.max(1, width / ACTION_COUNT))));
}

function drawActionRow(ctx, width, y, height, labels) {
    const buttonWidth = actionButtonWidth(width);
    const buttonHeight = Math.min(24, Math.max(1, height - 2));
    const top = y + Math.max(0, (height - buttonHeight) / 2);
    ctx.save();
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let index = 0; index < labels.length; index += 1) {
        const left = ACTION_MARGIN + index * (buttonWidth + ACTION_GAP);
        ctx.beginPath();
        ctx.roundRect(left, top, buttonWidth, buttonHeight, 5);
        ctx.fillStyle = globalThis.LiteGraph?.WIDGET_BGCOLOR || "#2d2d2d";
        ctx.fill();
        ctx.strokeStyle = globalThis.LiteGraph?.WIDGET_OUTLINE_COLOR || "#606060";
        ctx.stroke();
        ctx.fillStyle = globalThis.LiteGraph?.WIDGET_TEXT_COLOR || "#ddd";
        ctx.fillText(labels[index], left + buttonWidth / 2, top + buttonHeight / 2, Math.max(1, buttonWidth - 8));
    }
    ctx.restore();
}

async function importFile(node, widget, file) {
    const text = strings();
    if (!supported(file)) {
        toast(text.unsupported);
        return;
    }
    const requestId = (node._liyuePromptRequestId || 0) + 1;
    node._liyuePromptRequestId = requestId;
    const original = String(widget.value ?? "");
    try {
        const form = new FormData();
        form.append("file", file, file.name);
        const response = await api.fetchApi("/liyue-tools/prompt-import", { method: "POST", body: form });
        const result = await response.json();
        if (node._liyuePromptRequestId !== requestId) return;
        if (!response.ok || !result.success || !String(result.prompt || "").trim()) {
            toast(text.noPrompt);
            return;
        }
        if (String(widget.value ?? "") !== original) {
            toast(text.edited);
            return;
        }
        setPrompt(node, widget, result.prompt);
        toast(text.imported(result.source || file.name), true);
    } catch (error) {
        console.error("[LiyueTools Prompt Load]", error);
        toast(text.failed(error.message || error));
    }
}

function chooseFile(callback) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ACCEPT;
    input.addEventListener("change", () => {
        if (input.files?.[0]) callback(input.files[0]);
    });
    input.click();
}

function localizePromptNode(node) {
    const text = strings();
    node.title = text.title;
    const promptWidget = node.widgets?.find((widget) => widget.name === "prompt");
    if (promptWidget) {
        promptWidget.label = text.prompt;
        promptWidget.localized_name = text.prompt;
        promptWidget.options ??= {};
        promptWidget.options.tooltip = text.tooltip;
    }
    const promptInput = node.inputs?.find((input) => input.name === "prompt");
    if (promptInput) promptInput.localized_name = text.prompt;
    const promptOutput = node.outputs?.find((output) => output.name === "prompt" || output.name === "提示词");
    if (promptOutput) promptOutput.localized_name = text.output;
    node.setDirtyCanvas?.(true, true);
}

function install(node) {
    if (node._liyuePromptLoadInstalled) return;
    node._liyuePromptLoadInstalled = true;
    const promptWidget = node.widgets?.find((widget) => widget.name === "prompt");
    if (!promptWidget) return;

    const actionWidget = {
        name: "liyue_prompt_load_actions",
        type: "custom",
        value: "",
        options: { serialize: false },
        computeSize(width) {
            return [width, 28];
        },
        draw(ctx, currentNode, width, y, height) {
            this._lastWidth = width;
            const text = strings();
            drawActionRow(ctx, width, y, height, [text.assets, text.importFile, text.copy, text.paste, text.clear]);
        },
        mouse(event, pos, currentNode) {
            const width = this._lastWidth || currentNode.size[0];
            if (event.type === "pointerdown" || event.type === "mousedown") {
                this._pressedIndex = actionIndexAt(width, pos[0]);
                return true;
            }
            if (event.type !== "pointerup" && event.type !== "mouseup") return false;
            const index = this._pressedIndex ?? actionIndexAt(width, pos[0]);
            this._pressedIndex = null;
            if (index === 0) {
                void openPromptAssets({
                    fetchApi: (...args) => api.fetchApi(...args),
                    getCurrent: () => promptWidget.value,
                    apply: value => setPrompt(currentNode, promptWidget, value),
                });
            } else if (index === 1) {
                chooseFile((file) => void importFile(currentNode, promptWidget, file));
            } else if (index === 2) {
                void copyPrompt(promptWidget);
            } else if (index === 3) {
                void pastePrompt(currentNode, promptWidget);
            } else {
                clearPrompt(currentNode, promptWidget);
            }
            return true;
        },
        serializeValue() {
            return undefined;
        },
    };
    node.addCustomWidget(actionWidget);
    localizePromptNode(node);

    const previousDragOver = node.onDragOver;
    const previousDragDrop = node.onDragDrop;
    node.onDragOver = function (event) {
        if (Array.from(event?.dataTransfer?.files || []).some(supported)) return true;
        return previousDragOver?.apply(this, arguments) ?? false;
    };
    node.onDragDrop = function (event) {
        const file = Array.from(event?.dataTransfer?.files || []).find(supported);
        if (!file) return previousDragDrop?.apply(this, arguments) ?? false;
        event.preventDefault?.();
        event.stopPropagation?.();
        event.stopImmediatePropagation?.();
        void importFile(this, promptWidget, file);
        return true;
    };

    requestAnimationFrame(() => {
        const computed = node.computeSize?.();
        // 工作流里已保存的尺寸优先，只在新建或过小时撑开到能放下控件。
        const width = Math.max(
            Number(node.size?.[0] || 0), Number(computed?.[0] || 0), 420,
        );
        const height = Math.max(
            Number(node.size?.[1] || 0), Number(computed?.[1] || 0), 180,
        );
        node.setSize?.([width, height]);
    });
}

function promptNodeAtDrop(event) {
    const canvas = app.canvas;
    // 只使用本次事件的坐标；不要回退到 graph_mouse，否则空画布上的拖放会被上一张悬停的节点吞掉。
    const point = canvas?.convertEventToCanvasOffset?.(event);
    if (!Array.isArray(point) || point.length < 2) return null;
    const node = canvas.graph?.getNodeOnPos?.(point[0], point[1]) ?? null;
    return node?.comfyClass === NODE_NAME || node?.type === NODE_NAME ? node : null;
}

function installPromptNodeDropCapture() {
    if (window._liyuePromptDropInstalled) return;
    window._liyuePromptDropInstalled = true;

    document.addEventListener("dragover", (event) => {
        if (event.target?.closest?.('[data-liyue-prompt-assets]')) return;
        const file = Array.from(event.dataTransfer?.files || []).find(supported);
        const node = file ? promptNodeAtDrop(event) : null;
        if (!node) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    }, true);

    document.addEventListener("drop", (event) => {
        if (event.target?.closest?.('[data-liyue-prompt-assets]')) return;
        const file = Array.from(event.dataTransfer?.files || []).find(supported);
        const node = file ? promptNodeAtDrop(event) : null;
        if (!node?._liyuePromptLoadInstalled) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const promptWidget = node.widgets?.find((widget) => widget.name === "prompt");
        if (promptWidget) void importFile(node, promptWidget, file);
    }, true);
}

app.registerExtension({
    name: "Liyue.PromptLoader",
    setup() {
        installPromptNodeDropCapture();
        app.ui?.settings?.addEventListener?.("Comfy.Locale.change", () => {
            for (const node of app.graph?._nodes ?? []) {
                if (node.comfyClass === NODE_NAME || node.type === NODE_NAME) {
                    localizePromptNode(node);
                }
            }
        });
    },
    beforeRegisterNodeDef(nodeType, nodeData) {
        if (nodeData?.name !== NODE_NAME) return;
        const text = strings();
        nodeData.display_name = text.title;
        const promptSpec = nodeData.input?.required?.prompt;
        if (Array.isArray(promptSpec)) {
            promptSpec[1] ??= {};
            promptSpec[1].display_name = text.prompt;
            promptSpec[1].tooltip = text.tooltip;
        }
        const previous = nodeType.prototype.onNodeCreated;
        nodeType.prototype.onNodeCreated = function () {
            previous?.apply(this, arguments);
            install(this);
        };
    },
});
