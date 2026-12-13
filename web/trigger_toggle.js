import { app } from "../../scripts/app.js";

const NODE_NAME = "LiyueTriggerToggle";

const TEXT = {
  zh: {
    title: "触发词开关",
    empty: "未检测到触发词：接上「漓月 LoRA 面板」的触发词输出。",
  },
  en: {
    title: "Trigger Word Toggle",
    empty: "No trigger words detected. Connect the trigger output of the Liyue LoRA Panel.",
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

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function installStyle() {
  if (document.getElementById("llt-style")) return;
  const style = document.createElement("style");
  style.id = "llt-style";
  style.textContent = `
.llt-panel {
  display: flex; flex-direction: column; gap: 2px;
  background: #141517; border: 1px solid #303236; border-radius: 9px;
  padding: 6px 8px; box-sizing: border-box;
}
.llt-chips {
  display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start;
  background: #0f1011; border-radius: 8px; padding: 10px;
  min-height: 56px; max-height: 320px; overflow-y: auto;
}
.llt-chip {
  max-width: 240px; padding: 7px 14px; border-radius: 9px; border: none;
  background: #3a3d42; color: #9a9ea5; font: 13px/1.2 system-ui, sans-serif;
  cursor: pointer; user-select: none; white-space: nowrap; overflow: hidden;
  text-overflow: ellipsis; display: inline-flex; align-items: center; gap: 5px;
  transition: background .12s, color .12s;
}
.llt-chip:hover { background: #45484e; color: #d6d9de; }
.llt-chip.is-active { background: #2f9cf0; color: #fff; }
.llt-chip.is-active:hover { background: #43a8f5; }
.llt-chip-strength { font-size: 10px; opacity: .8; }
.llt-empty { font-size: 11px; opacity: .5; padding: 10px 4px; line-height: 1.5; }
`;
  document.head.appendChild(style);
}

function rowsWords(panel) {
  const raw = panel?.__llRowsWidget?.value;
  if (!raw) return "";
  let rows = [];
  try {
    rows = JSON.parse(raw);
  } catch (error) {
    return "";
  }
  if (!Array.isArray(rows)) return "";
  const words = [];
  const seen = new Set();
  for (const row of rows) {
    if (!row || row.enabled === false) continue;
    const disabled = new Set(Array.isArray(row.disabledTriggers) ? row.disabledTriggers : []);
    for (const value of Array.isArray(row.triggers) ? row.triggers : []) {
      const word = String(value || "").trim();
      if (!word || disabled.has(word) || seen.has(word)) continue;
      seen.add(word);
      words.push(word);
    }
  }
  return words.join(", ");
}

function widgetText(origin) {
  for (const name of ["trigger_words", "text", "value", "string", "prompt"]) {
    const widget = origin?.widgets?.find(item => item.name === name);
    if (widget && typeof widget.value === "string" && widget.value.trim()) {
      return widget.value;
    }
  }
  return "";
}

function sourceText(node) {
  const input = node.inputs?.find(item => item.name === "trigger_words");
  if (input && input.link != null) {
    try {
      const link = node.graph?.links?.[input.link];
      const origin = link ? node.graph?.getNodeById?.(link.origin_id) : null;
      if (origin && (origin.comfyClass === "LiyueLoraPanel" || origin.type === "LiyueLoraPanel")) {
        const words = rowsWords(origin);
        if (words) return words;
      }
      if (origin) {
        const text = widgetText(origin);
        if (text) return text;
      }
    } catch (error) {
      /* 连线读取失败时回退到输入框 */
    }
  }
  const widget = node.widgets?.find(item => item.name === "trigger_words");
  return String(widget?.value || "");
}

function parseUnits(text, groupMode) {
  const value = String(text || "");
  const raw = groupMode ? value.split(/,{2,}/) : value.split(",");
  const units = [];
  const seen = new Set();
  for (const part of raw) {
    const unit = part.trim();
    if (!unit || seen.has(unit)) continue;
    seen.add(unit);
    units.push(unit);
  }
  return units;
}

function readState(node) {
  try {
    const value = JSON.parse(node.__lltStateWidget?.value || "{}");
    return value && typeof value === "object" ? value : {};
  } catch (error) {
    return {};
  }
}

function entryFor(state, unit, defaultActive) {
  const entry = state[unit];
  if (entry && typeof entry === "object") {
    const strength = Number(entry.strength);
    return {
      active: entry.active !== false,
      strength: Number.isFinite(strength) ? strength : 1,
    };
  }
  return {
    active: entry === undefined ? defaultActive : entry !== false,
    strength: 1,
  };
}

function installNode(node) {
  if (node._lltInstalled) return;
  installStyle();
  const stateWidget = node.widgets?.find(item => item.name === "state");
  const wordsWidget = node.widgets?.find(item => item.name === "trigger_words");
  const groupWidget = node.widgets?.find(item => item.name === "group_mode");
  const defaultWidget = node.widgets?.find(item => item.name === "default_active");
  const strengthWidget = node.widgets?.find(item => item.name === "allow_strength_adjustment");
  if (!stateWidget) return;

  const zh = language() === "zh";
  const triggerInput = node.inputs?.find(item => item.name === "trigger_words");
  if (triggerInput) {
    const label = zh ? "触发词" : "Trigger words";
    triggerInput.label = label;
    triggerInput.localized_name = label;
  }
  for (const [name, label] of [
    ["group_mode", zh ? "组模式" : "Group mode"],
    ["default_active", zh ? "默认激活" : "Default active"],
  ]) {
    const widget = node.widgets?.find(item => item.name === name);
    if (!widget) continue;
    widget.label = label;
    widget.localized_name = label;
  }

  node._lltInstalled = true;
  node.__lltStateWidget = stateWidget;
  for (const widget of [stateWidget, wordsWidget]) {
    if (!widget) continue;
    widget.computeSize = () => [0, -4];
    widget.draw = () => {};
    if (widget.inputEl) widget.inputEl.style.display = "none";
    if (widget.element) widget.element.style.display = "none";
  }

  const container = el("div", "llt-panel");
  container.style.width = "100%";
  container.style.boxSizing = "border-box";

  let panelHeight = 92;

  const domWidget = node.addDOMWidget?.("llt_list", "div", container, {
    serialize: false,
    hideOnZoom: false,
  });
  if (domWidget) {
    domWidget.width = null;
    domWidget.computeSize = width => [width, panelHeight];
  }

  let signature = "";

  function currentSignature() {
    return [
      sourceText(node),
      String(groupWidget?.value ?? false),
      String(defaultWidget?.value ?? true),
      String(strengthWidget?.value ?? false),
    ].join("|");
  }

  function saveState(next) {
    node.__lltStateWidget.value = JSON.stringify(next);
    node.setDirtyCanvas?.(true, true);
  }

  function render() {
    const units = parseUnits(sourceText(node), Boolean(groupWidget?.value));
    const state = readState(node);
    const defaultActive = defaultWidget ? Boolean(defaultWidget.value) : true;
    const allowStrength = strengthWidget ? Boolean(strengthWidget.value) : false;

    container.replaceChildren();
    const chips = el("div", "llt-chips");

    if (!units.length) {
      chips.append(el("div", "llt-empty", strings().empty));
      container.append(chips);
      container.style.height = "auto";
      requestAnimationFrame(() => {
        panelHeight = 98;
        container.style.height = `${panelHeight}px`;
        grow();
      });
      return;
    }

    for (const unit of units) {
      const info = entryFor(state, unit, defaultActive);
      const chip = el("button", `llt-chip${info.active ? " is-active" : ""}`);
      chip.type = "button";
      chip.append(el("span", null, unit));
      if (allowStrength) {
        chip.append(el("span", "llt-chip-strength", info.strength.toFixed(2)));
      }
      chip.title = unit;
      chip.addEventListener("click", () => {
        const next = readState(node);
        const current = entryFor(next, unit, defaultActive);
        const active = !current.active;
        next[unit] = { active, strength: current.strength };
        saveState(next);
        chip.classList.toggle("is-active", active);
      });
      if (allowStrength) {
        chip.addEventListener("wheel", event => {
          event.preventDefault();
          event.stopPropagation();
          const next = readState(node);
          const current = entryFor(next, unit, defaultActive);
          const step = event.deltaY < 0 ? 0.05 : -0.05;
          const value = Math.max(-4, Math.min(4,
            Math.round((current.strength + step) * 100) / 100));
          next[unit] = { active: current.active, strength: value };
          saveState(next);
          const badge = chip.querySelector(".llt-chip-strength");
          if (badge) badge.textContent = value.toFixed(2);
        });
      }
      chips.append(chip);
    }
    container.append(chips);
    container.style.height = "auto";
    requestAnimationFrame(() => {
      const measured = Math.max(90, Math.min(420, container.scrollHeight || 90));
      panelHeight = measured;
      container.style.height = `${panelHeight}px`;
      grow();
    });
  }

  function grow() {
    requestAnimationFrame(() => {
      try {
        const width = Math.max(Number(node.size?.[0] || 0), 320);
        const computed = node.computeSize?.();
        const target = Math.max(160, Number(computed?.[1]) || panelHeight + 140);
        const current = Number(node.size?.[1] || 0);
        if (current < target || current > target + 60) {
          node.setSize([width, target]);
        }
        const widget = node.widgets?.find(item => item.name === "llt_list");
        if (widget) {
          widget.width = null;
          if (widget.computeSize) widget.computeSize = w => [w, panelHeight];
          node.setDirtyCanvas?.(true, true);
        }
      } catch (error) {
        /* 布局失败忽略 */
      }
    });
  }

  for (const widget of [wordsWidget, groupWidget, defaultWidget, strengthWidget]) {
    if (!widget) continue;
    widget.callback = ((previous) => function () {
      const result = previous?.apply(this, arguments);
      signature = currentSignature();
      requestAnimationFrame(render);
      return result;
    })(widget.callback);
  }

  const previousConfigure = node.onConfigure;
  node.onConfigure = function () {
    const result = previousConfigure?.apply(this, arguments);
    signature = currentSignature();
    requestAnimationFrame(render);
    return result;
  };

  const timer = setInterval(() => {
    const next = currentSignature();
    if (next === signature) return;
    signature = next;
    render();
  }, 900);
  const previousRemoved = node.onRemoved;
  node.onRemoved = function () {
    clearInterval(timer);
    previousRemoved?.apply(this, arguments);
  };

  signature = currentSignature();
  render();
}

app.registerExtension({
  name: "Liyue.TriggerToggle",
  beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData?.name !== NODE_NAME) return;
    const previous = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      previous?.apply(this, arguments);
      installNode(this);
      this.title = strings().title;
    };
  },
});
