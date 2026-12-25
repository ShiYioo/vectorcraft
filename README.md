# VectorCraft

Interactive SVG icon & HUD vector editor and agent SVG manipulation toolkit for [OhMyGame](https://github.com/WhiteTowerAI/ohmygame).

Zero external runtime dependencies — 100% offline-capable in Node.js and sandboxed iframes.

## Features

- **Interactive SVG Vector Editor (`ui/studio.html`)**:
  - Live SVG stage with grid & snap-to-grid toggle, viewBox presets (`24×24`, `64×64`, `128×128`, `256×256`, `512×512`), Zoom/Pan, Undo/Redo.
  - Direct manipulation: selection bounding box with drag-move & 8-handle resize, plus **Path Bezier anchor & control-point handle dragging** for `<path>` elements.
  - Shape tools: Select, Rect, Rounded Rect, Circle/Ellipse, Polygon/Star, Line, Pen/Path, and Text.
  - Right Inspector: Layer reordering, visibility, duplication, deletion, Geometry & Fill/Stroke/Opacity controls, extracted Palette batch-recolor swatches, Raw SVG code drawer, and 1x/2x/4x PNG export (`64px / 128px / 256px / 512px`) straight into the project.
  - Live OhMyGame integration: publishes selected shapes via `omg.state`, sends visual snapshots & selection context to chat via `omg.attach`, and auto-reloads on `job.finished`.
- **Agent & CLI Catalog Entries (`entries.mjs`)**:
  - `vectorcraft_list` — list project `.svg` files with viewBox & element counts
  - `vectorcraft_inspect` — inspect viewBox, layer tree, attributes, and extracted color palette
  - `vectorcraft_create` — create SVGs from game-UI templates (`blank`, `hud-badge`, `sword-icon`, `heart-icon`, `button-9slice`, `skill-frame`) or custom elements
  - `vectorcraft_upsert_shape` — add or update shapes by `element_id`
  - `vectorcraft_delete_shape` — delete elements by `element_ids`
  - `vectorcraft_recolor` — batch-replace hex colors to generate rarity/faction variants in one command

## Development & Tests

```bash
node --test test/vectorcraft.test.mjs
omg plugin check .
```

## License

MIT
