import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SERVICE_PAGES = {
    "services/index.html": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    "ru/services/index.html": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    "es/services/index.html": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
    "fr/services/index.html": ["Architecture Assessment", "Engineering Documentation Package", "Technical Security Assessment", "CEA Engineering"],
}
HOME_LINKS = {
    "index.html": ('href="services/">Engineering services</a>',),
    "ru/index.html": ('href="services/">Инженерные услуги</a>',),
    "es/index.html": ('href="services/">Servicios de ingeniería</a>',),
    "fr/index.html": ('href="services/">Services d’ingénierie</a>',),
}


class FourServicePageTests(unittest.TestCase):
    def test_every_locale_shows_exactly_four_interactive_service_cards(self):
        for route, names in SERVICE_PAGES.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                self.assertEqual(html.count('class="service-offer-card"'), 4)
                self.assertEqual(html.count("service-offer-card__outputs"), 4)
                self.assertNotIn('class="service-card"', html)
                for key in ("a", "b", "c", "d"):
                    self.assertIn(f'id="service-{key}"', html)
                for name in names:
                    self.assertIn(name, html)

    def test_all_locales_load_isolated_card_stylesheet(self):
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                relative = "../../css/services-overview.css" if route.startswith(("ru/", "es/", "fr/")) else "../css/services-overview.css"
                self.assertIn(f'href="{relative}"', html)

    def test_service_cards_open_prefilled_mailto_requests(self):
        pattern = re.compile(r'<a\b[^>]*class="service-offer-card"[^>]*href="([^"]+)"')
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                hrefs = pattern.findall(html)
                self.assertEqual(len(hrefs), 4)
                for href in hrefs:
                    self.assertTrue(href.startswith("mailto:viksim1221@gmail.com?"), href[:100])
                    self.assertIn("subject=", href)
                    self.assertIn("body=", href)
                self.assertEqual(html.count('href="mailto:viksim1221@gmail.com?'), 5)

    def test_homepage_previews_are_four_packages_and_link_to_the_matching_service(self):
        for route in HOME_LINKS:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                self.assertEqual(html.count('class="service-preview-card"'), 4)
                self.assertIn("service-preview.css", html)
                for key in ("a", "b", "c", "d"):
                    self.assertIn(f'href="services/#service-{key}"', html)
                self.assertNotIn("Explore the four engineering services", html)
                self.assertNotIn("Посмотреть 4 инженерных направления", html)
                self.assertNotIn("€400", html)
                self.assertNotIn("Device-to-Service Integration Diagnostic", html)

    def test_all_service_pages_include_the_engagement_process_before_contact(self):
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                offers = html.index('<section class="service-offers')
                process = html.index('<section class="engagement-process')
                contact = html.index('<section class="services-contact"')
                self.assertLess(offers, process)
                self.assertLess(process, contact)
                self.assertEqual(html.count('class="engagement-process__step"'), 3)

    def test_service_pages_have_a_clean_main_footer_boundary(self):
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                self.assertNotIn("</main>n>", html)
                self.assertRegex(html, r"</main>\\s*<footer class=\"site-footer\">")

    def test_homepage_service_button_copy_has_no_service_count(self):
        expected = {
            "index.html": "Explore engineering services",
            "ru/index.html": "Посмотреть инженерные услуги",
            "es/index.html": "Explorar servicios de ingeniería",
            "fr/index.html": "Explorer les services d’ingénierie",
        }
        for route, label in expected.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                self.assertIn(f'<a class="button button-primary" href="services/">{label}', html)
                self.assertNotRegex(label.lower(), r"\\b(?:4|four|cuatro|quatre)\\b")

    def test_legacy_catalogue_runtime_is_not_loaded_by_service_pages(self):
        forbidden = ("catalog.js", "catalog.css", "catalog-grid", "catalog-search", "offer-dialog", "data-catalog-url")
        for route in SERVICE_PAGES:
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                for marker in forbidden:
                    self.assertNotIn(marker, html)
                self.assertNotRegex(html, r"33 (?:defined|servicios|prestations|услуг)")

    def test_homepage_catalogue_links_resolve_to_the_four_service_overview(self):
        for route, snippets in HOME_LINKS.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                for snippet in snippets:
                    self.assertIn(snippet, html)
                self.assertNotIn("33 service offers", html)
                self.assertNotIn("33 ofertas de servicios", html)
                self.assertNotIn("33 prestations d’ingénierie", html)
                self.assertNotIn("каталог из 33 услуг", html.lower())


if __name__ == "__main__":
    unittest.main()
