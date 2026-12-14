// 资产提示词面板：按「系统提示词规则 / 编辑提示词规则 / 文生提示词」三个模块分开存档。
const ENDPOINT = '/liyue-tools/prompt-assets';
const CATEGORIES = ['系统提示词规则', '编辑提示词规则', '文生提示词'];
const DEFAULT_CATEGORY = '文生提示词';
let active = null;

export function currentPromptTitle(date = new Date()) {
    const pad = value => String(value).padStart(2, '0');
    return `${pad(date.getFullYear() % 100)}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}提示词`;
}

export function uniqueTitle(title, entries) {
    const base = String(title).trim().slice(0, 110) || '提示词';
    const names = new Set(entries.map(entry => entry.title));
    if (!names.has(base)) return base;
    let ordinal = 2;
    while (names.has(`${base}（${ordinal}）`)) ordinal++;
    return `${base}（${ordinal}）`;
}

export async function readTextFiles(files, entries) {
    const imported = [], ignored = [];
    for (const file of files) {
        if (!/\.txt$/i.test(file.name)) { ignored.push(file.name); continue; }
        if (file.size > 1024 * 1024) throw Error(`文件过大：${file.name}`);
        const bytes = await file.arrayBuffer();
        const prefix = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 2));
        let text;
        if (prefix[0] === 0xff && prefix[1] === 0xfe) text = new TextDecoder('utf-16le', { fatal: true }).decode(bytes);
        else if (prefix[0] === 0xfe && prefix[1] === 0xff) text = new TextDecoder('utf-16be', { fatal: true }).decode(bytes);
        else {
            try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
            catch { text = new TextDecoder('gb18030', { fatal: true }).decode(bytes); }
        }
        text = text.replace(/^\uFEFF/, '');
        if (!text.trim() || text.length > 250000 || text.includes('\0')) throw Error(`文本为空或内容无效：${file.name}`);
        const filename = file.name.split(/[\\/]/).pop().replace(/\.txt$/i, '');
        imported.push({ id: crypto.randomUUID(), title: uniqueTitle(filename, [...entries, ...imported]), text });
    }
    return { imported, ignored };
}

function safeFileName(name) {
    return String(name || '')
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80) || '提示词';
}

function stampName(date = new Date()) {
    const pad = value => String(value).padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function readBackupEntries(value) {
    const list = Array.isArray(value) ? value : Array.isArray(value?.entries) ? value.entries : null;
    if (!list) throw Error('备份文件里没有提示词列表');
    if (!list.length) throw Error('备份文件里没有提示词');
    const entries = [];
    for (const [index, raw] of list.entries()) {
        if (!raw || typeof raw !== 'object') throw Error(`第 ${index + 1} 条格式无效`);
        const title = String(raw.title || '').trim();
        const text = String(raw.text || '');
        if (!title) throw Error(`第 ${index + 1} 条缺少名称`);
        if (!text.trim()) throw Error(`「${title}」内容为空`);
        if (text.length > 250000) throw Error(`「${title}」超过 250000 字`);
        const id = /^[a-zA-Z0-9_-]{1,80}$/.test(String(raw.id || '')) ? String(raw.id) : crypto.randomUUID();
        const category = CATEGORIES.includes(raw.category) ? raw.category : DEFAULT_CATEGORY;
        const parentId = /^[a-zA-Z0-9_-]{1,80}$/.test(String(raw.parentId || '')) ? String(raw.parentId) : null;
        const isGroup = raw.isGroup === true;
        entries.push({ id, title: title.slice(0, 120), text, category, parentId: parentId === id ? null : parentId, isGroup });
    }
    return entries;
}

function style() {
    if (document.getElementById('liyue-pa-style')) return;
    const sheet = document.createElement('style'); sheet.id = 'liyue-pa-style';
    sheet.textContent = `
.ly-pa{box-sizing:border-box;width:min(1060px,94vw);height:min(740px,88vh);max-width:none;max-height:92vh;padding:0;border:1px solid #3a3c40;border-radius:12px;background:#202124;color:#e6e7ea;box-shadow:0 24px 70px rgba(0,0,0,.6);font:13px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}
.ly-pa::backdrop{background:#0009}.ly-pa *{box-sizing:border-box}.ly-pa .pa-shell{display:flex;height:100%;flex-direction:column}
.ly-pa button,.ly-pa input,.ly-pa textarea{font:inherit;color:inherit;border:1px solid #414349;border-radius:7px;background:#292a2e;padding:6px 10px;margin:0;min-width:0;outline:none}
.ly-pa button{cursor:pointer;white-space:nowrap}.ly-pa button:hover:not(:disabled){border-color:#08b88a;color:#fff}.ly-pa button:disabled{opacity:.45;cursor:default}.ly-pa .pa-primary{background:#12382e;border-color:#087c62;color:#29d6a5}.ly-pa .pa-primary:hover:not(:disabled){border-color:#08b88a;color:#3ef0bd}.ly-pa .pa-danger{color:#ffb3b3}.ly-pa :focus-visible{outline:2px solid #08b88a;outline-offset:2px}
.ly-pa .pa-header{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px 10px}.ly-pa h2{font-size:15px;font-weight:600;margin:0;flex:1}
.ly-pa .pa-tabs{display:flex;gap:4px;padding:0 14px;border-bottom:1px solid #303236}
.ly-pa .pa-tabs button{border-radius:8px 8px 0 0;border-bottom-color:transparent;background:transparent;color:#aeb2b8;padding:7px 12px;font-size:12px}
.ly-pa .pa-tabs button[aria-selected=true]{background:#12382e;border-color:#087c62;border-bottom-color:transparent;color:#29d6a5}
.ly-pa .pa-tab-count{margin-left:6px;font-size:.82em;opacity:.75}
.ly-pa .pa-body{display:grid;grid-template-columns:250px minmax(0,1fr);flex:1;min-height:0}
.ly-pa .pa-sidebar{display:flex;flex-direction:column;gap:8px;padding:12px;border-right:1px solid #303236;min-height:0}.ly-pa .pa-list{overflow:auto;flex:1;display:flex;flex-direction:column;gap:5px}.ly-pa .pa-item{display:flex;align-items:center;gap:6px;text-align:left;width:100%;white-space:normal;overflow-wrap:anywhere;padding:8px 10px;cursor:grab;user-select:none;font-size:12px}.ly-pa .pa-item.pa-dragging{opacity:.45}.ly-pa .pa-item.pa-multi{background:#12382e66;border-color:#08b88a}.ly-pa .pa-item.pa-drop-before{box-shadow:inset 0 2px 0 #08b88a}.ly-pa .pa-item.pa-drop-after{box-shadow:inset 0 -2px 0 #08b88a}.ly-pa .pa-item.pa-drop-into{outline:2px dashed #08b88a;outline-offset:-2px}.ly-pa .pa-caret{width:22px;height:22px;flex:0 0 22px;display:inline-flex;align-items:center;justify-content:center;border-radius:5px;opacity:.9;cursor:pointer;font-size:13px;color:#e6e7ea}.ly-pa .pa-caret:hover{background:#08b88a33;color:#29d6a5}.ly-pa .pa-caret-empty{cursor:default;pointer-events:none;opacity:0}.ly-pa .pa-label{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}.ly-pa .pa-tag{margin-left:6px;padding:0 5px;border-radius:4px;background:#ffffff14;color:#aeb2b8;font-size:.72em}.ly-pa .pa-ghost{position:fixed;z-index:2147483000;pointer-events:none;padding:6px 10px;border-radius:8px;border:1px solid #08b88a;background:#202124ee;color:#fff;font-size:12px;box-shadow:0 8px 24px #0007;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ly-pa .pa-item[aria-selected=true]{background:#12382e55;border-color:#08b88a;color:#fff}.ly-pa .pa-item.pa-group{background:#2b2f36;border-color:#4a4f58;border-left:3px solid #08b88a;font-weight:600;color:#fff}.ly-pa .pa-item.pa-group:hover{border-color:#08b88a}.ly-pa .pa-item.pa-group .pa-tag{background:#08b88a26;color:#29d6a5}.ly-pa .pa-count{color:#8f949c;font-size:11px}.ly-pa .pa-empty{color:#8f949c;padding:10px 0;font-size:12px}
.ly-pa .pa-editor{display:flex;flex-direction:column;gap:8px;padding:12px 14px;min-width:0;min-height:0}.ly-pa .pa-title{width:100%}.ly-pa .pa-text{flex:1;resize:none;width:100%;min-height:100px;line-height:1.6;tab-size:2;background:#171819;border-color:#35373b}.ly-pa .pa-tools{display:flex;flex-wrap:wrap;gap:6px}.ly-pa .pa-status{min-height:40px;padding:8px 14px;border-top:1px solid #303236;color:#29d6a5;font-size:12px;overflow-wrap:anywhere}.ly-pa .pa-status[data-error=true]{color:#ffb3b3}.ly-pa .pa-drop{border:1px dashed #4a4d52;border-radius:8px;padding:8px;text-align:center;color:#8f949c;font-size:11px}.ly-pa.pa-dragging .pa-drop{background:#12382e33;border-color:#08b88a}.ly-pa .pa-confirm{display:flex;flex-wrap:wrap;align-items:center;gap:8px;color:#ffb3b3;font-size:12px}.ly-pa [hidden]{display:none!important}
@media(max-width:700px){.ly-pa .pa-header{flex-wrap:wrap;padding:10px}.ly-pa h2{flex-basis:70%}.ly-pa .pa-tabs{padding:0 10px;overflow:auto}.ly-pa .pa-body{grid-template-columns:1fr;grid-template-rows:180px minmax(0,1fr)}.ly-pa .pa-sidebar{border-right:0;border-bottom:1px solid #303236;padding:8px}.ly-pa .pa-sidebar .pa-drop{display:none}.ly-pa .pa-editor{padding:10px}.ly-pa .pa-header button{padding:5px 8px}}
`;
    document.head.append(sheet);
}

export async function openPromptAssets({ fetchApi, getCurrent, apply }) {
    if (active?.open) { active.focus(); return; }
    active?.remove();
    style();
    const previousFocus = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'ly-pa'; dialog.dataset.liyuePromptAssets = '';
    dialog.setAttribute('aria-label', '资产提示词');
    dialog.innerHTML = `<div class="pa-shell"><header class="pa-header"><h2>资产提示词</h2><button data-action="capture">保存当前提示词</button><button data-action="import">导入 TXT</button><button data-action="export-all">导出备份</button><button data-action="import-all">一键导入</button><button data-action="close" aria-label="关闭资产提示词">关闭</button></header><nav class="pa-tabs" role="tablist" aria-label="提示词模块">${CATEGORIES.map(category => `<button type="button" role="tab" data-category="${category}" aria-selected="false">${category}<span class="pa-tab-count">0</span></button>`).join('')}</nav><div class="pa-body"><aside class="pa-sidebar"><input class="pa-search" type="search" placeholder="搜索当前模块提示词" aria-label="搜索当前模块提示词"><button data-action="new">＋ 新建提示词</button><button data-action="new-group">＋ 新建分组</button><div class="pa-list" role="listbox" aria-label="已保存的提示词"></div><span class="pa-count"></span><div class="pa-drop">拖入 TXT · 支持批量</div></aside><section class="pa-editor"><input class="pa-title" maxlength="120" placeholder="存档名称" aria-label="存档名称"><textarea class="pa-text" placeholder="在此编写或粘贴提示词" aria-label="存档提示词" spellcheck="false"></textarea><div class="pa-tools"><button class="pa-primary" data-action="use">使用</button><button data-action="save">保存修改</button><button data-action="duplicate">存为副本</button><button data-action="export-text">导出 TXT</button><button class="pa-danger" data-action="delete">删除</button></div><div class="pa-confirm" hidden><span>删除此存档？</span><button data-action="delete-cancel">取消</button><button class="pa-danger" data-action="delete-confirm">确认删除</button></div></section></div><footer class="pa-status" role="status" aria-live="polite">正在读取提示词库…</footer><input class="pa-file" type="file" accept=".txt,text/plain" multiple hidden><input class="pa-json-file" type="file" accept=".json,application/json" hidden></div>`;
    const $ = selector => dialog.querySelector(selector);
    const title = $('.pa-title'), body = $('.pa-text'), list = $('.pa-list'), search = $('.pa-search');
    let snapshot = null, selected = null, baseline = '', busy = false;
    const multi = new Set();
    const collapsed = new Set();
    let drag = null;
    let dropTarget = null;
    let suppressClickUntil = 0;
    let activeCategory = DEFAULT_CATEGORY;
    const fingerprint = () => JSON.stringify([title.value, body.value]);
    const dirty = () => fingerprint() !== baseline;
    const status = (message, error = false) => { $('.pa-status').textContent = message; $('.pa-status').dataset.error = String(error); };
    const setBusy = value => { busy = value; for (const button of dialog.querySelectorAll('button')) button.disabled = value; title.readOnly = body.readOnly = value; search.disabled = value; };
    const canLeave = () => !dirty() || window.confirm('当前更改尚未保存，是否放弃这些更改？');
    const close = () => { if (!busy && canLeave()) dialog.close(); };
    const outside = event => {
        const bounds = dialog.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => {
        pressedOutside = event.target === dialog && outside(event);
    });
    const moduleEntries = (entries = snapshot?.entries || []) => entries.filter(entry => entry.category === activeCategory);
    const clearEditor = () => {
        selected = null; title.value = ''; body.value = ''; multi.clear();
        body.disabled = false; body.placeholder = '在此编写或粘贴提示词';
        baseline = fingerprint(); $('.pa-confirm').hidden = true;
    };
    const choose = entry => {
        if (entry?.category) activeCategory = entry.category;
        const isGroup = entry?.isGroup === true;
        selected = entry?.id || null; title.value = entry?.title || ''; body.value = isGroup ? '' : (entry?.text || '');
        body.disabled = isGroup;
        body.placeholder = isGroup ? '分组只用于归类，不能存提示词' : '在此编写或粘贴提示词';
        multi.clear();
        if (selected) multi.add(selected);
        baseline = fingerprint(); $('.pa-confirm').hidden = true; render();
    };
    function renderTabs() {
        for (const button of dialog.querySelectorAll('.pa-tabs [data-category]')) {
            const category = button.dataset.category;
            const count = (snapshot?.entries || []).filter(entry => entry.category === category).length;
            button.setAttribute('aria-selected', String(category === activeCategory));
            button.querySelector('.pa-tab-count').textContent = String(count);
        }
    }
    // ---------------------------------------------------------------------
    // 层级列表：parentId 决定父子，数组顺序决定同级顺序
    // ---------------------------------------------------------------------
    const childLists = () => {
        const map = new Map();
        const entries = moduleEntries();
        const ids = new Set(entries.map(entry => entry.id));
        for (const entry of entries) {
            const parent = ids.has(entry.parentId) ? entry.parentId : null;
            if (!map.has(parent)) map.set(parent, []);
            map.get(parent).push(entry);
        }
        return map;
    };
    const descendantIds = id => {
        const out = new Set();
        const entries = snapshot?.entries || [];
        let grew = true;
        while (grew) {
            grew = false;
            for (const entry of entries) {
                if (entry.parentId && (entry.parentId === id || out.has(entry.parentId)) && !out.has(entry.id)) {
                    out.add(entry.id); grew = true;
                }
            }
        }
        return out;
    };
    const deleteIds = () => {
        const roots = multi.size ? [...multi] : (selected ? [selected] : []);
        const all = new Set(roots);
        for (const id of roots) for (const child of descendantIds(id)) all.add(child);
        return all;
    };
    // 展开成带层级的行；搜索时忽略折叠，只保留命中的条目
    function treeRows() {
        const children = childLists();
        const rows = [];
        const walk = (parentId, depth) => {
            for (const entry of children.get(parentId) || []) {
                const kids = children.get(entry.id) || [];
                rows.push({ entry, depth, hasChildren: kids.length > 0 });
                if (kids.length && !collapsed.has(entry.id)) walk(entry.id, depth + 1);
            }
        };
        walk(null, 0);
        return rows;
    }
    function render() {
        list.replaceChildren();
        const query = search.value.trim().toLowerCase();
        const entries = moduleEntries();
        const rows = treeRows();
        const visible = query
            ? rows.filter(row => `${row.entry.title}\n${row.entry.text}`.toLowerCase().includes(query))
            : rows;
        for (const row of visible) {
            const { entry, depth } = row;
            const button = document.createElement('button');
            button.className = 'pa-item'; button.type = 'button';
            button.dataset.entryId = entry.id;
            button.setAttribute('role', 'option');
            button.setAttribute('aria-selected', String(selected === entry.id));
            if (multi.has(entry.id)) button.classList.add('pa-multi');
            if (entry.isGroup) button.classList.add('pa-group');
            button.title = entry.title; button.disabled = busy;
            button.style.paddingLeft = `${8 + depth * 14}px`;
            const caret = document.createElement('span');
            caret.className = 'pa-caret';
            if (row.hasChildren) {
                caret.textContent = collapsed.has(entry.id) ? '▸' : '▾';
                caret.title = collapsed.has(entry.id) ? '展开子级' : '收起子级';
                caret.addEventListener('pointerdown', event => event.stopPropagation());
                caret.addEventListener('click', event => {
                    event.stopPropagation();
                    if (collapsed.has(entry.id)) collapsed.delete(entry.id); else collapsed.add(entry.id);
                    render();
                });
            } else {
                caret.classList.add('pa-caret-empty');
            }
            const label = document.createElement('span');
            label.className = 'pa-label'; label.textContent = entry.title;
            button.append(caret, label);
            if (entry.isGroup) {
                const tag = document.createElement('span'); tag.className = 'pa-tag'; tag.textContent = '分组';
                button.append(tag);
            } else if (!String(entry.text || '').trim()) {
                const tag = document.createElement('span'); tag.className = 'pa-tag'; tag.textContent = '空';
                button.append(tag);
            }
            button.onclick = event => {
                if (busy || Date.now() < suppressClickUntil) return;
                if (event.ctrlKey || event.metaKey) {
                    if (multi.has(entry.id)) multi.delete(entry.id); else multi.add(entry.id);
                    render(); return;
                }
                if (event.shiftKey && selected) {
                    const ids = visible.map(item => item.entry.id);
                    const from = ids.indexOf(selected), to = ids.indexOf(entry.id);
                    if (from >= 0 && to >= 0) {
                        multi.clear();
                        for (const id of ids.slice(Math.min(from, to), Math.max(from, to) + 1)) multi.add(id);
                        render(); return;
                    }
                }
                if (!canLeave()) return;
                choose(entry);
            };
            button.addEventListener('pointerdown', event => beginDrag(event, entry, button));
            list.append(button);
        }
        if (!visible.length) {
            const empty = document.createElement('span'); empty.className = 'pa-empty';
            empty.textContent = query ? '没有匹配的提示词' : '这个模块还没有提示词';
            list.append(empty);
        }
        $('.pa-count').textContent = `本模块 ${entries.length} 条 · 全部 ${snapshot?.entries.length || 0} 条`;
        const current = snapshot?.entries.find(entry => entry.id === selected);
        const groupSelected = current?.isGroup === true;
        $('[data-action=use]').disabled = busy || groupSelected;
        $('[data-action=export-text]').disabled = busy || groupSelected;
        $('[data-action=delete]').disabled = busy || deleteIds().size === 0;
        renderTabs();
    }
    function clearDropMarks() {
        for (const item of list.querySelectorAll('.pa-item')) item.classList.remove('pa-drop-before', 'pa-drop-after', 'pa-drop-into');
    }
    function beginDrag(event, entry, button) {
        if (event.button !== 0 || busy || event.target.closest?.('.pa-caret')) return;
        drag = { entry, button, startX: event.clientX, startY: event.clientY, active: false, ghost: null, ids: [] };
        document.addEventListener('pointermove', onDragMove, true);
        document.addEventListener('pointerup', onDragEnd, true);
    }
    function dragIds() {
        if (!drag) return [];
        if (multi.has(drag.entry.id) && multi.size > 1) return [...multi];
        return [drag.entry.id];
    }
    function onDragMove(event) {
        if (!drag) return;
        if (!drag.active) {
            if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
            drag.active = true;
            drag.ids = dragIds();
            const ghost = document.createElement('div');
            ghost.className = 'pa-ghost';
            ghost.textContent = drag.ids.length > 1 ? `移动 ${drag.ids.length} 条` : drag.entry.title;
            // 原生 dialog 在顶层，拖影必须挂在 dialog 内才不会被遮住
            dialog.append(ghost);
            drag.ghost = ghost;
            drag.button.classList.add('pa-dragging');
        }
        if (drag.ghost) {
            drag.ghost.style.left = `${event.clientX + 12}px`;
            drag.ghost.style.top = `${event.clientY + 12}px`;
        }
        clearDropMarks();
        dropTarget = null;
        const element = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.pa-item');
        if (!element || !list.contains(element)) return;
        const targetEntry = snapshot?.entries?.find(item => item.id === element.dataset.entryId);
        if (!targetEntry || drag.ids.includes(targetEntry.id)) return;
        // 不能把父级拖进自己的子孙里，否则会形成环
        if (drag.ids.some(id => descendantIds(id).has(targetEntry.id))) return;
        const rect = element.getBoundingClientRect();
        const ratio = (event.clientY - rect.top) / rect.height;
        // 只有分组才能作为父级，普通条目只允许排到它前面/后面
        const canNest = targetEntry.isGroup === true;
        const mode = canNest
            ? (ratio < 0.28 ? 'before' : ratio > 0.72 ? 'after' : 'into')
            : (ratio < 0.5 ? 'before' : 'after');
        dropTarget = { id: targetEntry.id, mode };
        element.classList.add(mode === 'into' ? 'pa-drop-into' : mode === 'before' ? 'pa-drop-before' : 'pa-drop-after');
    }
    function onDragEnd() {
        document.removeEventListener('pointermove', onDragMove, true);
        document.removeEventListener('pointerup', onDragEnd, true);
        if (!drag) return;
        const active = drag.active;
        const ids = drag.ids || [];
        drag.ghost?.remove();
        drag.button.classList.remove('pa-dragging');
        clearDropMarks();
        const target = dropTarget;
        drag = null; dropTarget = null;
        if (!active) return;
        suppressClickUntil = Date.now() + 350;
        if (target) void applyDrop(ids, target);
    }
    // 落点：before/after 变同级，into 变子级（父级也可以存提示词）
    async function applyDrop(ids, target) {
        if (busy || !snapshot || !ids.length) return;
        await operation(async () => {
            const moving = snapshot.entries.filter(entry => ids.includes(entry.id));
            if (!moving.length) return;
            const rest = snapshot.entries.filter(entry => !ids.includes(entry.id));
            const targetEntry = rest.find(entry => entry.id === target.id);
            if (!targetEntry) return;
            if (target.mode === 'into' && targetEntry.isGroup !== true) return;
            const parentId = target.mode === 'into' ? targetEntry.id : (targetEntry.parentId || null);
            const moved = moving.map(entry => ({ ...entry, parentId, category: targetEntry.category }));
            const index = rest.findIndex(entry => entry.id === targetEntry.id);
            rest.splice(target.mode === 'before' ? index : index + 1, 0, ...moved);
            if (target.mode === 'into') collapsed.delete(targetEntry.id);
            await persist(rest);
            status('已更新层级顺序');
        });
    }
    const readEditor = () => {
        if (!title.value.trim()) throw Error('请填写存档名称');
        const current = snapshot?.entries.find(entry => entry.id === selected);
        const isGroup = current?.isGroup === true;
        if (!isGroup) {
            if (!body.value.trim()) throw Error('提示词不能为空');
            if (body.value.length > 250000) throw Error('提示词不能超过 250000 字');
        }
        return {
            id: selected || crypto.randomUUID(),
            title: title.value.trim(),
            text: isGroup ? '' : body.value,
            category: activeCategory,
            parentId: current?.parentId || null,
            isGroup,
        };
    };
    const persist = async entries => {
        const response = await fetchApi(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ revision: snapshot.revision, entries }) });
        const result = await response.json();
        if (!response.ok) throw Error(result.error || '保存失败');
        snapshot = result;
    };
    const operation = async callback => {
        if (busy || !snapshot) return;
        setBusy(true);
        try { await callback(); }
        catch (error) { status(error.message || String(error), true); }
        finally { setBusy(false); render(); }
    };
    const importFiles = async files => {
        if (busy || !snapshot || !canLeave()) return;
        await operation(async () => {
            const { imported, ignored } = await readTextFiles(files, moduleEntries());
            if (!imported.length) throw Error('请拖入 TXT 文本文件');
            const entries = imported.map(entry => ({ ...entry, category: activeCategory, parentId: null }));
            await persist([...snapshot.entries, ...entries]); choose(entries[0]);
            status(`已保存 ${entries.length} 条提示词到「${activeCategory}」${ignored.length ? `，已跳过 ${ignored.length} 个非 TXT 文件` : ''}`);
        });
    };
    const exportBackup = () => {
        if (!snapshot) return;
        const payload = {
            format: 'liyue-prompt-assets',
            version: 1,
            exported_at: new Date().toISOString(),
            entries: snapshot.entries,
        };
        const filename = `资产提示词备份-${stampName()}.json`;
        downloadBlob(filename, new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
        status(`已导出 ${snapshot.entries.length} 条到 ${filename}，换电脑后用「一键导入」还原`);
    };
    const exportText = () => {
        const current = snapshot?.entries.find(entry => entry.id === selected);
        if (current?.isGroup === true) return status('分组没有提示词', true);
        const text = body.value;
        if (!text.trim()) return status('提示词为空', true);
        const name = safeFileName(title.value.trim() || '提示词');
        downloadBlob(`${name}.txt`, new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' }));
        status(`已导出 TXT：${name}.txt`);
    };
    const importBackup = async file => {
        if (busy || !snapshot) return;
        await operation(async () => {
            let parsed;
            try { parsed = JSON.parse(await file.text()); }
            catch { throw Error('文件不是有效的 JSON 备份'); }
            const incoming = new Map();
            for (const entry of readBackupEntries(parsed)) incoming.set(entry.id, entry);
            const byId = new Map(snapshot.entries.map(entry => [entry.id, entry]));
            let replaced = 0, added = 0;
            for (const [id, entry] of incoming) {
                if (byId.has(id)) replaced += 1; else added += 1;
                byId.set(id, entry);
            }
            await persist([...byId.values()]);
            if (!snapshot.entries.some(entry => entry.id === selected)) {
                const next = moduleEntries()[0];
                if (next) choose(next); else clearEditor();
            }
            status(`已导入 ${incoming.size} 条（新增 ${added}，覆盖 ${replaced}）`);
        });
    };
    const switchCategory = category => {
        if (busy || category === activeCategory || !CATEGORIES.includes(category)) return;
        if (!canLeave()) return;
        activeCategory = category; clearEditor(); render(); status('');
    };
    dialog.addEventListener('click', event => {
        // 只有从遮罩开始、在遮罩结束的点击才关闭面板，避免选中文字拖到外面时误关。
        if (event.target === dialog && pressedOutside && outside(event)) {
            pressedOutside = false; close(); return;
        }
        pressedOutside = false;
        const tab = event.target.closest('.pa-tabs [data-category]');
        if (tab) { switchCategory(tab.dataset.category); return; }
        const action = event.target.closest('[data-action]')?.dataset.action;
        if (!action || busy) return;
        if (action === 'close') return close();
        if (!snapshot) return;
        if (action === 'import') return $('.pa-file').click();
        if (action === 'import-all') return $('.pa-json-file').click();
        if (action === 'export-all') return exportBackup();
        if (action === 'export-text') return exportText();
        if (action === 'new') { if (canLeave()) { choose({ id: crypto.randomUUID(), title: uniqueTitle('新提示词', moduleEntries()), text: '', category: activeCategory, parentId: null, isGroup: false }); title.focus(); title.select(); } return; }
        if (action === 'new-group') {
            if (!canLeave()) return;
            // 分组只用来归类，落库后才能马上把其他条目拖进去
            void operation(async () => {
                const entry = { id: crypto.randomUUID(), title: uniqueTitle('新分组', moduleEntries()), text: '', category: activeCategory, parentId: null, isGroup: true };
                await persist([...snapshot.entries, entry]);
                choose(entry); collapsed.delete(entry.id);
                title.focus(); title.select();
                status('已新建分组，可直接往里拖条目');
            });
            return;
        }
        if (action === 'delete') {
            const ids = deleteIds();
            if (!ids.size) return;
            const roots = multi.size ? multi.size : (selected ? 1 : 0);
            const extra = Math.max(0, ids.size - roots);
            $('.pa-confirm').querySelector('span').textContent = extra > 0
                ? `删除这 ${ids.size} 条存档？其中 ${extra} 条是子级，会一起删除。`
                : `删除这 ${ids.size} 条存档？`;
            $('.pa-confirm').hidden = false;
            return;
        }
        if (action === 'delete-cancel') { $('.pa-confirm').hidden = true; return; }
        if (action === 'use') {
            const current = snapshot?.entries.find(entry => entry.id === selected);
            if (current?.isGroup === true) return status('分组没有提示词', true);
            if (!body.value.trim()) return status('提示词为空', true);
            apply(body.value); baseline = fingerprint(); dialog.close(); return;
        }
        void operation(async () => {
            if (action === 'capture') {
                if (!canLeave()) return;
                const text = String(getCurrent() || '');
                if (!text.trim()) throw Error('当前节点的提示词为空');
                const entry = { id: crypto.randomUUID(), title: uniqueTitle(currentPromptTitle(), moduleEntries()), text, category: activeCategory, parentId: null };
                await persist([...snapshot.entries, entry]); choose(entry); title.focus(); title.select(); status(`已存入「${activeCategory}」，可修改名称后保存`);
            } else if (action === 'save') {
                const entry = readEditor(), entries = snapshot.entries.filter(item => item.id !== entry.id);
                const index = snapshot.entries.findIndex(item => item.id === entry.id);
                entries.splice(index < 0 ? entries.length : index, 0, entry);
                await persist(entries); choose(entry); status('已保存');
            } else if (action === 'duplicate') {
                const entry = readEditor(); entry.id = crypto.randomUUID(); entry.title = uniqueTitle(entry.title, moduleEntries());
                await persist([...snapshot.entries, entry]); choose(entry); status('副本已保存');
            } else if (action === 'delete-confirm') {
                const ids = deleteIds();
                if (!ids.size) return;
                await persist(snapshot.entries.filter(item => !ids.has(item.id)));
                multi.clear();
                if (selected && ids.has(selected)) selected = null;
                const next = moduleEntries()[0];
                if (next) choose(next); else clearEditor();
                status(`已删除 ${ids.size} 条`);
            }
        });
    });
    search.oninput = render;
    $('.pa-file').onchange = event => {
        const files = Array.from(event.target.files || []); event.target.value = '';
        if (files.length) void importFiles(files);
    };
    $('.pa-file').addEventListener('cancel', event => {
        // 文件选择框的 cancel 会冒泡，不能让它关掉面板。
        event.stopPropagation();
        $('[data-action=import]').focus();
    });
    $('.pa-json-file').onchange = event => {
        const file = event.target.files?.[0]; event.target.value = '';
        if (file) void importBackup(file);
    };
    $('.pa-json-file').addEventListener('cancel', event => {
        event.stopPropagation();
        $('[data-action=import-all]').focus();
    });
    // 面板内的拖放全部自行处理，不让它冒到画布或节点的导入逻辑。
    for (const name of ['dragenter', 'dragover', 'dragleave', 'drop']) dialog.addEventListener(name, event => {
        event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
        if (name === 'dragenter' || name === 'dragover') { dialog.classList.add('pa-dragging'); if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'; }
        if (name === 'drop') { dialog.classList.remove('pa-dragging'); void importFiles(Array.from(event.dataTransfer?.files || [])); }
        if (name === 'dragleave' && !dialog.contains(event.relatedTarget)) dialog.classList.remove('pa-dragging');
    });
    dialog.addEventListener('keydown', event => event.stopPropagation());
    dialog.addEventListener('cancel', event => {
        if (event.target !== dialog) return;
        event.preventDefault(); close();
    });
    dialog.addEventListener('close', () => {
        if (active === dialog) active = null;
        dialog.remove();
        if (!active) previousFocus?.focus?.();
    }, { once: true });
    document.body.append(dialog); active = dialog; baseline = fingerprint(); dialog.showModal(); setBusy(true);
    try {
        const response = await fetchApi(ENDPOINT); const result = await response.json();
        if (!response.ok || !Array.isArray(result.entries)) throw Error(result.error || '无法读取提示词库');
        snapshot = result;
        const first = moduleEntries()[0];
        if (first) choose(first); else { clearEditor(); render(); }
        status('');
    } catch (error) { status(error.message || String(error), true); }
    finally { setBusy(false); render(); }
}
