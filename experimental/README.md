# BIO-DIGITAL — Spatial Mechanics

Phase: 01 / spatial engine + first visual benchmark  
Route: /experimental/  
Status: implementation candidate / visual acceptance pending  
Known-good baseline: a64dffc506d059c735f41a6d317364fecd8f89ae  
Target: one convincing scroll-driven transition, ORIGIN to PHILOSOPHY  
Visual direction: BIO-DIGITAL ORGANIC FUTURISM

## Scope boundary

This phase validates the spatial camera and authored 3D composition. It is intentionally not an eight-chapter exhibition and does not restore chapter cards, explanatory content, translations, diagrams or the Golden Thread research material. Future scene zones remain deferred until ORIGIN is visually accepted.

## Visual thesis

Nature is a system of systems. The first plane is a sculptural seed-emergence study: cotyledons, embryo axis, radicle and controlled orbital geometry. The incoming plane translates that single biological form into a connected system model: matter, energy, information and feedback. These are conceptual visual studies, not scientific microscopy or measured data.

Approved visual anchors:
- Obsidian #070B0E / #111619 as spatial ground.
- Acid Lime #C7FF72 for biological structure and active signal.
- Electric Iris #A4A0FF for system relationships.
- Mineral #E7E1D4 for type and structural annotations.
- Cormorant Garamond display, Manrope interface and IBM Plex Mono technical labels.

## Spatial architecture

- One fixed visual world: the SVG tunnel remains behind the scene planes; it is not replaced.
- Two HTML scene planes: ORIGIN and PHILOSOPHY are direct children of one scene stage with a shared CSS perspective.
- Camera transition: the outgoing plane moves z: 0 to -1800; the incoming plane moves z: -1800 to 0. Both run on the same timeline and overlap for the full scroll interval.
- Perspective: the stage owns perspective; each scene and its depth layers preserve the 3D context. The plane itself is not opacity-faded; its direct visual layers crossfade separately to avoid flattening the scene's sibling depth layers.
- Internal parallax: scene artwork, labels, orbital geometry and light layers occupy explicit positive and negative local Z positions.
- Single progress source: ScrollTrigger scrub:true publishes one normalized progress value. Both CSS 3D planes and the SVG tunnel consume it. No independent scroll listener computes a second camera position.
- Native scroll: the user retains control of scroll direction and speed. There is no Lenis, scroll hijacking, pinning or snap.
- Mobile: the same two-plane model is retained with a tuned perspective and authored object scale.
- Reduced motion / CDN failure: the page falls back to two accessible full-height static compositions in normal document flow. The SVG camera remains stationary.

## Renderer contract

The SVG tunnel keeps its deterministic geometry:
- 40 organic cross-sections, 300 px apart.
- 16 longitudinal rails.
- 4 helical rails.
- 56 deterministic particles.
- Near/far clipping and precomputed 64-point cross-section profiles.
- A bounded animation-frame update only on scroll, resize, page-show, visibility or shared camera-progress events.

For this first transition, camera travel is 1,800 px: six tunnel intervals at 300 px each. There is no continuous render loop.

## Transition model

Let p in [0,1] be normalized ScrollTrigger progress and D=1800 px.

z_out(p) = -D*p  
z_in(p) = -D*(1-p)

At p=0: ORIGIN is at z=0; PHILOSOPHY is at z=-1800.  
At p=0.5: both are at z=-900.  
At p=1: ORIGIN is at z=-1800; PHILOSOPHY is at z=0.

Their visual layers crossfade over the same interval. The SVG tunnel camera moves to D*p, remaining synchronized with the plane transition.

## References reviewed / adapted

- MDN, CSS transforms and 3D space: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Transforms — shared perspective, transform order and DOM-based 3D layers; adapted to one authored scene stage.
- MDN, translateZ(): https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/transform-function/translateZ — positive Z approaches the viewer; negative Z recedes; used for the scene-plane model.
- GSAP, ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ — scrub:true binds the animation playhead directly to native scroll progress; used as the single scene/camera clock.

## Acceptance gates

1. ORIGIN is a composed focal scene, not a generic portal, card or floating gradient.
2. PHILOSOPHY approaches from negative Z and replaces ORIGIN in the same spatial coordinate system.
3. At midpoint, both planes are visible at comparable depth and opacity.
4. The tunnel camera and plane positions remain synchronized at 0%, 50% and 100%.
5. Scene artwork has measurable local depth separation; a flat opacity swap is not accepted.
6. Desktop, tablet and narrow mobile keep the composition without horizontal overflow.
7. Reduced-motion and CDN-failure modes expose both complete scenes in document order.
8. No JS/page errors, no console errors and no critical/serious axe violations.
9. Actual screenshots are reviewed before adding the remaining six scene zones.

Automated browser checks are evidence for mechanics and layout, not artistic acceptance or a WCAG conformance claim.

## Deferred

Only after visual acceptance:
- decide the visual grammar for later spatial zones;
- add scene-specific visual objects at explicit world coordinates;
- connect informational layers to the spatial planes;
- consider additional rendering technologies only if a measured need exists.
