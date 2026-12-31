import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = Counter()
        self.references = []
        self.buttons = []
        self.forms = []
        self.nav_ids = []
        self.button = None

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        if tag == "nav" and attrs.get("id"):
            self.nav_ids.append(attrs["id"])
        for attr in ("href", "src", "action", "poster"):
            if attrs.get(attr):
                self.references.append((tag, attr, attrs[attr]))
        if attrs.get("srcset"):
            for part in attrs["srcset"].split(","):
                value = part.strip().split()[0] if part.strip() else ""
                if value:
                    self.references.append((tag, "srcset", value))
        if tag == "form":
            self.forms.append(attrs)
        if tag == "button":
            self.button = {"attrs": attrs, "text": []}

    def handle_data(self, data):
        if self.button is not None:
            self.button["text"].append(data)

    def handle_endtag(self, tag):
        if tag == "button" and self.button is not None:
            self.button["text"] = " ".join(" ".join(self.button["text"]).split())
            self.buttons.append(self.button)
            self.button = None


def resolve(route: Path, reference: str):
    parsed = urlsplit(reference)
    if parsed.scheme or parsed.netloc:
        return None
    relative = unquote(parsed.path)
    if relative.startswith("/"):
        raise AssertionError(
            f"{route.relative_to(ROOT)}: root-relative path breaks GitHub Pages base path: {reference}"
        )
    target = (ROOT / route.parent / relative if relative else ROOT / route).resolve()
    try:
        target.relative_to(ROOT.resolve())
    except ValueError as error:
        raise AssertionError(f"{route.relative_to(ROOT)}: reference escapes repository: {reference}") from error
    if target.is_dir() or (relative and relative.endswith("/")):
        target = target / "index.html"
    return target, unquote(parsed.fragment)


class SiteNavigationIntegrityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.routes = sorted(ROOT.rglob("index.html"))
        cls.documents = {}
        for route in cls.routes:
            parser = PageParser()
            parser.feed(route.read_text(encoding="utf-8"))
            cls.documents[route] = parser

    def test_published_route_inventory_is_complete(self):
        names = {path.relative_to(ROOT).as_posix() for path in self.routes}
        self.assertEqual(len(names), 44)
        self.assertIn("index.html", names)
        self.assertIn("services/index.html", names)
        self.assertIn("experimental/index.html", names)
        self.assertIn("experimental/concept-03/index.html", names)
        for language in ("ru", "es", "fr", "lv", "pl"):
            self.assertIn(f"{language}/index.html", names)
            self.assertIn(f"{language}/services/index.html", names)
            for topic in ("", "cyber-physical-systems", "cea-agtech", "embedded-linux-edge", "ai-ml-dl-systems"):
                suffix = f"{topic}/index.html" if topic else "index.html"
                self.assertIn(f"{language}/expertise/{suffix}", names)

    def test_all_local_links_assets_actions_and_fragments_resolve(self):
        for route, document in self.documents.items():
            with self.subTest(route=route.relative_to(ROOT).as_posix()):
                duplicates = sorted(key for key, count in document.ids.items() if count > 1)
                self.assertFalse(duplicates, f"duplicate IDs: {duplicates}")
                for tag, attr, reference in document.references:
                    if reference.strip().lower().startswith(("mailto:", "tel:", "sms:", "data:", "blob:", "javascript:")):
                        continue
                    resolved = resolve(route, reference)
                    if resolved is None:
                        continue
                    target, fragment = resolved
                    self.assertTrue(target.is_file(), f"{tag}[{attr}] {reference!r} -> missing {target}")
                    if fragment:
                        target_parser = self.documents.get(target)
                        if target_parser is None and target.suffix == ".html":
                            target_parser = PageParser()
                            target_parser.feed(target.read_text(encoding="utf-8"))
                        if target_parser:
                            self.assertIn(fragment, target_parser.ids, f"{route}: missing #{fragment} in {target}")

    def test_every_shared_header_has_a_real_mobile_toggle(self):
        js = (ROOT / "js/main.js").read_text(encoding="utf-8")
        self.assertIn('toggle.addEventListener("click"', js)
        self.assertIn('event.key === "Escape"', js)
        for route, document in self.documents.items():
            with self.subTest(route=route.relative_to(ROOT).as_posix()):
                if "primary-navigation" not in document.ids:
                    self.assertFalse(any("nav-toggle" in b["attrs"].get("class", "").split() for b in document.buttons))
                    continue
                self.assertEqual(document.nav_ids.count("primary-navigation"), 1)
                toggles = [b for b in document.buttons if "nav-toggle" in b["attrs"].get("class", "").split()]
                self.assertEqual(len(toggles), 1)
                attrs = toggles[0]["attrs"]
                self.assertEqual(attrs.get("type"), "button")
                self.assertEqual(attrs.get("aria-controls"), "primary-navigation")
                self.assertEqual(attrs.get("aria-expanded"), "false")
                self.assertNotEqual(attrs.get("aria-hidden"), "true")
                self.assertTrue(toggles[0]["text"] or attrs.get("aria-label"))

    def test_experimental_chapter_links_have_working_progress_handlers(self):
        html = (ROOT / "experimental/index.html").read_text(encoding="utf-8")
        import re
        progress = [float(value) for value in re.findall(
            r'<a href="#journey" data-progress="([0-9.]+)">', html
        )]
        expected = [round(index / 15, 6) for index in range(16)]
        self.assertEqual(progress, expected)
        zones = (ROOT / "experimental/journey-zones.js").read_text(encoding="utf-8")
        self.assertIn('nav[aria-label="Journey chapters"] a[data-progress]', zones)
        self.assertIn("event.preventDefault()", zones)
        self.assertIn("window.scrollTo({top: max * target", zones)

    def test_localized_expertise_navigation_accessible_names_are_defined(self):
        main = (ROOT / "js/main.js").read_text(encoding="utf-8")
        for label in (
            "Основная навигация", "Открыть навигацию",
            "Navegación principal", "Abrir navegación",
            "Navigation principale", "Ouvrir la navigation",
            "Galvenā navigācija", "Atvērt navigāciju",
            "Nawigacja główna", "Otwórz nawigację",
        ):
            with self.subTest(label=label):
                self.assertIn(label, main)

    def test_buttons_have_explicit_types_and_external_new_tabs_are_safe(self):
        for route, document in self.documents.items():
            html = route.read_text(encoding="utf-8")
            for button in document.buttons:
                self.assertIn(
                    button["attrs"].get("type"), {"button", "submit", "reset"},
                    f"{route}: button without an explicit valid type",
                )
            import re
            for match in re.finditer(r'<a\b([^>]*)>', html, re.IGNORECASE):
                attrs = dict(re.findall(r'([\w-]+)\s*=\s*["\']([^"\']*)["\']', match.group(1)))
                if attrs.get("target") == "_blank":
                    rel = set(attrs.get("rel", "").lower().split())
                    self.assertTrue(
                        {"noopener", "noreferrer"} <= rel,
                        f"{route}: target=_blank link lacks noopener noreferrer",
                    )


if __name__ == "__main__":
    unittest.main()
