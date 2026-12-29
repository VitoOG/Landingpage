import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME_PAGES = ("index.html", "ru/index.html", "es/index.html", "fr/index.html")
EXPECTED_SECTIONS = ["top", "profile", "scope", "services", "method", "work", "bio-digital", "principles", "contact"]
EXPECTED_EN_SECTIONS = ["top", "profile", "scope", "method", "work", "bio-digital", "principles", "contact"]


class MultilingualPageParityTests(unittest.TestCase):
    def test_all_homepages_use_their_expected_section_order(self):
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            section_ids = re.findall(r'<section\b[^>]*\bid="([^"]+)"', html)
            expected = EXPECTED_EN_SECTIONS if route == "index.html" else EXPECTED_SECTIONS
            with self.subTest(route=route):
                self.assertEqual(section_ids, expected)

    def test_all_homepages_have_expected_content_card_counts(self):
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertEqual(html.count('class="scope-item"'), 6)
                expected_preview_count = 0 if route == "index.html" else 4
                self.assertEqual(html.count('class="service-preview-card"'), expected_preview_count)
                self.assertNotIn('class="service-card"', html)
                self.assertEqual(html.count('<li><span class="step-number">'), 5)
                self.assertEqual(html.count('class="work-card"'), 4)
                principles_start = html.index('<div class="principles-grid">')
                principles_html = html[principles_start:html.index("</section>", principles_start)]
                self.assertEqual(principles_html.count("<h3>"), 6)
                self.assertIn('id="profile"', html)
                self.assertIn('id="principles"', html)

    def test_bio_digital_bridge_is_localized_and_preserves_primary_cta(self):
        expected = {
            "index.html": ("experimental/", "ENTER BIO-DIGITAL", "services/"),
            "ru/index.html": ("../experimental/", "ОТКРЫТЬ BIO-DIGITAL", "services/"),
            "es/index.html": ("../experimental/", "ENTRAR EN BIO-DIGITAL", "services/"),
            "fr/index.html": ("../experimental/", "ENTRER DANS BIO-DIGITAL", "services/"),
        }
        for route, (href, label, primary_href) in expected.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertEqual(html.count('id="bio-digital"'), 1)
                self.assertIn(f'href="{href}"><span>{label}</span>', html)
                self.assertIn('class="bio-bridge-art"', html)
                self.assertIn('class="button button-primary" href="' + primary_href + '"', html)
                self.assertIn('id="contact"', html)

    def test_shared_display_body_and_mono_fonts_are_loaded_on_every_homepage(self):
        tokens = (ROOT / "css/tokens.css").read_text(encoding="utf-8")
        self.assertIn('--font-display: "Cormorant Garamond"', tokens)
        self.assertIn('--font-sans: "Manrope"', tokens)
        self.assertIn('--font-mono: "IBM Plex Mono"', tokens)
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertIn("Cormorant+Garamond", html)
                self.assertIn("Manrope", html)
                self.assertIn("IBM+Plex+Mono", html)
                if route == "index.html":
                    self.assertNotIn("service-preview.css", html)
                else:
                    self.assertIn("service-preview.css", html)
                self.assertNotIn("Bad+Script", html)

    def test_shared_typography_is_loaded_on_all_localized_catalogues(self):
        catalogue_pages = ("services/index.html", "ru/services/index.html", "es/services/index.html", "fr/services/index.html")
        for route in catalogue_pages:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertIn("Cormorant+Garamond", html)
                self.assertIn("Manrope", html)
                self.assertIn("IBM+Plex+Mono", html)

    def test_spatial_configurator_links_to_the_matching_locale(self):
        expected_urls = {
            "index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "ru/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "es/index.html": "https://vitoog.github.io/golden-greens-spatial-system/es/",
            "fr/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
        }
        for route, expected in expected_urls.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertIn(expected, html)


if __name__ == "__main__":
    unittest.main()
