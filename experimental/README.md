# BIO-DIGITAL: Eight Disciplines, One Living System

Design language: **BIO-DIGITAL ORGANIC FUTURISM**.

BIO-DIGITAL is an immersive editorial journey through the foundations, methods and instruments used to understand living and engineered systems. It is not a sequence of unrelated subject cards. It is one connected argument, revealed as the camera travels through a continuous WebGL world.

## Narrative architecture

The sequence moves from physical existence toward systems understanding:

1. **Chemistry: the grammar of matter.** Atomic and molecular structure, inorganic and organic chemistry, biochemistry, electrochemistry, solution chemistry, pH, electrical conductivity and nutrient formulation. The story begins with composition, bonds and the material conditions of life.
2. **Physics: the conditions of change.** Mechanics, thermodynamics, heat transfer, optics, photonics, electromagnetism, fluid mechanics and aerodynamics. Matter moves, exchanges energy and responds to fields. Light, water, heat and air become measurable parts of a growing environment.
3. **Biology: when matter becomes life.** Cell biology, microbiology, plant physiology, photosynthesis, metabolism, transpiration, root-zone relations, ecology and crop steering. The plant is treated as a living organism, not as a passive machine.
4. **Mathematics: the language of relation.** Algebra, geometry, calculus, linear algebra, statistics, probability, numerical methods, optimisation and system modelling. Mathematics makes relationships measurable while keeping models distinct from reality.
5. **Cybernetics: the art of regulation.** Control theory, feedback, state machines, system identification, signal and information theory, observability and resilience. A system senses, validates, estimates state, responds within defined limits and measures the result.
6. **Technology: thought made tangible.** Electronics, semiconductors, embedded systems, firmware, sensors, actuators, Linux, edge computing, networks, OT/IT integration, Industrial IoT, software, data and applied AI. Technology provides the interfaces through which models and decisions meet physical processes.
7. **Metaphysics: the question beneath the model.** Ontology, epistemology, identity, boundaries, causality, time, emergence, relation, knowledge and meaning. This is the philosophical lens of the journey, not a substitute for scientific method or an empirical engineering discipline.
8. **Cosmos: the architecture of interdependence.** Nested scales, living environments, resource cycles, knowledge, people and engineered systems. The disciplines converge without losing their individual boundaries.

The progression is intentional: matter has properties; physical laws describe its behaviour; living systems emerge through organised processes; mathematics makes relations legible; cybernetics explains regulation through feedback; technology creates physical and digital interfaces; metaphysics asks what makes a whole coherent; the cosmos widens the view to interdependence across scale.

## The Golden Greens Crop story

The final chapter connects this intellectual journey to an applied engineering practice.

Golden Greens Crop is the company and applied CEA/AgTech domain. Its work concerns controlled growing environments and the integration of biological processes with sensing, embedded hardware, firmware, deterministic control, safety boundaries, Linux and edge infrastructure, networks, data and intelligent tools.

The engineering method begins with the physical process. Sensors acquire signals. Measurements are validated. System state is established. Deterministic controllers execute bounded logic. Independent safety mechanisms retain authority over actuation. The system observes the result and closes the feedback loop. AI and other non-deterministic intelligence can analyse, model and recommend, but do not directly control physical actuators.

The historical thread is kept explicit:
- 2018: smart-greenhouse research began.
- 2020: independent systems R&D began.
- 31 July 2026: SIA Golden Greens Crop was established in Latvia.

ERICA OS and Algorithmic Seed are shown as separate research directions in the wider intelligence and systems practice. They are not represented as products of the company or as production-ready deployments.

No commissioned production greenhouse, validated full cultivation cycle, certification, manufacturing status or commercial deployment is claimed.

## Visual and typographic direction

The visual language follows the Golden Greens identity: a dark mineral field, restrained chlorophyll green and gold as the continuous visual thread.

Typography uses the same family as the main site:
- **Cormorant Garamond** for discipline titles and literary opening lines.
- **Manrope** for explanatory prose and readable long-form copy.
- **IBM Plex Mono** for subdomain taxonomies, coordinates and technical annotations.

Each chapter opens with a short literary statement, then unfolds into a substantive explanation and a compact taxonomy of its subdomains. The opening line is intentionally expressive. The explanatory copy remains technically grounded. The SVG figure is a conceptual illustration, not live measurement data.

The frame, masthead, title, prose, vector figure, subdomain index and chronology assemble progressively while the camera approaches each world-space panel. Structural layers and individual text fragments are released at separate depth thresholds across the 420-to-230 world-unit approach band. SVG paths draw in after the figure enters the composition. The reveal reverses with camera travel instead of replaying as a fixed timer sequence.

## Spatial and interaction model

- Renderer: custom **WebGL 2 fragment raymarcher** over one continuous procedural signed-distance world.
- Eight semantic stations are placed along one reversible camera path from Z=0 to Z=1360.
- Camera distance invariant: `cameraZ(p) = D * p`, where `D = 1360` and `p` is the interpolated scroll progress.
- The document contains eight equal chapter intervals. Native wheel, trackpad and touch scrolling remain free of scroll snapping and forced chapter stops.
- A critically damped second-order camera spring follows native scroll input without first-order snapping or overshoot. Camera interpolation and depth-based panel assembly update on each display refresh. Only the expensive fragment-shader draw is throttled to the device render budget.
- Tunnel radius, semantic relief, motif frequency and colour interpolate across the eight stations. All chapter geometry is derived from world-space position so reverse travel restores the same scene.
- The world-space text panels are projected from fixed anchors. Their position, scale, visibility and focus state are deterministic functions of the camera and anchor.
- Reduced-motion mode preserves navigation and readable content while suppressing decorative transitions and ambient shader time.
- WebGL 2 compilation, context loss and renderer fallback remain explicit.

## Verification

Run from the repository root:

```bash
python3 scripts/qa/biodigital_webgl_audit.py
python3 -m unittest discover -s tests -v
python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
git diff --check
```

The Chromium audit checks all eight chapter stations on desktop, tablet and mobile, including camera reversibility, focus state, completed editorial assembly, horizontal overflow, reduced-motion behaviour and the no-WebGL fallback.

The audit uses Chromium with SwiftShader. It validates rendering and interaction logic but does not certify performance on every physical GPU. Final visual acceptance should also be performed in the target desktop browser and on a real mobile device.
