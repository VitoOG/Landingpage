# BIO-DIGITAL — Immersive Tunnel

Phase: 01 / continuous world and camera travel
Route: `/experimental/`
Renderer: custom WebGL 2 fragment raymarcher (no external rendering framework)
Camera control: native document scroll mapped directly to world-space Z travel
Visual direction: BIO-DIGITAL ORGANIC FUTURISM

## Visual intent

The tunnel is the environment, not a decorative background and not an SVG illustration. The viewer starts inside a continuous passage and travels forward through it. The tunnel remains present at every scroll position. There are no scene-plane swaps, crossfades between unrelated compositions, or fake camera motion over a static graphic.

## Rendering model

- One WebGL 2 canvas fills the viewport.
- A procedural signed-distance field defines the interior shell, circumferential reinforcement hoops at 48-world-unit intervals, longitudinal ribs and repeating fasteners in world coordinates. Hoop phase is offset so the initial camera does not sit inside a ring plane; the first reinforcement remains ahead in perspective.
- Surface shading includes layered alloy response, procedural wear, panel seams, metallic highlights, emissive service rails and distance fog.
- Raymarch integration adds local light scattering and suspended dust to create depth cues through the open volume.
- The tunnel radius varies with axial distance and azimuth; its centerline bends smoothly. Camera position and camera basis are sampled from the same analytic centerline.
- The renderer is self-contained. No Three.js, GSAP, CDN module, external model or image asset is needed for the 3D world.

This is a procedural real-time 3D study, not a scan of a physical tunnel. Materials, lighting and geometry are synthesized in the shader. It does not claim physically measured reflectance or path-traced global illumination.

## Camera / scroll contract

Let `p` be normalized native scroll progress in `[0, 1]` and `D = 1360` world units.

`cameraZ(p) = D * p`

The camera position follows the tunnel centerline and its look direction follows the local tangent. The camera has no inertial lag, wheel interception, snap, or hidden auto-scroll. Scrolling backward retraces the same world coordinates. Scroll progress, displayed travel distance, and camera position are derived from the same value.

## Reliability

- WebGL 2 is checked before shader compilation.
- Shader compilation and program linking are checked explicitly; the renderer reports an actionable fallback instead of leaving a misleading static screen.
- The render resolution is capped by device-pixel ratio to control GPU load.
- The animation loop pauses while the document is hidden.
- `prefers-reduced-motion` freezes ambient light variation; user-controlled scroll remains deterministic.
- WebGL context loss is surfaced in the HUD with a reload instruction.
- The page has no external rendering runtime or model dependency.

## Verification

Run from the repository root:

```bash
python3 -m unittest discover -s tests -v
python3 scripts/qa/biodigital_webgl_audit.py
python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
git diff --check
```

The WebGL audit launches Chromium with SwiftShader, verifies a real WebGL 2 context and successful shader program, inspects camera world coordinates at 0%, 25%, 50%, 75% and 100%, checks reverse travel and responsive overflow, and saves browser screenshots.

Automated rendering checks confirm that the WebGL pipeline runs and the camera mapping is deterministic. They do not replace human visual acceptance on a physical GPU and a real mobile device.
