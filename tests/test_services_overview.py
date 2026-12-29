import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LANGS = ("en", "ru", "es", "fr", "lv", "pl")
SERVICE_PAGES = {
    "en": "services/index.html",
    "ru": "ru/services/index.html",
    "es": "es/services/index.html",
    "fr": "fr/services/index.html",
    "lv": "lv/services/index.html",
    "pl": "pl/services/index.html",
}
HOME_PAGES = {
    "en": "index.html",
    "ru": "ru/index.html",
    "es": "es/index.html",
    "fr": "fr/index.html",
    "lv": "lv/index.html",
    "pl": "pl/index.html",
}
SERVICE_NAMES = {
    "en": ["Systems Integration Diagnostic", "Industrial IoT / OT–IT Integration Design", "CEA Instrumentation &amp; Validation"],
    "ru": ["Диагностика интеграции систем", "Проектирование интеграции промышленных данных IoT / OT–IT", "Измерительные системы и валидация CEA / AgTech"],
    "es": ["Diagnóstico de integración de sistemas", "Diseño de integración de datos industriales IoT / OT–IT", "Instrumentación y validación CEA"],
    "fr": ["Diagnostic d’intégration de systèmes", "Conception de l’intégration des données industrielles IoT / OT–IT", "Instrumentation et validation CEA"],
    "lv": ["Sistēmu integrācijas diagnostika", "Rūpniecisko IoT / OT–IT datu integrācijas projektēšana", "CEA mērījumu sistēmas un validācija"],
    "pl": ["Diagnostyka integracji systemów", "Projekt integracji danych przemysłowych IoT / OT–IT", "Oprzyrządowanie i walidacja CEA"],
}
A_FIXED_TERMS = {
    "en": ("One defined device-to-service integration path", "read-only", "up to 6 hours", "3 working days", "€400", "plus applicable taxes"),
    "ru": ("Один определённый путь от устройства до сервиса", "без внесения изменений", "До 6 часов", "3 рабочих дней", "€400", "применимые налоги"),
    "es": ("Una ruta definida entre dispositivo y servicio", "solo lectura", "6 horas", "3 días laborables", "€400", "impuestos aplicables"),
    "fr": ("Un parcours défini entre un équipement et un service", "lecture seule", "6 heures", "3 jours ouvrés", "€400", "taxes applicables"),
    "lv": ("Viens noteikts ceļš no ierīces līdz pakalpojumam", "Tikai lasāma", "6 stundām", "3 darba dienu", "€400", "piemērojamie nodokļi"),
    "pl": ("Jedna zdefiniowana ścieżka urządzenie–usługa", "tylko do odczytu", "6 godzin", "3 dni roboczych", "€400", "należne podatki"),
}
CUSTOM_MARKERS = {
    "en": ("CUSTOM SCOPE", "CUSTOM ENGAGEMENT", "confirmed in a proposal"),
    "ru": ("ИНДИВИДУАЛЬНЫЙ ОБЪЁМ", "ИНДИВИДУАЛЬНЫЙ ФОРМАТ", "согласования"),
    "es": ("ALCANCE A MEDIDA", "COLABORACIÓN A MEDIDA", "propuesta"),
    "fr": ("PÉRIMÈTRE SUR MESURE", "MISSION SUR MESURE", "proposition"),
    "lv": ("INDIVIDUĀLI NOTEIKTS APJOMS", "INDIVIDUĀLI PIELĀGOTS DARBS", "piedāvājumā"),
    "pl": ("ZAKRES INDYWIDUALNY", "INDYWIDUALNA WSPÓŁPRACA", "ofercie"),
}


class ServicePageTests(unittest.TestCase):
    def test_six_service_pages_have_three_matching_defined_engagements(self):
        for lang, route in SERVICE_PAGES.items():
            with self.subTest(language=lang):
                html = (ROOT / route).read_text(encoding="utf-8")
                cards = re.findall(r'<a\b[^>]*class="service-offer-card[^"]*"[^>]*>', html)
                self.assertEqual(len(cards), 3)
                self.assertEqual(html.count('class="service-offer-card__outputs"'), 3)
                self.assertEqual(html.count('class="service-offer-card__entry"') + html.count('class="service-offer-card__entry service-offer-card__entry--custom"'), 3)
                for key in ("a", "b", "c"):
                    self.assertIn(f'id="service-{key}"', html)
                self.assertNotIn('id="service-d"', html)
                for name in SERVICE_NAMES[lang]:
                    self.assertIn(name, html)
                self.assertNotIn("Seven connected engineering domains", html)
                self.assertNotIn("engineering-domain-card", html)

    def test_fixed_scope_diagnostic_terms_are_preserved_in_all_languages(self):
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            card_a = html[html.index('id="service-a"'):html.index('id="service-b"')]
            with self.subTest(language=lang):
                for marker in A_FIXED_TERMS[lang]:
                    self.assertIn(marker, card_a)
                self.assertTrue(
                    ("guaranteed fix" in card_a) if lang == "en" else
                    ("гарант" in card_a.lower() or "garant" in card_a.lower() or "garantē" in card_a.lower() or "gwarantow" in card_a.lower()),
                    f"{lang}: diagnostic disclaimer not found",
                )

    def test_b_and_c_are_custom_scope_without_invented_prices_or_schedules(self):
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            b = html[html.index('id="service-b"'):html.index('id="service-c"')]
            c_start = html.index('id="service-c"')
            c_end = html.index("</a>", c_start) + len("</a>")
            c = html[c_start:c_end]
            with self.subTest(language=lang):
                for marker in CUSTOM_MARKERS[lang][:2]:
                    self.assertIn(marker, html)
                self.assertNotIn("€", b)
                self.assertNotIn("€", c)
                self.assertNotIn("within 3 working days", b)
                self.assertNotIn("within 3 working days", c)

    def test_scope_note_is_a_left_aligned_block_outside_the_offer_grid(self):
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(language=lang):
                self.assertIn('<div class="service-scope-note-wrap">', html)
                self.assertIn('<p class="service-scope-note">', html)
                self.assertEqual(html.count('<div class="service-offers__grid">'), 1)
                grid_end = html.index('</div>\n      <div class="service-scope-note-wrap">', html.index('<div class="service-offers__grid">'))
                note_start = html.index('<div class="service-scope-note-wrap">')
                self.assertGreater(note_start, grid_end)
                self.assertNotIn('<div class="service-offers__grid">\\n      <div class="service-offers__grid">', html)
        css = (ROOT / "css/services-overview.css").read_text(encoding="utf-8")
        self.assertIn("justify-content: flex-start", css)
        self.assertIn("text-align: left", css)
        self.assertIn("margin: 22px auto 0 0", css)

    def test_service_page_has_commercial_sequence_instead_of_capability_catalogue(self):
        order = ['class="defined-services ', 'class="technical-scope ', 'class="engagement-process ', 'class="services-contact"']
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            positions = [html.index(name) for name in order]
            with self.subTest(language=lang):
                self.assertEqual(positions, sorted(positions))
                self.assertIn('href="../../', html) if lang != "en" else self.assertIn('href="../#scope"', html)
                self.assertIn("service-scope-note", html)

    def test_service_cards_and_general_inquiry_use_prefilled_mailto_templates(self):
        pattern = re.compile(r'<a\b[^>]*class="service-offer-card[^"]*"[^>]*href="([^"]+)"')
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            hrefs = pattern.findall(html)
            with self.subTest(language=lang):
                self.assertEqual(len(hrefs), 3)
                for href in hrefs:
                    self.assertTrue(href.startswith("mailto:viksim1221@gmail.com?"), href[:100])
                    self.assertIn("subject=", href)
                    self.assertIn("body=", href)
                self.assertEqual(html.count('href="mailto:viksim1221@gmail.com?'), 4)

    def test_all_homepages_link_to_services_without_repeating_preview_cards(self):
        for lang, route in HOME_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            with self.subTest(language=lang):
                self.assertIn('href="services/">', html)
                self.assertNotIn('class="service-preview-card"', html)
                self.assertNotIn("service-preview.css", html)

    def test_all_service_pages_load_shared_and_isolated_stylesheets(self):
        for lang, route in SERVICE_PAGES.items():
            html = (ROOT / route).read_text(encoding="utf-8")
            asset = "../" if lang == "en" else "../../"
            with self.subTest(language=lang):
                self.assertIn(f'href="{asset}css/services-overview.css"', html)
                self.assertIn("Manrope:wght@400;500;600;700", html)
                self.assertNotIn("catalog.js", html)
                self.assertNotIn("catalog.css", html)


if __name__ == "__main__":
    unittest.main()
