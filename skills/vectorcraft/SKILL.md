---
name: vectorcraft
description: Create, inspect, edit, and batch-recolor SVG game icons, badges, skill frames, and HUD elements with VectorCraft. Use when authoring or modifying vector art and UI assets in a game project.
---

# VectorCraft SVG Asset Workflow

Use `omg vectorcraft` commands to author clean, lightweight SVG icons and HUD assets, or collaborate live with the open **VectorCraft** studio panel.

## Inspect Before Editing
- List project SVGs first: `omg vectorcraft list`
- Check live selection in the VectorCraft panel via `omg panels` when the user refers to "the selected shape" or "this icon".
- Inspect geometry, element IDs, and palette colors before editing: `omg vectorcraft inspect <file>`

## Creating Game Icons & HUD Frames
- Start from a built-in template for crisp game proportions (`blank`, `hud-badge`, `sword-icon`, `heart-icon`, `button-9slice`, `skill-frame`):
  `omg vectorcraft create --file assets/ui/skill-fire.svg --template skill-frame`
- Or pass custom `view_box` (e.g. `0 0 64 64` or `0 0 128 48`) and an `elements` array for bespoke silhouettes.
- Keep silhouettes bold and legible at small HUD sizes (`16px`–`64px`): avoid ultra-thin strokes (`< 2px` on a `64x64` canvas) and use clear tonal contrast between fill, highlight, and rim.

## Iterative Shape Editing & Rarity Variants
- Add or update shapes cleanly by `element_id` with `omg vectorcraft upsert-shape` (`rect`, `circle`, `ellipse`, `polygon`, `path`, `line`, `text`).
- Remove unwanted shapes by ID with `omg vectorcraft delete-shape`.
- Generate rarity or faction variants in one step without rewriting geometry using `omg vectorcraft recolor`:
  pass `color_map` (e.g. `{ "#38bdf8": "#f59e0b", "#0284c7": "#b45309" }`) and `output_file` to save a new variant file while keeping the original intact.
- When rasterized sprites are needed for canvas or engine textures, the user can export `1x/2x/4x` (`64px–512px`) PNGs directly from the VectorCraft studio panel.
