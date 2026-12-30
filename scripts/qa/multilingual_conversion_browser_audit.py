#!/usr/bin/env python3
"""Browser acceptance audit for the six localized conversion homepages."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = ROOT / "artifacts" / "multilingual-conversion-browser"
ROUTES = {
    "en": "/",
    "ru": "/ru/",
    "es": "/es/",
    "fr": "/fr/",
    "lv": "/lv/",
    "pl": "/pl/",
}
EXPECTED_HEADLINES = {
    "en": "When hardware and software do not work as one system.",
    "ru": "Когда оборудование и ПО не работают как единая система.",
    "es": "Cuando el hardware y el software no funcionan como un único sistema.",
    "fr": "Quand le matériel et les logiciels ne fonctionnent pas comme un système unique.",
    "lv": "Kad iekārtas un programmatūra nedarbojas kā vienota sistēma.",
    "pl": "Gdy sprzęt i oprogramowanie nie działają jako jeden system.",
}
EXPECTED_NODES = {
    "en": ["Mathematics", "Physics", "Chemistry", "Biology", "Cybernetics",
           "Information and knowledge", "Computing", "AI/ML", "Runtime",
           "Embedded/OT", "CPS", "CEA Applications"],
    "ru": ["Математика", "Физика", "Химия", "Биология", "Кибернетика",
           "Информация и знания", "Вычисления", "AI/ML", "Runtime",
           "Embedded/OT", "CPS", "CEA Applications"],
    "es": ["Matemáticas", "Física", "Química", "Biología", "Cibernética",
           "Información y conocimiento", "Computación", "AI/ML", "Runtime",
           "Embedded/OT", "CPS", "CEA Applications"],
    "fr": ["Mathématiques", "Physique", "Chimie", "Biologie", "Cybernétique",
           "Information et connaissances", "Calcul informatique", "IA/ML",
           "Runtime", "Embedded/OT", "CPS", "Applications CEA"],
    "lv": ["Matemātika", "Fizika", "Ķīmija", "Bioloģija", "Kibernētika",
           "Informācija un zināšanas", "Aprēķini", "AI/ML", "Runtime",
           "Embedded/OT", "CPS", "CEA Applications"],
    "pl": ["Matematyka", "Fizyka", "Chemia", "Biologia", "Cybernetyka",
           "Informacja i wiedza", "Obliczenia", "AI/ML", "Runtime",
           "Embedded/OT", "CPS", "CEA Applications"],
}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *args: object) -> None:
        pass


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    report: dict[str, object] = {"routes": {}, "errors": [], "status": "RUNNING"}
    failures: list[str] = []
    page_errors: list[str] = []

    handler = partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = f"http://127.0.0.1:{server.server_address[1]}"

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            for lang, route in ROUTES.items():
                route_report: dict[str, object] = {}
                context = browser.new_context(
                    viewport={"width": 1440, "height": 1000},
                    device_scale_factor=1,
                )
                page = context.new_page()
                page.on("pageerror", lambda error: page_errors.append(str(error)))
                response = page.goto(base_url + route, wait_until="domcontentloaded", timeout=30000)
                if response is None or response.status != 200:
                    failures.append(f"{lang}: homepage did not return HTTP 200")
                    context.close()
                    continue

                heading = page.locator("#hero-title").inner_text().strip()
                if heading != EXPECTED_HEADLINES[lang]:
                    failures.append(f"{lang}: localized headline mismatch: {heading!r}")

                card = page.locator(".ru-diagnostic-card")
                if not card.is_visible():
                    failures.append(f"{lang}: diagnostic card is not visible")
                price = page.locator(".ru-diagnostic-card__price strong").inner_text().strip()
                if price != "€400":
                    failures.append(f"{lang}: diagnostic price mismatch: {price!r}")

                hero_href = page.locator(".hero-actions a.button-primary").get_attribute("href")
                card_href = page.locator(".ru-diagnostic-card__bottom a").get_attribute("href")
                if hero_href != "services/#service-a" or card_href != "services/#service-a":
                    failures.append(f"{lang}: diagnostic CTA is not routed to the local service page")

                nodes = [value.strip() for value in page.locator(".ru-knowledge-node__title").all_text_contents()]
                if nodes != EXPECTED_NODES[lang]:
                    failures.append(f"{lang}: knowledge map labels/order mismatch")
                if page.locator(".ru-knowledge-stage").count() != 4:
                    failures.append(f"{lang}: expected four knowledge-map stages")
                if page.locator(".ru-faq-list details").count() != 4:
                    failures.append(f"{lang}: expected four FAQ disclosures")

                desktop = page.evaluate("""() => ({
                  viewport: innerWidth,
                  document: document.documentElement.scrollWidth,
                  columns: getComputedStyle(document.querySelector('.ru-knowledge-arc__stages')).gridTemplateColumns.split(' ').length
                })""")
                if desktop["document"] > desktop["viewport"]:
                    failures.append(f"{lang}: desktop horizontal overflow")
                if desktop["columns"] != 4:
                    failures.append(f"{lang}: knowledge map is not four columns on desktop")

                page.locator(".ru-knowledge-arc__intro").scroll_into_view_if_needed()
                page.wait_for_timeout(650)
                for stage in page.locator(".ru-knowledge-stage").all():
                    stage.scroll_into_view_if_needed()
                    page.wait_for_timeout(120)
                page.wait_for_timeout(300)
                revealed = page.locator(".ru-knowledge-stage.is-revealed").count()
                if revealed != 4:
                    failures.append(f"{lang}: scroll reveal did not expose all four stages")
                page.evaluate("window.scrollTo(0, 0)")
                page.wait_for_timeout(200)
                page.screenshot(path=str(ARTIFACTS / f"{lang}-desktop.png"), full_page=True)

                # Confirm that the primary call to action reaches the matching localized services route.
                page.locator(".hero-actions a.button-primary").click()
                expected_path = route.rstrip("/") + "/services/" if route != "/" else "/services/"
                page.wait_for_url(f"**{expected_path}#service-a", timeout=10000)
                service_response = page.locator("h1").first.inner_text().strip()
                if not service_response:
                    failures.append(f"{lang}: localized services page has no heading")

                # Tablet reflow.
                page.set_viewport_size({"width": 768, "height": 1024})
                page.goto(base_url + route, wait_until="domcontentloaded")
                tablet = page.evaluate("""() => ({
                  viewport: innerWidth,
                  document: document.documentElement.scrollWidth,
                  columns: getComputedStyle(document.querySelector('.ru-knowledge-arc__stages')).gridTemplateColumns.split(' ').length
                })""")
                if tablet["document"] > tablet["viewport"] or tablet["columns"] != 2:
                    failures.append(f"{lang}: tablet layout overflow or incorrect column count")

                # Mobile layout and navigation.
                page.set_viewport_size({"width": 390, "height": 844})
                page.goto(base_url + route, wait_until="domcontentloaded")
                page.wait_for_timeout(250)
                mobile = page.evaluate("""() => ({
                  viewport: innerWidth,
                  document: document.documentElement.scrollWidth,
                  columns: getComputedStyle(document.querySelector('.ru-knowledge-arc__stages')).gridTemplateColumns.split(' ').length,
                  card: document.querySelector('.ru-diagnostic-card').getBoundingClientRect().toJSON(),
                  navVisible: getComputedStyle(document.querySelector('.nav-toggle')).display !== 'none'
                })""")
                if mobile["document"] > mobile["viewport"] or mobile["columns"] != 1:
                    failures.append(f"{lang}: mobile layout overflow or incorrect column count")
                if mobile["card"]["left"] < -1 or mobile["card"]["right"] > mobile["viewport"] + 1:
                    failures.append(f"{lang}: diagnostic card exceeds mobile viewport")
                if not mobile["navVisible"]:
                    failures.append(f"{lang}: mobile navigation toggle is hidden")

                page.locator(".nav-toggle").click()
                if page.locator(".nav-toggle").get_attribute("aria-expanded") != "true":
                    failures.append(f"{lang}: mobile navigation did not expand")
                page.locator(".nav-toggle").click()

                page.locator(".ru-knowledge-arc__intro").scroll_into_view_if_needed()
                page.wait_for_timeout(600)
                for stage in page.locator(".ru-knowledge-stage").all():
                    stage.scroll_into_view_if_needed()
                    page.wait_for_timeout(130)
                page.wait_for_timeout(300)
                mobile_revealed = page.locator(".ru-knowledge-stage.is-revealed").count()
                if mobile_revealed != 4:
                    failures.append(f"{lang}: mobile scroll reveal did not expose all four stages")
                page.evaluate("window.scrollTo(0, 0)")
                page.wait_for_timeout(200)
                page.screenshot(path=str(ARTIFACTS / f"{lang}-mobile.png"), full_page=True)

                route_report.update({
                    "headline": heading,
                    "price": price,
                    "knowledge_nodes": nodes,
                    "desktop": desktop,
                    "tablet": tablet,
                    "mobile": mobile,
                    "desktop_revealed_stages": revealed,
                    "mobile_revealed_stages": mobile_revealed,
                    "services_heading": service_response,
                    "faq_count": 4,
                })
                report["routes"][lang] = route_report
                context.close()

            # Reduced-motion mode must show the complete static map on every locale.
            reduced_context = browser.new_context(
                viewport={"width": 1280, "height": 900},
                reduced_motion="reduce",
            )
            reduced_page = reduced_context.new_page()
            for lang, route in ROUTES.items():
                reduced_page.goto(base_url + route, wait_until="domcontentloaded")
                state = reduced_page.locator(".ru-knowledge-arc").evaluate("""node => ({
                  revealEnabled: node.classList.contains("is-reveal-ready"),
                  allStagesVisible: [...node.querySelectorAll(".ru-knowledge-stage")].every(
                    stage => Number.parseFloat(getComputedStyle(stage).opacity) >= 0.99
                  )
                })""")
                if state["revealEnabled"] or not state["allStagesVisible"]:
                    failures.append(f"{lang}: reduced-motion fallback hides or animates map stages")
                report["routes"][lang]["reduced_motion"] = state
            reduced_context.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)

    if page_errors:
        failures.extend(f"browser page error: {error}" for error in page_errors)
    report["page_errors"] = page_errors
    report["failures"] = failures
    report["status"] = "PASS" if not failures else "FAIL"
    (ARTIFACTS / "audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
