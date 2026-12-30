import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/concept-03/index.html"


class SpatialPrototypeCompatibilityRouteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")

    def test_legacy_route_forwards_to_the_spatial_origin(self):
        self.assertIn('name="robots" content="noindex,follow"', self.html)
        self.assertIn('http-equiv="refresh" content="0;url=../#origin"', self.html)
        self.assertIn('window.location.replace("../#origin")', self.html)
        self.assertIn('href="../#origin"', self.html)
        self.assertIn("ORIGIN → PHILOSOPHY", self.html)
        self.assertNotIn("Golden Thread", self.html)
        self.assertNotIn("concept-03.js", self.html)
        self.assertNotIn('id="matter-field"', self.html)

    def test_legacy_route_preserves_brand_and_favicon(self):
        self.assertIn('<span class="wordmark-name">GOLDEN GREENS CROP</span>', self.html)
        self.assertIn('rel="icon" type="image/svg+xml"', self.html)
        self.assertTrue((ROOT / "assets/brand/golden-greens-crop-mark.svg").is_file())


if __name__ == "__main__":
    unittest.main()
