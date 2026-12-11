# GOLDEN GREENS CROP® — THE GOLDEN THREAD / CONCEPT 03

**Route:** /experimental/concept-03/  
**Concept:** 03 — The Golden Thread  
**Status:** isolated research-story prototype  
**Indexing:** noindex,follow  
**Published Concept 02:** unchanged

## The story

A single material question is followed through a living system:

1. **The Material** — colloidal gold is introduced as metallic nanoparticles dispersed in a liquid medium. A colloid is not described as dissolved ionic gold.
2. **The Dispersion** — the particle population is framed by size, surface chemistry, charge, coating and medium.
3. **The Living Interface** — the root is described as a boundary containing epidermis, cell walls, mucilage, exudates, microorganisms and rhizosphere chemistry.
4. **The Question of Fate** — the reader can inspect three distinct possibilities: surface association, intact-particle uptake/transport, and ionic uptake followed by in-plant nanoparticle formation.
5. **The Name** — Golden / Greens / Crop are connected to the research question behind the company identity.
6. **The Standard of Evidence** — input characterisation, compartment separation, localisation/speciation and material balance.
7. **Reading the Evidence** — selected peer-reviewed studies, including results that differ by species and material form.

## Scientific boundaries

This page does not claim that plants universally absorb colloidal gold, that gold recovery has been demonstrated, or that a productive recovery route has been validated.

The cited literature illustrates why results cannot be collapsed into one mechanism:
- Zhu et al. (2012) reported that gold nanoparticle uptake/distribution depended on surface charge and plant species.
- Taylor et al. (2014) reported that 5–100 nm particles were not directly accumulated by alfalfa in their tested system; the gold nanoparticles they observed were associated with exposure to ionic gold.
- Zhai et al. (2014) reported uptake and transport of gold nanoparticles in a poplar system.
- Malejko et al. (2021) reported plant-dependent uptake/distribution and nanoparticle weathering/speciation in potato, radish, carrot and lettuce.

These differences are presented as evidence that particle fate is conditional and must be measured, not as proof of a universal plant-based recovery process.

## Visual / interactive implementation

- Editorial typography: Cormorant Garamond / IBM Plex Sans / IBM Plex Mono.
- Custom WebGL point geometry morphs among a droplet surface, dispersed particle field and branching root network.
- Pointer input changes the visual field subtly.
- Scroll position selects the current visual state.
- Three fate selectors update a bilingual evidence explanation.
- EN / RU content switch.
- Reduced-motion handling and explicit motion pause.
- Canvas 2D fallback if WebGL is unavailable.
- Static SVG liquid artwork remains as a visual fallback.

## Technical constraints

- Static HTML, CSS and vanilla JavaScript; no runtime framework dependency.
- Route lives under /experimental/concept-03/.
- Reuses the existing canonical Golden Greens Crop brand mark.
- noindex,follow remains in place and the route is not added to the sitemap.
- No operating procedure for chemical exposure, cultivation or recovery is published.

## Not yet verified

- Browser screenshot comparison across desktop and mobile.
- Actual-device GPU performance profiling.
- Screen-reader / keyboard review beyond semantic controls and visible focus states.
