# BIO-DIGITAL: 16 Spatial Stations

Design language: **BIO-DIGITAL ORGANIC FUTURISM**. The spatial narrative follows the repository's biomimetic systems-engineering direction, translating natural principles into an explicit engineering composition.

BIO-DIGITAL is a single continuous WebGL2 tunnel containing sixteen knowledge and engineering stations. The typography is not rendered as cards or fixed editorial panels. Each text fragment is projected as a separate spatial object around the tunnel axis.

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

The camera keeps one reversible world-space path from Z=0 to Z=1360. Sixteen stations share that path at equal intervals of 1360/15 world units. Each station is a group of independent fragments with its own local X/Y offsets, local depth, scale and X/Y/Z rotation.

As a station approaches, fragments enter from different screen edges and from depth. Their entrance offsets and rotations converge toward the station composition. As the camera advances, the previous station contracts radially toward the tunnel axis, moves deeper into perspective and reduces in scale. The next station begins entering before the previous one has fully disappeared, producing a continuous overlap rather than a binary card swap. All transition values are deterministic functions of camera progress, so reverse scrolling reverses the composition.

The WebGL2 tunnel and the typography share the same curved path function and camera basis. Text remains a separate DOM rendering layer for accessible text, responsive type and predictable performance; its positions are projected from the same world-space coordinate frame as the tunnel.

## Reliability and safety boundaries

- The camera follows scroll with a critically damped second-order spring; reduced-motion mode follows the requested position directly.
- The 3D renderer remains WebGL2 with an explicit no-WebGL fallback.
- Each transition is reversible and does not rely on timers or one-shot animation classes.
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

The browser audit checks all sixteen stations, adjacent-station overlap, the incoming edge-to-axis motion, outgoing convergence, camera reversibility, viewport overflow, WebGL2 initialization and the no-WebGL fallback on desktop, tablet and mobile.
