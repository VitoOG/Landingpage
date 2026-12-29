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

    def test_tunnel_is_connected_across_multiple_cross_sections(self):
        self.assertIn("const ringCount = 24", self.js)
        self.assertIn("const ringStep = 280", self.js)
        self.assertIn("const ribCount = 12", self.js)
        self.assertIn("h<4", self.js)
        self.assertIn("function pathForRing", self.js)
        self.assertIn("function worldPoint", self.js)
        self.assertIn("className='tunnel-beam'", self.js)
        self.assertIn("className='portal'", self.js)
        self.assertIn("marginTop=(-length/2)", self.js)
        self.assertIn("rotate3d(", self.js)
        self.assertNotIn("rotateZ(", self.js)

    def test_camera_is_one_scroll_driven_z_translation(self):
        self.assertIn("const travelDistance = 6400", self.js)
        self.assertIn("window.scrollY/maxScroll", self.js)
        self.assertIn("translate3d(0,0,'+travel.toFixed(2)+'px)", self.js)
        self.assertIn("requestAnimationFrame(update)", self.js)
        self.assertIn("addEventListener('scroll',requestUpdate", self.js)
        self.assertNotIn("setInterval(", self.js)
        self.assertNotIn("requestAnimationFrame(render)", self.js)

    def test_depth_and_parallax_layers_are_separate(self):
        for layer in (
            "depth-field--far", "depth-field--mid", "depth-field--near",
            "particle-field", "foreground-field", "tunnel-beam.is-helix",
        ):
            with self.subTest(layer=layer):
                self.assertIn(layer, self.css)
        self.assertIn("42;i++", self.js)
        self.assertIn("is-helix", self.js)
        self.assertIn("foreground-line", self.js)
        self.assertIn("transform-style:preserve-3d", self.css)

    def test_responsive_and_reduced_motion_contract(self):
        self.assertIn("window.innerWidth<=700", self.js)
        self.assertIn("@media(max-width:700px)", self.css)
        self.assertIn("prefers-reduced-motion", self.css)
        self.assertIn("prefers-reduced-motion", self.js)
        self.assertIn("reduced?0:progress*travelDistance", self.js)
        self.assertIn("window.addEventListener('resize'", self.js)

    def test_projective_geometry_uses_aligned_world_coordinates(self):
        self.assertIn("(point.x-500)/1000*size.width", self.js)
        self.assertIn("(point.y-350)/700*size.height", self.js)
        self.assertIn("worldPoint(i,angle,1,size)", self.js)
        self.assertIn("worldPoint(i+1,angle,1,size)", self.js)
        self.assertIn("beam.style.marginTop=(-length/2)", self.js)
        self.assertIn("line.style.marginLeft=(-width*.11)", self.js)

    def test_route_anchors_and_accessible_shell_are_preserved(self):
        for identifier in (
            "origin", "philosophy", "biology", "engineering",
            "intelligence", "integration", "research", "contact",
        ):
            with self.subTest(identifier=identifier):
                self.assertIn(f'id="{identifier}"', self.html)
        self.assertIn('role="region"', self.html)
        self.assertIn('aria-label="BIO-DIGITAL continuous spatial tunnel"', self.html)
        self.assertIn('id="scroll-track"', self.html)
        self.assertIn('class="sr-only"', self.html)
        self.assertIn('rel="icon" type="image/svg+xml"', self.html)

    def test_engine_has_no_webgl_or_legacy_scene_dependency(self):
        for legacy in ("getContext('webgl')", "uniform float uTravel", "sdTunnelRing", "IntersectionObserver"):
            with self.subTest(legacy=legacy):
                self.assertNotIn(legacy, self.js)
        self.assertNotIn("filter:blur(", self.css)
        self.assertNotIn("filter: blur(", self.css)

    def test_browser_audit_checks_motion_geometry_and_viewports(self):
        for assertion in (
            "document.querySelectorAll(\".portal\").length===24",
            "document.querySelectorAll(\".tunnel-beam\").length>300",
            "document.querySelectorAll(\".tunnel-particle\").length",
            "cameraZ",
            "horizontal overflow",
            "reduced motion",
            "screenshots",
        ):
            with self.subTest(assertion=assertion):
                self.assertIn(assertion, self.audit)
        self.assertIn("desktop-1440", self.audit)
        self.assertIn("mobile-390", self.audit)


if __name__ == "__main__":
    unittest.main()
