import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "ru/index.html"
SEO = ROOT / "seo/site-config.json"


class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.items = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.items.append(dict(attrs))


class RussianConversionContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = HOME.read_text(encoding="utf-8")
        cls.config = json.loads(SEO.read_text(encoding="utf-8"))
        cls.links = Links()
        cls.links.feed(cls.html)

    def test_hero_explains_problem_and_routes_to_services(self):
        self.assertIn(
            "Когда оборудование и ПО не работают как единая система.",
            self.html,
        )
        self.assertIn(
            '<a class="button button-primary" href="services/">Посмотреть услуги и стоимость',
            self.html,
        )
        self.assertIn('href="mailto:viksim1221@gmail.com?subject=', self.html)

    def test_fixed_diagnostic_is_visible_with_its_actual_limits(self):
        self.assertIn('class="hero-offer-note section-summary"', self.html)
        self.assertIn("один путь «устройство → сервис»", self.html)
        self.assertIn("только чтение", self.html)
        self.assertIn("до 6 часов", self.html)
        self.assertIn("€400 плюс применимые налоги", self.html)
        self.assertIn("3 рабочих дней после получения согласованных материалов", self.html)

    def test_contact_cta_describes_mailto_behavior_and_service_route(self):
        self.assertIn("Кнопка откроет подготовленный черновик письма", self.html)
        self.assertIn("Открыть шаблон письма", self.html)
        self.assertIn('href="services/#service-a"', self.html)
        mailto_links = [
            item.get("href", "")
            for item in self.links.items
            if item.get("href", "").startswith("mailto:")
        ]
        self.assertGreaterEqual(len(mailto_links), 2)
        self.assertTrue(all("subject=" in href and "body=" in href for href in mailto_links))

    def test_generated_russian_metadata_matches_authoritative_config(self):
        page = next(
            item for item in self.config["site"]["pages"]
            if item["path"] == "ru/index.html"
        )
        escaped = page["description"].replace("&", "&amp;").replace('"', "&quot;")
        self.assertIn(f'<title>{page["title"]}</title>', self.html)
        self.assertIn(f'<meta name="description" content="{escaped}">', self.html)
        match = re.search(
            r'<script type="application/ld\+json">(.*?)</script>',
            self.html,
            re.DOTALL,
        )
        self.assertIsNotNone(match)
        graph = json.loads(match.group(1))["@graph"]
        web_page = next(item for item in graph if item.get("@type") == "WebPage")
        self.assertEqual(web_page["name"], page["title"])
        self.assertEqual(web_page["description"], page["description"])

    def test_existing_multilingual_section_contract_is_not_changed(self):
        ids = re.findall(r'<section\b[^>]*\bid="([^"]+)"', self.html)
        self.assertEqual(
            ids,
            ["top", "profile", "scope", "method", "work", "bio-digital", "principles", "contact"],
        )
        self.assertEqual(self.html.count('class="scope-item"'), 6)
        self.assertEqual(self.html.count('class="work-card"'), 4)


if __name__ == "__main__":
    unittest.main()
