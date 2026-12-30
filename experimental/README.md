# BIO-DIGITAL — The Architecture of Life

Design language: **BIO-DIGITAL ORGANIC FUTURISM**. The experience treats nature as a system of systems and translates scientific decomposition into spatial engineering imagery.

Phase: 02 / seven thematic zones inside one continuous tunnel
Route: `/experimental/`
Renderer: custom WebGL 2 fragment raymarcher
Camera control: scroll target with time-based camera damping; deterministic, reversible and reduced-motion aware

Camera distance invariant: `cameraZ(p) = D * p`, with `D = 1360` and `p` representing the interpolated camera progress. Scroll establishes the target progress; the render loop approaches it smoothly, and the camera returns to the same world coordinate when settled.
World content: seven perspective-projected editorial compositions anchored at fixed world-space stations
Scroll navigation: seven full-height chapter intervals with native proximity alignment
Composition: the frame, masthead, title, copy, vector diagram, metadata, timeline and footer assemble in ordered layers; reduced-motion removes their transitions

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

The world now uses semantic zoom rather than palette-only chapter changes. Each domain interpolates its own tunnel radius, signed-distance surface relief and detail frequency along world-space Z. Molecular nodes and bonds, wavefronts, vascular fibres, mathematical grids, circuit traces, moire lattices and orbital bands alter the actual raymarched shell. Adjacent domain profiles blend continuously, and every shape is derived from world Z so forward and reverse travel are deterministic. A persistent golden filament links the seven visual domains. Text is composed as open typography, not as bordered cards. The large chapter index and title establish hierarchy; short prose fragments, topic terms, the vector figure and the final chronology occupy one unboxed editorial field. Each sentence is a separate reveal fragment. As the world-space anchor enters the focal band, the chapter frame resolves first, then its masthead, title, copy and diagram, followed by metadata and closing details. SVG geometry draws from measured path lengths. The result is a composition assembled from its constituent layers, not a prebuilt card fading into view.

The document track is seven viewport-heights tall, with seven equal chapter intervals. Scroll alignment uses native proximity snapping rather than mandatory stops, so normal wheel, touch and trackpad input remains continuous instead of being forced into abrupt jumps. The camera traverses the same continuous world path from Z=0 to Z=1360 across those intervals. Each panel anchor is aligned to the focal plane at its corresponding chapter position, including COSMOS at the end of the journey.

Scroll input updates a target progress. The camera follows it with time-based exponential damping. The same smoothed progress drives the chapter state and travel telemetry. Camera interpolation and world-panel projection update on each display refresh; only the expensive fragment-shader draw is throttled to the device's render budget. Reverse scrolling retraces the same path. Reduced-motion mode removes interpolation and freezes ambient shader time while preserving manual navigation.

## Reliability and limitations

- No external rendering framework, model, font, or image is required for the world itself.
- WebGL 2 compile/link and context loss handling remain explicit.
- Renderer frame cadence is adaptive: 24 FPS / 16 raymarch steps / 180k pixels for software or automated rendering, 45 FPS / 42 steps / 1.1M pixels for integrated GPUs, and 60 FPS / 64 steps / 1.8M pixels for discrete or unknown hardware.
- Chapter content remains DOM-based and accessible, projected from world coordinates rather than fixed as conventional page cards.
- Root scrolling uses seven proximity-aligned chapter intervals. Keyboard, touch, wheel and trackpad input retain continuous native scroll behavior.
- Each chapter assembles in sequence when its world-space anchor enters the camera focus envelope. Reduced-motion mode keeps the content readable while removing the animated transitions.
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

## Semantic zoom profile

The sequence is continuous but intentionally finite: seven semantic stations are connected by one world-space camera path. "Infinite scale" describes the nested-scale concept, not an unbounded navigation range. The tunnel cross-section opens and contracts between stations while its SDF relief and motif frequency change from molecular structures through wave, cell, geometric and semiconductor patterns to abstract lattices and orbital forms. The golden ratio guides the editorial panel composition only; it is not asserted as a universal natural law.

The panel focus model uses camera-to-anchor depth. Panels are legible near the focal band and fade outside it, then hide beyond the forward visibility envelope. The panel state is reversible because its position, scale, opacity and focus state are pure functions of the current camera and fixed world anchor.

## Editorial interaction

Each world-space panel is intentionally unboxed. The hierarchy is typographic: a small chapter index, a large title, a short thesis, progressive sentence fragments, an open vector figure and a compact subject index. Text fragments are separate DOM paragraphs so they can be animated independently without splitting words into expensive per-character nodes.

The focus state is a deterministic function of camera-to-anchor depth. Entering focus activates a layered assembly: a fine frame line draws in, structural regions settle into place, text fragments resolve, and the vector diagram traces its geometry. Leaving focus reverses the presentation and removes the panel from the accessibility tree until it is readable again. Native proximity alignment provides seven chapter intervals without locking the user to each stop. The renderer still receives the continuous scroll target, so the 3D camera does not jump between scenes.
