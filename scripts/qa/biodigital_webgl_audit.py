#!/usr/bin/env python3
"""Real-browser validation for the BIO-DIGITAL WebGL2 tunnel runtime."""

from __future__ import annotations

import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "artifacts" / "biodigital-webgl"
BASE_PROGRESS = (0.0, 0.142857, 0.285714, 0.428571, 0.571429, 0.714286, 0.857143, 1.0)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *_args: object) -> None:
        pass


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def run_viewport(browser, base_url: str, name: str, width: int, height: int, mobile: bool) -> dict:
    context = browser.new_context(
        viewport={"width": width, "height": height},
        device_scale_factor=1,
        is_mobile=mobile,
        has_touch=mobile,
        reduced_motion="no-preference",
    )
    page = context.new_page()
    page_errors: list[str] = []
    console_errors: list[str] = []
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    page.on("console", lambda message: console_errors.append(message.text) if message.type == "error" else None)
    page.goto(f"{base_url}/experimental/", wait_until="domcontentloaded")
    page.wait_for_function(
        "window.bioTunnelReady === true || document.body.dataset.renderer === 'fallback'",
        timeout=20000,
    )

    renderer = page.locator("body").get_attribute("data-renderer")
    fallback_detail = page.locator("#renderer-fallback-detail").inner_text()
    require(renderer == "webgl2", f"{name}: WebGL2 renderer did not start ({renderer}: {fallback_detail})")

    snap = page.evaluate("""({
      type: getComputedStyle(document.documentElement).scrollSnapType,
      stopBehavior: getComputedStyle(document.documentElement).scrollSnapStop,
      stops: document.querySelectorAll(".journey-stop").length,
      viewportHeight: innerHeight,
      scrollHeight: document.documentElement.scrollHeight
    })""")
    require(snap["type"] == "none" and snap["stopBehavior"] == "normal", f"{name}: continuous scrolling is not free of snap points ({snap})")
    require(snap["stops"] == 8, f"{name}: eight chapter scroll stops missing ({snap})")
    require(abs((snap["scrollHeight"] - snap["viewportHeight"]) / snap["viewportHeight"] - 7) < 0.02, f"{name}: eight full-screen blocks are not aligned to the scroll range ({snap})")

    initial = page.evaluate("window.bioTunnelSnapshot()")
    require("WebGL 2.0" in initial["webglVersion"], f"{name}: unexpected context {initial['webglVersion']}")
    require(initial["canvasWidth"] > 0 and initial["canvasHeight"] > 0, f"{name}: empty drawing buffer")
    require(initial["glError"] == 0, f"{name}: initial WebGL error {initial['glError']}")

    def vector_length(vector: list[float]) -> float:
        return sum(component * component for component in vector) ** 0.5

    def dot(left: list[float], right: list[float]) -> float:
        return sum(a * b for a, b in zip(left, right, strict=True))

    require(abs(vector_length(initial["cameraForward"]) - 1.0) < 0.002, f"{name}: camera forward vector is not normalized")
    require(abs(dot(initial["cameraForward"], initial["cameraRight"])) < 0.002, f"{name}: camera basis is not orthogonal")
    require(abs(dot(initial["cameraForward"], initial["cameraUp"])) < 0.002, f"{name}: camera basis is not orthogonal")

    # Verify that a following chapter assembles progressively as its world-space
    # anchor approaches the camera, rather than appearing on a binary focus toggle.
    approach_samples = []
    for progress in (0.0, 0.045, 0.09):
        page.evaluate(
            "p => { const max = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, max * p); }",
            progress,
        )
        page.wait_for_function(
            "p => Math.abs(window.bioTunnelProgress - p) < 0.006 && Math.abs(window.bioTunnelSnapshot().cameraPosition[2] - window.bioTunnelProgress * 1360) < 0.5",
            arg=progress,
            timeout=10000,
        )
        sample = page.evaluate("""() => {
          const panel = document.querySelector(".world-panel--physics");
          const progress = Number.parseFloat(getComputedStyle(panel).getPropertyValue("--assembly-progress")) || 0;
          const groups = [".editorial-head",".editorial-title",".editorial-stage",".editorial-meta",".editorial-footer"];
          const assembled = groups.filter(selector => {
            const element = panel.querySelector(selector);
            return element && element.classList.contains("is-assembled");
          }).length;
          const details = Array.from(panel.querySelectorAll("[data-reveal]"));
          const revealed = details.filter(element => element.classList.contains("is-revealed")).length;
          return {progress,assembled,revealed,totalDetails:details.length};
        }""")
        approach_samples.append(sample)
        if progress > 0:
            page.screenshot(path=str(OUTPUT / f"{name}-approach-{int(progress * 1000):03d}.png"))
    require(
        approach_samples[0]["progress"] < approach_samples[1]["progress"] < approach_samples[2]["progress"],
        f"{name}: assembly progress did not increase as the camera approached ({approach_samples})",
    )
    require(
        approach_samples[0]["assembled"] <= approach_samples[1]["assembled"] <= approach_samples[2]["assembled"]
        and approach_samples[0]["revealed"] <= approach_samples[1]["revealed"] <= approach_samples[2]["revealed"],
        f"{name}: text/composition parts did not assemble in travel order ({approach_samples})",
    )

    records = []
    semantic_scales = []
    expected_titles = {
        0.0: "Chemistry.",
        0.142857: "Physics.",
        0.285714: "Biology.",
        0.428571: "Mathematics.",
        0.571429: "Cybernetics.",
        0.714286: "Technology.",
        0.857143: "Metaphysics.",
        1.0: "Cosmos.",
    }
    for progress in BASE_PROGRESS:
        page.evaluate(
            "p => { const max = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, max * p); }",
            progress,
        )
        page.wait_for_function(
            "p => Math.abs(window.bioTunnelProgress - p) < 0.006 && Math.abs(window.bioTunnelSnapshot().cameraPosition[2] - window.bioTunnelProgress * 1360) < 0.5",
            arg=progress,
            timeout=10000,
        )
        state = page.evaluate("window.bioTunnelSnapshot()")
        title = page.locator("#zone-title").inner_text()
        require(title == expected_titles[progress], f"{name} @ {progress:.2f}: wrong zone title {title!r}")
        world_panels = page.evaluate("window.bioWorldPanelsSnapshot && window.bioWorldPanelsSnapshot()")
        require(world_panels and world_panels["panelCount"] == 8, f"{name} @ {progress:.2f}: world chapter panels missing")
        require(world_panels["activeKey"] == expected_titles[progress].replace(".", "").lower(), f"{name} @ {progress:.2f}: wrong world panel {world_panels}")
        require(world_panels["active"] and world_panels["active"]["visible"], f"{name} @ {progress:.2f}: active panel is not visible in world projection {world_panels}")
        active_panel = page.locator(f".world-panel--{world_panels['activeKey']}")
        panel_box = active_panel.bounding_box()
        require(panel_box is not None, f"{name} @ {progress:.2f}: active panel has no layout box")
        visible_width = max(0.0, min(width, panel_box["x"] + panel_box["width"]) - max(0.0, panel_box["x"]))
        visible_height = max(0.0, min(height, panel_box["y"] + panel_box["height"]) - max(0.0, panel_box["y"]))
        visible_fraction = (visible_width * visible_height) / max(1.0, panel_box["width"] * panel_box["height"])
        require(visible_fraction >= 0.85, f"{name} @ {progress:.2f}: world panel clipped by viewport ({visible_fraction:.1%})")
        require(state["glError"] == 0, f"{name} @ {progress:.2f}: WebGL error {state['glError']}")
        require(0.50 <= state["semanticScale"] <= 1.70, f"{name} @ {progress:.2f}: semantic scale outside profile")
        require(world_panels["active"]["focus"] >= 0 and world_panels["active"]["focus"] <= 1, f"{name} @ {progress:.2f}: invalid panel focus")
        require(world_panels["active"]["blur"] >= 0, f"{name} @ {progress:.2f}: invalid panel blur")
        should_be_focused = True
        require(world_panels["active"]["focused"] is should_be_focused, f"{name} @ {progress:.2f}: panel focus state does not match the snap stop ({world_panels['active']})")
        require(world_panels["visiblePanelCount"] >= 1, f"{name} @ {progress:.2f}: no world panels visible")
        require(active_panel.locator(".editorial-fragment").count() >= 1, f"{name} @ {progress:.2f}: staggered prose fragments missing")
        frame_style = active_panel.locator(".world-panel__frame").evaluate("(el) => ({background:getComputedStyle(el).backgroundColor,border:getComputedStyle(el).borderTopWidth,backdrop:getComputedStyle(el).backdropFilter})")
        require(frame_style["background"] in ("rgba(0, 0, 0, 0)", "transparent") and frame_style["border"] == "0px" and frame_style["backdrop"] == "none", f"{name} @ {progress:.2f}: editorial panel still has card surface ({frame_style})")
        if should_be_focused:
            page.wait_for_timeout(1650)
            reveal_opacity = active_panel.locator(".editorial-fragment").first.evaluate("(el) => Number(getComputedStyle(el).opacity)")
            require(reveal_opacity > 0.95, f"{name} @ {progress:.2f}: text fragments did not finish their reveal ({reveal_opacity})")
            assembly = active_panel.locator(".world-panel__frame").evaluate("""(el) => {
              const opacity = selector => Number(getComputedStyle(el.querySelector(selector)).opacity);
              return {
                frame: Number(getComputedStyle(el).opacity),
                head: opacity(".editorial-head"),
                title: opacity(".editorial-title"),
                stage: opacity(".editorial-stage"),
                meta: opacity(".editorial-meta"),
                footer: opacity(".editorial-footer"),
                figure: opacity(".editorial-figure"),
                assemblyProgress: Number.parseFloat(getComputedStyle(el.parentElement).getPropertyValue("--assembly-progress")) || 0,
                allGroupsAssembled: [".editorial-head",".editorial-title",".editorial-stage",".editorial-meta",".editorial-footer"]
                  .every(selector => el.querySelector(selector)?.classList.contains("is-assembled")),
                allDetailsRevealed: Array.from(el.querySelectorAll("[data-reveal]"))
                  .every(element => element.classList.contains("is-revealed"))
              };
            }""")
            require(
                all(assembly[key] > 0.94 for key in ("frame","head","title","stage","meta","footer","figure"))
                and assembly["assemblyProgress"] > 0.98
                and assembly["allGroupsAssembled"]
                and assembly["allDetailsRevealed"],
                f"{name} @ {progress:.2f}: chapter did not complete its depth-driven assembly ({assembly})",
            )
        require(state["canvasWidth"] > 0 and state["canvasHeight"] > 0, f"{name} @ {progress:.2f}: invalid canvas size")
        require(abs(vector_length(state["cameraForward"]) - 1.0) < 0.002, f"{name} @ {progress:.2f}: invalid camera direction")
        require(abs(dot(state["cameraForward"], state["cameraRight"])) < 0.002, f"{name} @ {progress:.2f}: camera basis drift")
        dimensions = page.evaluate("({width: innerWidth, scrollWidth: document.documentElement.scrollWidth})")
        require(dimensions["scrollWidth"] <= dimensions["width"] + 1, f"{name} @ {progress:.2f}: horizontal overflow {dimensions}")
        screenshot = OUTPUT / f"{name}-p{int(progress * 100):03d}.png"
        page.screenshot(path=str(screenshot), full_page=False)
        semantic_scales.append(state["semanticScale"])
        records.append({"progress": progress, "camera": state["cameraPosition"], "semanticScale": state["semanticScale"], "focused": world_panels["active"]["focused"], "title": title, "screenshot": screenshot.name})

    require(max(semantic_scales) - min(semantic_scales) > 0.40, f"{name}: semantic scale profile did not change across stations {semantic_scales}")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_function("Math.abs(window.bioTunnelSnapshot().cameraPosition[2]) < 0.5", timeout=10000)
    reverse = page.evaluate("window.bioTunnelSnapshot()")
    require(
        max(abs(a - b) for a, b in zip(reverse["cameraPosition"], initial["cameraPosition"], strict=True)) < 0.5,
        f"{name}: reverse travel did not restore the original 3D camera position",
    )
    require(not page_errors, f"{name}: page errors: {page_errors}")
    require(not console_errors, f"{name}: console errors: {console_errors}")
    context.close()
    return {"viewport": {"name": name, "width": width, "height": height}, "scrollSnap": snap, "initial": initial, "positions": records, "reverse": reverse}


def run_reduced_motion(browser, base_url: str) -> dict:
    context = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
    page = context.new_page()
    page.goto(f"{base_url}/experimental/", wait_until="domcontentloaded")
    page.wait_for_function("window.bioTunnelReady === true || document.body.dataset.renderer === 'fallback'", timeout=20000)
    require(page.locator("body").get_attribute("data-renderer") == "webgl2", "reduced-motion: WebGL2 did not initialize")
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight - innerHeight)")
    page.wait_for_function("window.bioTunnelProgress > 0.99", timeout=10000)
    state = page.evaluate("window.bioTunnelSnapshot()")
    require(abs(state["cameraPosition"][2] - 1360) < 1, "reduced-motion: user-controlled camera travel was disabled")
    context.close()
    return {"reducedMotion": True, "camera": state["cameraPosition"]}


def run_no_webgl_fallback(browser, base_url: str) -> dict:
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    page.add_init_script("""(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(name, ...args) {
        if (name === 'webgl2') return null;
        return original.call(this, name, ...args);
      };
    })();""")
    page.goto(f"{base_url}/experimental/", wait_until="domcontentloaded")
    require(page.locator("#renderer-fallback").is_visible(), "fallback: renderer warning not visible")
    require(page.locator("body").get_attribute("data-renderer") == "fallback", "fallback: body state not set")
    detail = page.locator("#renderer-fallback-detail").inner_text()
    context.close()
    return {"webglDisabled": True, "fallback": detail}


def main() -> int:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = f"http://127.0.0.1:{server.server_port}"
    report: dict = {"baseUrl": base_url, "result": "FAIL", "viewports": [], "fallback": None, "reducedMotion": None}

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(
                headless=True,
                args=[
                    "--no-sandbox",
                    "--use-gl=swiftshader",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--enable-unsafe-swiftshader",
                ],
            )
            report["viewports"].append(run_viewport(browser, base_url, "desktop-1440", 1440, 900, False))
            report["viewports"].append(run_viewport(browser, base_url, "tablet-768", 768, 1024, False))
            report["viewports"].append(run_viewport(browser, base_url, "mobile-390", 390, 844, True))
            report["reducedMotion"] = run_reduced_motion(browser, base_url)
            report["fallback"] = run_no_webgl_fallback(browser, base_url)
            browser.close()
        report["result"] = "PASS"
        return_code = 0
    except Exception as error:  # noqa: BLE001 - preserve the browser failure in the artifact
        report["error"] = f"{type(error).__name__}: {error}"
        print(report["error"], file=sys.stderr)
        return_code = 1
    finally:
        server.shutdown()
        report_path = OUTPUT / "report.json"
        report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(json.dumps({"result": report["result"], "report": str(report_path), "error": report.get("error")}, indent=2))
    return return_code


if __name__ == "__main__":
    raise SystemExit(main())
