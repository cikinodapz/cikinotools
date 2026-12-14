# CikinoTools Design Direction

## Identity
- **Style:** Atmospheric Obsidian Glass (owner-directed glassmorphic floating pill navigation, editorial serif-italic + grotesque sans pairing, and interactive live workbench specimen).
- **Brand mark:** Geometric emblem paired with `CikinoTools` wordmark in `Bricolage Grotesque`.
- **Dial:** `ENERGY 3 / RHYTHM 2 / MOTION 1`

## Palette (WCAG AA verified in both modes)
- **Dark (default, matching atmospheric glass direction):**
  - Backdrop: `#0B0E11` with subtle slate-amber ambient wash (`rgba(242, 184, 102, 0.06)` and `#131A22`)
  - Glass surface: `rgba(22, 27, 34, 0.72)` with `backdrop-filter: blur(18px)` and `1px solid rgba(255, 255, 255, 0.13)`
  - Elevated inset surface: `rgba(11, 14, 17, 0.65)`
  - Primary ink: `#F3F4F6` (17.58:1 on `#0B0E11`, 15.72:1 on `#161B22`)
  - Secondary ink: `#A3ADB8` (8.50:1 on `#0B0E11`, 7.60:1 on `#161B22`)
  - Deliberate accent (Warm Gold-Amber): `#F2B866` (10.90:1 on `#0B0E11`, 9.74:1 on `#161B22`)
  - Primary solid pill CTA: `#F3F4F6` fill with `#0B0E11` ink (17.58:1)
  - Control border: `#828D99` (5.12:1 on `#161B22`)
- **Light (toggle):**
  - Backdrop: `#F4F3EF`
  - Glass surface: `rgba(255, 255, 255, 0.78)` with `backdrop-filter: blur(18px)`
  - Primary ink: `#111418` (16.63:1 on `#F4F3EF`, 18.47:1 on `#FFFFFF`)
  - Secondary ink: `#4E555F` (6.78:1 on `#F4F3EF`, 7.53:1 on `#FFFFFF`)
  - Deliberate accent (Deep Bronze-Amber): `#9A4D00` (5.51:1 on `#F4F3EF`, 6.11:1 on `#FFFFFF`)
  - Primary solid pill CTA: `#111418` fill with `#FFFFFF` ink (18.47:1)
  - Control border: `#6D747E` (4.72:1 on `#FFFFFF`)

## Typography (matched to owner reference)
- **Display headings & wordmark:** `Bricolage Grotesque`, weight 600-700, tight tracking (`-0.025em`).
- **Editorial italic accent:** `Instrument Serif` (italic, weight 400) for expressive secondary headline clauses in `#F2B866` / `#9A4D00`.
- **Body & UI labels:** `Plus Jakarta Sans` (400-600) for clean legibility across forms and descriptions.
- **Technical data, URLs, JSON, Hashes:** `IBM Plex Mono`.

## Owner Override Record (R-37)
- Owner explicitly requested frosted glass pill navigation, pill CTA buttons, and an interactive landing specimen modeled after their uploaded reference, with a fresh color palette (Obsidian + Gold-Amber) and the same grotesque + italic serif typography pairing.
