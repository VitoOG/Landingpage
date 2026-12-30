import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/index.html"
CSS = ROOT / "experimental/spatial-engine.css"
ENGINE = ROOT / "experimental/spatial-engine.js"
CONTROLLER = ROOT / "experimental/scene-controller.js"
AUDIT = ROOT / "scripts/qa/biodigital-browser-audit.mjs"
DOC = ROOT / "experimental/README.md"


class BioDigitalSpatialMechanicsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.engine = ENGINE.read_text(encoding="utf-8")
        cls.controller = CONTROLLER.read_text(encoding="utf-8")
        cls.audit = AUDIT.read_text(encoding="utf-8")
        cls.doc = DOC.read_text(encoding="utf-8")

    def test_active_page_contains_only_the_two_benchmark_planes(self):
        scenes = re.findall(r'<section\b[^>]*class="scene-plane[^"]*"[^>]*id="([^"]+)"', self.html)
        self.assertEqual(scenes, ["origin", "philosophy"])
        self.assertIn('id="scene-stage"', self.html)
        self.assertIn('id="scroll-track"', self.html)
        for legacy in ("Golden Thread", "data-diagram=", "research-composition", "chapter-nav", "biology-composition", "services catalogue"):
            with self.subTest(legacy=legacy):
                self.assertNotIn(legacy, self.html)

    def test_static_page_loads_only_the_spatial_runtime(self):
        self.assertIn("gsap@3.15.1/dist/gsap.min.js", self.html)
        self.assertIn("gsap@3.15.1/dist/ScrollTrigger.min.js", self.html)
        self.assertIn('id="depth-readout"', self.html)
        self.assertNotIn('aria-label="GOLDEN GREENS CROP"', self.html)
        self.assertIn('src="spatial-engine.js"', self.html)
        self.assertIn('src="scene-controller.js"', self.html)
        for legacy in ("experimental.js", "diagrams.js", "golden-thread.js", "experimental.css", "spatial-world.css"):
            with self.subTest(legacy=legacy):
                self.assertNotIn(legacy, self.html)

    def test_outgoing_and_incoming_planes_use_the_requested_z_model(self):
        self.assertIn("const DEPTH=1800", self.controller)
        self.assertIn("z:-DEPTH", self.controller)
        self.assertIn("scrub:true", self.controller)
        self.assertIn('id:"biodigital-origin-philosophy"', self.controller)
        self.assertIn("window.bioSpatialProgress=progress", self.controller)

    def test_visual_layers_fade_without_flattening_the_scene_plane(self):
        self.assertIn('querySelectorAll(".plane-layer")', self.controller)
        self.assertIn("timeline.to(originLayers,{autoAlpha:0,duration:1},0)", self.controller)
        self.assertIn("timeline.to(philosophyLayers,{autoAlpha:1,duration:1},0)", self.controller)
        self.assertIn("transform-style:preserve-3d", self.css)
        self.assertIn("data-depth=", self.html)
        self.assertIn('setProperty("--layer-z",depth+"px")', self.controller)

    def test_one_shared_progress_moves_tunnel_camera(self):
        self.assertIn("const travelDistance=1800", self.engine)
        self.assertIn("Number(window.bioSpatialProgress)", self.engine)
        self.assertIn("document.addEventListener('bio:progress',requestRender)", self.engine)
        for token in ("ringCount=40", "ribCount=16", "helixCount=4", "i<56", "nearClip", "farClip"):
            with self.subTest(token=token):
                self.assertIn(token, self.engine)

    def test_no_webgl_or_legacy_chapter_engine_is_loaded(self):
        self.assertNotIn("world-canvas", self.html)
        self.assertNotIn("getContext('webgl'", self.controller)
        self.assertNotIn("IntersectionObserver", self.controller)
        self.assertNotIn("Lenis", self.html)
        self.assertNotIn("pin:", self.controller)

    def test_fallbacks_preserve_both_compositions(self):
        self.assertIn("prefers-reduced-motion: reduce", self.controller)
        self.assertIn("staticMode", self.controller)
        self.assertIn('setAttribute("aria-hidden","false")', self.controller)
        self.assertIn("body.spatial-enhanced .scroll-track", self.css)
        self.assertIn("@media(prefers-reduced-motion:reduce)", self.css)

    def test_browser_audit_covers_real_z_positions_midpoint_and_fallbacks(self):
        for token in ("desktop-1440", "mobile-390", "zOrigin", "zPhilosophy", "midpoint",
                      "cameraZ", "reduced-motion", "cdn-fallback", "horizontal overflow",
                      "axe.run", "scene-plane"):
            with self.subTest(token=token):
                self.assertIn(token, self.audit)

    def test_documentation_keeps_eight_scene_content_deferred(self):
        self.assertIn("not an eight-chapter exhibition", self.doc)
        self.assertIn("ORIGIN to PHILOSOPHY", self.doc)
        self.assertIn("visual acceptance", self.doc.lower())


if __name__ == "__main__":
    unittest.main()
