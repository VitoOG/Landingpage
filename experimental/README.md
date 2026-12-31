# BIO-DIGITAL: 16 Editorial Stations

Design language: **BIO-DIGITAL ORGANIC FUTURISM**. The spatial narrative follows the repository's biomimetic systems-engineering direction, translating natural principles into an explicit engineering composition.

BIO-DIGITAL is a single continuous WebGL2 tunnel containing sixteen knowledge and engineering stations. The tunnel remains spatial and continuous; the reading layer is deliberately stable. Each chapter is presented as one editorial composition rather than a cloud of independently moving text fragments.

## Station sequence

1. Mathematics
2. Physics
3. Chemistry
4. Biology
5. Metaphysics
6. Cybernetics
7. Computer Science
8. IT
9. Cryptography / Web3 / Digital Twin
10. AI / ML
11. Runtime
12. Embedded / OT
13. IoT / Automation
14. CPS
15. CEA Applications
16. AppSec / SecOps

## Editorial composition

Each station uses the same reading hierarchy and screen coordinates:

- chapter index and discipline descriptor;
- large subject title and short domain statement;
- one editorial opening sentence;
- a readable explanatory paragraph;
- a compact list of the relevant subdomains;
- a separate discipline field containing a large subject glyph, notation and a restrained symbol-rain texture.

Text is left-aligned in one stable reading column. Subject notation occupies a separate right-hand field on desktop and a compact lower strip on mobile. Font sizes, line lengths and spacing are responsive, with explicit mobile minimums.

Only one chapter composition is visible at a time. Crossing a station boundary replaces the previous page; the text does not crossfade or scatter across adjacent stations. The 2400vh journey track provides a longer reading interval for each of the sixteen stations. The WebGL tunnel continues moving behind the editorial layer.

## Discipline-specific visual language

The notation field uses symbols and formulas that belong to the subject rather than generic orbit diagrams:

- Mathematics: sums, integrals, gradients, sets and limits.
- Physics: force, energy, field and thermodynamic notation.
- Chemistry: molecular formulas, ionic states, pH and Gibbs free energy.
- Biology: ATP, DNA/RNA, photosynthesis and water potential.
- Metaphysics: Greek conceptual vocabulary and philosophical terms.
- Cybernetics: feedback, state, error and control transfer notation.
- Computer Science: lambda calculus, complexity, automata and logic.
- IT: Linux paths, process and network primitives.
- Cryptography: hashing, signatures, key derivation and digital twins.
- AI/ML: model functions, loss, training and inference notation.
- Runtime: process states, CPU, memory, I/O and recovery.
- Embedded/OT: ADC, GPIO, PWM, buses, interrupts and watchdogs.
- IoT/Automation: MQTT, QoS, gateway and event notation.
- CPS: sensor, validation, state, controller, safety and actuator flow.
- CEA: PPFD, DLI, VPD, pH, EC and nutrient delivery.
- AppSec/SecOps: threat, IOC, TTP, CVE, SBOM and incident response.

The symbol rain is a low-contrast environmental texture inside the discipline field. It does not cover the title or explanatory text and is removed from the mobile reading surface.

The tunnel shader also uses sixteen discipline-specific lighting and surface-motif profiles. Mathematics receives a lattice-like structure, physics wave interference, chemistry molecular bonding patterns, biology vascular forms, and later stations use distinct feedback, algorithmic, network, cryptographic, runtime, embedded, connected-device, CPS, CEA and security motifs. Palette and motif changes blend continuously across each station boundary.

## Camera and interaction

The camera follows the same reversible world-space path from Z=0 to Z=1360. Sixteen stations share that path at equal intervals of 1360/15 world units. The scroll input remains smoothed with a critically damped integrator. Each station is selected at its nearest chapter position; reverse scrolling restores the previous chapters in order.

Reduced-motion mode avoids entry animation and keeps the chapter selection deterministic. The renderer remains WebGL2 with an explicit no-WebGL fallback.

## Reliability and safety boundaries

- Editorial typography is DOM-based for selectable, accessible and responsive text.
- The 3D tunnel remains an independent WebGL2 rendering layer.
- Only one editorial page is exposed to assistive technology at a time.
- AI/ML is presented as analysis and inference. CPS and CEA layers retain deterministic control and independent safety boundaries.
- Cryptography/Web3/Digital Twin and AppSec/SecOps are topic stations, not claims of certified or production deployments.

## Verification

Run from the repository root:

```bash
python3 scripts/qa/biodigital_webgl_audit.py
python3 -m unittest discover -s tests -v
python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
git diff --check
```

The Chromium audit checks desktop, tablet and mobile viewports; all sixteen chapter titles; one active stage per frame; typography sizes; text-block overlap; content clipping; discipline notation; wheel easing; camera reversibility; reduced motion; and the no-WebGL fallback.
