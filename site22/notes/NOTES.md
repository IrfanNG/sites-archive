# site22 — Particle Hover Product Cards (`@Matthias_Oel` Reference Clone)

## Reference Analysis
- **Source:** `https://x.com/matthias_oel/status/2134966638864978159` (`@Matthias_Oel`, 1440×1080 @ 60fps, 8.133s)
- **Concept:** Ultra-minimal studio gallery showcase of 3 interactive product cards where each product photograph starts as a crisp monochrome halftone dot-matrix silhouette on a warm stone backdrop, and on pointer hover reveals into a razor-sharp full-color studio photo via a **cursor-originated radial particle/halftone wave** with subtle dot deflection along the expanding wavefront.

## Sampled Color Palette
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#E1DDD3` | Warm stone studio page background |
| `--card-shell` | `#F5F3EE` | Elevated warm-white outer card shell |
| `--stage-rest` | `#E4DFD8` | Rest-state halftone stage backdrop |
| `--badge-bg` | `#F6F4EF` | Floating top-left badge pill (`Baharu`, `Terhad`) |
| `--ink-primary` | `#161513` | Product title, price, dark dot-matrix ink (`#1B1A18`) |
| `--ink-muted` | `#7A7670` | Product category subtitle |
| `--cta-rest` | `#E5E4DF` | CTA pill resting background |
| `--cta-circle-rest` | `#141414` | CTA circular arrow button at rest |
| `--accent-1` | `#FA6735` | Card 1 (Larian 02) vibrant vermilion orange hover accent |
| `--accent-2` | `#2646CF` | Card 2 (Pelabuhan 40) deep cobalt blue hover accent |
| `--accent-3` | `#C85D6F` | Card 3 (Gema Studio) dusty rose berry hover accent |

## Exact Layout & Typography Spec (1440×1080 Reference → Responsive 1440×900 & 390×844)
- **Font:** Local OFL `Inter` (`400`, `500`, `600`, `700`) — zero external CDN.
- **Stage Composition:** Centered 3-column horizontal grid (`grid-template-columns: repeat(3, 360px)`, `gap: 24px`, total width `1128px`, vertically centered in `100svh`). Responsive collapse to single column (`max-width: 358px`, `gap: 20px`) on `390×844` mobile with tap-to-toggle reveal.
- **Card Shell:** `360px × 566px`, `border-radius: 26px`, `padding: 10px 10px 12px`, `background: #F5F3EE`, soft ambient shadow (`0 1px 2px rgba(30,26,20,0.04), 0 18px 40px -16px rgba(30,26,20,0.09)`).
- **Image Stage:** `340px × 412px`, `border-radius: 18px`, `overflow: hidden`, houses a full-bleed `<canvas>` (WebGL2 fragment shader at DPR-crisp resolution, with automatic Canvas2D fallback if ever needed).
- **Floating Badge:** Top-left (`top: 14px; left: 14px`), `height: 28px`, `padding: 0 12px`, `border-radius: 999px`, `font-size: 12px`, `font-weight: 500`, `color: #1A1917`, `background: rgba(247, 245, 240, 0.94)`. Present on Card 1 and Card 2; omitted on Card 3.
- **Product Meta Row:** `padding: 16px 8px 14px`, flex space-between:
  - Title: `17px`, `font-weight: 600`, `letter-spacing: -0.018em`, `#161513`
  - Subtitle: `13.5px`, `font-weight: 400`, `#7A7670`, `margin-top: 2px`
  - Price: `17px`, `font-weight: 600`, `font-variant-numeric: tabular-nums`, `#161513`
- **CTA Pill Button:** Full-width (`340px`), `height: 50px`, `border-radius: 999px`, `padding: 7px 7px 7px 20px`, `font-size: 14.5px`, `font-weight: 500`.
  - Rest: `#E5E4DF` pill, `#181715` label, `36px` `#141414` circle with white `↗` arrow (`rotate(-45deg)`).
  - Card Hover: Transitions smoothly (`0.42s cubic-bezier(0.22, 1, 0.36, 1)`) to card accent color, `#FFFFFF` label, `#FFFFFF` circle with accent-colored `→` arrow (`rotate(0deg)`).

## Particle / Halftone Hover Shader Choreography (WebGL2)
1. **Grid Pitch:** Exact `6.0px` cell pitch in CSS pixels (~`57 × 69` cells across `340 × 412`), matching the reference median pitch of `6.0px`.
2. **Product Silhouette Masking (at rest `p = 0`):**
   - Compare each sampled cell color against the studio backdrop color sampled from the image corners (`uBgColor`) using perceptual RGB distance + luminance delta.
   - Outside the product silhouette (`mask → 0`), rest dot radius = `0.0`, yielding a clean `#E4DFD8` stage.
   - Inside the silhouette (`mask > 0`), dot darkness combines luminance darkness + color chroma contrast (so bright orange sole and white knit upper both read cleanly as sculptural halftone dots!).
   - Maximum rest dot radius `~0.44` of cell width; crisp anti-aliased circular discs in warm charcoal `#1C1B19`.
3. **Cursor-Originated Radial Reveal Wave (`0 → 1`):**
   - On pointer enter, store entry UV `uOrigin`; while hovered, gently follow cursor or hold origin as wave radius expands from `0` to `1.6` across `~0.62s` (`cubic-bezier(0.22, 1, 0.36, 1)`).
   - Along the narrow moving wavefront band (`localP ∈ (0.05, 0.92)`):
     - Subtle **radial particle deflection** pushes cell sampling coordinates slightly outward along the wave normal (creating the tactile particle ripple seen in `swap_05.png`).
     - Stage 1 (`localP: 0.0 → 0.35`): Monochrome halftone dots bloom into **true RGB colorized dots**; background stone cells also materialize as delicate tinted warm-stone dots.
     - Stage 2 (`localP: 0.35 → 0.72`): Dots morph smoothly from **circles into rounded-square mosaic pixels** expanding from `r_dot` to full cell coverage (`0.52`).
     - Stage 3 (`localP: 0.72 → 1.0`): Mosaic crossfades seamlessly into the **full-resolution crisp studio product photograph**.
   - On pointer leave, reverse wave dissolves smoothly back (`photo → color mosaic → color dots → monochrome charcoal silhouette`).

## Malaysian Localization (Karya & Bentuk Studio, Kuala Lumpur)
| Card | Reference | Malaysian Localization | Badge | Price | Accent |
|---|---|---|---|---|---|
| 1 | Runner 02 / Running shoe / €180 | **Larian 02** / Kasut larian | `Baharu` | `RM 780` | `#FA6735` |
| 2 | Harbor Diver 40 / Dive watch / €890 | **Pelabuhan 40** / Jam tangan selam | `Terhad` | `RM 3,890` | `#2646CF` |
| 3 | Studio Over-Ear / Wireless headphones / €490 | **Gema Studio** / Fon kepala tanpa wayar | *(tiada)* | `RM 2,190` | `#C85D6F` |

- **CTA:** `Lihat produk`
- **Quick-View Sheet (on click):** Minimalist Malaysian product detail modal (spesifikasi ringkas, pilihan saiz/warna, penghantaran percuma Semenanjung & Sabah/Sarawak, sokongan FPX / DuitNow, butang `Tambah ke beg` dengan pengesahan toast) — hidden by default so the landing view matches the reference 1:1.

## Deterministic 60fps Capture Timeline (`10.0s`, `600 frames`)
- `0.00s – 0.85s`: All 3 cards at rest (crisp monochrome halftone silhouettes); virtual cursor glides in from left margin.
- `0.85s – 2.75s`: Cursor enters Card 1 (`Larian 02`) from left edge -> radial orange/photo particle wave reveals shoe + vermilion CTA button; brief gentle cursor drift over shoe.
- `2.75s – 5.20s`: Cursor glides across into Card 2 (`Pelabuhan 40`) -> Card 1 dissolves back to halftone while Card 2 ripples into crisp cobalt dive watch + royal blue CTA button.
- `5.20s – 7.55s`: Cursor glides across into Card 3 (`Gema Studio`) -> Card 2 dissolves back while Card 3 ripples into rose-pink headphones + dusty rose CTA button.
- `7.55s – 9.10s`: Cursor exits right margin -> Card 3 dissolves cleanly back to monochrome halftone silhouette.
- `9.10s – 10.00s`: Clean resting hero hold matching `0.00s` for seamless loop.
