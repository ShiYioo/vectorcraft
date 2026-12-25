/**
 * Pure-Node SVG Model, Parser, Serializer, Manipulation & Template Engine.
 * Zero external runtime dependencies.
 */

export const SUPPORTED_SHAPE_TAGS = new Set([
  "rect",
  "circle",
  "ellipse",
  "line",
  "polygon",
  "polyline",
  "path",
  "text",
  "g",
]);

export const ALL_KNOWN_TAGS = new Set([
  "svg",
  "defs",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "mask",
  "filter",
  "title",
  "desc",
  "tspan",
  ...SUPPORTED_SHAPE_TAGS,
]);

export const TEMPLATE_NAMES = [
  "blank",
  "hud-badge",
  "sword-icon",
  "heart-icon",
  "button-9slice",
  "skill-frame",
];

/**
 * Escape text or attribute values for safe XML serialization.
 */
export function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Decode standard XML character entities.
 */
export function unescapeXml(value) {
  return String(value).replace(
    /&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g,
    (match, entity) => {
      if (entity === "amp") return "&";
      if (entity === "lt") return "<";
      if (entity === "gt") return ">";
      if (entity === "quot") return '"';
      if (entity === "apos") return "'";
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        const code = Number.parseInt(entity.slice(2), 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      if (entity.startsWith("#")) {
        const code = Number.parseInt(entity.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return match;
    }
  );
}

/**
 * Normalize a hex color (#rgb or #rrggbb) to lowercase #rrggbb.
 * Returns null for non-hex values (such as "none", "url(#grad)", rgb(...)).
 */
export function normalizeHex(color) {
  if (typeof color !== "string") return null;
  const trimmed = color.trim();
  const m3 = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (m3) {
    const [r, g, b] = m3[1];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const m6 = /^#([0-9a-fA-F]{6})$/.exec(trimmed);
  if (m6) {
    return `#${m6[1].toLowerCase()}`;
  }
  return null;
}

/**
 * Validate a project-relative SVG file path.
 */
export function validateSvgPath(filePath) {
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new Error("SVG file path is required.");
  }
  const clean = filePath.trim().replace(/\\/g, "/");
  if (clean.startsWith("/") || clean.includes("..")) {
    throw new Error(`Invalid project-relative path: ${filePath}`);
  }
  if (!clean.toLowerCase().endsWith(".svg")) {
    throw new Error(`Expected an .svg file path, got: ${filePath}`);
  }
  return clean;
}

/**
 * Parse a viewBox string ("x y width height") into numbers.
 */
export function parseViewBox(viewBoxStr) {
  if (typeof viewBoxStr !== "string") {
    return { x: 0, y: 0, width: 64, height: 64 };
  }
  const nums = viewBoxStr
    .trim()
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length !== 4 || nums[2] <= 0 || nums[3] <= 0) {
    return { x: 0, y: 0, width: 64, height: 64 };
  }
  return { x: nums[0], y: nums[1], width: nums[2], height: nums[3] };
}

export function formatViewBox(box) {
  const fmt = (n) => {
    const rounded = Math.round(n * 1000) / 1000;
    return Object.is(rounded, -0) ? "0" : String(rounded);
  };
  return `${fmt(box.x)} ${fmt(box.y)} ${fmt(box.width)} ${fmt(box.height)}`;
}

/**
 * Parse XML attribute list from an opening tag's attribute string.
 */
function parseAttributes(attrSource) {
  const attrs = {};
  const attrRegex = /([A-Za-z_:@][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = attrRegex.exec(attrSource)) !== null) {
    const key = match[1];
    const val = match[2] !== undefined ? match[2] : match[3];
    attrs[key] = unescapeXml(val);
  }
  return attrs;
}

/**
 * Parse an SVG XML string into a clean structured tree.
 * Every drawable element receives a stable `id` attribute if missing.
 */
export function parseSvg(source) {
  if (typeof source !== "string" || !source.trim()) {
    throw new Error("Empty SVG source.");
  }

  // Strip XML declaration, DOCTYPE, and comments while preserving structure
  const cleaned = source
    .replace(/^\uFEFF/, "")
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  const tokenRegex = /<\/([A-Za-z_][\w:.-]*)\s*>|<([A-Za-z_][\w:.-]*)((?:\s+[^<>]*?)?)(\/?)\s*>|([^<]+)/g;
  const stack = [];
  let root = null;
  let match;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    const [, closeTag, openTag, rawAttrs, selfClosing, textChunk] = match;
    if (openTag) {
      const node = {
        tag: openTag,
        attrs: parseAttributes(rawAttrs || ""),
        children: [],
        text: "",
      };
      if (stack.length === 0) {
        if (!root && openTag === "svg") {
          root = node;
        } else if (!root) {
          root = node;
        }
      } else {
        stack[stack.length - 1].children.push(node);
      }
      if (!selfClosing) {
        stack.push(node);
      }
    } else if (closeTag) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === closeTag) {
          stack.length = i;
          break;
        }
      }
    } else if (textChunk && stack.length > 0) {
      const top = stack[stack.length - 1];
      if (top.tag === "text" || top.tag === "tspan" || top.tag === "title" || top.tag === "desc") {
        top.text += unescapeXml(textChunk);
      }
    }
  }

  if (!root || root.tag !== "svg") {
    throw new Error("Invalid SVG: missing root <svg> element.");
  }

  if (!root.attrs.xmlns) {
    root.attrs.xmlns = "http://www.w3.org/2000/svg";
  }
  if (!root.attrs.viewBox) {
    const w = Number.parseFloat(root.attrs.width) || 64;
    const h = Number.parseFloat(root.attrs.height) || 64;
    root.attrs.viewBox = `0 0 ${w} ${h}`;
  }

  assignStableIds(root);
  return root;
}

/**
 * Ensure all shape elements have deterministic unique `id` attributes.
 */
export function assignStableIds(root) {
  const used = new Set();
  const collect = (node) => {
    if (node.attrs?.id) used.add(node.attrs.id);
    for (const child of node.children || []) collect(child);
  };
  collect(root);

  const counters = {};
  const assign = (node, inDefs) => {
    const isDefs = inDefs || node.tag === "defs";
    if (!isDefs && SUPPORTED_SHAPE_TAGS.has(node.tag) && !node.attrs.id) {
      let n = counters[node.tag] || 1;
      let candidate = `${node.tag}-${n}`;
      while (used.has(candidate)) {
        n += 1;
        candidate = `${node.tag}-${n}`;
      }
      counters[node.tag] = n + 1;
      used.add(candidate);
      node.attrs.id = candidate;
    }
    for (const child of node.children || []) assign(child, isDefs);
  };
  for (const child of root.children || []) assign(child, false);
  return root;
}

/**
 * Serialize an SVG tree back to clean, safe XML.
 */
export function serializeSvg(node, { pretty = true } = {}) {
  const renderNode = (el, depth) => {
    const indent = pretty ? "  ".repeat(depth) : "";
    const newline = pretty ? "\n" : "";
    const attrEntries = Object.entries(el.attrs || {}).filter(
      ([, v]) => v !== undefined && v !== null && v !== ""
    );
    // Keep id first for readability on child elements, xmlns & viewBox first on root
    attrEntries.sort(([a], [b]) => {
      const order =
        el.tag === "svg"
          ? ["xmlns", "viewBox", "width", "height", "fill"]
          : ["id", "x", "y", "cx", "cy", "r", "rx", "ry", "width", "height", "x1", "y1", "x2", "y2", "points", "d", "fill", "stroke", "stroke-width", "opacity", "transform"];
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    const attrStr = attrEntries
      .map(([k, v]) => ` ${k}="${escapeXml(v)}"`)
      .join("");

    const hasChildren = Array.isArray(el.children) && el.children.length > 0;
    const textContent = typeof el.text === "string" ? el.text : "";
    const hasText = textContent.length > 0;

    if (!hasChildren && !hasText) {
      return `${indent}<${el.tag}${attrStr} />`;
    }

    if (!hasChildren && hasText) {
      return `${indent}<${el.tag}${attrStr}>${escapeXml(textContent)}</${el.tag}>`;
    }

    const inner = el.children.map((c) => renderNode(c, depth + 1)).join(newline);
    const extraText = hasText ? escapeXml(textContent) : "";
    return `${indent}<${el.tag}${attrStr}>${extraText}${newline}${inner}${newline}${indent}</${el.tag}>`;
  };

  return `${renderNode(node, 0)}\n`;
}

/**
 * Deep-clone an SVG node tree.
 */
export function cloneSvg(node) {
  return {
    tag: node.tag,
    attrs: { ...(node.attrs || {}) },
    text: node.text || "",
    children: (node.children || []).map(cloneSvg),
  };
}

/**
 * Extract unique normalized hex colors and their usage counts from an SVG tree.
 */
export function extractPalette(root) {
  const counts = new Map();
  const record = (raw) => {
    const hex = normalizeHex(raw);
    if (hex) counts.set(hex, (counts.get(hex) || 0) + 1);
  };

  const walk = (node) => {
    for (const [key, val] of Object.entries(node.attrs || {})) {
      if (key === "fill" || key === "stroke" || key === "stop-color" || key === "color") {
        record(val);
      } else if (key === "style" && typeof val === "string") {
        const hexMatches = val.match(/#[0-9a-fA-F]{3,6}\b/g);
        if (hexMatches) {
          for (const h of hexMatches) record(h);
        }
      }
    }
    for (const child of node.children || []) walk(child);
  };
  walk(root);

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([color, count]) => ({ color, count }));
}

/**
 * Batch-replace hex colors across attributes and inline styles in an SVG tree.
 */
export function recolorSvg(root, colorMap) {
  const normalizedMap = new Map();
  for (const [fromRaw, toRaw] of Object.entries(colorMap || {})) {
    const fromHex = normalizeHex(fromRaw);
    const toHex = normalizeHex(toRaw);
    if (!fromHex || !toHex) {
      throw new Error(`Invalid hex color mapping: "${fromRaw}" -> "${toRaw}". Expected #rgb or #rrggbb.`);
    }
    normalizedMap.set(fromHex, toHex);
  }

  const next = cloneSvg(root);
  let replacements = 0;

  const walk = (node) => {
    for (const [key, val] of Object.entries(node.attrs || {})) {
      if (key === "fill" || key === "stroke" || key === "stop-color" || key === "color") {
        const hex = normalizeHex(val);
        if (hex && normalizedMap.has(hex)) {
          node.attrs[key] = normalizedMap.get(hex);
          replacements += 1;
        }
      } else if (key === "style" && typeof val === "string") {
        const updated = val.replace(/#[0-9a-fA-F]{3,6}\b/g, (token) => {
          const hex = normalizeHex(token);
          if (hex && normalizedMap.has(hex)) {
            replacements += 1;
            return normalizedMap.get(hex);
          }
          return token;
        });
        node.attrs[key] = updated;
      }
    }
    for (const child of node.children || []) walk(child);
  };
  walk(next);

  return { doc: next, replacements };
}

/**
 * Find an element node and its parent container by `id`.
 */
export function findElementById(root, id) {
  const walk = (parent) => {
    const list = parent.children || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].attrs?.id === id) {
        return { node: list[i], parent, index: i };
      }
      const nested = walk(list[i]);
      if (nested) return nested;
    }
    return null;
  };
  return walk(root);
}

const SNAKE_TO_SVG_ATTR = {
  stroke_width: "stroke-width",
  stroke_linecap: "stroke-linecap",
  stroke_linejoin: "stroke-linejoin",
  fill_opacity: "fill-opacity",
  stroke_opacity: "stroke-opacity",
  font_size: "font-size",
  font_weight: "font-weight",
  font_family: "font-family",
  text_anchor: "text-anchor",
  dominant_baseline: "dominant-baseline",
};

const DIRECT_SVG_ATTRS = [
  "x",
  "y",
  "width",
  "height",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x1",
  "y1",
  "x2",
  "y2",
  "points",
  "d",
  "fill",
  "stroke",
  "opacity",
  "transform",
  "visibility",
];

/**
 * Insert or update a shape element in the SVG document.
 */
export function upsertElement(root, spec) {
  const next = cloneSvg(root);
  const id = spec.element_id || spec.id;
  const existing = id ? findElementById(next, id) : null;

  let target;
  let action;

  if (existing) {
    target = existing.node;
    action = "updated";
    if (spec.tag && spec.tag !== target.tag) {
      if (!SUPPORTED_SHAPE_TAGS.has(spec.tag)) {
        throw new Error(`Unsupported shape tag: ${spec.tag}`);
      }
      target.tag = spec.tag;
    }
    if (typeof spec.insert_index === "number" && Number.isInteger(spec.insert_index)) {
      const siblings = existing.parent.children;
      siblings.splice(existing.index, 1);
      const clamped = Math.max(0, Math.min(spec.insert_index, siblings.length));
      siblings.splice(clamped, 0, target);
    }
  } else {
    const tag = spec.tag;
    if (!tag || !SUPPORTED_SHAPE_TAGS.has(tag)) {
      throw new Error(
        `Creating a new shape requires a supported tag (${Array.from(SUPPORTED_SHAPE_TAGS).join(", ")}).`
      );
    }
    target = {
      tag,
      attrs: {},
      children: [],
      text: "",
    };
    if (id) {
      target.attrs.id = id;
    }
    action = "created";

    let parentNode = next;
    if (spec.parent_id) {
      const foundParent = findElementById(next, spec.parent_id);
      if (!foundParent) {
        throw new Error(`Parent element not found: ${spec.parent_id}`);
      }
      parentNode = foundParent.node;
    }

    if (typeof spec.insert_index === "number" && Number.isInteger(spec.insert_index)) {
      const clamped = Math.max(0, Math.min(spec.insert_index, parentNode.children.length));
      parentNode.children.splice(clamped, 0, target);
    } else {
      parentNode.children.push(target);
    }
  }

  for (const attr of DIRECT_SVG_ATTRS) {
    if (spec[attr] !== undefined && spec[attr] !== null) {
      target.attrs[attr] = String(spec[attr]);
    }
  }
  for (const [snake, svgKey] of Object.entries(SNAKE_TO_SVG_ATTR)) {
    if (spec[snake] !== undefined && spec[snake] !== null) {
      target.attrs[svgKey] = String(spec[snake]);
    }
  }
  if (spec.attrs && typeof spec.attrs === "object") {
    for (const [k, v] of Object.entries(spec.attrs)) {
      if (v === null || v === undefined || v === "") {
        delete target.attrs[k];
      } else {
        target.attrs[k] = String(v);
      }
    }
  }
  if (spec.text_content !== undefined && spec.text_content !== null) {
    target.text = String(spec.text_content);
  } else if (spec.text !== undefined && spec.text !== null) {
    target.text = String(spec.text);
  }

  assignStableIds(next);
  return { doc: next, elementId: target.attrs.id, action };
}

/**
 * Delete one or more elements by id recursively.
 */
export function deleteElements(root, ids) {
  const idSet = new Set((ids || []).filter((v) => typeof v === "string" && v.trim()));
  if (idSet.size === 0) {
    throw new Error("At least one element ID is required.");
  }
  const next = cloneSvg(root);
  const removed = [];

  const prune = (parent) => {
    const kept = [];
    for (const child of parent.children || []) {
      if (child.attrs?.id && idSet.has(child.attrs.id)) {
        removed.push(child.attrs.id);
      } else {
        prune(child);
        kept.push(child);
      }
    }
    parent.children = kept;
  };
  prune(next);

  return { doc: next, removed };
}

/**
 * Approximate geometric bounding box of a single shape element (ignoring complex transforms).
 */
export function estimateElementBounds(node) {
  const n = (k, def = 0) => {
    const v = Number.parseFloat(node.attrs?.[k]);
    return Number.isFinite(v) ? v : def;
  };

  switch (node.tag) {
    case "rect":
      return { x: n("x"), y: n("y"), width: n("width"), height: n("height") };
    case "circle": {
      const cx = n("cx");
      const cy = n("cy");
      const r = n("r");
      return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
    }
    case "ellipse": {
      const cx = n("cx");
      const cy = n("cy");
      const rx = n("rx");
      const ry = n("ry");
      return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
    }
    case "line": {
      const x1 = n("x1");
      const y1 = n("y1");
      const x2 = n("x2");
      const y2 = n("y2");
      return {
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1),
      };
    }
    case "polygon":
    case "polyline": {
      const nums = String(node.attrs?.points || "")
        .trim()
        .split(/[\s,]+/)
        .map(Number)
        .filter(Number.isFinite);
      if (nums.length < 2) return null;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let i = 0; i + 1 < nums.length; i += 2) {
        minX = Math.min(minX, nums[i]);
        maxX = Math.max(maxX, nums[i]);
        minY = Math.min(minY, nums[i + 1]);
        maxY = Math.max(maxY, nums[i + 1]);
      }
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
    case "path": {
      const pts = extractPathPoints(node.attrs?.d || "");
      if (pts.length === 0) return null;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const [px, py] of pts) {
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
    case "text": {
      const x = n("x");
      const y = n("y");
      const fs = n("font-size", 14);
      const len = Math.max(1, (node.text || "").length);
      return { x, y: y - fs, width: len * fs * 0.6, height: fs * 1.2 };
    }
    default:
      return null;
  }
}

/**
 * Extract absolute coordinate points from an SVG path `d` attribute for bounds estimation.
 */
export function extractPathPoints(d) {
  const points = [];
  if (typeof d !== "string" || !d.trim()) return points;
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return points;

  let cmd = null;
  let i = 0;
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;

  const num = () => Number.parseFloat(tokens[i++]);
  const isCmd = (t) => /^[a-zA-Z]$/.test(t);

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    }
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === "Z") {
      cx = startX;
      cy = startY;
      points.push([cx, cy]);
      cmd = null;
      continue;
    }
    if (upper === "M" || upper === "L" || upper === "T") {
      if (i + 1 >= tokens.length) break;
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      cx = x;
      cy = y;
      if (upper === "M") {
        startX = x;
        startY = y;
        cmd = rel ? "l" : "L";
      }
      points.push([cx, cy]);
    } else if (upper === "H") {
      if (i >= tokens.length) break;
      cx = num() + (rel ? cx : 0);
      points.push([cx, cy]);
    } else if (upper === "V") {
      if (i >= tokens.length) break;
      cy = num() + (rel ? cy : 0);
      points.push([cx, cy]);
    } else if (upper === "C") {
      if (i + 5 >= tokens.length) break;
      const x1 = num() + (rel ? cx : 0);
      const y1 = num() + (rel ? cy : 0);
      const x2 = num() + (rel ? cx : 0);
      const y2 = num() + (rel ? cy : 0);
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      points.push([x1, y1], [x2, y2], [x, y]);
      cx = x;
      cy = y;
    } else if (upper === "S" || upper === "Q") {
      if (i + 3 >= tokens.length) break;
      const x1 = num() + (rel ? cx : 0);
      const y1 = num() + (rel ? cy : 0);
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      points.push([x1, y1], [x, y]);
      cx = x;
      cy = y;
    } else if (upper === "A") {
      if (i + 6 >= tokens.length) break;
      i += 5; // skip rx, ry, rot, largeArc, sweep
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      points.push([x, y]);
      cx = x;
      cy = y;
    } else {
      i += 1;
    }
  }
  return points;
}

/**
 * Fit the root SVG viewBox tightly around all drawable shapes with optional padding.
 */
export function optimizeViewBox(root, padding = 2) {
  const next = cloneSvg(root);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const walk = (node, inDefs) => {
    if (inDefs || node.tag === "defs") return;
    const b = estimateElementBounds(node);
    if (b && Number.isFinite(b.x) && Number.isFinite(b.y)) {
      const sw = Number.parseFloat(node.attrs?.["stroke-width"]) || 0;
      const half = sw / 2;
      minX = Math.min(minX, b.x - half);
      minY = Math.min(minY, b.y - half);
      maxX = Math.max(maxX, b.x + b.width + half);
      maxY = Math.max(maxY, b.y + b.height + half);
    }
    for (const child of node.children || []) walk(child, false);
  };
  for (const child of next.children || []) walk(child, false);

  if (Number.isFinite(minX) && Number.isFinite(minY)) {
    const pad = Math.max(0, Number(padding) || 0);
    const width = Math.max(1, maxX - minX + pad * 2);
    const height = Math.max(1, maxY - minY + pad * 2);
    next.attrs.viewBox = formatViewBox({
      x: minX - pad,
      y: minY - pad,
      width,
      height,
    });
  }
  return next;
}

/**
 * Inspect an SVG document and return a structured summary for agents and UI.
 */
export function inspectSvg(root) {
  const vb = parseViewBox(root.attrs.viewBox);
  let elementCount = 0;

  const projectNode = (node) => {
    const isShape = SUPPORTED_SHAPE_TAGS.has(node.tag);
    if (isShape) elementCount += 1;
    const item = {
      id: node.attrs.id || null,
      tag: node.tag,
      attrs: { ...node.attrs },
    };
    if (node.text) item.text = node.text;
    if (node.children && node.children.length > 0) {
      item.children = node.children.map(projectNode);
    }
    return item;
  };

  const elements = (root.children || []).map(projectNode);
  const palette = extractPalette(root);

  return {
    viewBox: root.attrs.viewBox,
    width: root.attrs.width || String(vb.width),
    height: root.attrs.height || String(vb.height),
    elementCount,
    palette,
    elements,
  };
}

/**
 * Starter game-UI & icon SVG templates.
 */
const TEMPLATES = {
  blank: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
</svg>`,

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
  <path id="shield-shadow" d="M 32 7 L 54 15 L 51 37 C 49 48 41 55 32 59 C 23 55 15 48 13 37 L 10 15 Z" fill="#0f172a" opacity="0.28" transform="translate(0 2)" />
  <path id="shield-body" d="M 32 6 L 54 14 L 51 36 C 49 47 41 54 32 58 C 23 54 15 47 13 36 L 10 14 Z" fill="url(#badge-bg)" stroke="url(#badge-rim)" stroke-width="3.5" stroke-linejoin="round" />
  <path id="shield-highlight" d="M 32 11 L 48 17 L 46 34 C 44 42 38 48 32 51 Z" fill="#ffffff" opacity="0.16" />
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
  <path id="blade-edge" d="M 50 12 L 46 24 L 28 42 L 25 39 Z" fill="#cbd5e1" opacity="0.65" />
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
  <path id="heart-shadow" d="M 32 55 C 20 45 8 36 8 23 C 8 14 15 9 23 9 C 28 9 31 12 32 16 C 33 12 36 9 41 9 C 49 9 56 14 56 23 C 56 36 44 45 32 55 Z" fill="#4c0519" opacity="0.28" transform="translate(0 3)" />
  <path id="heart-body" d="M 32 54 C 20 44 8 35 8 22 C 8 13 15 8 23 8 C 28 8 31 11 32 15 C 33 11 36 8 41 8 C 49 8 56 13 56 22 C 56 35 44 44 32 54 Z" fill="url(#heart-grad)" stroke="#881337" stroke-width="3" stroke-linejoin="round" />
  <path id="heart-shine" d="M 16 22 C 16 16 20 13 24 14 C 21 16 19 19 19 24 C 19 26 16 25 16 22 Z" fill="#ffe4e6" opacity="0.85" />
  <circle id="heart-spark" cx="23" cy="27" r="2.2" fill="#ffe4e6" opacity="0.7" />
</svg>`,

  "button-9slice": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 48" fill="none">
  <defs>
    <linearGradient id="btn-face" x1="0" y1="4" x2="0" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#1d4ed8" />
    </linearGradient>
    <linearGradient id="btn-bevel" x1="0" y1="2" x2="0" y2="46" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#93c5fd" />
      <stop offset="100%" stop-color="#1e3a8a" />
    </linearGradient>
  </defs>
  <rect id="btn-drop" x="3" y="6" width="122" height="40" rx="10" fill="#0f172a" opacity="0.35" />
  <rect id="btn-outer" x="3" y="3" width="122" height="40" rx="10" fill="url(#btn-face)" stroke="url(#btn-bevel)" stroke-width="3" />
  <rect id="btn-inner-rim" x="7" y="7" width="114" height="32" rx="7" fill="none" stroke="#bfdbfe" stroke-width="1.2" opacity="0.5" />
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
    <radialGradient id="frame-well" cx="32" cy="32" r="24" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#312e81" />
      <stop offset="100%" stop-color="#0f172a" />
    </radialGradient>
  </defs>
  <rect id="frame-outer" x="4" y="4" width="56" height="56" rx="10" fill="url(#frame-well)" stroke="url(#frame-gold)" stroke-width="4" />
  <rect id="frame-inner" x="9" y="9" width="46" height="46" rx="6" fill="none" stroke="#fde68a" stroke-width="1.2" opacity="0.55" />
  <polygon id="corner-tl" points="6,14 14,6 18,10 10,18" fill="#fef08a" />
  <polygon id="corner-tr" points="50,6 58,14 54,18 46,10" fill="#fef08a" />
  <polygon id="corner-bl" points="6,50 10,46 18,54 14,58" fill="#f59e0b" />
  <polygon id="corner-br" points="58,50 54,58 46,54 50,46" fill="#f59e0b" />
  <polygon id="center-gem" points="32,18 44,32 32,46 20,32" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2" stroke-linejoin="round" />
</svg>`,
};

/**
 * Create a new SVG document from a starter template or custom viewBox & elements.
 */
export function createTemplate(templateName = "blank", { viewBox, elements } = {}) {
  const key = templateName || "blank";
  if (!Object.prototype.hasOwnProperty.call(TEMPLATES, key)) {
    throw new Error(
      `Unknown template "${key}". Available templates: ${TEMPLATE_NAMES.join(", ")}`
    );
  }
  let doc = parseSvg(TEMPLATES[key]);
  if (typeof viewBox === "string" && viewBox.trim()) {
    const parsed = parseViewBox(viewBox);
    doc.attrs.viewBox = formatViewBox(parsed);
  }
  if (Array.isArray(elements)) {
    for (const el of elements) {
      const res = upsertElement(doc, el);
      doc = res.doc;
    }
  }
  return doc;
}
