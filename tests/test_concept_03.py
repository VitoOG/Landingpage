import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/concept-03/index.html"
CSS = ROOT / "experimental/concept-03/concept-03.css"
JS = ROOT / "experimental/concept-03/concept-03.js"


class GoldenThreadConceptTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.js = JS.read_text(encoding="utf-8")

    def test_route_is_isolated_and_not_indexable(self):
        self.assertIn('name="robots" content="noindex,follow"', self.html)
        self.assertIn('data-concept="03"', self.html)
        self.assertIn("The Golden Thread", self.html)
        self.assertIn("GOLDEN GREENS CROP", self.html)

    def test_story_contains_three_visual_states_and_fate_question(self):
        self.assertIn('data-stage="0" data-morph="0"', self.html)
        self.assertIn('data-stage="1" data-morph="1"', self.html)
        self.assertIn('data-stage="2" data-morph="2"', self.html)
        self.assertIn('data-stage="3" data-morph="2"', self.html)
        for option in ("surface", "particle", "ionic"):
            self.assertIn(f'data-fate="{option}"', self.html)

    def test_scientific_boundary_is_explicit(self):
        self.assertIn("not a claim that plants already produce gold", self.html)
        self.assertIn("not proof that the plant has internalised the particles", self.html)
        for pmid in ("23102049", "24736522", "34102370"):
            self.assertIn(pmid, self.html)
        self.assertIn("PMC4224293", self.html)

    def test_visual_and_interaction_contracts_exist(self):
        self.assertIn('id="matter-field"', self.html)
        self.assertIn('getContext("webgl"', self.js)
        self.assertIn("drawFallback", self.js)
        self.assertIn("makeRootPaths", self.js)
        self.assertIn("setLanguage", self.js)
        self.assertIn("IntersectionObserver", self.js)
        self.assertIn("prefers-reduced-motion", self.css)
        self.assertIn("@media(max-width:700px)", self.css)

    def test_shared_brand_assets_resolve(self):
        self.assertIn('<span class="wordmark-name">GOLDEN GREENS CROP</span>', self.html)
        self.assertIn('rel="icon" type="image/svg+xml"', self.html)
        self.assertTrue((ROOT / "assets/brand/golden-greens-crop-mark.svg").is_file())


if __name__ == "__main__":
    unittest.main()
