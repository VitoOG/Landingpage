import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "experimental/index.html").read_text(encoding="utf-8")
TUNNEL = (ROOT / "experimental/tunnel-world.js").read_text(encoding="utf-8")
ZONES = (ROOT / "experimental/journey-zones.js").read_text(encoding="utf-8")
COMPOSITION = (ROOT / "experimental/editorial-composition.js").read_text(encoding="utf-8")
CSS = (ROOT / "experimental/editorial-composition.css").read_text(encoding="utf-8")
DOC = (ROOT / "experimental/README.md").read_text(encoding="utf-8")
AUDIT = (ROOT / "scripts/qa/biodigital_webgl_audit.py").read_text(encoding="utf-8")

STATIONS = (
    "mathematics", "physics", "chemistry", "biology", "metaphysics", "cybernetics",
    "computer-science", "it", "cryptography-web3-digital-twin", "ai-ml", "runtime",
    "embedded-ot", "iot-automation", "cps", "cea-applications", "appsec-secops"
)


class BioDigitalEditorialExperienceTests(unittest.TestCase):
    def test_exactly_sixteen_stations_have_a_longer_reading_interval(self):
        self.assertEqual(HTML.count('class="journey-stop"'), 16)
        self.assertEqual(len(STATIONS), 16)
        for station in STATIONS:
            with self.subTest(station=station):
                self.assertIn(f'data-stop="{station}"', HTML)
                self.assertIn(f'"key":"{station}"', COMPOSITION)
        self.assertIn("height: 2400vh", CSS)

    def test_chapters_are_split_into_independently_moving_fragments(self):
        for token in (
            "spatial-fragment", "motionOrder", "spatial-title-word",
            "spatial-inline-word", "spatial-copy-group", "field-equation"
        ):
            with self.subTest(token=token):
                self.assertIn(token, COMPOSITION)
        self.assertIn("motionOrder", COMPOSITION)
        self.assertIn("fragmentProgress", ZONES)
        self.assertIn("updateFragment", ZONES)
        self.assertIn("translate3d", ZONES)
        self.assertIn("transform-style: preserve-3d", CSS)
        self.assertIn("perspective: 1180px", CSS)
        self.assertIn("fragmentProgress(parentProgress, sequenceIndex, sequenceCount)", ZONES)
        self.assertIn("const fragmentParents = new WeakMap()", ZONES)
        self.assertIn("fragmentParents.get(node)", ZONES)
        self.assertIn("--fragment-progress", ZONES)
        self.assertIn("dataset.motionIndex", COMPOSITION)
        self.assertIn("dataset.motionCount", COMPOSITION)
        self.assertIn('word.dataset.motionPart = "word"', COMPOSITION)
        self.assertIn("function countWords(value)", COMPOSITION)
        self.assertIn("copyWordCount", COMPOSITION)
        self.assertIn("termWordCount", COMPOSITION)
        self.assertIn('appendWords(openingText, chapter.opening, 3.0, "spatial-inline-word")', COMPOSITION)
        self.assertIn('partialCopyWordCount', AUDIT)
        self.assertIn('sample["partialCopyWordCount"] >= 4', AUDIT)
        self.assertIn("(112 + Math.abs(fan) * 170", ZONES)
        self.assertIn("(420 + lane * 90)", ZONES)
        self.assertIn("start + 0.28", ZONES)
        self.assertIn("const TRANSITION_CLEARANCE = 1.08", ZONES)
        self.assertIn("transitionClearanceRatio: TRANSITION_CLEARANCE", ZONES)
        self.assertNotIn("single-active-editorial-frame", ZONES)

    def test_chapter_composition_assembles_as_eight_depth_driven_layers(self):
        for layer in ("head", "title", "statement", "opening", "copy", "field", "terms", "footer"):
            with self.subTest(layer=layer):
                self.assertIn(f'), "{layer}")', COMPOSITION)
        self.assertIn("ASSEMBLY_PROFILES", ZONES)
        self.assertLess(ZONES.index("const ASSEMBLY_PROFILES"), ZONES.index("const stageLayers"))
        self.assertIn("enter:[-0.66,-0.46]", ZONES)
        self.assertIn("enter:[-0.56,-0.30]", ZONES)
        self.assertIn("from:[-72,18,-260]", ZONES)
        self.assertIn("from:[148,8,-290]", ZONES)
        self.assertIn("phases = (-0.52, -0.26, -0.16, -0.04)", AUDIT)
        self.assertIn('assemblyLayer(element("div", "spatial-opening-layer"), "opening")', COMPOSITION)
        self.assertIn('appendWords(openingText, chapter.opening, 3.0, "spatial-inline-word")', COMPOSITION)
        self.assertIn('dualRoleLayers:nodes.filter(node => node.classList.contains("spatial-fragment"))', AUDIT)
        self.assertIn('not sample["dualRoleLayers"]', AUDIT)
        self.assertIn('partialFragmentCount', AUDIT)
        self.assertIn('sample["partialFragmentCount"] >= 3', AUDIT)
        self.assertIn('if sample_index == 0:', AUDIT)
        self.assertIn('"assembly-entry"', AUDIT)
        self.assertIn('expected_layers = ("head", "title", "statement", "opening", "copy", "terms", "field", "footer")', AUDIT)
        self.assertIn("updateAssemblyLayer", ZONES)
        self.assertIn("assemblyProgress", ZONES)
        self.assertIn('assemblyModel: reduce.matches', ZONES)
        self.assertIn("hierarchical-world-depth-assembly", ZONES)
        self.assertIn("audit_hierarchical_assembly", AUDIT)
        self.assertIn("completeAtHold", AUDIT)
        self.assertIn("effectiveOpacity", AUDIT)

    def test_transition_has_continuous_phases_and_a_bounded_two_chapter_overlap(self):
        for phase in ("ENTER", "FORM", "HOLD", "TRANSFORM", "EXIT"):
            with self.subTest(phase=phase):
                self.assertIn(f'"{phase}"', ZONES)
        self.assertIn("per-fragment-enter-form-hold-transform-exit", ZONES)
        self.assertIn('stage.classList.toggle("is-present", present)', ZONES)
        self.assertIn("visibleStationCount: visibleStates.length", ZONES)
        self.assertIn(".world-stage.is-present", CSS)
        self.assertIn("transition leaves the spatial crossfade", AUDIT)
        self.assertIn('fragment_motion[0]["animated"]>=5', AUDIT)
        self.assertIn('fragment_motion[1]["animated"]>=3', AUDIT)
        self.assertIn('fragment_motion[1]["animatedByLayer"].get("title",0)>=1', AUDIT)
        self.assertIn("audit_transition_clearance", AUDIT)
        self.assertIn("copyGroup", AUDIT)
        self.assertIn("horizontalGap", AUDIT)
        self.assertIn("collisionCount", AUDIT)

    def test_discipline_specific_notation_and_symbol_field_exist(self):
        for token in (
            "fieldLabel", "notation", "symbols", "buildRain", "field-rain-lane",
            "MATHEMATICAL NOTATION", "MOLECULAR STRUCTURE", "PHYSICAL LAWS",
            "BIOLOGICAL PROCESSES", "CYBER-PHYSICAL LOOP", "CONTROLLED ENVIRONMENT",
            "SECURITY OPERATIONS"
        ):
            with self.subTest(token=token):
                self.assertIn(token, COMPOSITION)
        self.assertIn("field-rain", CSS)
        self.assertIn("field-equation", CSS)
        self.assertNotIn("@keyframes symbol-rain", CSS)

    def test_tunnel_has_sixteen_discipline_specific_lighting_profiles(self):
        self.assertIn("vec3 palette[16]", TUNNEL)
        self.assertIn("float motifs[16]", TUNNEL)
        self.assertIn("z / 1360.0 * 15.0", TUNNEL)
        self.assertIn("semanticFeature(index, z, angle)", TUNNEL)
        self.assertIn("theme * themeMotif * 0.22", TUNNEL)

    def test_reading_typography_has_desktop_and_mobile_minimums(self):
        self.assertIn("clamp(14px, 1.12vw, 17px)", CSS)
        self.assertIn("font-size: 14px", CSS)
        self.assertIn("font-size: 13px", CSS)
        self.assertIn("font-size: 9px", CSS)
        self.assertIn("grid-template-columns: minmax(0, 1fr)", CSS)

    def test_camera_scroll_accessibility_and_reduced_motion_are_preserved(self):
        self.assertIn("advanceWheelScroll(dt)", TUNNEL)
        self.assertIn("const omega = 3.5", TUNNEL)
        self.assertIn("Math.min((now - lastFrameTime) / 1000, 0.25)", TUNNEL)
        self.assertIn("const omega = 5.8", TUNNEL)
        self.assertIn("cancelWheelSmoothing", TUNNEL)
        self.assertIn("prefers-reduced-motion", CSS)
        self.assertIn("accessibilityStationCount: 1", ZONES)
        self.assertIn("window.bioSpatialSnapshot", ZONES)
        self.assertIn("reverseTravel: true", ZONES)
        self.assertIn("page.mouse.wheel(0, 720)", AUDIT)

    def test_no_webgl_fallback_and_documentation_are_preserved(self):
        self.assertIn('id="renderer-fallback"', HTML)
        self.assertIn("showFallback", TUNNEL)
        self.assertIn("16 Scroll-Driven Spatial Chapters", DOC)
        self.assertIn("per-fragment", DOC)
        self.assertIn("STATION_COUNT = 16", AUDIT)


if __name__ == "__main__":
    unittest.main()
