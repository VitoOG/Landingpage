import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME_PAGES = (
    "index.html", "ru/index.html", "es/index.html", "fr/index.html",
    "lv/index.html", "pl/index.html",
)
SERVICE_PAGES = (
    "services/index.html", "ru/services/index.html", "es/services/index.html",
    "fr/services/index.html", "lv/services/index.html", "pl/services/index.html",
)
EXPECTED_SECTIONS = [
    "top", "profile", "scope", "method", "work", "bio-digital", "principles", "contact",
]
BIO_BRIDGE = {
    "index.html": ("experimental/", "ENTER BIO-DIGITAL"),
    "ru/index.html": ("../experimental/", "ОТКРЫТЬ BIO-DIGITAL"),
    "es/index.html": ("../experimental/", "ENTRAR EN BIO-DIGITAL"),
    "fr/index.html": ("../experimental/", "ENTRER DANS BIO-DIGITAL"),
    "lv/index.html": ("../experimental/", "ATVĒRT BIO-DIGITAL"),
    "pl/index.html": ("../experimental/", "WEJDŹ DO BIO-DIGITAL"),
}


class MultilingualPageParityTests(unittest.TestCase):
    def test_all_six_homepages_use_the_same_section_order(self):
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            section_ids = re.findall(r'<section\b[^>]*\bid="([^"]+)"', html)
            with self.subTest(route=route):
                self.assertEqual(section_ids, EXPECTED_SECTIONS)

    def test_services_are_not_duplicated_as_homepage_preview_cards(self):
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertNotIn('id="services"', html)
                self.assertNotIn('class="service-preview-card"', html)
                self.assertNotIn("service-preview.css", html)
                self.assertIn('href="services/">', html)

    def test_all_homepages_preserve_core_content_and_card_counts(self):
        for route in HOME_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertEqual(html.count('class="scope-item"'), 6)
                self.assertEqual(html.count('<li><span class="step-number">'), 5)
                self.assertEqual(html.count('class="work-card"'), 4)
                principles_start = html.index('<div class="principles-grid">')
                principles_html = html[principles_start:html.index("</section>", principles_start)]
                self.assertEqual(principles_html.count("<h3>"), 6)
                self.assertIn('id="profile"', html)
                self.assertIn('id="principles"', html)

    def test_bio_digital_bridge_is_localized_and_preserves_service_cta(self):
        for route, (href, label) in BIO_BRIDGE.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertEqual(html.count('id="bio-digital"'), 1)
                self.assertIn(f'href="{href}"><span>{label}</span>', html)
                self.assertIn('class="bio-bridge-art"', html)
                if route == "ru/index.html":
                    self.assertIn('class="button button-primary" href="services/#service-a"', html)
                else:
                    self.assertIn('class="button button-primary" href="services/"', html)
                self.assertIn('id="contact"', html)

    def test_shared_typography_is_loaded_on_every_home_and_services_page(self):
        tokens = (ROOT / "css/tokens.css").read_text(encoding="utf-8")
        self.assertIn('--font-display: "Cormorant Garamond"', tokens)
        self.assertIn('--font-sans: "Manrope"', tokens)
        self.assertIn('--font-mono: "IBM Plex Mono"', tokens)
        for route in HOME_PAGES + SERVICE_PAGES:
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertIn("Cormorant+Garamond", html)
                self.assertIn("Manrope:wght@400;500;600;700", html)
                self.assertIn("IBM+Plex+Mono", html)

    def test_spatial_configurator_links_to_the_expected_locale(self):
        expected_urls = {
            "index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "ru/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "es/index.html": "https://vitoog.github.io/golden-greens-spatial-system/es/",
            "fr/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "lv/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
            "pl/index.html": "https://vitoog.github.io/golden-greens-spatial-system/",
        }
        for route, expected in expected_urls.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(route=route):
                self.assertIn(expected, html)


if __name__ == "__main__":
    unittest.main()
