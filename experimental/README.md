# BIO-DIGITAL — Spatial Mechanics

**Phase:** 01 / spatial engine
**Status:** implementation prototype, pending visual acceptance
**Route:** /experimental/
**Content state:** intentionally empty
**Visual direction:** BIO-DIGITAL ORGANIC FUTURISM (unchanged)

## Current objective

Build and validate the spatial movement system before placing any exhibition information inside it.

The page is not currently an eight-chapter exhibition. It is a camera viewport and a continuous tunnel. Do not restore chapter cards, explanatory copy, diagrams, translations, or content-specific animations until the spatial mechanics have passed visual review.

## Spatial architecture

- **Viewport:** one fixed screen-space viewport with an SVG geometry surface.
- **Camera:** one scroll-derived Z coordinate. Normalized scroll progress maps to a 6,400 px camera travel distance.
- **Perspective projection:** each world-space cross-section is projected into the viewport using `scale = focalLength / (focalLength + distanceAhead)`. The camera therefore approaches the same physical cross-sections; it does not scale whole page sections.
- **Cross-sections:** 40 organic SVG contours distributed along Z. First contour: 340 px ahead of the initial camera; interval: 300 px.
- **Longitudinal structure:** 16 continuous rails connect the sequence of projected cross-sections.
- **Helical structure:** 4 independent rails add a secondary twisting depth cue.
- **Depth field:** 56 deterministic particles are distributed through near, middle and far distances and projected by the same camera model.
- **Clipping:** cross-sections behind the camera near plane are removed from the projected view. A far clip bounds the rendered geometry. This prevents objects from crossing the perspective singularity and expanding across the viewport.
- **Scheduler:** scroll, resize, page-show and visibility events request a single animation frame. There is no perpetual render loop.

Each organic cross-section is precomputed as 64 normalized points. On camera updates the engine recalculates only perspective-projected screen coordinates and updates SVG path data for rings, longitudinal rails, helical rails and particles.

## Rendering and performance boundary

The current engine uses SVG path geometry and a deterministic perspective projection. It does not load the previous WebGL ray marcher, legacy chapter scripts, IntersectionObserver reveal effects, GSAP or another animation runtime.

World-space cross-section profiles are precomputed at initialization. Geometry is rebuilt only when viewport dimensions change. Scroll updates perform bounded projection work for 40 cross-sections, 20 continuous rails and 56 particles. The renderer updates only in response to scroll or viewport lifecycle events.

prefers-reduced-motion keeps the camera stationary while retaining the spatial geometry. Mobile viewports use the same normalized model without increasing the number of projected objects.

## Acceptance gates

1. **Geometry:** the tunnel must read as one connected space, not isolated portal outlines.
2. **Camera:** slow scrolling must produce continuous forward travel through successive contours without section-like jumps.
3. **Passage:** a near contour must grow in perspective, cross the viewport boundary and disappear behind the camera while the next contour remains visible.
4. **Depth:** longitudinal rails and near / middle / far particles must show distinct apparent movement from perspective.
5. **Continuity:** longitudinal and helical rails must remain connected to successive cross-sections through the whole travel range.
6. **Responsive behaviour:** desktop, tablet and narrow mobile viewports must preserve the tunnel composition without horizontal overflow.
7. **Performance:** no continuous render loop; no avoidable large-area blur or excessive per-element animation.
8. **Accessibility:** reduced-motion mode, semantic landmarks, focusable skip navigation and sufficient HUD contrast.

The browser audit captures start, middle and end frames for seven viewport sizes. On desktop and mobile it also captures the near-portal approach and near-plane exit to verify that one ring grows into the viewport, is clipped after camera passage, and leaves the next ring visible. It checks camera travel, visible cross-sections at the end of the travel range, geometry counts, overflow and reduced-motion behaviour. A passing automated audit does not replace visual acceptance on actual desktop and mobile devices.

## Deferred work

Only after visual acceptance:

- define the spatial composition of the eight future content zones;
- place scene-specific visual objects at explicit world coordinates;
- attach informational modules to the spatial planes;
- restore content, diagrams and translations without changing the camera contract.

Legacy exhibition assets remain in the repository as historical material, but the active page entrypoint does not load them.
