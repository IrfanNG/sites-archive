# site23 — Interactive 3D Furniture Studio Viewer (`@shaah1d` Reference Clone)

## Reference Analysis
- **Source:** `https://x.com/shaah1d/status/2134936248913662205` (`@shaah1d`, 1184×720 @ 60fps, 11.633s)
- **Concept:** Ultra-minimal interactive 3D furniture gallery on a seamless warm ivory studio cyclorama. Users drag horizontally/vertically to orbit 360° around photorealistic sculptural 3D sofas with smooth momentum inertia, and switch instantly between two signature models via a floating bottom segmented dock.

## Sampled Color Palette
| Token | Hex | Role |
|---|---|---|
| `--bg-studio` | `#F4EFE8` | Warm ivory seamless studio backdrop |
| `--ink-title` | `#2B2723` | Top centered product title |
| `--dock-bg` | `#E6DED4` | Floating segmented switcher shell |
| `--dock-active` | `#3E3631` | Active switcher button background |
| `--dock-active-ink` | `#FAF7F3` | Active switcher button text |
| `--dock-ink` | `#3D3530` | Inactive switcher button text |
| `--hint-ink` | `#6A625B` | Bottom `Seret untuk putar` hint text |
| `Baldu Malam` Base | `#1E3768` | Deep midnight indigo velvet base |
| `Baldu Malam` Sheen | `#4B6D9E` | Grazing-angle velvet Fresnel sheen & crushed nap highlights |
| `Baldu Malam` Crease | `#0E1B36` | Deep pleat valley occlusion |
| `Melodi` Base | `#4B0E18` | Rich deep burgundy/oxblood chenille velvet |
| `Melodi` Sheen | `#6E202D` | Warm burgundy grazing highlight |
| `Melodi` Crease | `#220408` | Deep modular seam occlusion |

## Exact Layout & Typography Spec
- **Font:** Local OFL `Inter` (`400`, `500`, `600`) — zero external CDN.
- **Full-Viewport 3D Canvas:** `100vw × 100svh`, pure WebGL2 with `antialias: true`, DPR up to 2, seamless `#F4EFE8` clear color, `cursor: grab` (`grabbing` while dragging).
- **Top Title:** Centered `top: 40px`, `font-size: clamp(22px, 2.4vw, 30px)`, `font-weight: 400`, `letter-spacing: -0.02em`, `#2B2723`. Crossfades cleanly on model switch.
- **Bottom Switcher Dock:** Centered `bottom: 58px`, rounded pill shell (`border-radius: 14px`, `padding: 5px`, `background: rgba(230, 222, 212, 0.88)`, `backdrop-filter: blur(12px)`), containing two buttons (`Baldu Malam` & `Melodi`, `height: 44px`, `padding: 0 22px`, `border-radius: 10px`, `font-size: 16px`) with a smooth sliding `#3E3631` active highlight pill.
- **Rotate Hint:** Centered `bottom: 22px`, subtle ivory backdrop pill (`rgba(244, 239, 232, 0.78)`, `border-radius: 999px`, `padding: 4px 12px`) so text remains crisp even when the dark sofa swings low over it; custom 3D orbit SVG icon + `Seret untuk putar`.

## Malaysian Localization (RUANG Studio — Kuala Lumpur)
| Reference | Malaysian Adaptation | Description |
|---|---|---|
| `Midnight Velvet` | **Baldu Malam** | Sofa awan baldu biru tengah malam berlipat lembut dengan lengan bantal melengkung dan jahitan paip |
| `Melody` | **Melodi** | Sofa keratan modular melengkung 3-bahagian dengan *chaise* kiri berbaldu merah wain gelap dan kaki kayu rendah |
| `Drag to rotate` | **Seret untuk putar** | Petunjuk interaksi putaran 360° |

## Pure WebGL2 3D Geometry & Material Architecture (Zero External Dependencies)
1. **Sofa 1 — `Baldu Malam` (High-Res Procedural Sculpted Mesh):**
   - Parametric superellipsoid/swept cross-section seat (`~2.86 × 1.02 × 0.48`), curved winged backrest rising subtly at outer corners, and two sculpted pillow bolster armrests angled slightly outward with raised outer piping welts.
   - True 3D vertex-displaced organic vertical fabric gathers/pleats (multi-harmonic + domain-warped creases across the seat top, front bullnose, backrest face, and rear tuck) + exact per-vertex crease AO baked during mesh generation.
   - Custom **Velvet Sheen BRDF** fragment shader: Charlie/Fresnel grazing velvet sheen, 3D world-space crushed-velvet brush mottling, wrap-around studio softbox lighting (3-point warm key + cool fill + soft rim), and micro-nap normal bump.
2. **Sofa 2 — `Melodi` (3-Module Curved Chaise Sectional):**
   - Module A (Left Sweeping Chaise): Curved organic lounge seat extending forward-left into a broad semicircular toe + curved rear bolster backrest covering the back half.
   - Module B (Center Curved Wedge): Plump domed modular seat cushion + curved continuous backrest separated by crisp upholstery shadow seams.
   - Module C (Right Arm Module): Curved seat + curved backrest flowing seamlessly into a plush rounded bolster right armrest.
   - 6 recessed light-wood cylindrical feet peeking cleanly beneath the sofa perimeter.
   - Deep matte burgundy chenille-velvet shader with warm key wrap lighting and rich modular seam AO.
3. **Baked Multi-Scale Ground Contact Shadow:**
   - Offscreen 512×512 top-down rasterization of each sofa's exact 3D footprint, blurred across 3 radii (tight dark contact core + offset directional studio drop shadow + wide diffused floor bounce) and projected onto a seamless `#F4EFE8` studio floor quad that rotates 1:1 with the sofa.
4. **Interactive Orbit Controls:**
   - Smooth pointer drag (mouse & touch) for 360° azimuth orbit + subtle clamped elevation tilt (`8°..34°`), velocity inertia damping, scroll-wheel zoom (subtle clamped distance), keyboard arrow rotation, and smooth camera reset/model switch.

## Deterministic 60fps Capture Timeline (`12.0s`, `720 frames`)
- `0.00s – 0.45s`: `Baldu Malam` at hero front-3/4 angle (`yaw = -26°`, `pitch = 18°`), hand cursor settles onto seat.
- `0.45s – 4.85s`: Hand cursor grabs & smoothly drags `Baldu Malam` through a full 360° orbit (showing front pleats → right piped armrest → mottled velvet back → left bolster → hero front view).
- `4.85s – 5.45s`: Cursor releases, glides down to `Melodi` tab button and clicks.
- `5.45s – 5.85s`: Instant crisp switch to `Melodi` curved burgundy chaise sectional at hero front angle (`yaw = 10°`, `pitch = 17°`); cursor moves up to sofa.
- `5.85s – 10.60s`: Hand cursor grabs & smoothly drags `Melodi` through a full 360° orbit (showing sweeping left chaise → side profile → segmented rear with recessed feet → right bolster arm → front hero view).
- `10.60s – 12.00s`: Cursor releases and glides softly away; gentle settle hold on `Melodi` hero silhouette.

---

## Realism Upgrade (`site23c` — Real GLB/glTF + Three.js PBR + Studio HDRI)
To replace the flat/stylised procedural meshes with photorealistic studio furniture while keeping the exact layout, typography, colors, and interactive 360° orbit UX unchanged:

### Engine & Architecture
- **Vendored Three.js r170 (`vendor/three/`)** — 100% self-contained local ESM modules (`three.module.min.js`, `GLTFLoader.js`, `RGBELoader.js`, `BufferGeometryUtils.js`), zero runtime CDN calls.
- **New PBR Engine (`sofa3d-pbr.js`)** — replaces the primary renderer while keeping `sofa3d.js` loaded as an automatic fallback if WebGL/Three.js initialization fails.
- **Photorealistic Tone Mapping & Lighting:**
  - `THREE.ACESFilmicToneMapping` (`exposure: 1.04`), `SRGBColorSpace`, transparent canvas over exact `#F4EFE8` cyclorama backdrop.
  - **Studio HDRI IBL:** Poly Haven `studio_small_08_1k.hdr` (CC0) converted via `PMREMGenerator` for realistic softbox wrap reflections and velvet sheen.
  - **Calibrated 360° Studio Light Rig:** Warm overhead-front key light with blurred `THREE.VSMShadowMap` (`radius: 7.5`, `blurSamples: 20`) projecting softbox penumbra onto a transparent `THREE.ShadowMaterial` floor, plus cool fill, rim, and rear bounce lights so both front and back views retain velvety depth throughout the 360° orbit.
  - **Multi-Scale Baked Foot Contact Occlusion:** Offscreen 512×512 top-down rasterization of each model's true mesh footprint & near-floor leg tips layered directly beneath the legs for grounded studio contact.
  - **Camera & Framing:** Photographic 30° FOV (minimal perspective distortion) with aspect-compensated horizontal-FOV boost for clean framing on both 1280×800 / 1440×900 desktop and 390×844 mobile.

### Real 3D Assets & Licenses (All Local in `assets/`)
1. **`Baldu Malam` — Khronos `GlamVelvetSofa.glb`** (`assets/models/glam_velvet_sofa.glb`, 3.15 MB)
   - Source: `https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb`
   - Author / License: Wayfair, LLC / Eric Chadwick — **CC-BY 4.0 International**
   - Uses native `KHR_materials_sheen`, `KHR_materials_specular`, crushed-velvet normal/sheen/AO textures, satin-black tapered legs, and brushed brass foot tips; calibrated to deep midnight-indigo velvet (`#162C58`).
2. **`Melodi` — Poly Haven `sofa_02` (2K glTF)** (`assets/models/sofa_02/sofa_02_2k.gltf` + `.bin` + 2K PBR textures)
   - Source: `https://api.polyhaven.com/files/sofa_02` (`https://dl.polyhaven.org/file/ph-assets/Models/gltf/2k/sofa_02/sofa_02_2k.gltf`)
   - License: **CC0 1.0 Universal (Public Domain)**
   - Re-upholstered from its original dark charcoal diffuse into rich deep burgundy tufted velvet (`sofa_02_diff_burgundy.jpg`, `sofa_02_arm_burgundy.jpg`, `sofa_02_sheen_burgundy.jpg`) via a smooth wood/upholstery mask that preserves the natural carved walnut wood frame untouched while enabling `MeshPhysicalMaterial` velvet sheen (`sheenColorMap`) strictly on the tufted upholstery.
3. **Studio HDRI — Poly Haven `studio_small_08_1k.hdr`** (`assets/hdri/studio_small_08_1k.hdr`, 1.47 MB)
   - Source: `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_08_1k.hdr`
   - License: **CC0 1.0 Universal (Public Domain)**

### Verification Outputs (`site23c`)
- Verification screenshots: `verify/site23c-d-01-baldu-front.png` .. `verify/site23c-d-08-melodi-hero.png`, `verify/site23c-m-01-baldu.png`, `verify/site23c-m-02-melodi.png`, and before/after sheet `verify/site23c-compare.png`.
- Verification video: `rec/site23c-60.mp4` (1280×800 @ 60fps, 12.0s / 720 frames — preserves original `rec/site23-60.mp4` and `rec/site23-post.mp4`).
