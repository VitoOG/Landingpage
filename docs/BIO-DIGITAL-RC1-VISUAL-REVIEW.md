# BIO-DIGITAL RC1 — VISUAL REVIEW & DESIGN GATE REGISTER

**Date:** 2026-12-11
**Branch:** feat/biodigital-rc1-art-direction
**Pull request:** #36 — DRAFT
**Pre-integration browser audit:** 48788036227
**Status:** REVIEW RECORD UPDATED FOR SINGLE-EXPERIENCE CONSOLIDATION

## 1. Single experience decision

The intended user-facing exhibition is one route: /experimental/. The former /experimental/concept-03/ route is retained only as a noindex compatibility redirect to /experimental/#research. The Golden Thread material narrative is part of chapter 06 — RESEARCH; it is not a parallel exhibition or design option.

## 2. Target design concept adopted

**Target:** BIO-DIGITAL ORGANIC FUTURISM.
**Conceptual identity:** BIO-DIGITAL SYSTEMS.
**Methodology:** BIOMIMETIC SYSTEMS ENGINEERING.
**Canonical source:** `docs/BIO-DIGITAL-ORGANIC-FUTURISM-DESIGN-BRIEF.md`.
**Refined whole-site target:** `docs/SEED-TO-COSMOS-MORPHOGENETIC-DESIGN-SYSTEM.md`.

The existing RC1 implementation was originally framed as Scientific Editorial / Organic Constructivism. That is now a historical implementation descriptor and a set of supporting composition techniques, not the final art direction.

The target visual audit must check whether the actual eight scenes communicate:
- nature as a system of systems rather than biological decoration;
- scientific decomposition and meaningful system abstraction;
- natural morphology, topology, boundaries and physical flows;
- feedback, adaptation and information relationships;
- engineering translation from biological principle to CPS / technology;
- coherent cross-scale composition without false equivalence;
- evidence status of all conceptual / schematic / measured visuals.

**Design-direction implementation status:** TARGET REFINED / VISUAL GAP AUDIT RESET REQUIRED. The new target is MORPHOGENETIC NATURALISM × WILD SYSTEMS MINIMALISM and the whole-site SEED TO COSMOS narrative. Existing artwork remains abstract in places and has not been reworked or accepted against this target.

## 3.1 Seed-to-cosmos gap register

The next visual review must inspect both the main landing page and the single Experimental route. The current abstract visual language is not accepted as the final target.

Required checks:
- ORIGIN uses an identifiable seed / embryo composition as its first focal object.
- The main landing page carries the same growth narrative from Hero through Profile, Scope, Services, Work, Method, Experimental bridge and Contact.
- Biophysical and biochemical graphics use correct, mechanism-specific relationships rather than arbitrary particles or geometry.
- Biological forms are recognisable or explicitly schematic.
- Wild linework is controlled by engineering hierarchy and remains legible.
- Golden-section construction is used selectively without distorting natural anatomy.
- Cross-scale transitions reach physical / cosmic context without implying false equivalence.
- Each visual layer has a defined semantic role and evidence status.

The refined specification is `docs/SEED-TO-COSMOS-MORPHOGENETIC-DESIGN-SYSTEM.md`. No visual-conformity claim is authorised until browser evidence covers these checks.

## 3. Unified Research chapter contract

- A visual material progression: colloidal-gold droplet -> dispersed particles -> branching root interface.
- Three selectable stage states with keyboard-operable buttons.
- Three scientifically distinct material fates: surface association, intact-particle uptake/transport, and ionic uptake followed by in-plant nanoparticle formation.
- Four selected references: Zhu et al. (2012), Taylor et al. (2014), Zhai et al. (2014), Malejko et al. (2021).
- Explicit statement that this is a research question, not a validated plant-based recovery process.
- All important meaning is available as semantic text; the artwork is labelled conceptual, not experimental data.

## 4. Browser evidence — IMPLEMENTATION BASELINE

**Latest completed full browser audit:** run 48794889161, artifact `biodigital-rc1-browser-audit`, application commit `f44235c808aab0c0523d9e8a1d860683fd4132af`.

The audit completed **PASS**:
- 24 screenshots: eight scenes at desktop 1440 and mobile 390, plus the four localized home pages at desktop/mobile.
- Seven exhibition viewport configurations were exercised by the browser workflow.
- Zero uncaught page errors, zero console errors and zero automated audit failures.
- axe: zero violations on the exhibition and all four home routes. Three exhibition checks and two checks per home page remained `incomplete`; these require manual judgement and are not automated passes.
- WebGL context-loss handling and restoration both passed in the Chromium SwiftShader test environment.
- Cormorant Garamond, Manrope and IBM Plex Mono loaded; browser font checks passed for Latin, Cyrillic and Latvian sample strings.
- The extended Golden Thread interaction checks passed: stage selection, fate selection, Russian detail update, keyboard activation and 44×44 CSS-pixel minimum touch target checks.

This run verifies the consolidated implementation and its tested interactions. It does **not** verify the new Bio-Digital Organic Futurism art-direction target, because that target was formally adopted after the audited application commit. The current code still requires a scene-by-scene visual gap review against the new design brief.

**Current governance / source regression:** run 48796160576 — PASS after adoption of the canonical design brief and governance test.

**Current browser audit:** run 48796160593 — launched for the updated PR head; its final status must be read from GitHub Actions before release review.

The browser artifact is an implementation baseline, not a declaration of visual acceptance for the newly adopted art direction.

## 5. Required new gates

| Gate | State | Evidence required |
|---|---|---|
| Reference Benchmark | NOT RUN | 2–3 professional references for Bio-Digital Organic Futurism / biomimetic systems visualisation, with observed techniques and adaptation notes |
| ORIGIN quality benchmark | HISTORICAL DEVIATION | RC1 implemented all scenes before a separate Origin-first approval; next major visual iteration must run this gate explicitly |
| Whole-site / exhibition visual gap audit | RESET / PENDING | New desktop/mobile screenshots and critique against the Seed-to-Cosmos narrative, mechanism-grounded graphics and Wild Systems Minimalism |
| Design regression | PENDING | Same-browser baseline/candidate comparison at matching route, viewport, scroll position and scale |
| Keyboard/touch/assistive tech | PENDING | Manual control, focus order, touch and screen-reader review |
| WCAG 2.2 AA | NOT CERTIFIED | Automated checks plus manual contrast, reflow and assistive-technology evidence |
| Core Web Vitals / GPU | NOT MEASURED | Representative device measurements and field data where available |
| Live Pages verification | PENDING | Post-merge deployment and route visual check |

## 6. Release decision

Keep PR #36 in DRAFT until the Bio-Digital Organic Futurism gap audit, updated browser audit, Visual Review, Design Regression and required manual checks have been reviewed. Do not claim WCAG 2.2 AA conformance or field Core Web Vitals from source/CI checks alone. Keep /experimental/ noindex,follow.

**RC1 source implementation:** review candidate.
**Single-experience consolidation:** implemented in this PR only after the new commit and CI are verified.
**Release:** NOT APPROVED / NOT MERGED.