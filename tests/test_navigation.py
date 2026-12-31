import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LANGS = ("en", "ru", "es", "fr", "lv", "pl")
LABELS = {
    "en": ["Profile", "Scope", "Services", "Experimental", "Selected work", "Method", "Contact"],
    "ru": ["Профиль", "Области работы", "Услуги", "Experimental", "Проекты", "Метод", "Контакт"],
    "es": ["Perfil", "Áreas de trabajo", "Servicios", "Experimental", "Proyectos seleccionados", "Método", "Contacto"],
    "fr": ["Profil", "Domaines d’intervention", "Services", "Experimental", "Projets sélectionnés", "Méthode", "Contact"],
    "lv": ["Profils", "Darbības jomas", "Pakalpojumi", "Eksperimentālā ekspozīcija (EN/RU)", "Izvēlētie darbi", "Metode", "Kontakti"],
    "pl": ["Profil", "Zakres", "Usługi", "Wystawa eksperymentalna (EN/RU)", "Wybrane projekty", "Metoda", "Kontakt"],
}
EXPERTISE_LABELS = {
    "en": "Expertise", "ru": "Компетенции", "es": "Especialidades",
    "fr": "Expertise", "lv": "Kompetence", "pl": "Kompetencje",
}
PAGES = {}
for lang in LANGS:
    home = "index.html" if lang == "en" else f"{lang}/index.html"
    service = "services/index.html" if lang == "en" else f"{lang}/services/index.html"
    home_expertise = "expertise/" if lang == "en" else "../expertise/"
    service_expertise = "../expertise/" if lang == "en" else "../../expertise/"
    home_experimental = "experimental/" if lang == "en" else "../experimental/"
    service_root = "../" if lang == "en" else f"../../{lang}/"
    service_experimental = "../experimental/" if lang == "en" else "../../experimental/"
    labels = LABELS[lang][:2] + [EXPERTISE_LABELS[lang]] + LABELS[lang][2:]
    PAGES[home] = {
        "language": lang, "labels": labels,
        "hrefs": ["#profile", "#scope", home_expertise, "services/", home_experimental, "#work", "#method", "#contact"],
        "language_hrefs": {target: ("./" if target == lang else
            (f"{target}/" if lang == "en" else ("../" if target == "en" else f"../{target}/"))) for target in LANGS},
        "is_services": False,
    }
    PAGES[service] = {
        "language": lang, "labels": labels,
        "hrefs": [
            f"{service_root}#profile", f"{service_root}#scope", service_expertise, "./",
            service_experimental, f"{service_root}#work", f"{service_root}#method", f"{service_root}#contact",
        ],
        "language_hrefs": {target: ("./" if target == lang else
            (("../" if lang == "en" else "../../") + ("services/" if target == "en" else f"{target}/services/")))
            for target in LANGS},
        "is_services": True,
    }

EXPERTISE_PAGES = {
    "expertise/index.html": {"root": "../", "expertise": "./"},
    "expertise/ai-ml-dl-systems/index.html": {"root": "../../", "expertise": "../"},
    "expertise/cea-agtech/index.html": {"root": "../../", "expertise": "../"},
    "expertise/cyber-physical-systems/index.html": {"root": "../../", "expertise": "../"},
    "expertise/embedded-linux-edge/index.html": {"root": "../../", "expertise": "../"},
}


class HeaderParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_nav = False
        self.current_link = None
        self.links = []
        self.in_subtitle = False
        self.subtitle_parts = []
        self.html_language = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get("class") or "").split()
        if tag == "html":
            self.html_language = attrs.get("lang")
        if tag == "nav" and attrs.get("id") == "primary-navigation":
            self.in_nav = True
        if tag == "span" and "wordmark-subtitle" in classes:
            self.in_subtitle = True
        if tag == "a" and self.in_nav:
            self.current_link = {"attrs": attrs, "parts": []}

    def handle_endtag(self, tag):
        if tag == "a" and self.current_link is not None:
            self.links.append(self.current_link)
            self.current_link = None
        elif tag == "span" and self.in_subtitle:
            self.in_subtitle = False
        elif tag == "nav" and self.in_nav:
            self.in_nav = False

    def handle_data(self, data):
        if self.current_link is not None:
            self.current_link["parts"].append(data)
        if self.in_subtitle:
            self.subtitle_parts.append(data)


class NavigationContractTests(unittest.TestCase):
    def test_all_twelve_routes_use_localized_navigation_and_brand(self):
        for route, expected in PAGES.items():
            with self.subTest(route=route):
                parser = HeaderParser()
                parser.feed((ROOT / route).read_text(encoding="utf-8"))
                self.assertEqual(parser.html_language, expected["language"])
                subtitle = " ".join(" ".join(parser.subtitle_parts).split())
                self.assertEqual(subtitle, "ENGINEERING & R&D")
                menu = [item for item in parser.links if not item["attrs"].get("lang")]
                labels = [" ".join(" ".join(item["parts"]).replace("↗", "").split()) for item in menu]
                self.assertEqual(labels, expected["labels"])
                self.assertEqual([item["attrs"].get("href") for item in menu], expected["hrefs"])
                self.assertEqual(menu[3]["attrs"].get("aria-current"), "page" if expected["is_services"] else None)

    def test_language_switch_has_six_locales_and_correct_current_page(self):
        for route, expected in PAGES.items():
            with self.subTest(route=route):
                parser = HeaderParser()
                parser.feed((ROOT / route).read_text(encoding="utf-8"))
                language_links = {item["attrs"].get("lang"): item for item in parser.links if item["attrs"].get("lang")}
                self.assertEqual(set(language_links), set(LANGS))
                self.assertEqual(
                    {lang: item["attrs"].get("href") for lang, item in language_links.items()},
                    expected["language_hrefs"],
                )
                for lang, item in language_links.items():
                    self.assertEqual(item["attrs"].get("aria-current") == "page", lang == expected["language"])

    def test_expertise_routes_use_the_same_global_navigation_and_language_switch(self):
        expected_labels = ["Profile", "Scope", "Expertise", "Services", "Experimental", "Selected work", "Method", "Contact"]
        for route, config in EXPERTISE_PAGES.items():
            with self.subTest(route=route):
                html = (ROOT / route).read_text(encoding="utf-8")
                parser = HeaderParser()
                parser.feed(html)
                root = config["root"]
                self.assertEqual(parser.html_language, "en")
                menu = [item for item in parser.links if not item["attrs"].get("lang")]
                labels = [" ".join(" ".join(item["parts"]).replace("↗", "").split()) for item in menu]
                self.assertEqual(labels, expected_labels)
                self.assertEqual(
                    [item["attrs"].get("href") for item in menu],
                    [root + "#profile", root + "#scope", config["expertise"], root + "services/",
                     root + "experimental/", root + "#work", root + "#method", root + "#contact"],
                )
                self.assertEqual(menu[2]["attrs"].get("aria-current"), "page")
                language_links = {item["attrs"].get("lang"): item for item in parser.links if item["attrs"].get("lang")}
                self.assertEqual(set(language_links), set(LANGS))
                expected_switch = {"en": "./", **{lang: root + lang + "/" for lang in LANGS if lang != "en"}}
                self.assertEqual({lang: item["attrs"].get("href") for lang, item in language_links.items()}, expected_switch)
                self.assertIn('class="nav-toggle" type="button"', html)
                self.assertIn(f'<script src="{root}js/main.js" defer></script>', html)


if __name__ == "__main__":
    unittest.main()
