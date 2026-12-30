import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "ru/index.html"
SEO = ROOT / "seo/site-config.json"
RU_CSS = ROOT / "css/ru-conversion.css"
RU_JS = ROOT / "js/ru-knowledge-arc.js"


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
        cls.css = RU_CSS.read_text(encoding="utf-8")
        cls.js = RU_JS.read_text(encoding="utf-8")

    def test_hero_explains_problem_and_routes_to_fixed_scope_diagnostic(self):
        self.assertIn(
            "Когда оборудование и ПО не работают как единая система.",
            self.html,
        )
        self.assertIn(
            '<a class="button button-primary" href="services/#service-a">Начать с диагностики · €400',
            self.html,
        )
        self.assertIn('href="mailto:viksim1221@gmail.com?subject=', self.html)
        self.assertIn("технологическими компаниями и R&amp;D-командами", self.html)
        self.assertNotIn('class="hero-offer-note', self.html)
        self.assertNotIn("Первый шаг — фиксированная диагностика", self.html)
        self.assertIn("Начинаем с анализа существующих интерфейсов и ограничений", self.html)

    def test_diagnostic_card_discloses_price_scope_timing_outputs_and_exclusions(self):
        start = self.html.index('class="hero-visual ru-diagnostic-card"')
        end = self.html.index("</div>", self.html.index('class="ru-diagnostic-card__bottom"', start))
        card = self.html[start:end]
        for marker in (
            "Диагностика интеграции систем",
            "€400",
            "плюс применимые налоги",
            "Один определённый путь от устройства до сервиса",
            "до 6 часов",
            "3 рабочих дня",
            "Карта контекста системы и интерфейсов",
            "Проверка требований и интеграции",
            "реестр рисков",
            "Целевая архитектура и приоритеты верификации",
            "Только чтение",
            "Без изменений в production",
            "гарантированного устранения проблемы",
        ):
            self.assertIn(marker, card)
        self.assertIn('href="services/#service-a"', card)

    def test_architecture_model_is_preserved_below_scope_not_used_as_offer_card(self):
        self.assertIn('class="ru-model-panel"', self.html)
        self.assertIn("ru-model-visual", self.html)
        self.assertEqual(self.html.count('class="system-diagram"'), 1)
        self.assertLess(self.html.index('class="ru-model-panel"'), self.html.index('id="method"'))
        self.assertIn("не готовый продукт или внедрённую систему", self.html)

    def test_knowledge_arc_preserves_the_full_scientific_to_cps_sequence(self):
        self.assertIn('class="ru-knowledge-arc"', self.html)
        self.assertIn('aria-describedby="ru-knowledge-description"', self.html)
        self.assertIn('id="ru-knowledge-description"', self.html)
        node_titles = re.findall(
            r'<strong class="ru-knowledge-node__title">([^<]+)</strong>',
            self.html,
        )
        self.assertEqual(
            node_titles,
            [
                "Математика", "Физика", "Химия", "Биология", "Кибернетика",
                "Информация и знания", "Вычисления", "AI/ML", "Runtime",
                "Embedded/OT", "CPS", "CEA Applications",
            ],
        )
        self.assertEqual(self.html.count('class="ru-knowledge-stage"'), 4)
        self.assertIn("AI/ML выполняет аналитическую и рекомендательную функцию", self.html)
        self.assertIn("детерминированным контроллером", self.html)

    def test_knowledge_arc_reveal_uses_progressive_enhancement_and_respects_reduced_motion(self):
        self.assertIn('src="../js/ru-knowledge-arc.js" defer', self.html)
        self.assertIn("IntersectionObserver", self.js)
        self.assertIn('prefers-reduced-motion: reduce', self.js)
        self.assertIn("is-revealed", self.js)
        self.assertIn("@media (prefers-reduced-motion: no-preference)", self.css)
        self.assertIn("translate3d(0, 14px, 0)", self.css)

    def test_contact_cta_explains_mailto_behavior_and_sets_next_step(self):
        self.assertIn('<h2 id="contact-title">Начните с одного пути интеграции.</h2>', self.html)
        self.assertIn("Кнопка откроет черновик письма", self.html)
        self.assertIn("вы сможете дополнить его и отправить сами", self.html)
        self.assertIn("Описать инженерную задачу", self.html)
        self.assertIn('href="services/#service-a"', self.html)
        mailto_links = [
            item.get("href", "")
            for item in self.links.items
            if item.get("href", "").startswith("mailto:")
        ]
        self.assertGreaterEqual(len(mailto_links), 2)
        self.assertTrue(all("subject=" in href and "body=" in href for href in mailto_links))

    def test_faq_addresses_scope_access_and_delivery_objections(self):
        self.assertIn('class="ru-faq-grid"', self.html)
        header_end = self.html.index("</header>")
        contact_start = self.html.index('<div class="section-shell contact-inner">')
        faq_start = self.html.index('<div class="ru-faq-grid">')
        contact_end = self.html.index("</section>", self.html.index('id="contact"'))
        self.assertGreater(faq_start, header_end)
        self.assertGreater(faq_start, contact_start)
        self.assertLess(faq_start, contact_end)
        faq = self.html[faq_start:contact_end]
        self.assertEqual(faq.count("<details>"), 4)
        for marker in (
            "Диагностика вносит изменения в действующую систему?",
            "Можно проверить несколько устройств или интеграционных путей?",
            "Диагностика гарантирует устранение проблемы?",
            "Что подготовить для первого обсуждения?",
            "анализ в режиме только чтения",
            "один определённый путь от устройства до сервиса",
            "Исправление и внедрение",
        ):
            self.assertIn(marker, faq)

    def test_russian_conversion_css_is_scoped_and_responsive(self):
        self.assertIn('href="../css/ru-conversion.css"', self.html)
        for selector in (
            ".ru-diagnostic-card",
            ".ru-model-panel",
            ".ru-faq-grid",
            ".ru-knowledge-arc",
            ".ru-knowledge-arc__stages",
            "@media (prefers-reduced-motion: no-preference)",
            "@media (max-width: 980px)",
            "@media (max-width: 560px)",
            "@media (max-width: 760px)",
            "@media (max-width: 480px)",
        ):
            self.assertIn(selector, self.css)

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
