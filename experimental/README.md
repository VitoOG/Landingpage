# GOLDEN GREENS CROP® — BIO-DIGITAL / A Living Systems Architecture

**Art direction:** PROPOSED / RC1 DRAFT
**Concept:** BIO-DIGITAL SYSTEMS / BIOMIMETIC SYSTEMS ENGINEERING / BIO-DIGITAL ORGANIC FUTURISM
**Date:** December 2026
**Route:** /experimental/
**Status:** experimental digital exhibition / visual prototype
**Indexing:** noindex,follow pending final review

## Core thesis

**Conceptual identity:** BIO-DIGITAL SYSTEMS

**Methodology:** BIOMIMETIC SYSTEMS ENGINEERING

**Visual language:** BIO-DIGITAL ORGANIC FUTURISM

> Nature is not a motif. It is a system of systems. Engineering translates its principles into purposeful technology.

This is an authored digital artwork, not a conventional AgTech landing page. It presents nature as interconnected systems of matter, energy, information, boundaries, feedback and adaptation. Biological structures are scientifically decomposed, abstracted into functions and relationships, and translated into engineering concepts. The exhibition moves through natural systems, scientific decomposition, system abstraction, engineering translation, technological implementation and applied systems.

The canonical design authority is `docs/BIO-DIGITAL-ORGANIC-FUTURISM-DESIGN-BRIEF.md`. The previous Scientific Editorial / Organic Constructivism label describes supporting layout and composition techniques only; it is not the overarching target identity.

## Approved visual identity

- Obsidian — #111619 — spatial ground and primary atmosphere
- Acid Lime — #C7FF72 — biological energy and active states
- Electric Iris — #A4A0FF — computation, intelligence and signal fields
- Mineral — #E7E1D4 — editorial content, diagrams and legibility

Colour is intentionally non-uniform and tied to system meaning. Obsidian establishes spatial depth; Mineral provides physical / technical surfaces; Lime marks biological activity; Iris marks computation and information. Gold is reserved for the Golden Thread research case. The visual language must not collapse into generic green AgTech or cyberpunk.

Typography uses Cormorant Garamond for display, Manrope for reading and IBM Plex Mono for technical annotations. The shared display face is selected for Latin and Cyrillic coverage.

## Eight-scene narrative

| Scene | Engineering / communication function |
|---|---|
| 00 — Origin | Golden Greens Crop: cyber-physical systems, engineering and applied R&D |
| 01 — Philosophy | Physical-process analysis, system boundaries, constraints and interface definition |
| 02 — Biology | Controlled-environment biology, root-zone processes and organism/environment exchange |
| 03 — Engineering | CPS reference architecture: sensing, validation, deterministic control, safety and actuation |
| 04 — Intelligence | ERICA OS, local-first computation and the advisory authority boundary for AI |
| 05 — Integration | Hardware, firmware, OT, Linux/Edge, networks, data and subsystem failure behaviour |
| 06 — Research | Applied R&D atlas, maturity states and the colloidal-gold / plant-interface hypothesis |
| 07 — Contact | Engineering collaboration and project scoping |

The scenes deliberately alternate in composition and tonal treatment. They are not repeated cards. Their visual identity must come from system morphology, topology, material and energy flows, cross-scale relationships and engineering translation.

## Living Matrix

- Existing custom WebGL fragment shader and ray marcher retained; no rendering engine migration.
- Chapter-specific SDF forms now distinguish origin, philosophy, biology, engineering, intelligence, integration, research and contact.
- Scene-specific material palette remains keyed to the active exhibition scene.
- Pointer input influences the visual field; document progress controls the camera dolly and depth reticle.
- Scroll-driven active-scene state, progress indicator and backward camera travel through a repeating SDF tunnel.
- Motion pause control and prefers-reduced-motion support.
- Rendering resolution is scaled down for mobile / GPU load.
- If WebGL is unavailable or the context is lost, a dedicated static matrix SVG, CSS atmosphere, semantic chapter content and authored SVG scene artwork remain visible.
- WebGL context loss/restoration is handled; the render loop is capped to 45 fps desktop / 30 fps mobile.
- Biology hotspots are laid out in document flow so the explanation panel cannot overlap or block their controls.

This is a custom WebGL proof of concept, not a Three.js scene.

## Infinite Depth travel layer

**Implementation:** scroll-driven camera retreat in the existing WebGL fragment shader. This is a continuous spatial layer behind the eight semantic HTML chapters, not eight separate scene files and not a video background.

- Native document scrolling remains in control. Normalised document progress is mapped to a camera translation along the negative Z axis.
- The SDF scene includes a repeated transverse ring field and longitudinal ribs. The central corridor remains open so the chapter-specific subject stays visible.
- The travel layer uses the existing single WebGL context, shader program, render scheduler and scene observer. No Three.js, GSAP or other runtime dependency is introduced.
- A restrained CSS reticle adds a second depth cue. It is driven by the same normalised progress value.
- Pause and reduced-motion preferences freeze camera travel. The static WebGL scene, semantic chapter content and SVG fallback remain available.
- Camera travel is deliberately bounded. The shader ray range is extended to preserve the central subject during the retreat.

The current mapping is a visual composition parameter, not a physical distance model: cameraZ = -4.7 - 8.6 × progress, where progress is clamped to [0, 1]. Geometry and palette are conceptual / authored visual material, not measured system data.

## Authored graphic material

- Botanical / rhizosphere vector illustration.
- Exploded cyber-physical system blueprint.
- Computational neural field illustration.
- Physical-to-digital integration river.
- Colloidal gold and root interface artwork.
- Origin matrix, philosophy structural linework and contact emblem.
- Dedicated static Living Matrix poster SVG used when WebGL is unavailable.
- Five interactive diagram sets: root interface, CPS architecture, AI authority, integration flow and research atlas.

These illustrations are conceptual visualizations, not measured datasets or photographs of deployed systems.

## Research content boundary

The colloidal-gold concept is a research hypothesis, not a validated plant-based recovery process. The page distinguishes root-surface adsorption / mucilage trapping, particle internalisation, and ionic gold uptake followed by possible in-plant nanoparticle formation. No yield, process viability or commercial recovery claim is made.

## Golden Thread integration

The colloidal-gold narrative is integrated into chapter 06 — RESEARCH of this single exhibition. The chapter contains a conceptual material sequence (gold droplet → dispersed particles → root interface), three separately described possible material fates, and four selected research references. The former /experimental/concept-03/ address is retained as a noindex compatibility redirect to /experimental/#research; it is not a second exhibition.

## Technical implementation

- Static HTML, CSS and vanilla JavaScript; no framework or dependency migration.
- Custom WebGL shader; no Three.js / GSAP dependency in this iteration.
- Reuses the canonical brand mark and shared site assets.
- Independent /experimental/ route.
- EN / RU language switch.
- Responsive desktop and mobile layouts with distinct chapter compositions.
- Keyboard-operable diagram controls with bilingual details for biology, engineering, intelligence, integration and research.
- Explicit AI authority chain: AI → Validation → Deterministic Controller → Safety → Actuator.
- Accessible navigation labels, pause control and reduced-motion handling.

## Not yet implemented / not yet verified

- True 3D CAD and digital-twin model viewers.
- Real sensor telemetry or live data; diagrams are reference architecture, not live system state.
- Browser screenshot / interaction QA: automated Playwright run 48794889161 PASS (24 screenshots, 0 browser errors, 0 axe violations; axe incomplete checks still need human review). This audit records the current implementation and does not prove conformity to the newly adopted Bio-Digital Organic Futurism target.
- Cross-device GPU profiling and measured Core Web Vitals.
- Manual WCAG 2.2 AA verification with screen reader, focus-order review and the remaining axe-incomplete checks.
- Scene-by-scene visual gap audit against Bio-Digital Organic Futurism, Reference Benchmark and new ORIGIN quality approval.

Do not describe these as implemented until verified.
