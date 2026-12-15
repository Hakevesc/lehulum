# Figma flow export (Lehulum)

Export a product's flows as one `.zip` and rebuild them in Figma as editable screens, one row per flow.
Same pipeline as the Merchant Lite App export (M-PESA Por), set up for Lehulum.

## Pieces

| File | What it does |
|---|---|
| `figma-capture.js` | Turns a rendered screen into a layer tree: frames, gradients, borders, editable text runs, inline SVG icons as vectors, photos as PNG. Each icon/image becomes one asset. |
| `plugin/` | Figma plugin **M-PESA Flow Import (Lehulum)**. Reads the zip and builds each flow as a section: title card, then every screen in order. |
| `../Manage Income Protection/flow-export.html` | The Income Protection flows (steps and the actions that reach each state) and the Export buttons. |

## Zip layout

```
flow.json                              flows, steps, assets per screen, fonts
01-Explore-enrol/01-Offer-page.json    one layer tree per screen
assets/icons/<id>.svg                  every icon once, shared by all screens
assets/images/<id>.png                 every photo / raster once
```

## Use

1. Open `Manage Income Protection/flow-export.html` on the Vercel site or a local server (not from disk).
2. Pick a flow (or **Export all flows**), keep **Design (editable)**, export.
3. In Figma desktop: install **Switzer** first (free, fontshare.com/fonts/switzer) and restart Figma.
4. Plugins → Development → Import plugin from manifest → `figma-flow/plugin/manifest.json`.
5. Run the plugin, drop the zip, Import.

## Import rules

- Text layers are fixed-width, auto-height boxes, never narrower than the text, so lines break exactly where they do in the browser.
- No shadows unless **Keep shadows** is ticked.
- If a screen font isn't installed in Figma, the plugin says which one before importing.
