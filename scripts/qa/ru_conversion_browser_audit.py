#!/usr/bin/env python3
"""Browser acceptance audit for the Russian commercial homepage.

Serves the checked-out static site locally, exercises key conversion paths
in Chromium at desktop/mobile viewports, and writes screenshot evidence.
"""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = ROOT / "artifacts" / "ru-conversion-browser"
ROUTE = "/ru/"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *args: object) -> None:
        pass


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    report: dict[str, object] = {
        "route": ROUTE,
        "checks": {},
        "errors": [],
    }
    failures: list[str] = []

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
            context = browser.new_context(
                viewport={"width": 1440, "height": 1000},
                device_scale_factor=1,
            )
            page = context.new_page()
            page_errors: list[str] = []
            page.on("pageerror", lambda error: page_errors.append(str(error)))

            response = page.goto(
                base_url + ROUTE,
                wait_until="domcontentloaded",
                timeout=30000,
            )
            if response is None or response.status != 200:
                failures.append(f"homepage response was not HTTP 200: {getattr(response, 'status', None)}")

            page.locator(".ru-diagnostic-card").wait_for(state="visible", timeout=10000)
            page.wait_for_timeout(350)

            hero_title = page.locator("#hero-title").inner_text().strip()
            diagnostic_visible = page.locator(".ru-diagnostic-card").is_visible()
            diagnostic_price = page.locator(".ru-diagnostic-card__price strong").inner_text().strip()
            hero_cta = page.locator(".hero-actions a.button-primary").get_attribute("href")
            card_cta = page.locator(".ru-diagnostic-card__bottom a").get_attribute("href")
            mailto_links = page.locator('a[href^="mailto:"]').count()
            knowledge_nodes = page.locator(".ru-knowledge-node__title").all_text_contents()
            expected_knowledge_nodes = [
                "Математика", "Физика", "Химия", "Биология", "Кибернетика",
                "Информация и знания", "Вычисления", "AI/ML", "Runtime",
                "Embedded/OT", "CPS", "CEA Applications",
            ]
            if knowledge_nodes != expected_knowledge_nodes:
                failures.append("knowledge arc order or content is incorrect")
            if page.locator(".hero-offer-note").count():
                failures.append("duplicated diagnostic note remains below hero actions")
            desktop_stage_columns = page.locator(".ru-knowledge-arc__stages").evaluate(
                "(node) => getComputedStyle(node).gridTemplateColumns.split(' ').length"
            )
            if desktop_stage_columns != 4:
                failures.append("knowledge arc does not show four desktop stages")

            if "Когда оборудование и ПО не работают" not in hero_title:
                failures.append("new problem-led headline is missing")
            if not diagnostic_visible or diagnostic_price != "€400":
                failures.append("fixed-scope €400 diagnostic card is not visible")
            if hero_cta != "services/#service-a" or card_cta != "services/#service-a":
                failures.append("hero/card CTA does not lead to the diagnostic offer")
            if mailto_links < 2:
                failures.append("expected prefilled mailto contact paths are missing")

            desktop_metrics = page.evaluate(
                """() => ({
                  viewport: window.innerWidth,
                  document: document.documentElement.scrollWidth,
                  body: document.body.scrollWidth,
                  h1: document.querySelector('#hero-title')?.getBoundingClientRect().toJSON(),
                  card: document.querySelector('.ru-diagnostic-card')?.getBoundingClientRect().toJSON(),
                  diagnosticCardVisible: !!document.querySelector('.ru-diagnostic-card')
                })"""
            )
            if desktop_metrics["document"] > desktop_metrics["viewport"]:
                failures.append("desktop layout has horizontal overflow")

            # Scroll through the knowledge arc to exercise each one-time reveal.
            page.locator(".ru-knowledge-arc__intro").scroll_into_view_if_needed()
            page.wait_for_timeout(700)
            for stage in page.locator(".ru-knowledge-stage").all():
                stage.scroll_into_view_if_needed()
                page.wait_for_timeout(180)
            page.wait_for_timeout(700)
            desktop_revealed = page.locator(".ru-knowledge-stage.is-revealed").count()
            if desktop_revealed != 4:
                failures.append("knowledge stages did not reveal on scroll")
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(250)

            page.screenshot(path=str(ARTIFACTS / "ru-desktop.png"), full_page=True)
            page.screenshot(path=str(ARTIFACTS / "ru-desktop-hero.png"), full_page=False)

            # Exercise the actual service destination.
            page.locator(".hero-actions a.button-primary").click()
            page.wait_for_url("**/ru/services/#service-a", timeout=10000)
            service_h1 = page.locator("h1").first.inner_text().strip()
            if "Инженерные услуги" not in service_h1:
                failures.append("diagnostic CTA did not open the Russian Services page")
            report["checks"]["service_cta"] = {
                "href": hero_cta,
                "destination": page.url,
                "heading": service_h1,
            }

            # Return to the homepage and test the FAQ disclosure behaviour.
            page.goto(base_url + ROUTE, wait_until="domcontentloaded")
            first_faq = page.locator(".ru-faq-list details").first
            first_faq.locator("summary").click()
            if not first_faq.evaluate("(node) => node.open"):
                failures.append("FAQ disclosure did not open")
            page.screenshot(path=str(ARTIFACTS / "ru-faq-open.png"), full_page=False)

            # Tablet viewport: verify the four narrative stages reflow into two columns.
            page.set_viewport_size({"width": 768, "height": 1024})
            page.goto(base_url + ROUTE, wait_until="domcontentloaded")
            page.wait_for_timeout(250)
            tablet_metrics = page.evaluate(
                """() => ({
                  viewport: window.innerWidth,
                  document: document.documentElement.scrollWidth,
                  stageColumns: getComputedStyle(document.querySelector('.ru-knowledge-arc__stages')).gridTemplateColumns.split(' ').length
                })"""
            )
            if tablet_metrics["document"] > tablet_metrics["viewport"]:
                failures.append("tablet layout has horizontal overflow")
            if tablet_metrics["stageColumns"] != 2:
                failures.append("knowledge arc does not reflow to two tablet columns")

            # Mobile viewport: verify reflow, touch navigation and card bounds.
            page.set_viewport_size({"width": 390, "height": 844})
            page.goto(base_url + ROUTE, wait_until="domcontentloaded")
            page.wait_for_timeout(350)
            mobile_metrics = page.evaluate(
                """() => ({
                  viewport: window.innerWidth,
                  document: document.documentElement.scrollWidth,
                  body: document.body.scrollWidth,
                  knowledgeColumns: getComputedStyle(document.querySelector('.ru-knowledge-arc__stages')).gridTemplateColumns.split(' ').length,
                  card: document.querySelector('.ru-diagnostic-card')?.getBoundingClientRect().toJSON(),
                  navToggleVisible: (() => {
                    const el = document.querySelector('.nav-toggle');
                    return !!el && getComputedStyle(el).display !== 'none';
                  })()
                })"""
            )
            if mobile_metrics["document"] > mobile_metrics["viewport"]:
                failures.append("mobile layout has horizontal overflow")
            if mobile_metrics["knowledgeColumns"] != 1:
                failures.append("knowledge arc does not reflow to one mobile column")
            card_bounds = mobile_metrics.get("card") or {}
            if card_bounds and (
                card_bounds.get("left", 0) < -1
                or card_bounds.get("right", 0) > mobile_metrics["viewport"] + 1
            ):
                failures.append("diagnostic card exceeds mobile viewport")
            if not mobile_metrics["navToggleVisible"]:
                failures.append("mobile navigation toggle is not visible")

            page.locator(".nav-toggle").click()
            expanded = page.locator(".nav-toggle").get_attribute("aria-expanded")
            nav_visible = page.locator("#primary-navigation").is_visible()
            if expanded != "true" or not nav_visible:
                failures.append("mobile navigation did not open")
            page.screenshot(path=str(ARTIFACTS / "ru-mobile-nav-open.png"), full_page=False)
            page.locator(".nav-toggle").click()

            # Exercise each knowledge stage on mobile before capturing full-page evidence.
            page.locator(".ru-knowledge-arc__intro").scroll_into_view_if_needed()
            page.wait_for_timeout(700)
            for stage in page.locator(".ru-knowledge-stage").all():
                stage.scroll_into_view_if_needed()
                page.wait_for_timeout(220)
            page.wait_for_timeout(700)
            mobile_revealed = page.locator(".ru-knowledge-stage.is-revealed").count()
            if mobile_revealed != 4:
                failures.append("knowledge stages did not reveal on mobile")
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(250)
            page.screenshot(path=str(ARTIFACTS / "ru-mobile.png"), full_page=True)
            page.locator(".site-header").evaluate("(node) => { node.style.position = 'static'; }")
            page.locator(".ru-knowledge-arc").screenshot(path=str(ARTIFACTS / "ru-knowledge-arc-mobile.png"))
            page.screenshot(path=str(ARTIFACTS / "ru-mobile-hero.png"), full_page=False)

            # Reduced-motion users receive the complete static narrative with no hidden states.
            reduced_page = context.new_page()
            reduced_page.emulate_media(reduced_motion="reduce")
            reduced_page.goto(base_url + ROUTE, wait_until="domcontentloaded")
            reduced_page.wait_for_timeout(250)
            reduced_motion_state = reduced_page.locator(".ru-knowledge-arc").evaluate(
                """node => ({
                  revealEnabled: node.classList.contains("is-reveal-ready"),
                  allStagesVisible: [...node.querySelectorAll(".ru-knowledge-stage")].every(
                    stage => Number.parseFloat(getComputedStyle(stage).opacity) >= 0.99
                  )
                })"""
            )
            if reduced_motion_state["revealEnabled"] or not reduced_motion_state["allStagesVisible"]:
                failures.append("reduced-motion preference does not preserve a static visible narrative")
            reduced_page.close()

            if page_errors:
                failures.extend(f"browser page error: {error}" for error in page_errors)

            report["title"] = page.title()
            report["hero_title"] = hero_title
            report["checks"]["diagnostic_card"] = {
                "visible": diagnostic_visible,
                "price": diagnostic_price,
                "hero_cta": hero_cta,
                "card_cta": card_cta,
                "mailto_links": mailto_links,
            }
            report["checks"]["desktop"] = desktop_metrics
            report["checks"]["tablet"] = tablet_metrics
            report["checks"]["mobile"] = mobile_metrics
            report["checks"]["knowledge_arc"] = knowledge_nodes
            report["checks"]["knowledge_reveal"] = {
                "desktop_revealed_stages": desktop_revealed,
                "mobile_revealed_stages": mobile_revealed,
                "reduced_motion": reduced_motion_state,
            }
            report["checks"]["faq_disclosure"] = "passed" if not failures else "see failures"
            report["page_errors"] = page_errors
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)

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
