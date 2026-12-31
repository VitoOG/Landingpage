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


class BioDigitalSpatialTypographyTests(unittest.TestCase):
    def test_exactly_sixteen_stations_are_wired_into_scroll(self):
        self.assertEqual(HTML.count('class="journey-stop"'), 16)
        self.assertEqual(len(STATIONS), 16)
        for station in STATIONS:
            with self.subTest(station=station):
                self.assertIn(f'data-stop="{station}"', HTML)
                self.assertIn(f'key:"{station}"', TUNNEL)
                self.assertIn(f'"key":"{station}"', COMPOSITION)
        self.assertIn("height: 1600vh", CSS)

    def test_legacy_card_panels_are_not_rendered(self):
        self.assertIn('id="world-typography"', HTML)
        self.assertNotIn('id="world-panels"', HTML)
        self.assertNotIn(".world-panel", CSS)
        self.assertIn("world-axis-perspective-cone", ZONES)
        self.assertNotIn("backdrop-filter", CSS)

    def test_spatial_fragments_use_perspective_and_edge_entry(self):
        for token in (
            "data-spatial-fragment", "rotateX(", "rotateY(", "rotateZ(",
            "entryX", "entryY", "radial", "outgoing", "perspective", "preserve-3d"
        ):
            with self.subTest(token=token):
                self.assertIn(token, ZONES + CSS + COMPOSITION)
        self.assertIn("edge-entry-to-vanishing-axis", ZONES)
        self.assertIn("stageFade", ZONES)

    def test_sixteen_stage_shader_profile_is_consistent(self):
        self.assertIn("float values[16]", TUNNEL)
        self.assertIn("z / 1360.0 * 15.0", TUNNEL)
        self.assertIn("z/1360.0*15.0", TUNNEL)
        self.assertIn("semanticScaleAtZ", TUNNEL)

    def test_camera_is_damped_and_reverse_travel_is_supported(self):
        self.assertIn("const omega = 5.8", TUNNEL)
        self.assertIn("progressVelocity", TUNNEL)
        self.assertIn("cameraPosition[2]", TUNNEL)
        self.assertIn("reverseTravel:true", ZONES)
        self.assertNotIn("scroll-snap-type: y proximity", CSS)

    def test_wheel_scroll_is_eased_and_respects_reduced_motion(self):
        self.assertIn('addEventListener("wheel", handleWheel, { passive: false })', TUNNEL)
        self.assertIn("advanceWheelScroll(dt)", TUNNEL)
        self.assertIn("const omega = 10.5", TUNNEL)
        self.assertIn("integratedGpu ? 34 : 64", TUNNEL)
        self.assertIn("integratedGpu ? 720000 : 1800000", TUNNEL)
        self.assertIn("if (reducedMotion.matches || event.defaultPrevented", TUNNEL)
        self.assertIn("cancelWheelSmoothing", TUNNEL)
        self.assertIn("page.mouse.wheel(0, 720)", AUDIT)
        self.assertIn("maxFrameStep", AUDIT)

    def test_spatial_projection_skips_distant_stages(self):
        self.assertIn("stageFragments", ZONES)
        self.assertIn("phase <= -1.12 || phase >= 1.04", ZONES)
        self.assertIn("projectedFragments", ZONES)
        self.assertIn("skippedStages", ZONES)

    def test_reduced_motion_and_fallback_are_preserved(self):
        self.assertIn("prefers-reduced-motion", CSS)
        self.assertIn('id="renderer-fallback"', HTML)
        self.assertIn("showFallback", TUNNEL)
        self.assertIn("window.bioSpatialSnapshot", ZONES)

    def test_documentation_and_audit_cover_sixteen_stations(self):
        self.assertIn("16 Spatial Stations", DOC)
        self.assertIn("all sixteen stations", DOC)
        self.assertIn("STATION_COUNT = 16", AUDIT)
        self.assertIn("outgoing convergence", AUDIT)


if __name__ == "__main__":
    unittest.main()
