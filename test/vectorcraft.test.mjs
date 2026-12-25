import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import {
  TEMPLATE_NAMES,
  createTemplate,
  deleteElements,
  escapeXml,
  extractPalette,
  inspectSvg,
  normalizeHex,
  optimizeViewBox,
  parseSvg,
  recolorSvg,
  serializeSvg,
  unescapeXml,
  upsertElement,
} from "../lib/svg.mjs";
import entries from "../entries.mjs";

function makeFakeHost(rootDir) {
  return {
    project: rootDir,
    data: path.join(rootDir, ".data"),
    progress() {},
    async read(rel) {
      const full = path.resolve(rootDir, rel);
      if (!full.startsWith(rootDir)) throw new Error("Path escape");
      return fs.readFile(full);
    },
    async write(rel, bytes) {
      const full = path.resolve(rootDir, rel);
      if (!full.startsWith(rootDir)) throw new Error("Path escape");
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, bytes);
      return full;
    },
    async list(folder = ".") {
      const full = path.resolve(rootDir, folder);
      const items = await fs.readdir(full, { withFileTypes: true });
      return items
        .map((it) => (it.isDirectory() ? `${it.name}/` : it.name))
        .sort();
    },
  };
}

function getEntry(name) {
  const found = entries.find((e) => e.name === name);
  assert.ok(found, `Entry ${name} should exist`);
  return found;
}

test("XML escaping and unescaping round-trip safely", () => {
  const raw = `HP < 50 & "Shield" > '0'`;
  const escaped = escapeXml(raw);
  assert.equal(escaped, "HP &lt; 50 &amp; &quot;Shield&quot; &gt; &apos;0&apos;");
  assert.equal(unescapeXml(escaped), raw);

  const doc = createTemplate("blank");
  const { doc: withText } = upsertElement(doc, {
    element_id: "label-1",
    tag: "text",
    x: 10,
    y: 20,
    text_content: raw,
    fill: "#ffffff",
  });
  const xml = serializeSvg(withText);
  assert.match(xml, /HP &lt; 50 &amp; &quot;Shield&quot; &gt; &apos;0&apos;/);
  const reparsed = parseSvg(xml);
  const info = inspectSvg(reparsed);
  assert.equal(info.elements[0].text, raw);
});

test("starter templates parse cleanly with valid viewBox and palette", () => {
  assert.equal(TEMPLATE_NAMES.length, 6);
  for (const name of TEMPLATE_NAMES) {
    const doc = createTemplate(name);
    const info = inspectSvg(doc);
    assert.ok(info.viewBox.split(" ").length === 4, `Template ${name} has valid viewBox`);
    const xml = serializeSvg(doc);
    assert.ok(xml.startsWith("<svg "));
    const reparsed = parseSvg(xml);
    assert.equal(inspectSvg(reparsed).elementCount, info.elementCount);
  }
});

test("upsertElement creates, updates, reorders, and deleteElements removes shapes", () => {
  let doc = createTemplate("blank");
  let res = upsertElement(doc, {
    element_id: "bg",
    tag: "rect",
    x: 4,
    y: 4,
    width: 56,
    height: 56,
    rx: 8,
    fill: "#1e293b",
  });
  assert.equal(res.action, "created");
  doc = res.doc;

  res = upsertElement(doc, {
    element_id: "orb",
    tag: "circle",
    cx: 32,
    cy: 32,
    r: 14,
    fill: "#38bdf8",
    stroke: "#e0f2fe",
    stroke_width: 2,
  });
  assert.equal(res.action, "created");
  doc = res.doc;

  // Update existing circle and move to index 0
  res = upsertElement(doc, {
    element_id: "orb",
    r: 18,
    fill: "#f59e0b",
    insert_index: 0,
  });
  assert.equal(res.action, "updated");
  doc = res.doc;
  assert.equal(doc.children[0].attrs.id, "orb");
  assert.equal(doc.children[0].attrs.r, "18");
  assert.equal(doc.children[0].attrs.fill, "#f59e0b");

  // Delete orb
  const del = deleteElements(doc, ["orb", "nonexistent"]);
  assert.deepEqual(del.removed, ["orb"]);
  assert.equal(inspectSvg(del.doc).elementCount, 1);
});

test("recolorSvg replaces hex colors case-insensitively including shorthand and gradients", () => {
  assert.equal(normalizeHex("#AbC"), "#aabbcc");
  assert.equal(normalizeHex("url(#grad)"), null);

  const doc = createTemplate("hud-badge");
  const beforePalette = extractPalette(doc).map((p) => p.color);
  assert.ok(beforePalette.includes("#38bdf8"));
  assert.ok(beforePalette.includes("#1d4ed8"));

  const { doc: gold, replacements } = recolorSvg(doc, {
    "#38BDF8": "#fde047",
    "#1d4ed8": "#b45309",
  });
  assert.ok(replacements >= 2);
  const afterPalette = extractPalette(gold).map((p) => p.color);
  assert.ok(!afterPalette.includes("#38bdf8"));
  assert.ok(afterPalette.includes("#fde047"));
  assert.ok(afterPalette.includes("#b45309"));
});

test("optimizeViewBox fits tightly around shapes with padding", () => {
  let doc = createTemplate("blank", { viewBox: "0 0 200 200" });
  doc = upsertElement(doc, {
    element_id: "r1",
    tag: "rect",
    x: 20,
    y: 30,
    width: 40,
    height: 50,
    fill: "#ff0000",
  }).doc;
  const fitted = optimizeViewBox(doc, 4);
  assert.equal(fitted.attrs.viewBox, "16 26 48 58");
});

test("end-to-end entries: create, list, inspect, upsert_shape, recolor, delete_shape, save_svg, save_png", async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "vectorcraft-test-"));
  const host = makeFakeHost(tmpDir);
  try {
    // List empty project
    const emptyList = await getEntry("list").run({ folder: "." }, host);
    assert.equal(emptyList.data.files.length, 0);

    // Safe read inspect on empty project
    const emptyInspect = await getEntry("inspect").run({}, host);
    assert.equal(emptyInspect.data.found, false);

    // Create sword icon
    const created = await getEntry("create").run(
      { file: "assets/ui/sword.svg", template: "sword-icon" },
      host
    );
    assert.equal(created.data.file, "assets/ui/sword.svg");
    assert.ok(created.data.elementCount >= 5);

    // List project
    const listed = await getEntry("list").run({ folder: "." }, host);
    assert.equal(listed.data.files.length, 1);
    assert.equal(listed.data.files[0].file, "assets/ui/sword.svg");

    // Inspect default (first file)
    const inspected = await getEntry("inspect").run({}, host);
    assert.equal(inspected.data.found, true);
    assert.equal(inspected.data.file, "assets/ui/sword.svg");

    // Upsert shape
    const upserted = await getEntry("upsert_shape").run(
      {
        file: "assets/ui/sword.svg",
        element_id: "aura-ring",
        tag: "circle",
        cx: 32,
        cy: 32,
        r: 26,
        fill: "none",
        stroke: "#38bdf8",
        stroke_width: 2,
      },
      host
    );
    assert.equal(upserted.data.action, "created");

    // Recolor to new output file
    const recolored = await getEntry("recolor").run(
      {
        file: "assets/ui/sword.svg",
        color_map: { "#38bdf8": "#a855f7" },
        output_file: "assets/ui/sword-epic.svg",
      },
      host
    );
    assert.equal(recolored.data.file, "assets/ui/sword-epic.svg");
    assert.equal(recolored.data.replacements, 1);

    // Delete shape
    const deleted = await getEntry("delete_shape").run(
      { file: "assets/ui/sword.svg", element_ids: ["aura-ring"] },
      host
    );
    assert.deepEqual(deleted.data.removed, ["aura-ring"]);

    // Save raw SVG
    const saved = await getEntry("save_svg").run(
      {
        file: "assets/ui/custom.svg",
        svg_content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" fill="#10b981"/></svg>`,
      },
      host
    );
    assert.equal(saved.data.elementCount, 1);

    // Save PNG (1x1 transparent PNG)
    const tinyPng =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    const savedPng = await getEntry("save_png").run(
      { file: "assets/ui/sword-128.png", png_base64: tinyPng, pixel_size: 128 },
      host
    );
    assert.ok(savedPng.data.bytes > 20);

    // Reject invalid PNG
    await assert.rejects(
      () =>
        getEntry("save_png").run(
          { file: "assets/ui/bad.png", png_base64: Buffer.from("not a png").toString("base64") },
          host
        ),
      /Invalid PNG/
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test("no entry uses reserved OhMyGame CLI flags as input property names", () => {
  const reserved = new Set(["json", "yes", "wait", "no-start", "start", "help", "version", "input"]);
  const toKebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();
  for (const entry of entries) {
    const props = Object.keys(entry.input?.properties || {});
    const seen = new Set();
    for (const p of props) {
      const k = toKebab(p);
      assert.ok(!reserved.has(k), `Entry ${entry.name} uses reserved flag "${p}"`);
      assert.ok(!seen.has(k), `Entry ${entry.name} has colliding kebab flag "${k}"`);
      seen.add(k);
    }
  }
});
