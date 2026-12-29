# INFINITE DEPTH — DESIGN & IMPLEMENTATION RECORD

**Date:** 2026-12-29
**Route:** /experimental/
**Branch:** feat/experimental-origin-depth-benchmark
**Status:** ORIGIN DEPTH BENCHMARK IN DEVELOPMENT / VISUAL ACCEPTANCE PENDING
**Design authority:** BIO-DIGITAL ORGANIC FUTURISM

## 1. Intent

The route remains one semantic eight-chapter exhibition. The spatial layer is a continuous visual thread, not eight unrelated hero images. Native document scrolling controls a backward camera retreat through a repeating biological / engineered corridor.

The intended perception is a change of scale and distance: the active subject recedes, repeated tunnel structures establish depth, and the chapter observer changes the scene morphology and palette. HTML remains responsible for all important content, controls, navigation and evidence labels.

## 2. Reference benchmark

Reviewed 2026-12-29. References were used to study interaction and rendering principles, not to reproduce layouts or assets.

| Reference | Technique studied | Adaptation | Originality boundary |
|---|---|---|---|
| [MDN — Scroll-driven animation timelines](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations/Timelines) | Scroll progress as a deterministic input to visual state; avoid scroll hijacking | Native document progress is sampled by the existing passive scroll listener and supplied to the WebGL uniform; CSS uses the same progress for a small compositor-friendly reticle | No dependence on an experimental scroll timeline for the central WebGL camera |
| [Codrops — Letting the Creative Process Shape a WebGL Portfolio](https://tympanus.net/codrops/2025/11/27/letting-the-creative-process-shape-a-webgl-portfolio/) | A single shared WebGL layer and motion tied to scroll state | Preserve the current single canvas / one render scheduler; add camera travel to the existing shader | No copied artwork, source code, type treatment or project layout |
| [Codrops — Crafting Scroll Based Animations in Three.js](https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/) | Camera translation and pointer depth cues linked to ordinary page scrolling | Apply the camera-dolly principle using the existing GLSL SDF ray marcher | No Three.js, GSAP, scroll replacement library or copied scene construction |

## 3. Spatial model

Normalised page progress is:

`p = clamp(scrollY / (scrollHeight - viewportHeight), 0, 1)`

Camera retreat:

`cameraZ = -4.7 - 12.0p`

Tunnel radius:

`radius = 1.56 + 0.12p + 0.04 sin(scene × 0.72)`

The tunnel is made from two repeated SDF features:
- transverse rings repeated along Z with a 1.95 world-unit period;
- twelve longitudinal ribs on the inner cylindrical boundary.

The central corridor remains open. The Origin subject now uses two smooth-unioned cotyledon masses, an embryonic axis, radicle, paired plumule branches and a seam detail. The three visual planes are the ray-marched tunnel (background), chapter-specific SDF forms and seed artwork (midground), and HTML/SVG labels and controls (foreground). The camera mapping is a visual composition parameter, not a physical distance model.

Scene identity is still selected discretely by the chapter IntersectionObserver. Smooth geometry/material morphing between chapters remains a separate follow-up after the Origin benchmark is accepted; this implementation must not be described as having that capability yet.

## 4. Runtime and accessibility contract

- One existing WebGL canvas, shader program and render scheduler.
- No new runtime dependency.
- Native scrolling and browser history remain intact.
- Existing scene IntersectionObserver remains responsible for chapter identity.
- Existing desktop/mobile render budgets remain 45 / 30 fps.
- Scroll progress is clamped before use.
- Pause and prefers-reduced-motion freeze camera movement and the CSS reticle.
- The HTML chapters, SVG scene art, navigation and diagrams remain available without WebGL.
- The WebGL canvas is the primary spatial layer; CSS rings remain a restrained depth reticle rather than a substitute tunnel.
- Existing WebGL context-loss and restoration handling remains in place.

## 5. Content integrity

The Origin scene now explains the company scope directly: cyber-physical systems, controlled-environment agriculture, embedded control, OT and Linux/Edge infrastructure.

The chapter copy distinguishes:
- physical process analysis and system modelling;
- biological system context and root-zone interfaces;
- CPS reference architecture and safety boundaries;
- ERICA OS as an evolving local-first software architecture;
- hardware / firmware / OT / Linux-Edge / data integration;
- research questions, hypotheses and evidence maturity.

Conceptual diagrams are not telemetry or deployed equipment. ERICA OS is not described as a completed product. The colloidal-gold case remains a research hypothesis, not a validated recovery process. AI remains advisory and has no direct safety-critical actuator authority.

## 6. Acceptance still required

This document records implementation intent and source changes. It does not claim that visual acceptance or WCAG conformance has already passed.

Required release checks:
1. Browser screenshots at desktop, tablet and narrow mobile widths, with separate visual acceptance of the Origin benchmark.
2. WebGL shader compile, context-loss and restoration tests.
3. Scroll travel at top, middle and bottom, including reverse scrolling.
4. Pause and reduced-motion checks.
5. Existing diagram, language-switch and Golden Thread interaction checks.
6. No horizontal overflow and no blocking axe findings.
7. Manual visual review of scene hierarchy, contrast, reticle density and camera readability.
