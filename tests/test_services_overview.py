import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SERVICE_PAGES = {
    "services/index.html": {
        "count": 3,
        "keys": ("a", "b", "c"),
        "names": [
            "Systems Integration &amp; Architecture Assessment",
            "Industrial IoT / OT–IT Data Integration Design",
            "CEA / AgTech Instrumentation &amp; Validation",
        ],
    },
    "ru/services/index.html": {
        "count": 4,
        "keys": ("a", "b", "c", "d"),
        "names": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    },
    "es/services/index.html": {
        "count": 4,
        "keys": ("a", "b", "c", "d"),
        "names": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    },
    "fr/services/index.html": {
        "count": 4,
        "keys": ("a", "b", "c", "d"),
        "names": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    },
}
HOME_LINKS = {
    "index.html": ('href="services/">Services</a>',),
    "ru/index.html": ('href="services/">Услуги</a>',),
    "es/index.html": ('href="services/">Servicios</a>',),
    "fr/index.html": ('href="services/">Services</a>',),
}


class ServicePageTests(unittest.TestCase):
    def test_each_service_page_has_its_expected_offer_set(self):
        for route, expected in SERVICE_PAGES.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                cards = re.findall(r'<a\b[^>]*class="service-offer-card[^"]*"[^>]*>', html)
                self.assertEqual(len(cards), expected["count"])
                self.assertEqual(html.count("service-offer-card__outputs"), expected["count"])
                self.assertNotIn('class="service-card"', html)
                for key in expected["keys"]:
                    self.assertIn(f'id="service-{key}"', html)
                for name in expected["names"]:
                    self.assertIn(name, html)

    def test_all_locales_load_isolated_card_stylesheet(self):
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                relative = "../../css/services-overview.css" if route.startswith(("ru/", "es/", "fr/")) else "../css/services-overview.css"
                self.assertIn(f'href="{relative}"', html)

    def test_service_cards_open_prefilled_mailto_requests(self):
        pattern = re.compile(r'<a\b[^>]*class="service-offer-card[^"]*"[^>]*href="([^"]+)"')
        for route, expected in SERVICE_PAGES.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                hrefs = pattern.findall(html)
                self.assertEqual(len(hrefs), expected["count"])
                for href in hrefs:
                    self.assertTrue(href.startswith("mailto:viksim1221@gmail.com?"), href[:100])
                    self.assertIn("subject=", href)
                    self.assertIn("body=", href)
                self.assertEqual(html.count('href="mailto:viksim1221@gmail.com?'), expected["count"] + 1)

    def test_english_homepage_has_no_inline_service_grid(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn('id="services"', html)
        self.assertNotIn('class="service-preview-card"', html)
        self.assertNotIn("service-preview.css", html)
        self.assertIn('href="services/">Services</a>', html)
        self.assertIn('<a class="button button-primary" href="services/">Explore engineering services', html)

    def test_other_localized_homepages_keep_their_existing_previews(self):
        for route in ("ru/index.html", "es/index.html", "fr/index.html"):
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                self.assertEqual(html.count('class="service-preview-card"'), 4)
                self.assertIn("service-preview.css", html)
                for key in ("a", "b", "c", "d"):
                    self.assertIn(f'href="services/#service-{key}"', html)

    def test_english_service_page_contains_seven_domains_and_fixed_engagement_scope(self):
        html = (ROOT / "services/index.html").read_text(encoding="utf-8")
        for marker in (
            "Device-to-Service Integration Diagnostic",
            "up to 6 hours",
            "within 3 working days",
            "€400",
            "plus applicable taxes",
            "does not include production changes, hardware commissioning or a guaranteed fix",
            "Implementation, hardware work and commissioning are scoped separately",
        ):
            self.assertIn(marker, html)
        self.assertEqual(html.count('class="engineering-domain-card"'), 7)
        for domain_id in (
            "domain-systems", "domain-cyber-physical", "domain-software",
            "domain-infrastructure", "domain-data-ai", "domain-security", "domain-cea",
        ):
            self.assertIn(f'id="{domain_id}"', html)
        self.assertIn("Engineering advisory &amp; mentoring", html)
        self.assertIn("Commercial facility integration &amp; deployment", html)
        self.assertNotIn('id="service-d"', html)
        self.assertNotIn('aria-label="Golden Greens Crop home"', html)
        self.assertNotIn('aria-label="Discuss service ', html)
        card_css = (ROOT / "css/services-overview.css").read_text(encoding="utf-8")
        self.assertIn(".service-offer-card.service-offer-card--featured", card_css)
        self.assertIn("grid-template-areas:", card_css)


    def test_english_defined_engagements_use_one_non_nested_grid(self):
        html = (ROOT / "services/index.html").read_text(encoding="utf-8")
        self.assertEqual(html.count('<div class="service-offers__grid">'), 1)
        self.assertNotIn(
            '<div class="service-offers__grid">\n      <div class="service-offers__grid">',
            html,
        )
        self.assertIn('<p class="service-scope-note">', html)
        self.assertIn('aria-labelledby="engagements-title"', html)

    def test_legacy_catalogue_runtime_is_not_loaded_by_service_pages(self):
        forbidden = ("catalog.js", "catalog.css", "catalog-grid", "catalog-search", "offer-dialog", "data-catalog-url")
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                for marker in forbidden:
                    self.assertNotIn(marker, html)
                self.assertNotRegex(html, r"33 (?:defined|servicios|prestations|услуг)")

    def test_homepage_has_one_services_navigation_link_to_local_catalogue(self):
        for route, snippets in HOME_LINKS.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                nav_start = html.index('<nav class="primary-navigation"')
                nav_end = html.index("</nav>", nav_start)
                navigation = html[nav_start:nav_end]
                for snippet in snippets:
                    self.assertIn(snippet, navigation)
                self.assertEqual(navigation.count('href="services/"'), 1)
                self.assertNotIn('href="#services"', navigation)
                self.assertNotIn("33 service offers", html)
                self.assertNotIn("33 ofertas de servicios", html)
                self.assertNotIn("33 prestations d’ingénierie", html)
                self.assertNotIn("каталог из 33 услуг", html.lower())


if __name__ == "__main__":
    unittest.main()
