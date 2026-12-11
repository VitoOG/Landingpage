# BIO-DIGITAL EXPERIENCE — RC1 VERIFICATION REPORT

**Date:** 2026-12-11
**Branch:** feat/biodigital-rc1-art-direction
**Pull request:** #36 — DRAFT
**Baseline:** main@1c0a9b6c935f242e442b1f07ef74475b590b757b
**Release status:** NOT RELEASED / VISUAL DIRECTION GAP AUDIT REQUIRED

## 1. Canonical project direction

The target design system is now defined by three distinct levels:

- **BIO-DIGITAL SYSTEMS** — conceptual identity.
- **BIOMIMETIC SYSTEMS ENGINEERING** — decomposition, abstraction, modelling and engineering translation methodology.
- **BIO-DIGITAL ORGANIC FUTURISM** — visual and interactive language.

The canonical source is `docs/BIO-DIGITAL-ORGANIC-FUTURISM-DESIGN-BRIEF.md`. The refined site-wide visual contract is `docs/SEED-TO-COSMOS-MORPHOGENETIC-DESIGN-SYSTEM.md`.

The former `Scientific Editorial / Organic Constructivism` label is a historical description of supporting composition techniques, not the current overarching design target.

**Nature as a System of Systems** is the core thesis: make structure, matter, energy, information, system boundaries, flows, feedback and adaptation legible across natural and engineered scales.

The design direction is **TARGET REFINED / NOT IMPLEMENTED**. The visual sub-language is MORPHOGENETIC NATURALISM × WILD SYSTEMS MINIMALISM, and the complete site narrative is SEED TO COSMOS. The current rendered art has not been redesigned or visually accepted against this target.

## 2. Current implementation inventory

### Exhibition architecture

- One user-facing route: `/experimental/`.
- Eight scenes: Origin, Philosophy, Biology, Engineering, Intelligence, Integration, Research and Contact.
- Static HTML / CSS / Vanilla JavaScript / SVG / WebGL.
- Existing custom WebGL renderer and one render scheduler; no framework or rendering-engine migration.
- EN / RU exhibition language switch.
- Reduced-motion, pause, document visibility and WebGL fallback/lifecycle handling.
- Four localized homepage bridges: EN / RU / ES / FR.
- Existing commercial hero CTAs, language routes, service catalogues and 33 offer IDs remain preserved.

### Golden Thread consolidation

The colloidal-gold narrative is integrated into chapter `06 — RESEARCH`:
- conceptual droplet → dispersed particles → root-interface sequence;
- three stage controls and three separate material-fate controls;
- four scientific references;
- explicit distinction between surface association, intact-particle uptake/transport and ionic uptake followed by possible in-plant formation;
- clear statement that plant-based gold recovery is not a validated process.

The former `/experimental/concept-03/` path is a `noindex,follow` compatibility redirect to `/experimental/#research`. It is not a second exhibition.

## 3. Source and governance verification — PASS

GitHub Actions run `48796160576` completed successfully:
- SEO metadata validation: PASS.
- Full regression suite: PASS.
- `git diff --check`: PASS.

The governance suite now checks that the canonical Bio-Digital Organic Futurism design brief is referenced by the art-direction documents and route documentation.

## 4. Browser implementation verification — PASS

GitHub Actions browser audit run `48794889161` completed successfully on the consolidated application code.

Results from its artifact:
- 24 screenshots captured.
- Eight exhibition scenes captured at desktop 1440 and mobile 390.
- Four localized homepages captured at desktop and mobile.
- Seven exhibition viewport configurations exercised.
- Zero uncaught JavaScript/page errors.
- Zero console errors.
- Zero browser-audit failures.
- axe reported zero violations on the exhibition and four homepage routes.
- Three axe checks on the exhibition and two checks on each homepage remained `incomplete`; these require human review.
- WebGL context-loss handling and restoration both passed in the Chromium SwiftShader test environment.
- Cormorant Garamond, Manrope and IBM Plex Mono loaded, and font checks passed for Latin, Cyrillic and Latvian test strings.
- Golden Thread stage/fate interaction, bilingual update, keyboard activation and 44×44 CSS-pixel touch target checks passed.

This proves the tested browser implementation contracts, not complete WCAG conformance, real-device GPU performance or artistic acceptance.

## 5. Design-direction acceptance — PENDING

The newly adopted Bio-Digital Organic Futurism direction requires a separate visual gap audit. Current screenshots document the existing RC1 implementation; they are not proof that the new target has been achieved.

The next visual review must evaluate all eight scenes for:
1. Natural systems represented as meaningful systems, not botanical decoration.
2. Scientific decomposition and functional abstraction.
3. Natural morphology and topology grounded in a stated structural principle.
4. Material, energy and information flow.
5. Feedback, adaptation, boundaries and system interactions.
6. Cross-scale transitions without implying false physical equivalence.
7. Engineering translation into CPS / edge / control / AI concepts.
8. Scene-specific art direction, typography, composition, motion and mobile re-composition.
9. Explicit status for conceptual, schematic, modelled, measured and implemented visuals.

The Reference Benchmark remains NOT RUN. The ORIGIN-first gate remains a documented historical deviation because all eight scenes existed before that approval step was introduced.

## 5.1 Refined visual target — NOT YET IMPLEMENTED

The user clarified that the current artwork is too abstract. The accepted direction now requires:
- a seed / embryo as the ORIGIN focal object;
- progressive visual expansion from matter and physical / biochemical fields through molecule, cell, tissue, organism and ecosystem to engineered systems and cosmic context;
- mechanism-specific graphics for biophysics, biochemistry and morphogenesis;
- recognisable natural anatomy or clearly marked schematic abstraction;
- hand-drawn and irregular field marks governed by engineering hierarchy, proportion, annotations and negative space;
- selective golden-section composition without presenting it as a universal natural law;
- one layered narrative across all localized homepages, catalogues and the single Experimental exhibition.

The new design contract is documented in `docs/SEED-TO-COSMOS-MORPHOGENETIC-DESIGN-SYSTEM.md`. This is a documentation change only; no main-site or Experimental artwork has yet been reworked. The current implementation remains a visual baseline, not the target result.

## 6. UNVERIFIED / remaining release gates

1. Scene-by-scene visual gap review against Bio-Digital Organic Futurism.
2. Reference Benchmark: 2–3 relevant professional references with observations and adaptation boundaries.
3. New ORIGIN quality benchmark / approval before further visual scaling.
4. Manual screen-reader and focus-order review.
5. Manual contrast, zoom/reflow and remaining axe-incomplete checks.
6. WCAG 2.2 AA conformance review — not certified.
7. Physical-device WebGL / GPU and thermal/resource profiling.
8. Field Core Web Vitals measurement for LCP / INP / CLS.
9. Live GitHub Pages visual review after approved release.

## 7. Preservation and release decision

- `/experimental/` remains `noindex,follow`.
- `/experimental/concept-03/` redirects to the unified Research chapter and remains `noindex,follow`.
- Main route hierarchy, language pages, service catalogues, 33 offer IDs, SEO configuration, verification assets and sitemap must remain intact.
- No production release is authorised by this report.

**Implementation / regression:** PASS for the tested contracts.
**Browser automation:** PASS for the audited application commit.
**Target art-direction adoption:** COMPLETE AS A DESIGN BRIEF.
**Visual conformity to the new target:** NOT YET VERIFIED.
**Release:** NOT APPROVED / NOT MERGED.
