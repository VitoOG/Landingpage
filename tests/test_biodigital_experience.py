import unittest
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/index.html"
CSS = ROOT / "experimental/experimental.css"
WORLD_CSS = ROOT / "experimental/spatial-world.css"
ENGINE = ROOT / "experimental/spatial-engine.js"
CONTROLLER = ROOT / "experimental/scene-controller.js"
RUNTIME = ROOT / "experimental/experimental.js"
DIAGRAMS = ROOT / "experimental/diagrams.js"
GOLDEN = ROOT / "experimental/golden-thread.js"
AUDIT = ROOT / "scripts/qa/biodigital-browser-audit.mjs"


class BioDigitalSpatialExperienceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.world_css = WORLD_CSS.read_text(encoding="utf-8")
        cls.engine = ENGINE.read_text(encoding="utf-8")
        cls.controller = CONTROLLER.read_text(encoding="utf-8")
        cls.runtime = RUNTIME.read_text(encoding="utf-8")
        cls.diagrams = DIAGRAMS.read_text(encoding="utf-8")
        cls.golden = GOLDEN.read_text(encoding="utf-8")
        cls.audit = AUDIT.read_text(encoding="utf-8")

    def test_exactly_eight_semantic_scenes_are_present_in_document_order(self):
        expected = ["origin", "philosophy", "biology", "engineering",
                    "intelligence", "integration", "research", "contact"]
        actual = []
        for match in re.finditer(r'<section\b([^>]*)>', self.html):
            attrs = match.group(1)
            if 'class="chapter' not in attrs:
                continue
            scene = re.search(r'\bid="([^"]+)"', attrs)
            if scene:
                actual.append(scene.group(1))
        self.assertEqual(actual, expected)
        for identifier in expected:
            self.assertIn('href="#' + identifier + '"', self.html)

    def test_content_and_existing_interactions_are_restored(self):
        for fragment in (
            "ENGINEERING &amp; R&amp;D", "Root-zone exchange", "DETERMINISTIC",
            "AI / ADVISORY", "HYPOTHESIS", "Golden Thread", "data-detail-panel=",
            "data-diagram=", "data-golden-stage=", "data-golden-fate="
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.html)
        self.assertIn("bio:language", self.diagrams)
        self.assertIn("bio:language", self.golden)
        self.assertIn("HARDWARE / OT / EDGE / DATA", self.runtime)
        self.assertIn("webglcontextlost", self.runtime)

    def test_gsap_scrolltrigger_is_pinned_and_progressive(self):
        self.assertIn("gsap@3.15.1/dist/gsap.min.js", self.html)
        self.assertIn("gsap@3.15.1/dist/ScrollTrigger.min.js", self.html)
        self.assertIn('id="main" class="scroll-container"', self.html)
        self.assertIn('class="spatial-viewport"', self.html)
        self.assertIn('class="spatial-scene"', self.html)
        self.assertIn('id="tunnel-svg"', self.html)
        self.assertIn('prefers-reduced-motion: no-preference', self.controller)
        self.assertIn("startStaticFallback", self.controller)

    def test_one_scroll_progress_controls_scene_planes_and_tunnel(self):
        for fragment in (
            'scrub: true', 'start: "top top"', 'end: "bottom bottom"',
            'z: () => -depth()', 'autoAlpha: 0', 'z: 0',
            'window.bioSpatialProgress = progress',
            'new CustomEvent("bio:progress"', 'new CustomEvent("bio:scene"'
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.controller)
        self.assertIn("window.bioSpatialProgress", self.engine)
        self.assertIn('document.addEventListener(\'bio:progress\',requestRender)', self.engine)
        self.assertIn('document.addEventListener("bio:scene"', self.runtime)

    def test_scene_accessibility_and_navigation_are_managed(self):
        self.assertIn("slide.inert = !active", self.controller)
        self.assertIn('slide.setAttribute("aria-hidden", String(!active))', self.controller)
        self.assertIn('aria-current", "location"', self.controller)
        self.assertIn('slides[index].scrollTop = 0;', self.controller)
        self.assertIn('link.getAttribute("href").slice(1)', self.controller)
        self.assertIn('window.scrollTo({top: targetY, behavior: "smooth"})', self.controller)
        self.assertIn('aria-label="Exhibition chapters"', self.html)
        self.assertIn('class="skip-link"', self.html)

    def test_tunnel_geometry_and_reduced_motion_contract_are_preserved(self):
        for fragment in (
            "const ringCount=40", "const ringSpacing=300", "const ribCount=16",
            "const helixCount=4", "const travelDistance=6400",
            "focalLength/(focalLength+distance)", "function updateGeometry(cameraZ)",
            "distance<=nearClip", "requestAnimationFrame(render)"
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.engine)
        self.assertIn("prefers-reduced-motion", self.engine)
        self.assertIn("prefers-reduced-motion", self.world_css)
        self.assertIn("transform-style:preserve-3d", self.world_css)
        self.assertIn("overflow-y:auto", self.world_css)
        self.assertIn("grid-template-columns:repeat(4", self.world_css)

    def test_browser_audit_covers_all_chapters_transitions_and_responsive_modes(self):
        for fragment in (
            "bioSpatialReady", "dataset.activeScene", "scene-",
            "midpoint", "reduced motion", "desktop-1440", "mobile-390",
            "tunnel-ring", "axe.run", "horizontal overflow",
            "chapter navigation is out of sync", "page scroll did not resume"
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.audit)


if __name__ == "__main__":
    unittest.main()
