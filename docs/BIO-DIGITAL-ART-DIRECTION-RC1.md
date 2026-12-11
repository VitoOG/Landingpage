# BIO-DIGITAL — ART DIRECTION & STORYBOARD / RC1

**Version:** 1.0
**Date:** 2026-12-11
**Status:** PROPOSED ART DIRECTION / IMPLEMENTATION CONTRACT
**Target route:** /experimental/
**Baseline:** main@1c0a9b6c935f242e442b1f07ef74475b590b757b

## 1. Artistic thesis

**BIO-DIGITAL SYSTEMS / BIOMIMETIC SYSTEMS ENGINEERING / BIO-DIGITAL ORGANIC FUTURISM**

> Nature is not a motif. It is a system of systems. Engineering translates its principles into purposeful technology.

**Primary design authority:** `docs/BIO-DIGITAL-ORGANIC-FUTURISM-DESIGN-BRIEF.md`.

The project's three identity levels are distinct:
- **BIO-DIGITAL SYSTEMS** — conceptual identity.
- **BIOMIMETIC SYSTEMS ENGINEERING** — decomposition, abstraction, modelling and engineering translation methodology.
- **BIO-DIGITAL ORGANIC FUTURISM** — visual and interactive language.

The former *Scientific Editorial / Organic Constructivism* label describes supporting composition techniques only. It is not the target identity. Editorial hierarchy, drafting grids, asymmetry and disciplined geometry may be used where they strengthen the Bio-Digital Organic Futurism concept.

The exhibition must make natural systems legible as structures, boundaries, flows, material and energy exchanges, information, feedback and adaptation across scales. Organic shapes must have semantic meaning; a plant silhouette, particle cloud or network graphic is not sufficient by itself.

The narrative translation is: Natural Systems → Scientific Decomposition → System Abstraction → Engineering Translation → Technological Implementation → Applied Systems.

Art direction governs composition first. Technology is selected only after the scene's visual and informational purpose is clear. The persistent WebGL layer is a visual spine, not the content of every chapter. Each chapter must have its own authored focal object, typographic hierarchy, light condition, composition and interaction model. Motion is justified only when it explains a transformation, relation, state or passage through the narrative.

## 2. Visual grammar

### 2.1 Palette

Preserve the approved anchors exactly:

| Token | Value | Role |
|---|---|---|
| Obsidian | #111619 | Deep spatial ground |
| Acid Lime | #C7FF72 | Living systems, active state, biological signal |
| Electric Iris | #A4A0FF | Computation, model, analytical layer |
| Mineral | #E7E1D4 | Editorial paper, diagrams, engineering drawings |
| Muted | #9BA39E | Secondary labels and annotation |

Add controlled material shades:

| Proposed token | Value | Role |
|---|---|---|
| Botanical | #1B3026 | Deep plant / rhizosphere scene |
| Botanical Light | #385441 | Root / tissue separation |
| Olive | #78845A | Biological secondary accent |
| Gold | #D6B16C | Colloidal-gold research only |
| Gold Light | #F0D8A0 | Specular edge / emphasis |
| Mineral Shadow | #CFC8BA | Fine drafting rules / secondary paper tone |
| Ink | #151A19 | Text on Mineral |

Gold must not become a universal brand highlight. Reserve it for the research chapter and selected transitions. Lime signals biology; Iris signals computation; Mineral signals engineering/editorial surfaces.

### 2.2 Typography

**Selected shared system**
- Display / editorial: Cormorant Garamond — one family for English and Russian display typography.
- Reading / interface: Manrope — preserves the main-site reading voice.
- Technical / indices: IBM Plex Mono — replaces DM Mono for technical annotation where Cyrillic may appear.

**Rejected as the shared display family:** Instrument Serif. Its published language-support list covers Latin-script languages and does not list Cyrillic. It may be visually attractive in an English-only project, but it does not satisfy this bilingual site contract.

**Glyph verification**
1. Request latin, latin-ext, cyrillic and cyrillic-ext subsets where offered by the font service.
2. Keep font fallbacks explicit but do not treat fallback rendering as a pass.
3. Test: BIO-DIGITAL / Living Systems Architecture, Живая система — инженерная архитектура, ĀČĒĢĪĶĻŅŠŪŽ.
4. Browser test must confirm expected faces are loaded and the test strings render without missing-glyph boxes.
5. The main-site and exhibition display token must point to the same family.

### 2.3 Composition rules

Use the following scene formats deliberately; do not make all scenes use the same grid. These are execution formats serving the Bio-Digital Organic Futurism concept, not the concept itself:

- Full-screen editorial: chapter 00.
- Typographic spread: chapter 01.
- Scientific illustration with annotations: chapter 02.
- Light blueprint / exploded architecture: chapter 03.
- Computational field / authority graph: chapter 04.
- Interactive systems map: chapter 05.
- Research atlas with maturity labels: chapter 06.
- Minimal closing composition: chapter 07.

The recurring elements are limited to navigation, chapter index, progress, language, motion control and the visual-spine layer. The focal composition changes.

### 2.4 Surface and lighting

- Obsidian uses deep non-uniform lighting and restrained grain, not blurred glass cards.
- Mineral is a real tonal reversal: dark ink, drafting lines, sparse Iris details.
- Botanical scenes have depth through layered root/tissue forms, not stock greenhouse photos.
- Scientific diagrams use scale, legend, annotations and explicit figure status.
- Use asymmetry, cropped forms, variable density and quiet negative space.
- Avoid uniform radii, repeated floating cards, generic gradient blobs and decorative pseudo-data.

## 3. Eight-chapter storyboard

### 00 — ORIGIN / Emergence

**Narrative:** The company identity emerges from a field of physical, biological and computational relationships.

**Composition:** Full-screen Obsidian. A large editorial wordmark occupies the left third; a sculptural generative object occupies the right. Foreground: a fine coordinate / index layer. Middle: the object. Background: slow atmospheric parallax.

**Visual asset:** The existing ray-marched form may be retained after shader audit, with a designed static poster fallback. No new rendering engine is required at this stage.

**Motion:** Object settles into view; restrained pointer parallax; scroll reveals a new light plane and moves the visual spine rather than forcing a pinned page.

**Interaction:** ENTER THE SYSTEM anchor link. Chapter navigation remains usable with keyboard.

**Acceptance:** Clear focal point, recognizable identity, no dependence on autoplay or audio.

### 01 — PHILOSOPHY / Living architecture

**Narrative:** Nature is not a decorative background; it is a network of constraints, exchanges and feedback.

**Composition:** Mineral editorial spread. One oversized serif phrase spans the page; a narrow secondary column provides the thesis. Three principles are set as typographic propositions, not cards:
1. Matter has boundaries.
2. Processes exchange energy and information.
3. Feedback changes system state.

**Visual asset:** A minimal continuous line / three-part structural drawing. The graphic is a conceptual model, labelled as such.

**Motion:** Principles resolve sequentially as the section enters; no large spatial camera movement.

**Interaction:** Each proposition can be focused to reveal its short explanation; the full text remains visible in document order.

**Acceptance:** The chapter reads as a designed magazine spread even when all motion is disabled.

### 02 — BIOLOGY / Living interface

**Narrative:** The organism is an interface between light, water, gases, mineral ions, microorganisms and time.

**Composition:** Botanical-dark scene with a large root cross-section. The root artwork is the focal point, cropped by the viewport; text sits in an asymmetric narrow column.

**Visual asset:** Original SVG plate with root cap, meristematic region, elongation zone, epidermis/root hairs and rhizosphere. Use schematics only where tissue detail is not actual microscopy.

**Interaction:** Semantic hotspots for root cap, epidermis/root hairs, root exudates and rhizosphere. Each hotspot is a real button or equivalent accessible control, with aria-expanded, visible focus and a linked explanatory panel. Keyboard and touch must work. Do not make the user hover to discover content.

**Scientific status:** Label the drawing SCHEMATIC / NOT TO SCALE. If actual microscopy is introduced later, identify organism/species, source, scale and licence.

**Motion:** Root branches trace on entry; low-amplitude parallax across 2–3 layers. Reduced motion shows the complete static plate and annotations.

**Acceptance:** All annotations are available without animation and without a pointer device.

### 03 — ENGINEERING / Make complexity legible

**Narrative:** A physical process becomes an engineered system when boundaries, interfaces, states and failure modes are explicit.

**Composition:** Mineral drafting table. Blueprint-like background grid; exploded assembly occupies the wide right side; editorial heading and design note form the left column. Technical details are dark ink, not low-contrast decoration.

**Visual asset:** An original vector reference architecture showing physical domain, sensors, signal conditioning / validation, edge controller, communication, interlocks and actuator boundary. Show connectors and interface labels. Do not depict unverified deployed equipment.

**Diagram status:** REFERENCE ARCHITECTURE / DESIGN MODEL unless each component is backed by a verified implementation record.

**Motion:** Connection lines draw in sequence; layers separate on scroll to expose interfaces. No fake live telemetry.

**Interaction:** Components can be selected to reveal interface, input/output and failure boundary. Use real semantic controls.

**Acceptance:** An engineer can understand the information flow and distinguish design intent from implementation.

### 04 — INTELLIGENCE / Authority and evidence

**Narrative:** Intelligence can interpret, compare and recommend. It is not granted direct authority over safety-critical actuators.

**Composition:** Deep Obsidian with Electric Iris computational field, but an explicit central authority path. A large typographic statement contrasts with a precise node graph.

**Required visual contract:**

AI → Validation → Deterministic Controller → Safety → Actuator

**Visual asset:** A graph in which AI is visually outside the deterministic control chain until validated output enters the controller's permitted interface. Safety is a separate boundary, not a decorative final node.

**Motion:** Data/prediction signals travel toward validation; the deterministic path is visually distinct. Any rejection branch returns to a safe/no-actuation state.

**Interaction:** Selecting a node displays its authority, permitted inputs, outputs and failure behaviour. The complete chain remains available as text.

**Acceptance:** No scene, caption or animation implies AI directly commands a safety-critical actuator.

### 05 — INTEGRATION / A system of boundaries

**Narrative:** Reliability is created at the interfaces and feedback paths connecting physical and digital components.

**Composition:** Wide cinematic landscape. One continuous left-to-right river of interfaces curves through the page, with a compact legend. The composition is not a repeated vertical list.

**Required path:**

Physical → Sensors → Validation → State → Control → Safety → Actuation → Feedback

**Visual asset:** One authored system map with explicit directions, named signals and feedback. Keep the distinction between physical energy flow and information flow visible.

**Interaction:** Nodes are keyboard-operable. Selecting a node highlights adjacent interfaces and updates a detail panel. No color-only state cue; use line style, label and shape as well.

**Motion:** Signal traces animate along the directed path; no random particles masquerading as data.

**Acceptance:** The selected node, connected boundaries and explanatory content remain synchronized; static mode preserves the entire path.

### 06 — RESEARCH / An atlas of work

**Narrative:** Independent R&D is a progression of hypotheses, architecture, prototypes, tests and evidence. Maturity is stated, not implied.

**Composition:** Mineral research atlas. Large chapter heading, numbered index, thin rules, specimen-like panels and a compact technical ledger. Do not use equal floating cards.

**Content lanes:**
- CEA / controlled-environment biological systems — architecture and subsystem development; no assertion of greenhouse ownership or operating deployment.
- ERICA OS — local-first / edge intelligence architecture; status must be tied to the current repository evidence.
- Golden Greens Spatial Product System — browser demonstration; not proof of physical manufacture or deployment.
- Sovereign Engineering Platform — architecture and evidence-contract development; not a certified product.
- Colloidal-gold / plant interface — research hypothesis; no validated recovery process claimed.

**Maturity model:** CONCEPT → DESIGN → PROTOTYPE → VERIFIED. A status is only assigned from current, inspectable evidence. If unclear, write UNVERIFIED rather than guessing.

**Interaction:** Selecting a project changes the atlas view and exposes status, evidence, limitations and a repository/document link where one exists. The same information remains available in a non-interactive list.

**Acceptance:** No production, field deployment, certification, yield or measured-performance claim is made without evidence.

### 07 — CONTACT / Continuation

**Narrative:** The exhibition ends; a real engineering conversation begins.

**Composition:** Quiet Mineral or near-Obsidian close with very large Cormorant typography, a compact contact block and one primary CTA. Let the final space breathe.

**Content:** Contact email / professional links / return to main site.

**Motion:** One restrained exit transition; no animated background required.

**Acceptance:** CTA is clear, keyboard accessible and functional. The main-site return link is always available.

## 4. Motion and interaction contract

### 4.1 Motion layers

- Background / atmosphere: very low-amplitude movement, slow cycle.
- Main subject: one purposeful transition per chapter.
- Foreground annotation: stable; no constant motion behind body text.
- Typography: reveal or clipping only where it supports reading order.
- Pointer: capped offset, only when (hover: hover) and (pointer: fine).

### 4.2 Scroll

- Preserve native scroll and browser history.
- Use IntersectionObserver to select the active chapter.
- Use CSS transforms / opacity or a controlled animation loop for scene transitions.
- Do not hijack wheel/touch input.
- Do not require a fixed/pinned canvas for reading.
- Avoid long scroll-jacking timelines which make mobile navigation or reduced-motion difficult.

### 4.3 Render loop / WebGL lifecycle

- Audit the existing fragment shader before changing it.
- Reuse the current WebGL context and program unless measurable limitations justify a new engine.
- One scheduler owns rendering; do not create one loop per chapter.
- Render only when visible, when a scene changes, or while motion is enabled.
- Add a configurable target frame budget (desktop/mobile); do not assume full refresh-rate rendering is necessary.
- Keep a static scene poster and authored SVG visible when WebGL is unavailable.
- Handle webglcontextlost by stopping the loop and exposing static fallback.
- Handle webglcontextrestored by rebuilding resources and restoring current scene state.
- Catch shader/program errors without hiding semantic content.
- Cap canvas resolution and monitor pixel ratio; use lower quality on mobile.
- Keep all chapter text and annotations in the DOM.

### 4.4 Reduced motion and pause

- prefers-reduced-motion: reduce disables non-essential continuous movement and long transforms.
- A pause control halts the animation loop and CSS animation; content remains visible.
- A static render is deterministic and shows the active scene.
- No audio auto-play.

## 5. Responsive composition contract

The mobile layout is a re-composition, not a scaled desktop artboard.

| Range | Composition change |
|---|---|
| 1920 / 1440 | Full art direction; wide whitespace; layered scene; large display type |
| 1366 | Preserve focal art, shorten secondary labels; no collision with nav |
| 1024 / 768 | Reduce simultaneous layers; move annotation panel below/alongside focal art |
| 390 / 360 | Single focal column, mobile-specific SVG framing, touch targets >= 44 CSS px |
| 320 | Hide only non-essential ornament; preserve titles, chapter navigation, core diagrams, labels and CTAs |

Test exact target viewports: 1920×1080, 1440×900, 1366×768, 768×1024, 390×844, 360×800, 320×640.

## 6. Accessibility contract

- Semantic section landmarks and one h1.
- Skip link and keyboard-operable chapter navigation.
- Hotspots are buttons with clear names, states and focus indication.
- SVGs use title/description or are hidden only when decorative.
- Interactive diagram details have a DOM text equivalent.
- Focus never enters canvas; canvas is aria-hidden.
- Motion pause is keyboard-operable and exposes aria-pressed.
- Do not encode meaning in color alone.
- Verify contrast for all text and active/inactive annotation states.
- Test zoom/reflow, keyboard-only, reduced motion and screen-reader labels.

WCAG 2.2 AA is a target until manual and automated verification are complete.

## 7. Token architecture

Use an isolated experimental/tokens.css as the BIO-DIGITAL source of truth. Do not replace root site tokens globally in the first RC1 implementation.

Token groups:
- --bio-color-*: palette / text / lines / surfaces.
- --bio-font-*: display / body / mono.
- --bio-type-*: sizes / line heights / tracking.
- --bio-space-*: spacing scale.
- --bio-layout-*: max widths / gutters / header.
- --bio-motion-*: duration / easing / displacement / frame budget.
- --bio-border-*: widths / opacity / styles.
- --bio-shadow-*: material depth.

No duplicated hardcoded scene colors where a token exists. Scene-specific values are local variables referencing the shared palette.

## 8. Implementation architecture

Preserve static HTML, CSS, vanilla JS, inline or local SVG, WebGL and GitHub Pages.

Recommended separation:
- experimental/tokens.css — art direction tokens.
- experimental/experimental.css — layout and chapter-specific visual composition.
- experimental/experimental.js — language, navigation, chapter state, motion policy.
- experimental/render/ or a small section of experimental.js — one audited WebGL renderer and its lifecycle.
- experimental/illustrations/ — authored SVG plates where inline SVG would obstruct maintenance.
- tests/ — scene, route, semantics and regression contracts.

Do not add a framework or rendering dependency for the sake of novelty. No GSAP/Three.js dependency is required to meet the current brief.

## 9. Definition of done for RC1

RC1 is not accepted based on source compilation alone.

Required:
1. Eight visibly distinct compositions and eight distinct chapter assets.
2. Shared Cormorant Garamond / Manrope typography with verified Latin, Latvian and Cyrillic rendering.
3. Biology hotspots work with keyboard, pointer and touch.
4. Engineering and integration diagrams show real, labelled architecture rather than pseudo-data.
5. AI authority chain is explicit.
6. WebGL lifecycle, fallback and reduced motion are verified.
7. Mobile compositions pass every requested viewport without horizontal overflow.
8. Main-site routes, SEO, JSON-LD, verification file and 33 catalogue offers remain intact.
9. SEO and regression CI pass.
10. Browser screenshot review and accessibility review completed.
11. Lighthouse / Core Web Vitals evidence collected; targets are measured, not declared by source inspection.
12. Release remains isolated until RC1 passes; no experimental noindex change.

## 10. Verification sources for typography selection

- Cormorant Garamond font metadata lists Cyrillic, Cyrillic Extended, Latin and Latin Extended subsets: https://github.com/fontsource/font-files/blob/main/fonts/google/cormorant-garamond/metadata.json
- Manrope's Google Fonts metadata lists Cyrillic and Cyrillic Extended: https://github.com/google/fonts/blob/main/ofl/manrope/METADATA.pb
- IBM states IBM Plex language support includes Cyrillic: https://www.ibm.com/design/language/typography/typeface/
- Instrument Serif's own published language-support list is Latin-script based and does not include Cyrillic: https://github.com/Instrument/instrument-serif#language-support


## 11. Refined art direction — SEED TO COSMOS

This storyboard remains the implementation contract for the single `/experimental/` route. Its visual target is refined by `docs/SEED-TO-COSMOS-MORPHOGENETIC-DESIGN-SYSTEM.md`.

**Art direction:** MORPHOGENETIC NATURALISM × WILD SYSTEMS MINIMALISM, inside BIO-DIGITAL ORGANIC FUTURISM.

The key change is a move away from free-floating abstract forms toward physically and biologically grounded visual structures. Build from the seed as a legible biological object, then reveal progressively larger layers of physical, biochemical, cellular, tissue, organism, ecosystem, engineered and cosmic scale. These are purposeful changes of scale, not claims that one structure literally transforms into another.

### Scene-level visual corrections

- **00 ORIGIN:** replace generic abstract matrix dominance with a designed seed / embryo focal study. Include shell, embryo axis, radicle/plumule direction, construction geometry and a first branching trace. The matrix may remain as a restrained field behind it, not as the principal subject.
- **01 PHILOSOPHY:** express physical order through boundaries, gradients, flows, fields, constraints and energy exchange. Avoid presenting a slogan over unexplained abstract geometry.
- **02 BIOLOGY:** use recognisable seed, root, membrane, cell and tissue anatomy. Build an explicit progression from biochemical interface to cellular and organismal organisation; label diagrams SCHEMATIC and NOT TO SCALE when appropriate.
- **03 ENGINEERING:** show how an observed natural function is decomposed into a principle, system boundary, requirements, interfaces and CPS architecture. The drawing should resemble an authored engineering plate, not a generic exploded tech graphic.
- **04 INTELLIGENCE:** use physical signals, information paths, state, feedback and control boundaries. Preserve the AI → Validation → Deterministic Controller → Safety → Actuator authority contract.
- **05 INTEGRATION:** show actual matter, energy and information exchanges across interfaces. Distinguish flow direction, boundary, source, sink and feedback.
- **06 RESEARCH:** retain Golden Thread as a bounded research case. Use material, dispersion, interface and evidence layers with scientific status labels; gold remains a local research accent, not a global palette.
- **07 CONTACT:** resolve the visual line back toward the seed / origin mark. It must feel like the end of one cycle and the beginning of another, not a generic footer.

### Drawing and motion corrections

- Introduce hand-drawn linework, field-note annotations and irregular natural contours, held within explicit line-weight, density and whitespace hierarchy.
- Use golden-section geometry as a selective compositional guide only; never distort anatomy or claim a universal biological law.
- Replace decorative particles with mechanism-specific visualisation: diffusion, transport, branching, membrane exchange, reaction, feedback or spatial field.
- Let a recurring trace evolve across chapters while clearly separating biological, physical, computational and engineered meanings.
- Keep static and reduced-motion states fully composed. The experience must still read as authored art and a coherent system when all motion is disabled.

**Implementation status:** TARGET REFINED / CODE NOT YET REWORKED / VISUAL ACCEPTANCE NOT YET PERFORMED. ORIGIN remains the first new quality benchmark.
