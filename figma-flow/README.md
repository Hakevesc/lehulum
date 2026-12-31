# Figma flow export (Lehulum)

Export a product's flows as one `.zip` and rebuild them in Figma as editable screens, one row per flow.
Same pipeline as the Merchant Lite App export (M-PESA Por), set up for Lehulum.

## Pieces

| File | What it does |
|---|---|
| `figma-capture.js` | Turns a rendered screen into a layer tree: frames, gradients, borders, editable text runs, inline SVG icons as vectors, photos as PNG. Each icon/image becomes one asset. |
| `plugin/` | Figma plugin **M-PESA Flow Import (Lehulum)**. Reads the zip and builds each flow as a section: title card, then every screen in order. |
| `../Manage Income Protection/flow-export.html` | The Income Protection flows (steps and the actions that reach each state) and the Export buttons. |
| `../Voucher Promo - Flow Export.html` | The Merchant Payment voucher promo flows. |
| `../Tickets - Flow Export.html` | The Buy Ticket flows: browse, concert, cinema, match, bus, trips, theatre, training, My tickets. |
| `../Term Loan - Flow Export.html` | The Term Loan flows: activate, eligibility, credit score, offers, apply, Quick Apply, failed / pending, repay, details, opt-out, FAQ. Awash offers. |
| `zip.js` | Writes and reads the `.zip`, so no page waits for another site. `plugin/ui.html` has the same code inline: change both. |

## Zip layout

```
flow.json                              flows, steps, assets per screen, fonts
01-Explore-enrol/01-Offer-page.json    one layer tree per screen
assets/icons/<id>.svg                  every icon once, shared by all screens
assets/images/<id>.png                 every photo / raster once
```

## Use

1. Open one of the export pages above on the Vercel site or a local server (not from disk).
2. Pick a flow (or **Export all flows**), keep **Design (editable)**, export.
3. In Figma desktop: install **Switzer** first (free, fontshare.com/fonts/switzer) and restart Figma.
4. Plugins → Development → Import plugin from manifest → `figma-flow/plugin/manifest.json`.
5. Run the plugin (the window says **v6**), drop the zip, tick or untick **PIN pages**, Import.

## Import rules

- Text layers are fixed-width, auto-height boxes, never narrower than the text, so lines break exactly where they do in the browser.
- Ticket notches are a mask layer named `ticket shape` at the bottom of the ticket's frame: move or delete it to change the cut. Needs plugin **v5** (the window says so).
- Words inside maps and crests are text layers on top of the drawing.
- **PIN pages** (on by default): untick to leave every PIN screen out of the flows; the screens after it close up and renumber. `flow.json` marks them with `"pin": true`; zips without marks go by the screen name.
- No shadows unless **Keep shadows** is ticked.
- If a screen font isn't installed in Figma, the plugin says which one before importing.

## Hide Text Layers plugin (`hide-text-plugin/`)

Turns off text layers by their text (e.g. "See all") across the selection, the current page or all pages.

- Install: Figma → Plugins → Development → **Import plugin from manifest…** → `figma-flow/hide-text-plugin/manifest.json`.
- Type one text per line, pick **Selection / This page / All pages**, **Exact** or **Contains**, then **Turn off**.
- **Only next to** (optional): e.g. `See all` + `Frequent Transactions` turns off only the "See all" that sits with that title (nearest one in its row/section, never in another screen); other "See all" layers stay on. Only text layers are changed, never frames or groups.
- **Keep space in auto layout** (on by default): layers inside auto layout get opacity 0 so nothing reflows; other layers are turned off with the eye. Untick to always use the eye.
- **Show back** restores only what the plugin changed (matching text if typed, otherwise everything in the scope). Ctrl+Z also undoes a run.
- Click a result to jump to that layer.
