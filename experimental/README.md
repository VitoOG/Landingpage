# BIO-DIGITAL — The Architecture of Life

Design language: **BIO-DIGITAL ORGANIC FUTURISM**. The experience treats nature as a system of systems and translates scientific decomposition into spatial engineering imagery.

Phase: 02 / seven thematic zones inside one continuous tunnel
Route: `/experimental/`
Renderer: custom WebGL 2 fragment raymarcher
Camera control: scroll target with time-based camera damping; deterministic, reversible and reduced-motion aware

Camera distance invariant: `cameraZ(p) = D * p`, with `D = 1360` and `p` representing the interpolated camera progress. Scroll establishes the target progress; the render loop approaches it smoothly, and the camera returns to the same world coordinate when settled.
World content: seven perspective-projected chapter panels anchored at fixed world-space stations

## Narrative

The journey follows one persistent golden droplet through seven layers of increasing complexity:

1. **Chemistry** — matter, elements, molecular structure and bonds.
2. **Physics** — energy, force, light, heat, pressure and fields.
3. **Biology** — cells, growth, adaptation and controlled-environment agriculture.
4. **Mathematics** — measurement, patterns, models, constraints and feedback.
5. **Technology** — sensing, embedded systems, deterministic controllers, OT/IT, Linux/edge, software, data and advisory intelligence.
6. **Metaphysics** — context, relationships, coherence, meaning and responsibility. This is a philosophical reflection, not a scientific measurement domain.
7. **Cosmos** — scale, interdependence, resource cycles and nested systems.

The order is intentional: chemistry and physics establish the conditions for life before the journey reaches biology. Mathematics explains how observations become models. Technology connects real processes to measured and computational representations. The final chapters widen the frame from components to coherent systems and planetary context.

## Golden Greens Crop story

The experience positions Golden Greens Crop as a founder-led engineering and applied R&D practice, not as a generic software company or a conventional grower. Its applied centre is CEA/AgTech. Its engineering method is systems architecture and integration across biological processes, sensors, embedded systems, deterministic control boundaries, Linux/edge infrastructure, software, data and intelligent tools.

The founder's "full-stack" capability is explained as cross-domain integration of a real system, rather than a list of unrelated technologies. The work begins with the physical process and follows its interfaces through sensing, validation, state, control, infrastructure and feedback. AI can analyse and advise; physical actuation remains behind validated deterministic control and safety boundaries.

Historical milestones are kept distinct: early smart-greenhouse research from 2018; independent systems R&D from April 2020; SIA Golden Greens Crop registered in Latvia on 31 July 2026. No commissioned production greenhouse, measured crop result, certification, manufacturing status, production deployment or commercial outcome is claimed.

The final COSMOS station closes with a short, evidence-aligned company timeline: smart-greenhouse research (2018), independent systems R&D (2020), and SIA Golden Greens Crop established in Latvia on 31 July 2026. A persistent gold droplet emblem develops through the seven stations, while the tunnel's golden filament maintains visual continuity.

The narrative revisits the earlier company philosophy:

- **THE ARCHITECTURE OF LIFE.**
- **NOT JUST GROWING. UNDERSTANDING.**
- Living systems are networks of matter, energy, information and time.
- From matter to meaning.

## Spatial composition

The tunnel remains one continuous WebGL 2 world. Its original procedural SDF geometry, camera path, material response, atmospheric scattering, dust and world-space reinforcement structure remain the foundation.

Chapter palettes and subtle spatial motifs transition along world-space Z. A persistent golden filament links the seven visual domains. Text panels are not fixed HUD cards: each has a fixed world-space anchor computed from the tunnel path and camera basis, then projected using the same perspective model as the raymarch camera. Panels approach, scale, pass and recede with the tunnel.

Scroll input updates a target progress. The camera follows it with time-based exponential damping. The same smoothed progress drives the chapter state, travel telemetry and world-panel projection. Reverse scrolling retraces the same path. Reduced-motion mode removes interpolation and freezes ambient shader time while preserving manual navigation.

## Reliability and limitations

- No external rendering framework, model, font, or image is required for the world itself.
- WebGL 2 compile/link and context loss handling remain explicit.
- Renderer frame cadence is adaptive: 24 FPS for software rendering, 45 FPS for integrated GPUs, and 60 FPS for discrete/unknown hardware.
- The chapter overlay is a DOM projection anchored to world coordinates, not independent page sections.
- The shader is procedural and is not a physical scan or path-traced material simulation.
- The local Chromium/SwiftShader audit verifies render pipeline and camera mechanics; it does not certify performance on every physical GPU.
- Final human visual acceptance should include the target desktop browser and a real mobile device.

Run from repository root:

```bash
python3 scripts/qa/biodigital_webgl_audit.py
python3 -m unittest discover -s tests -v
python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
git diff --check
```
