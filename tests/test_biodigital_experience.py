import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/index.html"
CSS = ROOT / "experimental/spatial-engine.css"
JS = ROOT / "experimental/spatial-engine.js"
AUDIT = ROOT / "scripts/qa/biodigital-browser-audit.mjs"


class BioDigitalSpatialMechanicsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.js = JS.read_text(encoding="utf-8")
        cls.audit = AUDIT.read_text(encoding="utf-8")

    def test_entrypoint_is_a_clean_spatial_shell(self):
        for asset in ('href="spatial-engine.css"', 'src="spatial-engine.js"'):
            self.assertIn(asset, self.html)
        for legacy in (
            "experimental.css", "experimental.js", "spatial-camera.css",
            "spatial-camera.js", "diagrams.js", "golden-thread.js",
            'id="world-canvas"', 'class="chapter"',
        ):
            with self.subTest(legacy=legacy):
                self.assertNotIn(legacy, self.html)
        self.assertIn('name="robots" content="noindex,follow"', self.html)
        self.assertIn("GOLDEN GREENS CROP", self.html)
        self.assertIn("golden-greens-crop-mark.svg", self.html)

    def test_tunnel_is_a_perspective_projected_volume(self):
        self.assertIn("const ringCount=40", self.js)
        self.assertIn("const ringSpacing=300", self.js)
        self.assertIn("const ribCount=16", self.js)
        self.assertIn("const helixCount=4", self.js)
        self.assertIn("function project(point,distance)", self.js)
        self.assertIn("focalLength/(focalLength+distance)", self.js)
        self.assertIn("function updateGeometry(cameraZ)", self.js)
        self.assertIn("class:'tunnel-ring'", self.js)
        self.assertIn("class:'tunnel-rib'", self.js)
        self.assertIn("class:'tunnel-helix'", self.js)

    def test_camera_is_scroll_driven_and_passed_portals_are_clipped(self):
        self.assertIn("const travelDistance=6400", self.js)
        self.assertIn("progress*travelDistance", self.js)
        self.assertIn("firstDistance+i*ringSpacing-cameraZ", self.js)
        self.assertIn("distance<=nearClip", self.js)
        self.assertIn("requestAnimationFrame(render)", self.js)
        self.assertIn("addEventListener('scroll',requestRender", self.js)
        self.assertNotIn("setInterval(", self.js)
        self.assertNotIn("requestAnimationFrame(animate)", self.js)

    def test_depth_layers_are_integrated_in_the_same_perspective_model(self):
        for selector in ('id="tunnel-ribs"', 'id="tunnel-helices"', 'id="tunnel-rings"', 'id="tunnel-particles"'):
            self.assertIn(selector, self.html)
        self.assertIn("const farClip=9800", self.js)
        self.assertIn("const particleNodes=[]", self.js)
        self.assertIn("particleLayer.appendChild(circle)", self.js)
        self.assertIn(".tunnel-rib.is-energy", self.css)
        self.assertIn(".tunnel-helix", self.css)

    def test_responsive_and_reduced_motion_contract(self):
        self.assertIn("prefers-reduced-motion", self.js)
        self.assertIn("reduced?0:progress*travelDistance", self.js)
        self.assertIn("window.addEventListener('resize'", self.js)
        self.assertIn("@media(max-width:700px)", self.css)

    def test_camera_and_accessibility_landmarks_are_named_consistently(self):
        self.assertIn('aria-labelledby="spatial-title"', self.html)
        self.assertIn('id="spatial-title"', self.html)
        self.assertNotIn('role="region"', self.html)
        self.assertNotIn('aria-label="Golden Greens Crop home"', self.html)
        for identifier in (
            "origin", "philosophy", "biology", "engineering",
            "intelligence", "integration", "research", "contact",
        ):
            with self.subTest(identifier=identifier):
                self.assertIn(f'id="{identifier}"', self.html)

    def test_browser_audit_checks_tunnel_survives_full_camera_travel(self):
        for assertion in (
            'document.querySelectorAll(".tunnel-ring").length===40',
            'document.querySelectorAll(".tunnel-rib").length===16',
            'helices:document.querySelectorAll(".tunnel-helix").length',
            'end.visibleRings<10',
            'crossing-approach',
            'crossing-exit',
            'crossing.firstRingVisible',
            'crossing.nextRingVisible',
            'reduced motion',
            'desktop-1440',
            'mobile-390',
        ):
            with self.subTest(assertion=assertion):
                self.assertIn(assertion, self.audit)
        self.assertIn("failureSummary", self.audit)
        self.assertIn("const maxScroll=await page.evaluate", self.audit)
        self.assertNotIn("const maxScroll=Math.max(1,document.documentElement", self.audit)


if __name__ == "__main__":
    unittest.main()
