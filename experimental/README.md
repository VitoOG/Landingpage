# BIO-DIGITAL: 16 Scroll-Driven Spatial Chapters

**Design language: BIO-DIGITAL ORGANIC FUTURISM.**

BIO-DIGITAL is a continuous WebGL2 journey through sixteen scientific and engineering disciplines. Its tunnel is the visual spine; the typography is a second, coordinated spatial layer rather than a static overlay or a stack of editorial cards.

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

## Spatial typography model

The reading layer is built from semantic HTML fragments: title words, subject statement words, opening sentence, explanatory sentences, topic terms, discipline glyph and individual equations. Each fragment has its own motion order. The browser does not animate one large chapter card as a single object.

The camera progress is projected onto a continuous chapter timeline:

CAMERA PROGRESS → CHAPTER PHASE → ASSEMBLY LAYERS → FRAGMENT PHASE → SPATIAL TRANSFORM → COMPOSITION

Every chapter has a local phase and each fragment follows the sequence:

ENTER → FORM → HOLD → TRANSFORM → EXIT

The composition is assembled hierarchically through eight independent layers: chapter metadata, title, subject statement, opening line, explanatory copy, discipline field, taxonomy and footer. Each layer has its own world-depth entry and exit gates, spatial offset, scale and rotation. The title and notation fragments continue their finer-grained motion inside those parent layers. This creates a readable sequence of formation rather than revealing the entire chapter as one simultaneous text cloud.

Assembly is driven only by camera phase. There are no one-shot timers: reverse scrolling unwinds every layer through the exact inverse progress model. The outgoing chapter disassembles in a staggered order while the incoming chapter forms, with both compositions remaining in their separate horizontal transition lanes.

The outgoing and incoming chapters are visible only during a bounded transition window. They travel in opposite horizontal lanes with a viewport-relative clearance, while individual fragments dissolve at different depths. The reading columns do not share the same screen area during the handoff. The nearest chapter remains the single semantic and keyboard-operable chapter; adjacent transition content is visual-only and inert. This allows a spatial crossfade without duplicating interactive or assistive-technology content.

At a chapter centre, the complete composition reaches its readable hold state. During travel, individual words, sentences, topics and equations enter and leave at different offsets. The chapter moves slightly in X/Y/Z, scale and rotation with camera progress. The motion is reversible because every transform is a deterministic function of camera progress, not a one-shot animation timer.

## Discipline-specific visual language

The notation and symbol field uses subject-specific material:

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

The symbol field is tied to the same chapter phase. Its columns travel with the composition instead of running as an unrelated decorative animation. The 3D tunnel shader retains its sixteen discipline-specific lighting and surface-motif profiles.

## Responsive and accessibility behaviour

- Desktop/tablet use a wide text composition with a separate discipline field.
- Mobile uses one reading column with a compact notation strip; symbol rain is removed from the reading surface.
- Text remains selectable and DOM-based. Equations and topic labels remain real text.
- Only the nearest chapter is exposed to assistive technology and receives interactive focus.
- Reverse scrolling reconstructs the exact prior fragment positions from camera progress.
- Reduced-motion mode presents one static, complete chapter and removes spatial transforms.
- The no-WebGL fallback remains explicit.

## Camera and interaction

The camera follows the existing reversible world-space path from Z=0 to Z=1360. Sixteen chapters share that path at equal intervals of 1360/15 world units. Scroll smoothing, camera integration, renderer quality selection and the WebGL2 shader are unchanged by the typography layer.

## Reliability boundaries

- Editorial typography is DOM-based for clear, selectable and responsive text.
- The 3D tunnel remains an independent WebGL2 rendering layer.
- Only the nearest editorial chapter is semantically active.
- AI/ML is presented as analysis and inference. CPS and CEA layers retain deterministic control and independent safety boundaries.
- Cryptography/Web3/Digital Twin and AppSec/SecOps are topic chapters, not claims of certified or production deployments.

## Verification

Run from the repository root:

    python3 scripts/qa/biodigital_webgl_audit.py
    python3 -m unittest discover -s tests -v
    python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
    git diff --check

The Chromium audit checks desktop, tablet and mobile viewports; all sixteen chapter centres; responsive typography; text-block overlap; content clipping; discipline notation; all eight hierarchical assembly layers; monotonic layer formation and reverse-travel state; per-fragment transforms; bounded two-chapter handoffs; cross-chapter text collision checks; assembly and transition screenshots; wheel easing; camera reversibility; reduced motion; and the no-WebGL fallback.
