import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/index.html"
CSS = ROOT / "experimental/tunnel-world.css"
ENGINE = ROOT / "experimental/tunnel-world.js"
DOC = ROOT / "experimental/README.md"
AUDIT = ROOT / "scripts/qa/biodigital_webgl_audit.py"


class BioDigitalImmersiveTunnelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.editorial_css = (ROOT / "experimental/editorial-composition.css").read_text(encoding="utf-8")
        cls.zones = (ROOT / "experimental/journey-zones.js").read_text(encoding="utf-8")
        cls.engine = ENGINE.read_text(encoding="utf-8")
        cls.doc = DOC.read_text(encoding="utf-8")
        cls.audit = AUDIT.read_text(encoding="utf-8")

    def test_active_page_has_one_world_canvas_not_layered_scene_planes(self):
        self.assertRegex(self.html, r'<canvas id="world-canvas"[^>]*>')
        self.assertEqual(self.html.count('id="world-canvas"'), 1)
        self.assertIn('id="journey"', self.html)
        self.assertNotIn('id="scene-stage"', self.html)
        self.assertNotIn('id="tunnel-svg"', self.html)
        self.assertNotIn('class="scene-plane', self.html)

    def test_renderer_is_self_contained_webgl2_without_remote_runtime(self):
        self.assertIn('getContext("webgl2"', self.engine)
        self.assertIn("compileShader", self.engine)
        self.assertIn("createProgram", self.engine)
        self.assertIn("gl.drawArrays(gl.TRIANGLES, 0, 3)", self.engine)
        self.assertNotIn("gsap", self.html.lower())
        self.assertNotIn("ScrollTrigger", self.html)
        self.assertNotIn("cdn.jsdelivr.net", self.html + self.engine)
        self.assertNotIn("three.module.js", self.html + self.engine)

    def test_tunnel_is_world_space_geometry_with_depth_features(self):
        for token in (
            "tunnelCenter(float z)", "tunnelRadius(float z, float angle)",
            "float hoop", "float rib", "float bolt", "mapTunnel(vec3 p)",
            "calcNormal(vec3 p)", "mod(p.z, 48.0) - 24.0", "shadeTunnel", "glowAccum", "dustAccum",
            "semanticScale(float z)", "semanticRadius(float z)", "semanticRelief(float z, float angle)"
        ):
            with self.subTest(token=token):
                self.assertIn(token, self.engine)

    def test_native_scroll_drives_camera_position_directly_and_reversibly(self):
        self.assertIn("const TRAVEL_DISTANCE = 1360", self.engine)
        self.assertIn("window.scrollY / scrollRange", self.engine)
        self.assertIn("const z = progress * TRAVEL_DISTANCE", self.engine)
        self.assertIn("samplePath(z + 8.0)", self.engine)
        self.assertIn("cameraForward: [...cameraForward]", self.engine)
        self.assertIn("cameraRight: [...cameraRight]", self.engine)
        self.assertNotIn("scrollTo(", self.engine)
        self.assertNotIn("requestIdleCallback", self.engine)


    def test_semantic_zoom_changes_world_scale_and_surface_geometry(self):
        for token in (
            "float semanticScale(float z)",
            "float semanticRadius(float z)",
            "float semanticRelief(float z, float angle)",
            "semanticScale: semanticScaleAtZ(cameraPosition[2])",
            "return semanticRadius(z) + breathing + organic + ellipse + semanticRelief(z, angle);",
        ):
            with self.subTest(token=token):
                self.assertIn(token, self.engine)

    def test_renderer_has_explicit_fallback_context_loss_and_reduced_motion_paths(self):
        self.assertIn('getContext("webgl2"', self.engine)
        self.assertIn("showFallback", self.engine)
        self.assertIn('"webglcontextlost"', self.engine)
        self.assertIn("reducedMotion.matches ? 0", self.engine)
        self.assertIn('id="renderer-fallback"', self.html)

    def test_hud_and_zone_content_are_semantic_and_responsive(self):
        self.assertIn('aria-labelledby="page-title"', self.html)
        self.assertIn('aria-live="polite"', self.html)
        self.assertIn('id="travel-readout"', self.html)
        self.assertIn('id="progress-fill"', self.html)
        self.assertIn("@media (max-width: 760px)", self.css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", self.css)
        zones_js = (ROOT / "experimental/journey-zones.js").read_text(encoding="utf-8")
        self.assertIn("focusDistance", zones_js)
        self.assertIn("visiblePanelCount", zones_js)


    def test_journey_uses_eight_native_scroll_chapters_and_final_focus_stop(self):
        self.assertEqual(self.html.count('class="journey-stop"'), 8)
        self.assertEqual(self.html.count('class="world-panel world-panel--'), 8)
        self.assertIn("scroll-snap-type:none", self.editorial_css)
        self.assertNotIn("scroll-snap-type:y proximity", self.editorial_css)
        self.assertNotIn("scroll-snap-stop:normal", self.editorial_css)
        self.assertNotIn("scroll-snap-align:start", self.editorial_css)
        self.assertIn("height:800vh", self.editorial_css)
        for key in ("chemistry","physics","biology","mathematics","cybernetics","technology","metaphysics","cosmos"):
            with self.subTest(key=key):
                self.assertIn(f'data-zone="{key}"', self.html)
                self.assertIn(f'key:"{key}"', self.engine)

    def test_camera_and_composition_are_driven_by_continuous_world_depth(self):
        self.assertIn("const omega = 5.8", self.engine)
        self.assertIn("progressVelocity", self.engine)
        self.assertIn("critically-damped-spring/5.8", self.engine)
        self.assertIn("scroll-snap-type:none", self.editorial_css)
        self.assertIn("assemblyProgress = 1 - smoothstep(230, 420, depth)", self.zones)
        self.assertIn('setThresholdClass(part.element, "is-assembled"', self.zones)
        self.assertIn('setThresholdClass(part.element, "is-revealed"', self.zones)
        self.assertIn('element.matches("[data-reveal]")', self.zones)
        self.assertIn('assemblyDriver: "world-depth-progress"', self.zones)
        self.assertIn("approach_samples", self.audit)
        self.assertIn("allDetailsRevealed", self.audit)

    def test_editorial_content_is_revealed_as_floating_text_not_cards(self):
        for token in (
            "editorial-opening", "editorial-fragment", "editorial-term", "editorial-figure",
            ".editorial-title.is-assembled", "translate3d(0,15px,0)",
            ".editorial-title::after", ".editorial-stage::before",
            "stroke-dashoffset:0", ".world-panel__frame", "backdrop-filter:none",
            "background:transparent", "border:0"
        ):
            with self.subTest(token=token):
                self.assertIn(token, self.editorial_css)
        composition = (ROOT / "experimental/editorial-composition.js").read_text(encoding="utf-8")
        self.assertIn("renderFragments", self.html + composition)
        for token in ("chemistry","physics","biology","mathematics","cybernetics","technology","metaphysics","cosmos"):
            with self.subTest(chapter=token):
                self.assertIn(token, composition)
        self.assertIn("DISCIPLINE / SUBDOMAINS", composition)
        self.assertIn("Cormorant+Garamond", self.html)
        self.assertIn("IBM+Plex+Mono", self.html)
        self.assertIn("Manrope", self.html)
        self.assertIn("focusDistance = 184.3", self.zones)
        self.assertIn("panel.classList.toggle(\"is-focused\", focused)", self.zones)
        self.assertIn("revealModel: \"layered-assembly\"", self.zones)
        self.assertNotIn("filter:blur(var(--focus-blur", self.editorial_css)

    def test_documentation_and_browser_audit_match_the_live_renderer(self):
        self.assertIn("BIO-DIGITAL ORGANIC FUTURISM", self.doc)
        self.assertIn("WebGL 2 fragment raymarcher", self.doc)
        self.assertIn("Cybernetics: the art of regulation", self.doc)
        self.assertIn("Cormorant Garamond", self.doc)
        self.assertIn("cameraZ(p) = D * p", self.doc)
        for token in ("WebGL 2", "bioTunnelSnapshot", "0.142857", "0.285714", "0.571429", "0.857143", "scrollSnapType", "reverse"):
            with self.subTest(token=token):
                self.assertIn(token, self.audit)


if __name__ == "__main__":
    unittest.main()
