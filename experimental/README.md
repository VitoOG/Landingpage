# BIO-DIGITAL — Continuous Spatial Exhibition

**Route:** /experimental/
**Status:** integrated spatial implementation candidate / visual acceptance required
**Content:** eight semantic EN/RU exhibition scenes
**Visual direction:** BIO-DIGITAL ORGANIC FUTURISM
**Architecture:** static HTML / CSS / Vanilla JavaScript / SVG / WebGL / GSAP ScrollTrigger

## Active architecture

The route is one eight-scene spatial exhibition, not an empty camera prototype and not eight unrelated landing-page sections.

- **Document content:** eight semantic HTML scenes in index.html; all important copy, diagrams, controls and evidence labels remain in the DOM.
- **Scroll runway:** #main provides eight viewport-length stages; seven transitions map to native document scroll.
- **Scene planes:** CSS 3D uses one perspective viewport and transform-style: preserve-3d. Each scene is a plane whose Z position is controlled by one GSAP timeline.
- **Camera controller:** GSAP 3.15.1 + ScrollTrigger are pinned to an exact CDN version. scrub:true binds the timeline directly to scroll progress. No second smooth-scroll runtime is used.
- **Continuous tunnel:** the SVG engine retains 40 projected cross-sections, 16 longitudinal ribs, 4 helical rails and 56 deterministic particles. It consumes the same normalized progress as the CSS scene timeline.
- **Internal parallax:** authored scene layers are assigned explicit positive/negative depth offsets with CSS individual transforms; they do not replace the parent camera movement.
- **Background research layer:** existing HTML/CSS artwork, SVG diagrams and Golden Thread controls remain active. The WebGL canvas is intentionally disabled by the current runtime (`webglReady = false`); this integration does not claim or depend on an active WebGL renderer.
- **Interactions:** EN/RU language control, chapter navigation, root-interface hotspots, CPS diagram controls, Golden Thread stage/fate controls and project/contact links remain semantic HTML.

## Camera model

For eight scenes there are seven equal scroll intervals. The active plane approaches the camera from negative Z while the previous plane recedes:

- Current plane: z = 0 to -D
- Incoming plane: z = -D to 0
- D is viewport-dependent and recalculated on refresh.
- Both planes animate simultaneously, with linear opacity and depth interpolation.
- The nearest scene becomes the active keyboard/pointer target. Inactive scenes are inert, aria-hidden and pointer-events:none.
- Scene links map to the corresponding ScrollTrigger position.

One normalized progress value drives CSS 3D scene-plane transforms, SVG tunnel camera position, WebGL scene/travel uniforms, readout and progress state.

## Reliability and fallback

- prefers-reduced-motion: reduce disables the 3D plane transition and keeps all eight scenes in normal document flow.
- If the GSAP CDN or ScrollTrigger cannot load, the page falls back to the same accessible static HTML experience; no empty shell is shown.
- The tunnel camera remains stationary for reduced motion.
- Native document scrolling and browser history remain intact.
- ScrollTrigger refreshes after viewport changes, font readiness and image decoding.
- On narrow screens the eight chapter links are presented in a two-row navigation grid. The active chapter plane uses native vertical overflow at full text scale; scrolling its content does not move the camera until the plane reaches its end, after which native scroll chaining resumes the page timeline. The newly active plane resets to its top.
- No perpetual SVG render loop; geometry is redrawn on scroll and viewport lifecycle events.

## Verification

Run from the repository root:

    python3 -m unittest discover -s tests -v
    python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
    git diff --check

The BIO-DIGITAL spatial mechanics audit starts a local static server, loads the route in Chromium, checks all seven transitions at seven viewport sizes, verifies the tunnel and 3D camera stay synchronized, tests reduced-motion fallback and performs an axe scan.

Automated success is not artistic acceptance. Actual screenshots still require visual review at desktop and mobile sizes, followed by manual keyboard, touch, screen-reader, contrast and real-device GPU review.

## Preserved content boundaries

- ERICA OS is described as an evolving local-first research and engineering environment, not a production-ready operating system.
- CPS authority remains AI advisory -> validation -> deterministic controller -> safety -> actuator.
- Conceptual and schematic diagrams are not live telemetry or deployed installations.
- Golden Thread remains a research hypothesis, not a validated plant-based gold-recovery process.
- The route remains noindex,follow until separate approval.