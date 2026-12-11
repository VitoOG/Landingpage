# BIO-DIGITAL — PHASE 0 BASELINE INVENTORY

**Date:** 2026-12-11  
**Repository:** VitoOG/Landingpage  
**Baseline branch:** main  
**Baseline commit:** 1c0a9b6c935f242e442b1f07ef74475b590b757b  
**Inventory status:** COMPLETED / SOURCE-LEVEL  
**Browser/device verification:** NOT PERFORMED

## 1. Baseline identity and deployment

The main branch points to commit 1c0a9b6c935f242e442b1f07ef74475b590b757b (Add Concept 03 — The Golden Thread), committed 2026-12-11 11:56:46 UTC.

The repository is a static GitHub Pages site. Its principal layers are:
- Main pages: index.html, ru/index.html, es/index.html, fr/index.html.
- Localized service catalogue pages: services/, ru/services/, es/services/, fr/services/.
- Shared site styles: css/tokens.css, css/base.css, css/layout.css, css/components.css, css/responsive.css.
- Main site scripts: js/main.js, js/catalog.js.
- SEO: seo/site-config.json, sitemap.xml, robots.txt, scripts/verify_seo.py.
- Existing experimental exhibition: experimental/index.html, experimental/experimental.css, experimental/experimental.js.
- Separate colloidal-gold research narrative: experimental/concept-03/.

## 2. Functional baseline

**FACT — repository contracts**
- Four localized home routes and four localized catalogue routes exist.
- The four catalogues are tested against the same 33 service IDs (SE-01–SE-33) and matching schema.
- The existing regression suite checks local links, navigation, brand mark, favicon, project cards, catalogue integrity and SEO metadata.
- Main route navigation links to /experimental/ in the current localized profiles. The Russian home page also contains a BIO-DIGITAL call to action.
- The canonical brand mark is assets/brand/golden-greens-crop-mark.svg.
- The existing experimental route declares noindex,follow. The separate Concept 03 route also declares noindex,follow.

**FACT — current CI**
- The SEO integrity workflow on baseline commit 1c0a9b6 completed successfully.
- Its SEO metadata validation, repository regression tests and patch-whitespace check all completed successfully.
- GitHub Pages build and deploy for the same baseline commit completed successfully.

**NOT VERIFIED**
- No rendered screenshot review has been made at the requested desktop/tablet/mobile viewport sizes.
- No actual-device GPU profiling or measured Core Web Vitals report is available.
- WCAG 2.2 AA conformance has not been established by the current automated tests.

## 3. Current eight-chapter exhibition

experimental/index.html contains exactly eight ordered chapter sections with data-scene values 0 through 7:

| Scene | Current section | Existing composition / asset evidence |
|---|---|---|
| 00 | Origin | Full-height typographic introduction; no chapter-local SVG |
| 01 | Philosophy | Editorial split composition and principle strip; no chapter-local SVG |
| 02 | Biology | Botanical/root illustration, one inline SVG |
| 03 | Engineering | Blueprint/exploded CPS illustration, one inline SVG |
| 04 | Intelligence | Computational network illustration, one inline SVG |
| 05 | Integration | Physical-to-digital flow illustration, one inline SVG |
| 06 | Research | Colloidal-gold / root concept illustration, one inline SVG |
| 07 | Contact | Closing composition and contact actions; no chapter-local SVG |

There are five authored inline SVG illustrations across the eight chapters. The illustrations are described as conceptual visualizations, not measured datasets or photographs of deployed infrastructure.

The existing chapter compositions already have some variety: dark origin, dark editorial philosophy, botanical green biology, light mineral engineering, iris intelligence, flow-oriented integration, dark/gold research and a contrasting contact close. The next iteration should deepen this authored difference rather than replace it with a uniform component system.

## 4. Existing rendering and interaction

**FACT — experimental/experimental.js**
- One fixed world-canvas is used as a global background layer.
- The WebGL fragment shader ray-marches one procedural organic form.
- uScene influences the scene palette and object orientation; it does not select eight independent 3D objects or implement a continuous geometry morph across the eight scenes.
- Scroll position is used to select the active scene through IntersectionObserver.
- Pointer movement influences the shader.
- One requestAnimationFrame loop runs while motion is enabled and the document is visible.
- Pause / resume, visibility-change handling and prefers-reduced-motion handling exist.
- The WebGL drawing buffer is downscaled (quality factor 0.64 on narrow screens, 0.76 otherwise, with device-pixel-ratio cap).
- If WebGL initialisation fails, the canvas is hidden. CSS atmosphere, chapter content and authored SVGs remain. There is no dedicated static replacement for the ray-marched object.
- There are no webglcontextlost / webglcontextrestored handlers.
- There is no frame-rate cap separate from the browser's requestAnimationFrame cadence.

**FACT — current controls**
- Eight anchor links in the chapter navigation.
- Horizontal overflow navigation on narrow screens.
- EN / RU language switch.
- Pause / resume control.
- Skip link, labelled navigation and several SVG accessible names.
- No content-bearing interactive SVG hotspots are present in the eight-chapter exhibition.

## 5. Current design-system boundary

experimental/experimental.css defines its own BIO-DIGITAL palette locally:
- Obsidian #111619
- Lime #C7FF72
- Iris #A4A0FF
- Mineral #E7E1D4
- Muted #9BA39E

The shared main-site token file uses a different, earlier palette (#10130f, #b9d58e, etc.). Do not globally overwrite shared tokens as an expedient: isolate exhibition-specific design tokens under experimental/ and only change shared typography where cross-route tests prove the result safe.

**Current font split**
- Main site: Cormorant Garamond display + Manrope body, with Bad Script requested in the stylesheet URL but not required by the BIO-DIGITAL art direction.
- Existing exhibition: Instrument Serif display + Manrope body + DM Mono technical labels.
- The display system is therefore inconsistent between the main site and the exhibition.
- Instrument Serif's published language-support list is Latin-script based and does not include Cyrillic; it is not suitable as the single EN/RU display face.
- Cormorant Garamond has Cyrillic and Cyrillic Extended subsets; Manrope's official Google Fonts metadata lists Cyrillic and Cyrillic Extended subsets.
- IBM Plex Mono is a suitable monospaced candidate with Cyrillic support for technical labels.

The final font load must explicitly include the required Latin, Latin Extended, Cyrillic and Cyrillic Extended subsets where provided. A browser verification must test representative EN, RU and Latvian strings; a CSS declaration alone does not prove rendered glyph coverage.

## 6. Risks and gaps against the supplied technical assignment

| Requirement | Baseline | Work required |
|---|---|---|
| Eight original compositions | Partially present | Refine visual dramaturgy and assets chapter by chapter |
| Unified display typography | Not met | Use one Cyrillic-capable display family across main / exhibition |
| Full Cyrillic glyph coverage | Not established; Instrument Serif gap | Verify loaded glyph subsets and rendered strings |
| Individual chapter visual language | Partially present | Give all eight chapters authored visual matter; origin/philosophy/contact currently lack chapter SVG |
| Interactive biological annotations | Not present | Add semantic, keyboard-operable hotspot controls and explanatory text |
| Engineering diagram fidelity | SVG exists | Verify all interfaces and labels against declared reference architecture |
| AI authority contract | Principle present | Make the full AI → Validation → Deterministic Controller → Safety → Actuator path explicit |
| Integration chain | Flow SVG exists | Make each stage addressable and explainable |
| WebGL fallback | Partial | Add dedicated static visual and preserve all text / diagrams |
| WebGL context recovery | Missing | Add loss/restoration state handling and fallback |
| Animation budget / frame cap | Partial | Add visibility and intersection gating plus configurable frame budget |
| Scroll choreography | Basic scene activation | Add restrained scene-specific transforms without hijacking native scrolling |
| Keyboard-accessible diagram interactions | Not present | Implement real buttons, focus states, and live detail panel |
| Mobile compositions | Basic responsive rules exist | Review at 320, 360, 390, 768, 1366, 1440 and 1920 widths |
| Accessibility verification | Partial source semantics | Automated checks plus manual keyboard/screen-reader/contrast review |
| Core Web Vitals | No measurements | Lighthouse / field measurement after deployment |
| Main-site integration | Experimental links exist | Improve presentation while retaining the primary commercial CTA and all canonical routes |

## 7. Preservation constraints

The next implementation must preserve:
- Main route URLs and all localized route directories.
- Existing SEO metadata, JSON-LD, sitemap, robots and Search Console verification.
- All 33 catalogue offers and their IDs in EN / RU / ES / FR.
- Existing project maturity statements and research caveats.
- /experimental/ as the eight-chapter BIO-DIGITAL route.
- /experimental/concept-03/ as a separate colloidal-gold research narrative until a separate decision is made.
- noindex,follow for the experimental exhibition.

No main-site or catalogue source files are to be changed by Phase 0 / Phase 1 documentation work.

## 8. Phase 0 disposition

**PHASE 0 — COMPLETE, SOURCE-LEVEL BASELINE.**

Known-good baseline: main@1c0a9b6c935f242e442b1f07ef74475b590b757b.

The source and CI state are known. Browser appearance, device GPU performance, Core Web Vitals and WCAG conformance remain unverified. These are explicit verification tasks, not assumed passes.
