import {
  TEMPLATE_NAMES,
  createTemplate,
  deleteElements,
  inspectSvg,
  parseSvg,
  recolorSvg,
  serializeSvg,
  upsertElement,
  validateSvgPath,
} from "./lib/svg.mjs";

const SKIP_DIRS = new Set(["node_modules", ".git", ".ohmygame", "dist", "build"]);

async function collectSvgFiles(host, folder = ".") {
  const normalized = !folder || folder === "." ? "." : folder.replace(/^\/+|\/+$/g, "");
  const results = [];

  const walk = async (dir) => {
    let entries;
    try {
      entries = await host.list(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (name.endsWith("/")) {
        const subName = name.slice(0, -1);
        if (SKIP_DIRS.has(subName) || subName.startsWith(".")) continue;
        const nextDir = dir === "." ? subName : `${dir}/${subName}`;
        await walk(nextDir);
      } else if (name.toLowerCase().endsWith(".svg")) {
        const rel = dir === "." ? name : `${dir}/${name}`;
        results.push(rel);
      }
    }
  };

  await walk(normalized);
  results.sort();
  return results;
}

async function readTextFile(host, relPath) {
  const bytes = await host.read(relPath);
  return Buffer.from(bytes).toString("utf8");
}

function validatePngPath(filePath) {
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new Error("PNG output path is required.");
  }
  const clean = filePath.trim().replace(/\\/g, "/");
  if (clean.startsWith("/") || clean.includes("..")) {
    throw new Error(`Invalid project-relative path: ${filePath}`);
  }
  if (!clean.toLowerCase().endsWith(".png")) {
    throw new Error(`Expected a .png file path, got: ${filePath}`);
  }
  return clean;
}

export default [
  {
    name: "list",
    summary: "List SVG files in the project with viewBox and element counts",
    risk: "read",
    scope: "project",
    positional: ["folder"],
    input: {
      type: "object",
      properties: {
        folder: {
          type: "string",
          description: "Project-relative subfolder to scan (defaults to project root)",
          default: ".",
        },
      },
    },
    examples: [
      { about: "List all SVG files in the project", input: { folder: "." } },
    ],
    async run(input, host) {
      const files = await collectSvgFiles(host, input.folder || ".");
      const items = [];
      for (const file of files) {
        try {
          const text = await readTextFile(host, file);
          const doc = parseSvg(text);
          const info = inspectSvg(doc);
          items.push({
            file,
            viewBox: info.viewBox,
            width: info.width,
            height: info.height,
            elementCount: info.elementCount,
            paletteCount: info.palette.length,
            bytes: Buffer.byteLength(text, "utf8"),
          });
        } catch (err) {
          items.push({
            file,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
      const summary =
        items.length === 0
          ? `No SVG files found in ${input.folder || "."}.`
          : `Found ${items.length} SVG file(s):\n${items
              .map((it) =>
                it.error
                  ? `- ${it.file} (parse error: ${it.error})`
                  : `- ${it.file} [${it.viewBox}] (${it.elementCount} shapes, ${it.paletteCount} colors)`
              )
              .join("\n")}`;
      return { text: summary, data: { files: items } };
    },
  },

  {
    name: "inspect",
    summary: "Inspect an SVG file's viewBox, layer tree, and color palette",
    risk: "read",
    scope: "project",
    positional: ["file"],
    input: {
      type: "object",
      properties: {
        file: {
          type: "string",
          description: "Project-relative path to the .svg file (defaults to the first project SVG when omitted)",
        },
      },
    },
    examples: [
      { about: "Inspect the first SVG file in the project", input: {} },
    ],
    async run(input, host) {
      let targetFile = input.file;
      if (!targetFile) {
        const all = await collectSvgFiles(host, ".");
        if (all.length === 0) {
          return {
            text: "No SVG files found in this project.",
            data: { found: false, file: null },
          };
        }
        targetFile = all[0];
      }
      const clean = validateSvgPath(targetFile);
      const raw = await readTextFile(host, clean);
      const doc = parseSvg(raw);
      const info = inspectSvg(doc);
      const paletteLine =
        info.palette.length > 0
          ? info.palette.map((p) => `${p.color} (${p.count})`).join(", ")
          : "none";
      return {
        text: `${clean}: viewBox="${info.viewBox}", ${info.elementCount} shape(s), palette: ${paletteLine}`,
        data: { found: true, file: clean, ...info, svg: serializeSvg(doc) },
      };
    },
  },

  {
    name: "create",
    summary: "Create a new SVG file from a game-UI starter template or custom elements",
    risk: "write",
    scope: "project",
    positional: ["file"],
    input: {
      type: "object",
      properties: {
        file: {
          type: "string",
          description: "Project-relative output .svg path (e.g. assets/ui/heart.svg)",
        },
        template: {
          type: "string",
          enum: TEMPLATE_NAMES,
          description: "Starter game-UI SVG template",
          default: "blank",
        },
        view_box: {
          type: "string",
          description: "Optional custom viewBox, e.g. '0 0 64 64' or '0 0 128 48'",
        },
        elements: {
          type: "array",
          description: "Optional initial shape elements to insert",
          items: {
            type: "object",
            properties: {
              element_id: { type: "string" },
              tag: {
                type: "string",
                enum: ["rect", "circle", "ellipse", "line", "polygon", "polyline", "path", "text", "g"],
              },
              x: { type: "number" },
              y: { type: "number" },
              width: { type: "number" },
              height: { type: "number" },
              cx: { type: "number" },
              cy: { type: "number" },
              r: { type: "number" },
              rx: { type: "number" },
              ry: { type: "number" },
              x1: { type: "number" },
              y1: { type: "number" },
              x2: { type: "number" },
              y2: { type: "number" },
              points: { type: "string" },
              d: { type: "string" },
              fill: { type: "string" },
              stroke: { type: "string" },
              stroke_width: { type: "number" },
              opacity: { type: "number" },
              transform: { type: "string" },
              text_content: { type: "string" },
              font_size: { type: "number" },
              font_weight: { type: "string" },
              text_anchor: { type: "string" },
            },
          },
        },
      },
      required: ["file"],
    },
    examples: [
      {
        about: "Create a starter skill frame SVG",
        input: { file: "assets/ui/skill-frame.svg", template: "skill-frame" },
      },
    ],
    async run(input, host) {
      const clean = validateSvgPath(input.file);
      const doc = createTemplate(input.template || "blank", {
        viewBox: input.view_box,
        elements: input.elements,
      });
      const svg = serializeSvg(doc);
      await host.write(clean, Buffer.from(svg, "utf8"));
      const info = inspectSvg(doc);
      return {
        text: `Created ${clean} (${input.template || "blank"}, viewBox="${info.viewBox}", ${info.elementCount} shapes).`,
        data: { file: clean, ...info },
      };
    },
  },

  {
    name: "upsert_shape",
    summary: "Add or update a shape element by element_id inside an SVG file",
    risk: "write",
    scope: "project",
    positional: ["file", "element_id"],
    input: {
      type: "object",
      properties: {
        file: { type: "string", description: "Project-relative .svg file path" },
        element_id: { type: "string", description: "Target element ID to update or create" },
        tag: {
          type: "string",
          enum: ["rect", "circle", "ellipse", "polygon", "polyline", "path", "line", "text", "g"],
          description: "SVG shape tag (required when creating a new element)",
        },
        x: { type: "number" },
        y: { type: "number" },
        width: { type: "number" },
        height: { type: "number" },
        cx: { type: "number" },
        cy: { type: "number" },
        r: { type: "number" },
        rx: { type: "number" },
        ry: { type: "number" },
        x1: { type: "number" },
        y1: { type: "number" },
        x2: { type: "number" },
        y2: { type: "number" },
        points: { type: "string", description: "Polygon/polyline points string" },
        d: { type: "string", description: "SVG path data string" },
        fill: { type: "string", description: "Fill color (hex, url(#id), or none)" },
        stroke: { type: "string", description: "Stroke color (hex or none)" },
        stroke_width: { type: "number", minimum: 0 },
        opacity: { type: "number", minimum: 0, maximum: 1 },
        transform: { type: "string", description: "SVG transform attribute" },
        text_content: { type: "string", description: "Text body for <text> elements" },
        font_size: { type: "number", minimum: 1 },
        font_weight: { type: "string" },
        text_anchor: { type: "string", enum: ["start", "middle", "end"] },
        insert_index: { type: "integer", minimum: 0, description: "Optional child index for layer order" },
      },
      required: ["file", "element_id"],
    },
    examples: [
      {
        about: "Add a glowing badge circle",
        input: {
          file: "assets/ui/badge.svg",
          element_id: "core-orb",
          tag: "circle",
          cx: 32,
          cy: 32,
          r: 14,
          fill: "#38bdf8",
          stroke: "#e0f2fe",
          stroke_width: 2,
        },
      },
    ],
    async run(input, host) {
      const clean = validateSvgPath(input.file);
      const raw = await readTextFile(host, clean);
      const doc = parseSvg(raw);
      const { doc: updated, elementId, action } = upsertElement(doc, input);
      const svg = serializeSvg(updated);
      await host.write(clean, Buffer.from(svg, "utf8"));
      return {
        text: `${action === "created" ? "Added" : "Updated"} shape #${elementId} in ${clean}.`,
        data: { file: clean, element_id: elementId, action, ...inspectSvg(updated) },
      };
    },
  },

  {
    name: "delete_shape",
    summary: "Delete one or more shape elements by element_ids from an SVG file",
    risk: "write",
    scope: "project",
    positional: ["file"],
    input: {
      type: "object",
      properties: {
        file: { type: "string", description: "Project-relative .svg file path" },
        element_ids: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
          description: "List of element IDs to remove",
        },
      },
      required: ["file", "element_ids"],
    },
    examples: [
      {
        about: "Remove decorative elements from an icon",
        input: { file: "assets/ui/badge.svg", element_ids: ["shield-shadow"] },
      },
    ],
    async run(input, host) {
      const clean = validateSvgPath(input.file);
      const raw = await readTextFile(host, clean);
      const doc = parseSvg(raw);
      const { doc: updated, removed } = deleteElements(doc, input.element_ids);
      const svg = serializeSvg(updated);
      await host.write(clean, Buffer.from(svg, "utf8"));
      return {
        text:
          removed.length > 0
            ? `Removed ${removed.length} shape(s) (${removed.join(", ")}) from ${clean}.`
            : `No matching element IDs found in ${clean}.`,
        data: { file: clean, removed, ...inspectSvg(updated) },
      };
    },
  },

  {
    name: "recolor",
    summary: "Batch-replace hex colors across an SVG to generate rarity or theme variants",
    risk: "write",
    scope: "project",
    positional: ["file"],
    input: {
      type: "object",
      properties: {
        file: { type: "string", description: "Source project-relative .svg file path" },
        color_map: {
          type: "object",
          description: "Map of source hex colors to replacement hex colors, e.g. { \"#38bdf8\": \"#f59e0b\" }",
          additionalProperties: { type: "string" },
        },
        output_file: {
          type: "string",
          description: "Optional new .svg path to write the variant (defaults to updating file in place)",
        },
      },
      required: ["file", "color_map"],
    },
    examples: [
      {
        about: "Create a legendary gold variant of a blue badge",
        input: {
          file: "assets/ui/badge.svg",
          color_map: { "#38bdf8": "#fbbf24", "#1d4ed8": "#b45309" },
          output_file: "assets/ui/badge-legendary.svg",
        },
      },
    ],
    async run(input, host) {
      const sourcePath = validateSvgPath(input.file);
      const targetPath = input.output_file ? validateSvgPath(input.output_file) : sourcePath;
      const raw = await readTextFile(host, sourcePath);
      const doc = parseSvg(raw);
      const { doc: recolored, replacements } = recolorSvg(doc, input.color_map);
      const svg = serializeSvg(recolored);
      await host.write(targetPath, Buffer.from(svg, "utf8"));
      return {
        text: `Replaced ${replacements} color occurrence(s) and wrote ${targetPath}.`,
        data: {
          source_file: sourcePath,
          file: targetPath,
          replacements,
          palette: inspectSvg(recolored).palette,
        },
      };
    },
  },

  {
    name: "save_svg",
    summary: "Persist raw SVG markup to a project file (panel helper)",
    risk: "write",
    scope: "project",
    agents: false,
    input: {
      type: "object",
      properties: {
        file: { type: "string", description: "Project-relative .svg file path" },
        svg_content: { type: "string", description: "Full SVG markup string" },
      },
      required: ["file", "svg_content"],
    },
    examples: [
      {
        about: "Save an SVG file from the studio",
        input: {
          file: "assets/ui/icon.svg",
          svg_content: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"></svg>",
        },
      },
    ],
    async run(input, host) {
      const clean = validateSvgPath(input.file);
      const doc = parseSvg(input.svg_content);
      const svg = serializeSvg(doc);
      await host.write(clean, Buffer.from(svg, "utf8"));
      const info = inspectSvg(doc);
      return {
        text: `Saved ${clean} (${info.elementCount} shapes).`,
        data: { file: clean, ...info, svg },
      };
    },
  },

  {
    name: "save_png",
    summary: "Save a rasterized PNG image (base64) exported from VectorCraft Studio",
    risk: "write",
    scope: "project",
    agents: false,
    input: {
      type: "object",
      properties: {
        file: { type: "string", description: "Project-relative .png output path" },
        png_base64: { type: "string", description: "Base64-encoded PNG bytes or data:image/png;base64,... URL" },
        pixel_size: { type: "integer", minimum: 16, maximum: 2048, description: "Exported pixel width for metadata" },
      },
      required: ["file", "png_base64"],
    },
    examples: [
      {
        about: "Export a rasterized PNG sprite",
        input: {
          file: "assets/ui/icon-128.png",
          png_base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          pixel_size: 128,
        },
      },
    ],
    async run(input, host) {
      const clean = validatePngPath(input.file);
      const raw = String(input.png_base64 || "").trim();
      const b64 = raw.replace(/^data:image\/png;base64,/i, "");
      if (!b64) {
        throw new Error("PNG base64 payload is empty.");
      }
      const bytes = Buffer.from(b64, "base64");
      // Verify PNG magic signature (89 50 4E 47 0D 0A 1A 0A)
      if (
        bytes.length < 8 ||
        bytes[0] !== 0x89 ||
        bytes[1] !== 0x50 ||
        bytes[2] !== 0x4e ||
        bytes[3] !== 0x47
      ) {
        throw new Error("Invalid PNG data: missing PNG signature.");
      }
      await host.write(clean, bytes);
      return {
        text: `Exported PNG ${clean} (${bytes.length} bytes${input.pixel_size ? `, ${input.pixel_size}px` : ""}).`,
        data: { file: clean, bytes: bytes.length, pixel_size: input.pixel_size || null },
      };
    },
  },
];
