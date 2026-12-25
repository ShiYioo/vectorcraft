const SVG_NS = "http://www.w3.org/2000/svg";
const IS_ZH = (document.documentElement.lang || "").toLowerCase().startsWith("zh");

const T = IS_ZH
  ? {
      newSvg: "新建",
      save: "保存",
      sendChat: "发到对话",
      copy: "复制 SVG",
      grid: "网格",
      snap: "吸附",
      undo: "撤销",
      redo: "重做",
      fit: "适配",
      code: "源码",
      applyCode: "应用源码",
      layers: "图层",
      geometry: "几何属性",
      appearance: "外观样式",
      fill: "填充",
      stroke: "描边",
      strokeW: "描边宽度",
      opacity: "不透明度",
      palette: "色板换色",
      paletteHint: "点击任意色块可批量替换该颜色",
      exportPng: "导出 PNG 到项目",
      newTitle: "新建游戏 SVG",
      newDesc: "选择路径和游戏 UI 模板",
      filePathLabel: "项目相对路径",
      cancel: "取消",
      create: "创建",
      recolorTitle: "批量替换颜色",
      apply: "应用",
      noSelection: "在画布上选择图形，或使用左侧工具绘制。",
      sampleNotice: "当前为内置示例（点击「保存」写入项目）",
      savedMsg: (f) => `已保存 ${f}`,
      exportedPng: (f, px) => `已导出 ${px}px PNG：${f}`,
      copiedMsg: "已复制 SVG 源码到剪贴板",
      attachedMsg: "已发送预览和选中信息到对话",
      penHint: "钢笔模式：点击添加顶点，双击或按 Enter 结束路径，按 Esc 取消",
      tools: {
        select: "选择 / 变换 (V)",
        rect: "矩形 (R)",
        rrect: "圆角矩形 (U)",
        circle: "圆形 / 椭圆 (O)",
        polygon: "多边形 / 星形 (P)",
        line: "直线 (L)",
        pen: "钢笔路径 (B)",
        text: "文本 (T)",
      },
      templates: {
        blank: "空白画布",
        "hud-badge": "HUD 徽章",
        "sword-icon": "宝剑图标",
        "heart-icon": "生命爱心",
        "button-9slice": "九宫格按钮",
        "skill-frame": "技能边框",
      },
    }
  : {
      newSvg: "New",
      save: "Save",
      sendChat: "Send to Chat",
      copy: "Copy SVG",
      grid: "Grid",
      snap: "Snap",
      undo: "Undo",
      redo: "Redo",
      fit: "Fit",
      code: "Code",
      applyCode: "Apply SVG",
      layers: "Layers",
      geometry: "Geometry",
      appearance: "Appearance",
      fill: "Fill",
      stroke: "Stroke",
      strokeW: "Stroke Width",
      opacity: "Opacity",
      palette: "Palette Recolor",
      paletteHint: "Click any swatch to batch-replace that color across the SVG",
      exportPng: "Export PNG to Project",
      newTitle: "New Game SVG",
      newDesc: "Choose a path and starter template",
      filePathLabel: "Project-relative path",
      cancel: "Cancel",
      create: "Create",
      recolorTitle: "Batch Replace Color",
      apply: "Apply",
      noSelection: "Click a shape on the canvas or choose a drawing tool on the left.",
      sampleNotice: "Interactive sample loaded (click Save to write into project)",
      savedMsg: (f) => `Saved ${f}`,
      exportedPng: (f, px) => `Exported ${px}px PNG to ${f}`,
      copiedMsg: "Copied SVG markup to clipboard",
      attachedMsg: "Sent preview & selection to chat",
      penHint: "Pen tool: click to place points, double-click or Enter to finish, Esc to cancel",
      tools: {
        select: "Select & Transform (V)",
        rect: "Rectangle (R)",
        rrect: "Rounded Rect (U)",
        circle: "Circle / Ellipse (O)",
        polygon: "Polygon / Star (P)",
        line: "Line (L)",
        pen: "Pen / Path (B)",
        text: "Text (T)",
      },
      templates: {
        blank: "Blank Canvas",
        "hud-badge": "HUD Badge",
        "sword-icon": "Sword Icon",
        "heart-icon": "Heart Icon",
        "button-9slice": "9-Slice Button",
        "skill-frame": "Skill Frame",
      },
    };

const SAMPLE_SVGS = {
  blank: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"></svg>`,
  "hud-badge": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="badge-bg" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="badge-rim" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
  </defs>
  <path id="shield-body" d="M 32 6 L 54 14 L 51 36 C 49 47 41 54 32 58 C 23 54 15 47 13 36 L 10 14 Z" fill="url(#badge-bg)" stroke="url(#badge-rim)" stroke-width="3.5" stroke-linejoin="round" />
  <polygon id="emblem-star" points="32,18 35.6,26.2 44.5,27.1 37.8,33 39.7,41.8 32,37.2 24.3,41.8 26.2,33 19.5,27.1 28.4,26.2" fill="#fef08a" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round" />
</svg>`,
  "sword-icon": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="blade-light" x1="18" y1="10" x2="50" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#f8fafc" />
      <stop offset="100%" stop-color="#94a3b8" />
    </linearGradient>
    <linearGradient id="hilt-gold" x1="12" y1="36" x2="32" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fde047" />
      <stop offset="100%" stop-color="#ca8a04" />
    </linearGradient>
  </defs>
  <rect id="icon-backdrop" x="4" y="4" width="56" height="56" rx="12" fill="#1e293b" stroke="#475569" stroke-width="2" />
  <path id="blade-main" d="M 50 12 L 46 24 L 28 42 L 22 36 L 40 18 Z" fill="url(#blade-light)" stroke="#0f172a" stroke-width="2" stroke-linejoin="round" />
  <line id="blade-fuller" x1="44" y1="18" x2="29" y2="33" stroke="#64748b" stroke-width="1.8" stroke-linecap="round" />
  <path id="crossguard" d="M 18 30 L 34 46 L 30 50 L 14 34 Z" fill="url(#hilt-gold)" stroke="#713f12" stroke-width="1.8" stroke-linejoin="round" />
  <path id="grip" d="M 21 43 L 14 50 L 18 54 L 25 47 Z" fill="#7c2d12" stroke="#431407" stroke-width="1.5" />
  <circle id="pommel" cx="14" cy="52" r="4" fill="#facc15" stroke="#713f12" stroke-width="1.8" />
</svg>`,
  "heart-icon": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="heart-grad" x1="16" y1="12" x2="48" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fb7185" />
      <stop offset="55%" stop-color="#e11d48" />
      <stop offset="100%" stop-color="#9f1239" />
    </linearGradient>
  </defs>
  <path id="heart-body" d="M 32 54 C 20 44 8 35 8 22 C 8 13 15 8 23 8 C 28 8 31 11 32 15 C 33 11 36 8 41 8 C 49 8 56 13 56 22 C 56 35 44 44 32 54 Z" fill="url(#heart-grad)" stroke="#881337" stroke-width="3" stroke-linejoin="round" />
  <path id="heart-shine" d="M 16 22 C 16 16 20 13 24 14 C 21 16 19 19 19 24 C 19 26 16 25 16 22 Z" fill="#ffe4e6" opacity="0.85" />
</svg>`,
  "button-9slice": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 48" fill="none">
  <defs>
    <linearGradient id="btn-face" x1="0" y1="4" x2="0" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
  </defs>
  <rect id="btn-outer" x="3" y="3" width="122" height="40" rx="10" fill="url(#btn-face)" stroke="#93c5fd" stroke-width="3" />
  <rect id="btn-gloss" x="9" y="8" width="110" height="12" rx="5" fill="#ffffff" opacity="0.18" />
  <text id="btn-label" x="64" y="28" fill="#ffffff" font-size="14" font-weight="700" text-anchor="middle">PLAY</text>
</svg>`,
  "skill-frame": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="frame-gold" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="50%" stop-color="#f59e0b" />
      <stop offset="100%" stop-color="#92400e" />
    </linearGradient>
  </defs>
  <rect id="frame-outer" x="4" y="4" width="56" height="56" rx="10" fill="#1e1b4b" stroke="url(#frame-gold)" stroke-width="4" />
  <polygon id="center-gem" points="32,18 44,32 32,46 20,32" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2" stroke-linejoin="round" />
</svg>`,
};

const SHAPE_TAGS = new Set(["rect", "circle", "ellipse", "line", "polygon", "polyline", "path", "text", "g"]);

const state = {
  files: [],
  activeFile: "assets/ui/sword-icon.svg",
  isSample: true,
  dirty: false,
  svgDoc: null, // SVGSVGElement parsed via DOMParser
  selectedId: null,
  tool: "select",
  grid: true,
  snap: true,
  zoom: 4,
  panX: 0,
  panY: 0,
  history: [],
  historyIndex: -1,
  penPoints: [],
  newTemplate: "sword-icon",
  recolorFrom: null,
};

// DOM references
const $ = (id) => document.getElementById(id);
const fileSelect = $("file-select");
const vbSelect = $("vb-select");
const statusMsg = $("status-msg");
const coordsMsg = $("coords-msg");
const toolRail = $("tool-rail");
const viewport = $("viewport");
const artboardFrame = $("artboard-frame");
const stageSvg = $("stage-svg");
const overlaySvg = $("overlay-svg");
const layersList = $("layers-list");
const geomFields = $("geom-fields");
const selBadge = $("sel-badge");
const paletteList = $("palette-list");
const codeDrawer = $("code-drawer");
const codeArea = $("code-area");

// Apply static localized labels
function applyLabels() {
  $("btn-new").textContent = T.newSvg;
  $("btn-save").textContent = T.save;
  $("btn-attach").textContent = T.sendChat;
  $("btn-copy").textContent = T.copy;
  $("btn-grid").textContent = T.grid;
  $("btn-snap").textContent = T.snap;
  $("btn-undo").textContent = T.undo;
  $("btn-redo").textContent = T.redo;
  $("btn-zoom-fit").textContent = T.fit;
  $("btn-code").textContent = T.code;
  $("btn-apply-code").textContent = T.applyCode;
  $("lbl-layers").textContent = T.layers;
  $("lbl-geometry").textContent = T.geometry;
  $("lbl-appearance").textContent = T.appearance;
  $("lbl-fill").textContent = T.fill;
  $("lbl-stroke").textContent = T.stroke;
  $("lbl-stroke-w").textContent = T.strokeW;
  $("lbl-opacity").textContent = T.opacity;
  $("lbl-palette").textContent = T.palette;
  $("lbl-palette-hint").textContent = T.paletteHint;
  $("lbl-export").textContent = T.exportPng;
  $("new-dialog").setAttribute("heading", T.newTitle);
  $("new-dialog").setAttribute("description", T.newDesc);
  $("new-file-path").setAttribute("label", T.filePathLabel);
  $("btn-new-cancel").textContent = T.cancel;
  $("btn-new-confirm").textContent = T.create;
  $("recolor-dialog").setAttribute("heading", T.recolorTitle);
  $("btn-recolor-cancel").textContent = T.cancel;
  $("btn-recolor-apply").textContent = T.apply;
}

function setStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.style.color = isError ? "var(--color-danger)" : "var(--color-text-secondary)";
}

function parseViewBox(vbStr) {
  const nums = String(vbStr || "0 0 64 64")
    .trim()
    .split(/[\s,]+/)
    .map(Number)
    .filter(Number.isFinite);
  if (nums.length !== 4 || nums[2] <= 0 || nums[3] <= 0) return { x: 0, y: 0, width: 64, height: 64 };
  return { x: nums[0], y: nums[1], width: nums[2], height: nums[3] };
}

function getViewBox() {
  return parseViewBox(stageSvg.getAttribute("viewBox"));
}

function normalizeHex(val) {
  if (typeof val !== "string") return null;
  const s = val.trim();
  const m3 = /^#([0-9a-fA-F]{3})$/.exec(s);
  if (m3) return `#${m3[1][0]}${m3[1][0]}${m3[1][1]}${m3[1][1]}${m3[1][2]}${m3[1][2]}`.toLowerCase();
  const m6 = /^#([0-9a-fA-F]{6})$/.exec(s);
  return m6 ? `#${m6[1].toLowerCase()}` : null;
}

function roundNum(n) {
  return Math.round(n * 100) / 100;
}

function snapCoord(v) {
  if (!state.snap) return roundNum(v);
  const vb = getViewBox();
  const step = vb.width <= 32 ? 1 : vb.width <= 128 ? 2 : 4;
  return Math.round(v / step) * step;
}

// Build tool rail icons
const TOOL_DEFS = [
  { id: "select", key: "v", icon: `<path d="M5 3l12 8-5 1.5L10 18 5 3z" fill="currentColor"/>` },
  { id: "rect", key: "r", icon: `<rect x="4" y="5" width="14" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/>` },
  { id: "rrect", key: "u", icon: `<rect x="4" y="5" width="14" height="12" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/>` },
  { id: "circle", key: "o", icon: `<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/>` },
  { id: "polygon", key: "p", icon: `<polygon points="11,3.5 13.4,8.5 19,9.2 14.8,13 15.9,18.5 11,15.8 6.1,18.5 7.2,13 3,9.2 8.6,8.5" fill="none" stroke="currentColor" stroke-width="1.6"/>` },
  { id: "line", key: "l", icon: `<line x1="4" y1="18" x2="18" y2="4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>` },
  { id: "pen", key: "b", icon: `<path d="M4 17 C 6 8, 16 14, 18 5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.5" y="15.5" width="3" height="3" fill="currentColor"/><rect x="16.5" y="3.5" width="3" height="3" fill="currentColor"/>` },
  { id: "text", key: "t", icon: `<path d="M5 6h12M11 6v12M8 18h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>` },
];

function renderToolRail() {
  toolRail.innerHTML = "";
  for (const def of TOOL_DEFS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vc-tool-btn";
    btn.title = T.tools[def.id];
    btn.setAttribute("aria-label", T.tools[def.id]);
    btn.setAttribute("aria-pressed", String(state.tool === def.id));
    btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 22 22">${def.icon}</svg>`;
    btn.addEventListener("click", () => {
      if (state.penPoints.length > 0) finishPenPath();
      state.tool = def.id;
      renderToolRail();
      viewport.style.cursor = def.id === "select" ? "default" : "crosshair";
      if (def.id === "pen") setStatus(T.penHint);
    });
    toolRail.appendChild(btn);
  }
}

// Serialize current stage SVG cleanly
function serializeCurrentSvg() {
  const clone = stageSvg.cloneNode(true);
  clone.removeAttribute("class");
  clone.removeAttribute("id");
  clone.removeAttribute("style");
  clone.setAttribute("xmlns", SVG_NS);
  const serializer = new XMLSerializer();
  return serializer.serializeToString(clone);
}

function ensureElementIds(rootSvg) {
  const used = new Set();
  for (const el of rootSvg.querySelectorAll("*")) {
    if (el.id) used.add(el.id);
  }
  const counts = {};
  for (const el of rootSvg.children) {
    if (el.tagName.toLowerCase() === "defs") continue;
    const tag = el.tagName.toLowerCase();
    if (SHAPE_TAGS.has(tag) && !el.id) {
      let n = counts[tag] || 1;
      let cand = `${tag}-${n}`;
      while (used.has(cand)) {
        n += 1;
        cand = `${tag}-${n}`;
      }
      counts[tag] = n + 1;
      used.add(cand);
      el.id = cand;
    }
  }
}

function loadSvgMarkup(markup, { pushHistory = true, markDirty = false } = {}) {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(markup, "image/svg+xml");
  const svgEl = parsed.querySelector("svg");
  if (!svgEl) throw new Error("Invalid SVG markup");

  stageSvg.innerHTML = "";
  const vb = svgEl.getAttribute("viewBox") || "0 0 64 64";
  stageSvg.setAttribute("viewBox", vb);
  stageSvg.setAttribute("fill", svgEl.getAttribute("fill") || "none");
  overlaySvg.setAttribute("viewBox", vb);

  for (const child of Array.from(svgEl.childNodes)) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      stageSvg.appendChild(document.importNode(child, true));
    }
  }
  ensureElementIds(stageSvg);

  // Sync viewBox selector if matching preset
  const matchingOpt = Array.from(vbSelect.querySelectorAll("option")).find((o) => o.value === vb);
  if (matchingOpt) vbSelect.value = vb;

  if (state.selectedId && !getSelectedElement()) {
    state.selectedId = null;
  }

  if (pushHistory) recordHistory();
  state.dirty = markDirty;
  updateSaveButton();
  updateArtboardLayout();
  renderAllUI();
}

function recordHistory() {
  const snap = serializeCurrentSvg();
  if (state.history[state.historyIndex] === snap) return;
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(snap);
  if (state.history.length > 60) state.history.shift();
  state.historyIndex = state.history.length - 1;
}

function undo() {
  if (state.historyIndex <= 0) return;
  state.historyIndex -= 1;
  loadSvgMarkup(state.history[state.historyIndex], { pushHistory: false, markDirty: true });
}

function redo() {
  if (state.historyIndex >= state.history.length - 1) return;
  state.historyIndex += 1;
  loadSvgMarkup(state.history[state.historyIndex], { pushHistory: false, markDirty: true });
}

function getShapeElements() {
  return Array.from(stageSvg.children).filter((el) => SHAPE_TAGS.has(el.tagName.toLowerCase()));
}

function getSelectedElement() {
  if (!state.selectedId) return null;
  return getShapeElements().find((el) => el.id === state.selectedId) || null;
}

function fitZoom() {
  const vb = getViewBox();
  const rect = viewport.getBoundingClientRect();
  const availW = Math.max(120, rect.width - 48);
  const availH = Math.max(120, rect.height - 48);
  const scale = Math.min(availW / vb.width, availH / vb.height);
  state.zoom = Math.max(0.25, Math.min(16, Math.round(scale * 100) / 100));
  state.panX = 0;
  state.panY = 0;
  updateArtboardLayout();
}

function updateArtboardLayout() {
  const vb = getViewBox();
  const pxW = Math.max(24, vb.width * state.zoom);
  const pxH = Math.max(24, vb.height * state.zoom);
  artboardFrame.style.width = `${pxW}px`;
  artboardFrame.style.height = `${pxH}px`;
  artboardFrame.style.transform = `translate(${state.panX}px, ${state.panY}px)`;
  $("zoom-label").textContent = `${Math.round(state.zoom * 100)}%`;
  renderOverlay();
}

function updateSaveButton() {
  const btn = $("btn-save");
  btn.textContent = state.dirty ? `● ${T.save}` : T.save;
}

// Convert client pointer position to SVG viewBox coordinates
function clientToSvg(clientX, clientY) {
  const rect = artboardFrame.getBoundingClientRect();
  const vb = getViewBox();
  const x = vb.x + ((clientX - rect.left) / rect.width) * vb.width;
  const y = vb.y + ((clientY - rect.top) / rect.height) * vb.height;
  return { x, y };
}

// Parse basic SVG path d commands into editable Bezier/line segments (absolute coordinates)
function parsePathCommands(d) {
  const tokens = String(d || "").match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return [];
  const cmds = [];
  let i = 0;
  let cmd = null;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const nextNum = () => Number.parseFloat(tokens[i++]);
  const isCmd = (t) => /^[a-zA-Z]$/.test(t);

  while (i < tokens.length) {
    if (isCmd(tokens[i])) cmd = tokens[i++];
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const u = cmd.toUpperCase();
    if (u === "Z") {
      cmds.push({ type: "Z" });
      cx = sx;
      cy = sy;
      cmd = null;
    } else if (u === "M" || u === "L") {
      if (i + 1 >= tokens.length) break;
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      cmds.push({ type: u, x, y });
      cx = x;
      cy = y;
      if (u === "M") {
        sx = x;
        sy = y;
        cmd = rel ? "l" : "L";
      }
    } else if (u === "H") {
      if (i >= tokens.length) break;
      const x = nextNum() + (rel ? cx : 0);
      cmds.push({ type: "L", x, y: cy });
      cx = x;
    } else if (u === "V") {
      if (i >= tokens.length) break;
      const y = nextNum() + (rel ? cy : 0);
      cmds.push({ type: "L", x: cx, y });
      cy = y;
    } else if (u === "Q") {
      if (i + 3 >= tokens.length) break;
      const x1 = nextNum() + (rel ? cx : 0);
      const y1 = nextNum() + (rel ? cy : 0);
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      cmds.push({ type: "Q", x1, y1, x, y });
      cx = x;
      cy = y;
    } else if (u === "C") {
      if (i + 5 >= tokens.length) break;
      const x1 = nextNum() + (rel ? cx : 0);
      const y1 = nextNum() + (rel ? cy : 0);
      const x2 = nextNum() + (rel ? cx : 0);
      const y2 = nextNum() + (rel ? cy : 0);
      const x = nextNum() + (rel ? cx : 0);
      const y = nextNum() + (rel ? cy : 0);
      cmds.push({ type: "C", x1, y1, x2, y2, x, y });
      cx = x;
      cy = y;
    } else {
      // Skip unsupported args safely
      i += 1;
    }
  }
  return cmds;
}

function serializePathCommands(cmds) {
  return cmds
    .map((c) => {
      if (c.type === "Z") return "Z";
      if (c.type === "M" || c.type === "L") return `${c.type} ${roundNum(c.x)} ${roundNum(c.y)}`;
      if (c.type === "Q") return `Q ${roundNum(c.x1)} ${roundNum(c.y1)} ${roundNum(c.x)} ${roundNum(c.y)}`;
      if (c.type === "C")
        return `C ${roundNum(c.x1)} ${roundNum(c.y1)} ${roundNum(c.x2)} ${roundNum(c.y2)} ${roundNum(c.x)} ${roundNum(c.y)}`;
      return "";
    })
    .filter(Boolean)
    .join(" ");
}

function translateElement(el, dx, dy) {
  const tag = el.tagName.toLowerCase();
  const shiftAttr = (attr, delta) => {
    const val = Number.parseFloat(el.getAttribute(attr) || "0");
    el.setAttribute(attr, String(roundNum(val + delta)));
  };
  if (tag === "rect" || tag === "text") {
    shiftAttr("x", dx);
    shiftAttr("y", dy);
  } else if (tag === "circle" || tag === "ellipse") {
    shiftAttr("cx", dx);
    shiftAttr("cy", dy);
  } else if (tag === "line") {
    shiftAttr("x1", dx);
    shiftAttr("y1", dy);
    shiftAttr("x2", dx);
    shiftAttr("y2", dy);
  } else if (tag === "polygon" || tag === "polyline") {
    const nums = String(el.getAttribute("points") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite);
    const out = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      out.push(`${roundNum(nums[i] + dx)},${roundNum(nums[i + 1] + dy)}`);
    }
    el.setAttribute("points", out.join(" "));
  } else if (tag === "path") {
    const cmds = parsePathCommands(el.getAttribute("d"));
    for (const c of cmds) {
      if (c.x !== undefined) c.x += dx;
      if (c.y !== undefined) c.y += dy;
      if (c.x1 !== undefined) c.x1 += dx;
      if (c.y1 !== undefined) c.y1 += dy;
      if (c.x2 !== undefined) c.x2 += dx;
      if (c.y2 !== undefined) c.y2 += dy;
    }
    el.setAttribute("d", serializePathCommands(cmds));
  }
}

function scaleElementInBox(el, oldBox, newBox) {
  const tag = el.tagName.toLowerCase();
  const sx = oldBox.width > 0.001 ? newBox.width / oldBox.width : 1;
  const sy = oldBox.height > 0.001 ? newBox.height / oldBox.height : 1;
  const mapX = (x) => roundNum(newBox.x + (x - oldBox.x) * sx);
  const mapY = (y) => roundNum(newBox.y + (y - oldBox.y) * sy);

  if (tag === "rect") {
    el.setAttribute("x", String(roundNum(newBox.x)));
    el.setAttribute("y", String(roundNum(newBox.y)));
    el.setAttribute("width", String(Math.max(1, roundNum(newBox.width))));
    el.setAttribute("height", String(Math.max(1, roundNum(newBox.height))));
  } else if (tag === "circle") {
    const r = Math.max(1, roundNum(Math.min(newBox.width, newBox.height) / 2));
    el.setAttribute("cx", String(roundNum(newBox.x + newBox.width / 2)));
    el.setAttribute("cy", String(roundNum(newBox.y + newBox.height / 2)));
    el.setAttribute("r", String(r));
  } else if (tag === "ellipse") {
    el.setAttribute("cx", String(roundNum(newBox.x + newBox.width / 2)));
    el.setAttribute("cy", String(roundNum(newBox.y + newBox.height / 2)));
    el.setAttribute("rx", String(Math.max(1, roundNum(newBox.width / 2))));
    el.setAttribute("ry", String(Math.max(1, roundNum(newBox.height / 2))));
  } else if (tag === "line") {
    el.setAttribute("x1", String(mapX(Number.parseFloat(el.getAttribute("x1") || "0"))));
    el.setAttribute("y1", String(mapY(Number.parseFloat(el.getAttribute("y1") || "0"))));
    el.setAttribute("x2", String(mapX(Number.parseFloat(el.getAttribute("x2") || "0"))));
    el.setAttribute("y2", String(mapY(Number.parseFloat(el.getAttribute("y2") || "0"))));
  } else if (tag === "polygon" || tag === "polyline") {
    const nums = String(el.getAttribute("points") || "")
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite);
    const out = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      out.push(`${mapX(nums[i])},${mapY(nums[i + 1])}`);
    }
    el.setAttribute("points", out.join(" "));
  } else if (tag === "path") {
    const cmds = parsePathCommands(el.getAttribute("d"));
    for (const c of cmds) {
      if (c.x !== undefined) c.x = mapX(c.x);
      if (c.y !== undefined) c.y = mapY(c.y);
      if (c.x1 !== undefined) c.x1 = mapX(c.x1);
      if (c.y1 !== undefined) c.y1 = mapY(c.y1);
      if (c.x2 !== undefined) c.x2 = mapX(c.x2);
      if (c.y2 !== undefined) c.y2 = mapY(c.y2);
    }
    el.setAttribute("d", serializePathCommands(cmds));
  }
}

function getElementBBox(el) {
  try {
    const b = el.getBBox();
    if (Number.isFinite(b.x) && Number.isFinite(b.y)) {
      return { x: b.x, y: b.y, width: Math.max(0.5, b.width), height: Math.max(0.5, b.height) };
    }
  } catch {
    // fallback below
  }
  return { x: 0, y: 0, width: 16, height: 16 };
}

// Render grid, selection box, resize handles, Bezier handles, and live pen preview
function renderOverlay() {
  overlaySvg.innerHTML = "";
  const vb = getViewBox();
  overlaySvg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.width} ${vb.height}`);
  const pxUnit = 1 / Math.max(0.25, state.zoom);

  // Grid lines
  if (state.grid) {
    const step = vb.width <= 32 ? 2 : vb.width <= 128 ? 8 : 16;
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("opacity", "0.28");
    for (let x = Math.ceil(vb.x / step) * step; x <= vb.x + vb.width; x += step) {
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", String(x));
      line.setAttribute("y1", String(vb.y));
      line.setAttribute("x2", String(x));
      line.setAttribute("y2", String(vb.y + vb.height));
      line.setAttribute("stroke", "var(--color-border-strong)");
      line.setAttribute("stroke-width", String(pxUnit));
      g.appendChild(line);
    }
    for (let y = Math.ceil(vb.y / step) * step; y <= vb.y + vb.height; y += step) {
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("x1", String(vb.x));
      line.setAttribute("y1", String(y));
      line.setAttribute("x2", String(vb.x + vb.width));
      line.setAttribute("y2", String(y));
      line.setAttribute("stroke", "var(--color-border-strong)");
      line.setAttribute("stroke-width", String(pxUnit));
      g.appendChild(line);
    }
    overlaySvg.appendChild(g);
  }

  // Live Pen preview
  if (state.penPoints.length > 0) {
    const d = state.penPoints.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "var(--vc-handle)");
    path.setAttribute("stroke-width", String(pxUnit * 1.8));
    path.setAttribute("stroke-dasharray", `${pxUnit * 4} ${pxUnit * 3}`);
    overlaySvg.appendChild(path);
    for (const p of state.penPoints) {
      const dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("cx", String(p.x));
      dot.setAttribute("cy", String(p.y));
      dot.setAttribute("r", String(pxUnit * 4));
      dot.setAttribute("fill", "#ffffff");
      dot.setAttribute("stroke", "var(--vc-handle)");
      dot.setAttribute("stroke-width", String(pxUnit * 1.5));
      overlaySvg.appendChild(dot);
    }
  }

  // Selection bounding box + handles
  const sel = getSelectedElement();
  if (!sel) return;
  const box = getElementBBox(sel);

  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("x", String(box.x));
  rect.setAttribute("y", String(box.y));
  rect.setAttribute("width", String(box.width));
  rect.setAttribute("height", String(box.height));
  rect.setAttribute("fill", "none");
  rect.setAttribute("stroke", "var(--vc-handle)");
  rect.setAttribute("stroke-width", String(pxUnit * 1.4));
  rect.setAttribute("stroke-dasharray", `${pxUnit * 4} ${pxUnit * 2}`);
  overlaySvg.appendChild(rect);

  const hs = pxUnit * 7;
  const corners = [
    { id: "nw", x: box.x, y: box.y, cursor: "nwse-resize" },
    { id: "n", x: box.x + box.width / 2, y: box.y, cursor: "ns-resize" },
    { id: "ne", x: box.x + box.width, y: box.y, cursor: "nesw-resize" },
    { id: "e", x: box.x + box.width, y: box.y + box.height / 2, cursor: "ew-resize" },
    { id: "se", x: box.x + box.width, y: box.y + box.height, cursor: "nwse-resize" },
    { id: "s", x: box.x + box.width / 2, y: box.y + box.height, cursor: "ns-resize" },
    { id: "sw", x: box.x, y: box.y + box.height, cursor: "nesw-resize" },
    { id: "w", x: box.x, y: box.y + box.height / 2, cursor: "ew-resize" },
  ];

  for (const h of corners) {
    const hr = document.createElementNS(SVG_NS, "rect");
    hr.setAttribute("class", "vc-handle");
    hr.setAttribute("data-resize", h.id);
    hr.setAttribute("x", String(h.x - hs / 2));
    hr.setAttribute("y", String(h.y - hs / 2));
    hr.setAttribute("width", String(hs));
    hr.setAttribute("height", String(hs));
    hr.setAttribute("rx", String(pxUnit * 1.5));
    hr.setAttribute("fill", "#ffffff");
    hr.setAttribute("stroke", "var(--vc-handle)");
    hr.setAttribute("stroke-width", String(pxUnit * 1.5));
    hr.style.cursor = h.cursor;
    overlaySvg.appendChild(hr);
  }

  // Bezier anchor & control-point handles for <path> elements
  if (sel.tagName.toLowerCase() === "path") {
    const cmds = parsePathCommands(sel.getAttribute("d"));
    let prevX = 0;
    let prevY = 0;
    cmds.forEach((c, idx) => {
      if (c.type === "C") {
        // Control lines
        addOverlayLine(prevX, prevY, c.x1, c.y1, "var(--vc-bezier)", pxUnit);
        addOverlayLine(c.x, c.y, c.x2, c.y2, "var(--vc-bezier)", pxUnit);
        addBezierHandle(idx, "cp1", c.x1, c.y1, "var(--vc-bezier)", pxUnit * 3.8);
        addBezierHandle(idx, "cp2", c.x2, c.y2, "var(--vc-bezier)", pxUnit * 3.8);
      } else if (c.type === "Q") {
        addOverlayLine(prevX, prevY, c.x1, c.y1, "var(--vc-bezier)", pxUnit);
        addOverlayLine(c.x, c.y, c.x1, c.y1, "var(--vc-bezier)", pxUnit);
        addBezierHandle(idx, "cp1", c.x1, c.y1, "var(--vc-bezier)", pxUnit * 3.8);
      }
      if (c.x !== undefined && c.y !== undefined) {
        addBezierHandle(idx, "anchor", c.x, c.y, "var(--vc-brand)", pxUnit * 4.2);
        prevX = c.x;
        prevY = c.y;
      }
    });
  }
}

function addOverlayLine(x1, y1, x2, y2, stroke, width) {
  const line = document.createElementNS(SVG_NS, "line");
  line.setAttribute("x1", String(x1));
  line.setAttribute("y1", String(y1));
  line.setAttribute("x2", String(x2));
  line.setAttribute("y2", String(y2));
  line.setAttribute("stroke", stroke);
  line.setAttribute("stroke-width", String(width));
  line.setAttribute("opacity", "0.85");
  overlaySvg.appendChild(line);
}

function addBezierHandle(cmdIndex, role, cx, cy, stroke, radius) {
  const circle = document.createElementNS(SVG_NS, "circle");
  circle.setAttribute("class", "vc-handle");
  circle.setAttribute("data-path-idx", String(cmdIndex));
  circle.setAttribute("data-path-role", role);
  circle.setAttribute("cx", String(cx));
  circle.setAttribute("cy", String(cy));
  circle.setAttribute("r", String(radius));
  circle.setAttribute("fill", role === "anchor" ? "#ffffff" : stroke);
  circle.setAttribute("stroke", stroke);
  circle.setAttribute("stroke-width", String(radius * 0.4));
  circle.style.cursor = "grab";
  overlaySvg.appendChild(circle);
}

// Render Layers list
function renderLayers() {
  const shapes = getShapeElements();
  layersList.innerHTML = "";
  // Show top-most layer first
  for (let i = shapes.length - 1; i >= 0; i--) {
    const el = shapes[i];
    const row = document.createElement("div");
    row.className = `vc-layer-row${el.id === state.selectedId ? " selected" : ""}`;
    const hidden = el.getAttribute("visibility") === "hidden";

    const tag = document.createElement("span");
    tag.className = "vc-layer-tag";
    tag.textContent = el.tagName.toLowerCase();

    const name = document.createElement("span");
    name.className = "vc-layer-name";
    name.textContent = el.id || "(unnamed)";
    if (hidden) name.style.opacity = "0.45";

    const visBtn = document.createElement("button");
    visBtn.type = "button";
    visBtn.className = "vc-mini-btn";
    visBtn.textContent = hidden ? "◌" : "◉";
    visBtn.title = "Toggle visibility";
    visBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (el.getAttribute("visibility") === "hidden") {
        el.removeAttribute("visibility");
      } else {
        el.setAttribute("visibility", "hidden");
      }
      commitMutation();
    });

    row.append(tag, name, visBtn);
    row.addEventListener("click", () => {
      state.selectedId = el.id;
      renderAllUI();
    });
    layersList.appendChild(row);
  }
}

// Render Geometry & Style Inspector
function renderInspector() {
  const sel = getSelectedElement();
  geomFields.innerHTML = "";
  if (!sel) {
    selBadge.textContent = "";
    const p = document.createElement("div");
    p.className = "vc-hint full";
    p.textContent = T.noSelection;
    geomFields.appendChild(p);
    return;
  }

  const tag = sel.tagName.toLowerCase();
  selBadge.textContent = `#${sel.id}`;

  const addNumField = (label, attr, opts = {}) => {
    const wrap = document.createElement("div");
    wrap.className = `vc-field${opts.full ? " full" : ""}`;
    const lbl = document.createElement("label");
    lbl.textContent = label;
    const inp = document.createElement("input");
    inp.type = opts.text ? "text" : "number";
    if (!opts.text) inp.step = opts.step || "1";
    inp.value = opts.isTextContent ? sel.textContent || "" : sel.getAttribute(attr) || "";
    inp.addEventListener("change", () => {
      if (opts.isTextContent) {
        sel.textContent = inp.value;
      } else if (inp.value === "") {
        sel.removeAttribute(attr);
      } else {
        sel.setAttribute(attr, inp.value);
      }
      commitMutation();
    });
    wrap.append(lbl, inp);
    geomFields.appendChild(wrap);
  };

  addNumField("ID", "id", { text: true, full: true });
  if (tag === "rect") {
    addNumField("X", "x");
    addNumField("Y", "y");
    addNumField("W", "width");
    addNumField("H", "height");
    addNumField("RX", "rx");
  } else if (tag === "circle") {
    addNumField("CX", "cx");
    addNumField("CY", "cy");
    addNumField("R", "r");
  } else if (tag === "ellipse") {
    addNumField("CX", "cx");
    addNumField("CY", "cy");
    addNumField("RX", "rx");
    addNumField("RY", "ry");
  } else if (tag === "line") {
    addNumField("X1", "x1");
    addNumField("Y1", "y1");
    addNumField("X2", "x2");
    addNumField("Y2", "y2");
  } else if (tag === "polygon" || tag === "polyline") {
    addNumField("Points", "points", { text: true, full: true });
  } else if (tag === "path") {
    addNumField("Path d", "d", { text: true, full: true });
  } else if (tag === "text") {
    addNumField("X", "x");
    addNumField("Y", "y");
    addNumField("Font Size", "font-size");
    addNumField("Text", "", { text: true, full: true, isTextContent: true });
  }
  addNumField("Transform", "transform", { text: true, full: true });

  // Appearance inputs
  const fill = sel.getAttribute("fill") || "none";
  const stroke = sel.getAttribute("stroke") || "none";
  $("inp-fill-text").value = fill;
  const fillHex = normalizeHex(fill);
  if (fillHex) $("inp-fill-color").value = fillHex;
  $("inp-stroke-text").value = stroke;
  const strokeHex = normalizeHex(stroke);
  if (strokeHex) $("inp-stroke-color").value = strokeHex;
  $("inp-stroke-w").value = sel.getAttribute("stroke-width") || "0";
  $("inp-opacity").value = sel.getAttribute("opacity") || "1";
}

function extractCurrentPalette() {
  const counts = new Map();
  const scan = (el) => {
    for (const attr of ["fill", "stroke", "stop-color"]) {
      const h = normalizeHex(el.getAttribute(attr));
      if (h) counts.set(h, (counts.get(h) || 0) + 1);
    }
    for (const c of el.children) scan(c);
  };
  scan(stageSvg);
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([color, count]) => ({ color, count }));
}

function renderPalette() {
  const colors = extractCurrentPalette();
  paletteList.innerHTML = "";
  for (const item of colors) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vc-swatch";
    btn.innerHTML = `<span class="vc-swatch-dot" style="background:${item.color}"></span><span>${item.color}</span>`;
    btn.addEventListener("click", () => openRecolorDialog(item.color));
    paletteList.appendChild(btn);
  }
}

function openRecolorDialog(fromHex) {
  state.recolorFrom = fromHex;
  $("recolor-from-label").textContent = fromHex;
  $("recolor-to-color").value = fromHex;
  $("recolor-to-text").value = fromHex;
  $("recolor-dialog").setAttribute("open", "");
}

function applyBatchRecolor(fromHex, toHex) {
  const target = normalizeHex(fromHex);
  const replacement = normalizeHex(toHex);
  if (!target || !replacement) return;
  const walk = (el) => {
    for (const attr of ["fill", "stroke", "stop-color"]) {
      if (normalizeHex(el.getAttribute(attr)) === target) {
        el.setAttribute(attr, replacement);
      }
    }
    for (const c of el.children) walk(c);
  };
  walk(stageSvg);
  commitMutation();
}

function publishPanelState() {
  if (!window.omg?.state) return;
  const sel = getSelectedElement();
  const vb = stageSvg.getAttribute("viewBox") || "0 0 64 64";
  const shapes = getShapeElements();
  const summary = sel
    ? `VectorCraft editing ${state.activeFile} (${vb}), selected #${sel.id} <${sel.tagName.toLowerCase()}>`
    : `VectorCraft editing ${state.activeFile} (${vb}), ${shapes.length} shapes`;
  window.omg.state(summary, {
    file: state.activeFile,
    isSample: state.isSample,
    dirty: state.dirty,
    viewBox: vb,
    selectedIds: state.selectedId ? [state.selectedId] : [],
    selectedShape: sel
      ? {
          id: sel.id,
          tag: sel.tagName.toLowerCase(),
          attrs: Object.fromEntries(Array.from(sel.attributes).map((a) => [a.name, a.value])),
        }
      : null,
    palette: extractCurrentPalette().map((p) => p.color),
  });
}

function renderAllUI() {
  renderLayers();
  renderInspector();
  renderPalette();
  renderOverlay();
  if (!codeDrawer.hidden) {
    codeArea.value = serializeCurrentSvg();
  }
  publishPanelState();
}

function commitMutation() {
  state.dirty = true;
  updateSaveButton();
  recordHistory();
  renderAllUI();
}

// Rasterize current SVG to a PNG data URL at given pixel width
async function rasterizePngDataUrl(pixelWidth = 256) {
  const vb = getViewBox();
  const aspect = vb.height / vb.width;
  const width = Math.max(16, Math.round(pixelWidth));
  const height = Math.max(16, Math.round(width * aspect));
  const svgStr = serializeCurrentSvg();
  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to rasterize SVG"));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Pen path completion
function finishPenPath() {
  if (state.penPoints.length >= 2) {
    const path = document.createElementNS(SVG_NS, "path");
    const d = state.penPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${roundNum(p.x)} ${roundNum(p.y)}`).join(" ");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#38bdf8");
    path.setAttribute("stroke-width", "2.5");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    stageSvg.appendChild(path);
    ensureElementIds(stageSvg);
    state.selectedId = path.id;
    state.penPoints = [];
    commitMutation();
  } else {
    state.penPoints = [];
    renderOverlay();
  }
}

// Pointer interactions on stage
let dragOp = null;

viewport.addEventListener("pointerdown", (ev) => {
  if (ev.button === 1 || (ev.button === 0 && ev.altKey)) {
    dragOp = { type: "pan", startX: ev.clientX, startY: ev.clientY, origPanX: state.panX, origPanY: state.panY };
    viewport.setPointerCapture(ev.pointerId);
    return;
  }
  if (ev.button !== 0) return;

  // Check overlay handles first
  const handleEl = ev.target.closest?.(".vc-handle");
  if (handleEl && state.tool === "select") {
    const sel = getSelectedElement();
    if (!sel) return;
    if (handleEl.dataset.resize) {
      dragOp = {
        type: "resize",
        dir: handleEl.dataset.resize,
        el: sel,
        origBox: getElementBBox(sel),
        origMarkup: sel.outerHTML,
        startSvg: clientToSvg(ev.clientX, ev.clientY),
      };
      viewport.setPointerCapture(ev.pointerId);
      return;
    }
    if (handleEl.dataset.pathIdx !== undefined) {
      dragOp = {
        type: "bezier",
        el: sel,
        cmdIdx: Number(handleEl.dataset.pathIdx),
        role: handleEl.dataset.pathRole,
        cmds: parsePathCommands(sel.getAttribute("d")),
      };
      viewport.setPointerCapture(ev.pointerId);
      return;
    }
  }

  const pt = clientToSvg(ev.clientX, ev.clientY);
  const sx = snapCoord(pt.x);
  const sy = snapCoord(pt.y);

  // Pen tool: click adds vertex
  if (state.tool === "pen") {
    state.penPoints.push({ x: sx, y: sy });
    renderOverlay();
    return;
  }

  // Text tool: click places text
  if (state.tool === "text") {
    const txt = document.createElementNS(SVG_NS, "text");
    txt.setAttribute("x", String(sx));
    txt.setAttribute("y", String(sy));
    txt.setAttribute("fill", "#f8fafc");
    txt.setAttribute("font-size", "12");
    txt.setAttribute("font-weight", "700");
    txt.textContent = "HUD";
    stageSvg.appendChild(txt);
    ensureElementIds(stageSvg);
    state.selectedId = txt.id;
    state.tool = "select";
    renderToolRail();
    commitMutation();
    return;
  }

  // Select tool: click shape to select & drag
  if (state.tool === "select") {
    const hit = ev.target.closest?.("rect,circle,ellipse,line,polygon,polyline,path,text");
    if (hit && stageSvg.contains(hit) && !hit.closest("defs")) {
      state.selectedId = hit.id;
      dragOp = { type: "move", el: hit, lastX: sx, lastY: sy, moved: false };
      viewport.setPointerCapture(ev.pointerId);
      renderAllUI();
    } else {
      state.selectedId = null;
      renderAllUI();
    }
    return;
  }

  // Shape drawing tools
  let created = null;
  if (state.tool === "rect" || state.tool === "rrect") {
    created = document.createElementNS(SVG_NS, "rect");
    created.setAttribute("x", String(sx));
    created.setAttribute("y", String(sy));
    created.setAttribute("width", "1");
    created.setAttribute("height", "1");
    if (state.tool === "rrect") created.setAttribute("rx", "6");
    created.setAttribute("fill", "#6366f1");
    created.setAttribute("stroke", "#e0e7ff");
    created.setAttribute("stroke-width", "1.5");
  } else if (state.tool === "circle") {
    created = document.createElementNS(SVG_NS, "ellipse");
    created.setAttribute("cx", String(sx));
    created.setAttribute("cy", String(sy));
    created.setAttribute("rx", "1");
    created.setAttribute("ry", "1");
    created.setAttribute("fill", "#38bdf8");
    created.setAttribute("stroke", "#e0f2fe");
    created.setAttribute("stroke-width", "1.5");
  } else if (state.tool === "line") {
    created = document.createElementNS(SVG_NS, "line");
    created.setAttribute("x1", String(sx));
    created.setAttribute("y1", String(sy));
    created.setAttribute("x2", String(sx));
    created.setAttribute("y2", String(sy));
    created.setAttribute("stroke", "#f8fafc");
    created.setAttribute("stroke-width", "2.5");
    created.setAttribute("stroke-linecap", "round");
  } else if (state.tool === "polygon") {
    created = document.createElementNS(SVG_NS, "polygon");
    created.setAttribute("points", `${sx},${sy}`);
    created.setAttribute("fill", "#facc15");
    created.setAttribute("stroke", "#b45309");
    created.setAttribute("stroke-width", "1.5");
    created.setAttribute("stroke-linejoin", "round");
  }

  if (created) {
    stageSvg.appendChild(created);
    ensureElementIds(stageSvg);
    state.selectedId = created.id;
    dragOp = { type: "draw", tool: state.tool, el: created, startX: sx, startY: sy };
    viewport.setPointerCapture(ev.pointerId);
    renderAllUI();
  }
});

viewport.addEventListener("pointermove", (ev) => {
  const pt = clientToSvg(ev.clientX, ev.clientY);
  coordsMsg.textContent = `${roundNum(pt.x)}, ${roundNum(pt.y)}`;
  if (!dragOp) return;

  if (dragOp.type === "pan") {
    state.panX = dragOp.origPanX + (ev.clientX - dragOp.startX);
    state.panY = dragOp.origPanY + (ev.clientY - dragOp.startY);
    updateArtboardLayout();
    return;
  }

  const sx = snapCoord(pt.x);
  const sy = snapCoord(pt.y);

  if (dragOp.type === "move") {
    const dx = sx - dragOp.lastX;
    const dy = sy - dragOp.lastY;
    if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
      translateElement(dragOp.el, dx, dy);
      dragOp.lastX = sx;
      dragOp.lastY = sy;
      dragOp.moved = true;
      renderOverlay();
      renderInspector();
    }
  } else if (dragOp.type === "resize") {
    const b = dragOp.origBox;
    let x = b.x;
    let y = b.y;
    let w = b.width;
    let h = b.height;
    const dir = dragOp.dir;
    if (dir.includes("e")) w = Math.max(1, sx - x);
    if (dir.includes("s")) h = Math.max(1, sy - y);
    if (dir.includes("w")) {
      const right = b.x + b.width;
      x = Math.min(right - 1, sx);
      w = right - x;
    }
    if (dir.includes("n")) {
      const bottom = b.y + b.height;
      y = Math.min(bottom - 1, sy);
      h = bottom - y;
    }
    // Reset to original snapshot before scaling cleanly from origBox
    const tempWrap = document.createElementNS(SVG_NS, "svg");
    tempWrap.innerHTML = dragOp.origMarkup;
    const fresh = tempWrap.firstElementChild;
    if (fresh) {
      for (const attr of Array.from(fresh.attributes)) {
        dragOp.el.setAttribute(attr.name, attr.value);
      }
      scaleElementInBox(dragOp.el, b, { x, y, width: w, height: h });
      renderOverlay();
      renderInspector();
    }
  } else if (dragOp.type === "bezier") {
    const cmd = dragOp.cmds[dragOp.cmdIdx];
    if (!cmd) return;
    if (dragOp.role === "anchor") {
      cmd.x = sx;
      cmd.y = sy;
    } else if (dragOp.role === "cp1") {
      cmd.x1 = sx;
      cmd.y1 = sy;
    } else if (dragOp.role === "cp2") {
      cmd.x2 = sx;
      cmd.y2 = sy;
    }
    dragOp.el.setAttribute("d", serializePathCommands(dragOp.cmds));
    renderOverlay();
    renderInspector();
  } else if (dragOp.type === "draw") {
    const x0 = dragOp.startX;
    const y0 = dragOp.startY;
    if (dragOp.tool === "rect" || dragOp.tool === "rrect") {
      dragOp.el.setAttribute("x", String(Math.min(x0, sx)));
      dragOp.el.setAttribute("y", String(Math.min(y0, sy)));
      dragOp.el.setAttribute("width", String(Math.max(1, Math.abs(sx - x0))));
      dragOp.el.setAttribute("height", String(Math.max(1, Math.abs(sy - y0))));
    } else if (dragOp.tool === "circle") {
      dragOp.el.setAttribute("cx", String(roundNum((x0 + sx) / 2)));
      dragOp.el.setAttribute("cy", String(roundNum((y0 + sy) / 2)));
      dragOp.el.setAttribute("rx", String(Math.max(1, roundNum(Math.abs(sx - x0) / 2))));
      dragOp.el.setAttribute("ry", String(Math.max(1, roundNum(Math.abs(sy - y0) / 2))));
    } else if (dragOp.tool === "line") {
      dragOp.el.setAttribute("x2", String(sx));
      dragOp.el.setAttribute("y2", String(sy));
    } else if (dragOp.tool === "polygon") {
      // 5-point star centered at drag start
      const cx = x0;
      const cy = y0;
      const rOuter = Math.max(2, Math.hypot(sx - x0, sy - y0));
      const rInner = rOuter * 0.45;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? rOuter : rInner;
        pts.push(`${roundNum(cx + Math.cos(angle) * r)},${roundNum(cy + Math.sin(angle) * r)}`);
      }
      dragOp.el.setAttribute("points", pts.join(" "));
    }
    renderOverlay();
    renderInspector();
  }
});

viewport.addEventListener("pointerup", () => {
  if (!dragOp) return;
  const finished = dragOp;
  dragOp = null;
  if (finished.type === "move" && finished.moved) commitMutation();
  else if (finished.type === "resize" || finished.type === "bezier") commitMutation();
  else if (finished.type === "draw") {
    state.tool = "select";
    renderToolRail();
    commitMutation();
  }
});

viewport.addEventListener("dblclick", () => {
  if (state.tool === "pen" && state.penPoints.length >= 2) {
    finishPenPath();
  }
});

viewport.addEventListener(
  "wheel",
  (ev) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.15 : 1 / 1.15;
    state.zoom = Math.max(0.25, Math.min(20, Math.round(state.zoom * factor * 100) / 100));
    updateArtboardLayout();
  },
  { passive: false }
);

// Keyboard shortcuts
window.addEventListener("keydown", (ev) => {
  if (ev.target.matches("input, textarea, omg-input")) return;
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "z") {
    ev.preventDefault();
    if (ev.shiftKey) redo();
    else undo();
    return;
  }
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "s") {
    ev.preventDefault();
    saveActiveFile();
    return;
  }
  if (ev.key === "Enter" && state.tool === "pen") {
    finishPenPath();
    return;
  }
  if (ev.key === "Escape") {
    state.penPoints = [];
    state.tool = "select";
    renderToolRail();
    renderOverlay();
    return;
  }
  if ((ev.key === "Delete" || ev.key === "Backspace") && state.selectedId) {
    const sel = getSelectedElement();
    if (sel) {
      sel.remove();
      state.selectedId = null;
      commitMutation();
    }
    return;
  }
  const found = TOOL_DEFS.find((d) => d.key === ev.key.toLowerCase());
  if (found && !ev.metaKey && !ev.ctrlKey) {
    state.tool = found.id;
    renderToolRail();
  }
});

// Wire topbar & inspector controls
function wireControls() {
  vbSelect.addEventListener("change", () => {
    if (!vbSelect.value) return;
    stageSvg.setAttribute("viewBox", vbSelect.value);
    overlaySvg.setAttribute("viewBox", vbSelect.value);
    fitZoom();
    commitMutation();
  });

  $("btn-grid").addEventListener("click", (e) => {
    state.grid = !state.grid;
    e.currentTarget.setAttribute("aria-pressed", String(state.grid));
    renderOverlay();
  });
  $("btn-snap").addEventListener("click", (e) => {
    state.snap = !state.snap;
    e.currentTarget.setAttribute("aria-pressed", String(state.snap));
  });
  $("btn-undo").addEventListener("click", undo);
  $("btn-redo").addEventListener("click", redo);
  $("btn-zoom-in").addEventListener("click", () => {
    state.zoom = Math.min(20, roundNum(state.zoom * 1.25));
    updateArtboardLayout();
  });
  $("btn-zoom-out").addEventListener("click", () => {
    state.zoom = Math.max(0.25, roundNum(state.zoom / 1.25));
    updateArtboardLayout();
  });
  $("btn-zoom-fit").addEventListener("click", fitZoom);

  $("btn-code").addEventListener("click", (e) => {
    codeDrawer.hidden = !codeDrawer.hidden;
    e.currentTarget.setAttribute("aria-pressed", String(!codeDrawer.hidden));
    if (!codeDrawer.hidden) codeArea.value = serializeCurrentSvg();
  });

  $("btn-apply-code").addEventListener("click", () => {
    try {
      loadSvgMarkup(codeArea.value, { pushHistory: true, markDirty: true });
      setStatus("Applied SVG markup");
    } catch (err) {
      setStatus(err.message, true);
    }
  });

  // Layer actions
  $("btn-layer-up").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (sel && sel.nextElementSibling) {
      stageSvg.insertBefore(sel.nextElementSibling, sel);
      commitMutation();
    }
  });
  $("btn-layer-down").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (sel && sel.previousElementSibling && sel.previousElementSibling.tagName.toLowerCase() !== "defs") {
      stageSvg.insertBefore(sel, sel.previousElementSibling);
      commitMutation();
    }
  });
  $("btn-layer-dup").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (!sel) return;
    const copy = sel.cloneNode(true);
    copy.removeAttribute("id");
    translateElement(copy, 4, 4);
    stageSvg.appendChild(copy);
    ensureElementIds(stageSvg);
    state.selectedId = copy.id;
    commitMutation();
  });
  $("btn-layer-del").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.remove();
    state.selectedId = null;
    commitMutation();
  });

  // Style controls
  const bindStyle = (el, attr) => {
    el.addEventListener("input", () => {
      const sel = getSelectedElement();
      if (!sel) return;
      sel.setAttribute(attr, el.value);
      if (attr === "fill") $("inp-fill-text").value = el.value;
      if (attr === "stroke") $("inp-stroke-text").value = el.value;
      commitMutation();
    });
  };
  bindStyle($("inp-fill-color"), "fill");
  bindStyle($("inp-stroke-color"), "stroke");

  $("inp-fill-text").addEventListener("change", (e) => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("fill", e.target.value || "none");
    commitMutation();
  });
  $("inp-stroke-text").addEventListener("change", (e) => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("stroke", e.target.value || "none");
    commitMutation();
  });
  $("btn-fill-none").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("fill", "none");
    commitMutation();
  });
  $("btn-stroke-none").addEventListener("click", () => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("stroke", "none");
    commitMutation();
  });
  $("inp-stroke-w").addEventListener("change", (e) => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("stroke-width", e.target.value);
    commitMutation();
  });
  $("inp-opacity").addEventListener("change", (e) => {
    const sel = getSelectedElement();
    if (!sel) return;
    sel.setAttribute("opacity", e.target.value);
    commitMutation();
  });

  // Recolor dialog
  $("recolor-to-color").addEventListener("input", (e) => {
    $("recolor-to-text").value = e.target.value;
  });
  $("recolor-to-text").addEventListener("input", (e) => {
    const h = normalizeHex(e.target.value);
    if (h) $("recolor-to-color").value = h;
  });
  $("btn-recolor-cancel").addEventListener("click", () => $("recolor-dialog").removeAttribute("open"));
  $("btn-recolor-apply").addEventListener("click", () => {
    applyBatchRecolor(state.recolorFrom, $("recolor-to-text").value);
    $("recolor-dialog").removeAttribute("open");
  });

  // New SVG template dialog
  const tplGrid = $("template-grid");
  for (const key of Object.keys(SAMPLE_SVGS)) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `vc-template-card${key === state.newTemplate ? " active" : ""}`;
    card.dataset.template = key;
    card.innerHTML = `<div class="vc-template-thumb">${SAMPLE_SVGS[key]}</div><span>${T.templates[key] || key}</span>`;
    card.addEventListener("click", () => {
      state.newTemplate = key;
      for (const c of tplGrid.querySelectorAll(".vc-template-card")) {
        c.classList.toggle("active", c.dataset.template === key);
      }
      $("new-file-path").value = `assets/ui/${key}.svg`;
    });
    tplGrid.appendChild(card);
  }
  $("btn-new").addEventListener("click", () => $("new-dialog").setAttribute("open", ""));
  $("btn-new-cancel").addEventListener("click", () => $("new-dialog").removeAttribute("open"));
  $("btn-new-confirm").addEventListener("click", async () => {
    const targetPath = ($("new-file-path").value || "assets/ui/icon.svg").trim();
    try {
      if (window.omg?.call) {
        await window.omg.call("vectorcraft_create", {
          file: targetPath,
          template: state.newTemplate,
        });
        $("new-dialog").removeAttribute("open");
        await refreshFileList(targetPath);
      } else {
        state.activeFile = targetPath;
        state.isSample = false;
        loadSvgMarkup(SAMPLE_SVGS[state.newTemplate], { pushHistory: true, markDirty: false });
        $("new-dialog").removeAttribute("open");
      }
    } catch (err) {
      setStatus(err.message || String(err), true);
    }
  });

  // Save, Copy, Attach, PNG export
  $("btn-save").addEventListener("click", saveActiveFile);
  $("btn-copy").addEventListener("click", async () => {
    const svg = serializeCurrentSvg();
    try {
      if (window.omg?.copy) await window.omg.copy(svg);
      else await navigator.clipboard?.writeText(svg);
      setStatus(T.copiedMsg);
    } catch (err) {
      setStatus(err.message || String(err), true);
    }
  });
  $("btn-attach").addEventListener("click", async () => {
    if (!window.omg?.attach) return;
    try {
      const dataUrl = await rasterizePngDataUrl(256);
      const sel = getSelectedElement();
      const text = sel
        ? `VectorCraft SVG: ${state.activeFile} (selected #${sel.id} <${sel.tagName.toLowerCase()}>)`
        : `VectorCraft SVG: ${state.activeFile} (viewBox="${stageSvg.getAttribute("viewBox")}")`;
      await window.omg.attach({
        name: state.activeFile.split("/").pop() || "vector.png",
        imageUrl: dataUrl,
        text,
      });
      setStatus(T.attachedMsg);
    } catch (err) {
      setStatus(err.message || String(err), true);
    }
  });

  for (const btn of document.querySelectorAll("[data-png-size]")) {
    btn.addEventListener("click", async () => {
      const px = Number(btn.dataset.pngSize) || 128;
      try {
        const dataUrl = await rasterizePngDataUrl(px);
        const base = state.activeFile.replace(/\.svg$/i, "");
        const pngFile = `${base}-${px}px.png`;
        if (window.omg?.call) {
          await window.omg.call("vectorcraft_save_png", {
            file: pngFile,
            png_base64: dataUrl,
            pixel_size: px,
          });
        }
        setStatus(T.exportedPng(pngFile, px));
      } catch (err) {
        setStatus(err.message || String(err), true);
      }
    });
  }

  fileSelect.addEventListener("change", () => {
    if (fileSelect.value && fileSelect.value !== state.activeFile) {
      openProjectFile(fileSelect.value);
    }
  });
}

async function saveActiveFile() {
  const svg = serializeCurrentSvg();
  try {
    if (window.omg?.call) {
      await window.omg.call("vectorcraft_save_svg", {
        file: state.activeFile,
        svg_content: svg,
      });
      state.isSample = false;
      state.dirty = false;
      updateSaveButton();
      setStatus(T.savedMsg(state.activeFile));
      await refreshFileList(state.activeFile, false);
    } else {
      state.dirty = false;
      updateSaveButton();
      setStatus(T.savedMsg(state.activeFile));
    }
  } catch (err) {
    setStatus(err.message || String(err), true);
  }
}

async function openProjectFile(filePath) {
  try {
    let text = "";
    if (window.omg?.file) {
      const res = await window.omg.file(filePath);
      text = new TextDecoder().decode(res.bytes);
    } else if (window.omg?.call) {
      const res = await window.omg.call("vectorcraft_inspect", { file: filePath });
      text = res.data?.svg || "";
    }
    if (!text) throw new Error(`Could not read ${filePath}`);
    state.activeFile = filePath;
    state.isSample = false;
    state.selectedId = null;
    state.history = [];
    state.historyIndex = -1;
    loadSvgMarkup(text, { pushHistory: true, markDirty: false });
    fitZoom();
    setStatus(filePath);
  } catch (err) {
    setStatus(err.message || String(err), true);
  }
}

async function refreshFileList(selectPath = null, reloadActive = true) {
  let files = [];
  if (window.omg?.call) {
    try {
      const res = await window.omg.call("vectorcraft_list", { folder: "." });
      files = (res.data?.files || []).filter((f) => !f.error).map((f) => f.file);
    } catch {
      files = [];
    }
  }
  state.files = files;

  const options = [];
  if (files.length === 0) {
    const opt = document.createElement("option");
    opt.value = state.activeFile;
    opt.textContent = `${state.activeFile} (sample)`;
    options.push(opt);
  } else {
    for (const f of files) {
      const opt = document.createElement("option");
      opt.value = f;
      opt.textContent = f;
      options.push(opt);
    }
  }
  fileSelect.replaceChildren(...options);
  await Promise.resolve();

  const target = selectPath && files.includes(selectPath) ? selectPath : files[0] || null;
  if (target) {
    fileSelect.value = target;
    if (reloadActive) {
      await openProjectFile(target);
    }
  } else {
    fileSelect.value = state.activeFile;
    if (state.history.length === 0) {
      state.isSample = true;
      loadSvgMarkup(SAMPLE_SVGS["sword-icon"], { pushHistory: true, markDirty: false });
      fitZoom();
      setStatus(T.sampleNotice);
    }
  }
}

async function boot() {
  applyLabels();
  renderToolRail();
  wireControls();
  await refreshFileList();

  // Auto-reload when an agent mutates SVG files in the project
  if (window.omg?.subscribe) {
    window.omg.subscribe(["job.finished"], async ({ data }) => {
      if (data?.status !== "succeeded") return;
      const svgChanged = (data.files || []).some((f) => String(f).toLowerCase().endsWith(".svg"));
      const isVectorEntry = String(data.entry || "").startsWith("vectorcraft_");
      if (svgChanged || (isVectorEntry && data.entry !== "vectorcraft_save_svg")) {
        const preferred = (data.files || []).find((f) => String(f).toLowerCase().endsWith(".svg")) || state.activeFile;
        await refreshFileList(preferred, true);
      }
    });
  }

  new ResizeObserver(() => updateArtboardLayout()).observe(viewport);
}

boot();
