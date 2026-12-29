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

- **Viewport:** one fixed screen-space viewport.
- **Camera:** CSS perspective with one scroll-derived translation along the Z axis.
- **World:** a shared 3D coordinate space. Tunnel geometry is positioned relative to the camera, not animated independently.
- **Cross-sections:** 24 organic SVG contours distributed along Z. First contour: -380 px; interval: 280 px.
- **Longitudinal structure:** 12 ribs connect each adjacent pair of contours.
- **Helical structure:** 4 additional continuous rails connect adjacent cross-sections with a changing angular offset.
- **Depth field:** independent far, middle and near planes plus deterministic particles and foreground traces.
- **Scroll driver:** normalized document scroll maps to a 6,400 px camera travel distance.
- **Scheduler:** scroll, resize, page-show and visibility events request a single animation frame. There is no perpetual render loop.

The SVG contours use a normalized 1000 × 700 coordinate frame. The same geometry function projects each cross-section into viewport-space CSS coordinates for the connecting ribs, keeping the ring and rib endpoints aligned.

## Rendering and performance boundary

The current engine uses HTML, SVG and CSS 3D transforms. It does not load the previous WebGL ray marcher, legacy chapter scripts, IntersectionObserver reveal effects, GSAP or another animation runtime.

Geometry is created once at initialization and rebuilt only when the viewport dimensions change. Scroll updates change the world transform and small readouts only. Blur filters and independently animated SVG paths are not used.

prefers-reduced-motion keeps the camera stationary while retaining the spatial geometry. Mobile viewports use a separate perspective and tunnel envelope.

## Acceptance gates

1. **Geometry:** the tunnel must read as one connected space, not isolated portal outlines.
2. **Camera:** slow scrolling must produce continuous forward travel through successive contours without section-like jumps.
3. **Depth:** foreground, midground and far geometry must show distinct apparent movement from perspective.
4. **Continuity:** longitudinal ribs and helical lines must remain attached to their cross-sections through the whole travel range.
5. **Responsive behaviour:** desktop, tablet and narrow mobile viewports must preserve the tunnel composition without horizontal overflow.
6. **Performance:** no continuous render loop; no avoidable large-area blur or excessive per-element animation.
7. **Accessibility:** reduced-motion mode, semantic landmarks, focusable skip navigation and sufficient HUD contrast.

The browser audit captures start, middle and end frames for seven viewport sizes and checks camera movement, geometry counts, overflow and reduced-motion behaviour. A passing automated audit does not replace visual acceptance on actual desktop and mobile devices.

## Deferred work

Only after visual acceptance:

- define the spatial composition of the eight future content zones;
- place scene-specific visual objects at explicit world coordinates;
- attach informational modules to the spatial planes;
- restore content, diagrams and translations without changing the camera contract.

Legacy exhibition assets remain in the repository as historical material, but the active page entrypoint does not load them.
