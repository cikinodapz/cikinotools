# CikinoTools Design Direction

## Identity
- **Style:** Warm Craft Workbench (precision studio utility on warm drafting paper, with full obsidian-charcoal dark mode).
- **Brand mark:** Typographic wordmark `CikinoTools` in Plus Jakarta Sans semi-bold, paired with a hairline index rule.
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1`

## Palette (WCAG AA verified in both modes)
- **Light (default):**
  - Canvas: `#FAF8F5`
  - Surface: `#FFFFFF`
  - Muted tray: `#F1ECE4`
  - Primary ink: `#1C1917` (16.50:1 on canvas)
  - Secondary ink: `#57534E` (7.20:1 on canvas, 6.49:1 on muted)
  - Subtle divider: `#D6CFC4`
  - Control border: `#78716C` (4.80:1 on surface)
  - Deliberate accent: `#B83B0B` (5.40:1 on canvas, 5.72:1 with `#FFFFFF` label)
- **Dark (toggle):**
  - Canvas: `#141210`
  - Surface: `#1D1A17`
  - Muted tray: `#27231F`
  - Primary ink: `#F5F2EC` (16.72:1 on canvas)
  - Secondary ink: `#B5AEA4` (8.50:1 on canvas, 7.10:1 on muted)
  - Subtle divider: `#3A342E`
  - Control border: `#8A8177` (4.53:1 on surface)
  - Deliberate accent: `#F07A48` (6.25:1 on surface, 6.75:1 with `#141210` label)

## Typography
- **UI & Headings:** `Plus Jakarta Sans`, with clean system fallback (`Segoe UI`, `system-ui`, `sans-serif`). Chosen for studio warmth without sterile geometric neutrality.
- **Data, URLs, JSON, Hashes, Index numbers:** `IBM Plex Mono`, with monospace fallback. Used strictly for structured output and index codes, never decorative oversized display headings.

## Structural Rules
- **Radius scale:** `4px` for controls and compact labels, `8px` for panels and dialogs. No uniform pill styling.
- **Elevation:** Flat 1px ruled surfaces on the workbench; elevation shadow reserved strictly for floating overlays (Command Palette dialog and mobile navigation drawer).
- **Icons:** Bespoke 2px square-cap SVG icons drawn for the drafting-table identity.
- **Motion:** Hover, active, focus transitions and overlay reveals only (`MOTION 1`), disabled under `prefers-reduced-motion: reduce`.
