#!/usr/bin/env python3
"""Exercise global navigation and all published local destinations in Chromium."""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ARTIFACTS = ROOT / "artifacts" / "site-navigation"
EXPECTED_ROUTE_COUNT = 44


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *args: object) -> None:
        pass


def routes() -> list[str]:
    result = []
    for page in sorted(ROOT.rglob("index.html")):
        folder = page.parent.relative_to(ROOT).as_posix()
        result.append("/" if folder == "." else f"/{folder}/")
    return result


def check(condition: bool, message: str, failures: list[str]) -> None:
    if not condition:
        failures.append(message)


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    failures: list[str] = []
    page_errors: list[str] = []
    broken_destinations: list[str] = []
    all_routes = routes()
    check(len(all_routes) == EXPECTED_ROUTE_COUNT,
          f"expected {EXPECTED_ROUTE_COUNT} index routes, found {len(all_routes)}", failures)

    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = f"http://127.0.0.1:{server.server_port}"
    tested_destinations: set[str] = set()
    route_report = []

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-dev-shm-usage"],
            )
            for route in all_routes:
                context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
                page = context.new_page()
                page.on("pageerror", lambda error: page_errors.append(str(error)))
                response = page.goto(base_url + route, wait_until="domcontentloaded", timeout=30000)
                final_path = urlsplit(page.url).path

                if route == "/experimental/concept-03/":
                    check(final_path == "/experimental/",
                          f"{route}: legacy route ended at {final_path}, expected /experimental/", failures)
                else:
                    check(response is not None and response.status == 200,
                          f"{route}: expected HTTP 200, got {getattr(response, 'status', None)}", failures)
                    check(final_path == route, f"{route}: unexpected final path {final_path}", failures)

                if page.locator("#primary-navigation").count():
                    nav = page.locator("#primary-navigation")
                    toggle = page.locator(".nav-toggle")
                    desktop = page.evaluate("""() => ({
                      viewport: innerWidth,
                      document: document.documentElement.scrollWidth,
                      navDisplay: getComputedStyle(document.querySelector('#primary-navigation')).display,
                      toggleDisplay: getComputedStyle(document.querySelector('.nav-toggle')).display
                    })""")
                    check(desktop["navDisplay"] != "none" and desktop["toggleDisplay"] == "none",
                          f"{route}: desktop navigation visibility failed: {desktop}", failures)
                    check(desktop["document"] <= desktop["viewport"] + 1,
                          f"{route}: desktop horizontal overflow: {desktop}", failures)
                    locale = next((code for code in ("ru", "es", "fr", "lv", "pl") if route.startswith(f"/{code}/")), "en")
                    accessible_labels = {
                        "en": ("Primary navigation", "Toggle navigation"),
                        "ru": ("Основная навигация", "Открыть навигацию"),
                        "es": ("Navegación principal", "Abrir navegación"),
                        "fr": ("Navigation principale", "Ouvrir la navigation"),
                        "lv": ("Galvenā navigācija", "Atvērt navigāciju"),
                        "pl": ("Nawigacja główna", "Otwórz nawigację"),
                    }
                    expected_nav_label, expected_toggle_label = accessible_labels[locale]
                    check(nav.get_attribute("aria-label") == expected_nav_label,
                          f"{route}: navigation accessible name is not localized", failures)
                    check(toggle.locator(".visually-hidden").inner_text().strip() == expected_toggle_label,
                          f"{route}: mobile toggle accessible name is not localized", failures)

                    language_links = nav.locator(".language-switch a[lang]")
                    check(language_links.count() == 6,
                          f"{route}: language selector has {language_links.count()} options, expected 6", failures)

                    page.set_viewport_size({"width": 390, "height": 844})
                    mobile = page.evaluate("""() => ({
                      viewport: innerWidth,
                      document: document.documentElement.scrollWidth,
                      toggleDisplay: getComputedStyle(document.querySelector('.nav-toggle')).display,
                      navDisplay: getComputedStyle(document.querySelector('#primary-navigation')).display
                    })""")
                    check(mobile["toggleDisplay"] != "none" and mobile["navDisplay"] == "none",
                          f"{route}: collapsed mobile navigation failed: {mobile}", failures)
                    check(mobile["document"] <= mobile["viewport"] + 1,
                          f"{route}: mobile horizontal overflow: {mobile}", failures)

                    toggle.click()
                    check(toggle.get_attribute("aria-expanded") == "true" and nav.is_visible(),
                          f"{route}: mobile menu did not open", failures)
                    page.keyboard.press("Escape")
                    check(toggle.get_attribute("aria-expanded") == "false" and not nav.is_visible(),
                          f"{route}: Escape did not close mobile menu", failures)

                    toggle.click()
                    nav.locator("a:not([lang])").first.click(timeout=10000)
                    check(page.locator(".nav-toggle").get_attribute("aria-expanded") == "false",
                          f"{route}: clicking a navigation link did not close the menu", failures)

                    page.goto(base_url + route, wait_until="domcontentloaded")
                    hrefs = page.locator("a[href]").evaluate_all(
                        "(nodes) => nodes.map(node => node.getAttribute('href'))"
                    )
                    for href in hrefs:
                        if not href:
                            continue
                        absolute = urljoin(page.url, href)
                        parsed = urlsplit(absolute)
                        if parsed.netloc != urlsplit(base_url).netloc or parsed.scheme not in ("http", "https"):
                            continue
                        if parsed.fragment and parsed.path == urlsplit(page.url).path:
                            found = page.evaluate("(id) => document.getElementById(id) !== null", parsed.fragment)
                            check(found, f"{route}: {href} points to a missing fragment", failures)
                        destination = parsed.path
                        if destination not in tested_destinations:
                            tested_destinations.add(destination)
                            result = page.request.get(urljoin(base_url, destination), timeout=15000)
                            if not result.ok:
                                broken_destinations.append(f"{route}: {href} -> HTTP {result.status}")
                elif route == "/experimental/":
                    check(page.locator("#journey").count() == 1,
                          "Experimental: journey target is missing", failures)
                    chapter_links = page.locator('nav[aria-label="Journey chapters"] a[data-progress]')
                    check(chapter_links.count() == 16,
                          f"Experimental: expected 16 chapter links, got {chapter_links.count()}", failures)
                    if chapter_links.count() == 16:
                        page.wait_for_function(
                            "window.bioTunnelReady === true && window.bioSpatialReady === true",
                            timeout=20000,
                        )
                        page.wait_for_function(
                            "window.bioSpatialSnapshot && window.bioSpatialSnapshot().stationCount === 16",
                            timeout=10000,
                        )
                        for chapter_index in (0, 5, 10, 15):
                            chapter = chapter_links.nth(chapter_index)
                            target = float(chapter.get_attribute("data-progress"))
                            chapter.focus()
                            page.keyboard.press("Enter")
                            page.wait_for_function(
                                "p => Math.abs(window.bioTunnelTargetProgress - p) < 0.002",
                                arg=target,
                                timeout=10000,
                            )
                            page.wait_for_function(
                                "p => Math.abs(window.bioTunnelProgress - p) < 0.003",
                                arg=target,
                                timeout=30000,
                            )
                            snapshot = page.evaluate("window.bioSpatialSnapshot()")
                            expected_index = round(target * 15)
                            check(
                                snapshot["activeIndex"] == expected_index,
                                f"Experimental: chapter {chapter_index + 1} activated station {snapshot['activeIndex']}, expected {expected_index}",
                                failures,
                            )
                        check(
                            urlsplit(page.url).path == "/experimental/",
                            "Experimental: chapter navigation unexpectedly left the tunnel route",
                            failures,
                        )

                route_report.append({
                    "route": route,
                    "final_path": urlsplit(page.url).path,
                    "global_navigation": bool(page.locator("#primary-navigation").count()),
                })
                context.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)

    failures.extend(f"uncaught page error: {error}" for error in page_errors)
    failures.extend(broken_destinations)
    report = {
        "status": "PASS" if not failures else "FAIL",
        "route_count": len(all_routes),
        "checked_local_destinations": sorted(tested_destinations),
        "routes": route_report,
        "page_errors": page_errors,
        "broken_destinations": broken_destinations,
        "failures": failures,
    }
    (ARTIFACTS / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
