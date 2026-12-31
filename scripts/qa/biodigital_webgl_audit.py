#!/usr/bin/env python3
"""Real Chromium audit for the 16-station spatial typography tunnel."""
from __future__ import annotations
import json
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "artifacts" / "biodigital-spatial"
STATION_COUNT = 16
STATION_KEYS = [
    "mathematics","physics","chemistry","biology","metaphysics","cybernetics",
    "computer-science","it","cryptography-web3-digital-twin","ai-ml","runtime",
    "embedded-ot","iot-automation","cps","cea-applications","appsec-secops"
]
STATION_TITLES = [
    "Mathematics.","Physics.","Chemistry.","Biology.","Metaphysics.","Cybernetics.",
    "Computer Science.","IT.","Cryptography / Web3 / Digital Twin.","AI / ML.","Runtime.",
    "Embedded / OT.","IoT / Automation.","CPS.","CEA Applications.","AppSec / SecOps."
]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *_args: object) -> None:
        pass

def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)

def audit_wheel_smoothing(page) -> dict:
    page.evaluate("window.scrollTo(0,0)")
    page.mouse.move(640, 400)
    page.mouse.wheel(0, 720)
    result = page.evaluate("""async () => {
      const values = [];
      const startTime = performance.now();
      await new Promise(resolve => {
        const start = performance.now();
        const deadline = start + 10000;
        function sample(now) {
          values.push(window.scrollY);
          const state = window.bioTunnelSnapshot();
          if (state?.wheelSmoothingActive && now < deadline) requestAnimationFrame(sample);
          else resolve();
        }
        requestAnimationFrame(sample);
      });
      const elapsedMs = performance.now() - startTime;
      const steps = values.slice(1).map((value, index) => value - values[index]);
      return {
        firstFrame: values[0] ?? 0,
        finalPosition: values.at(-1) ?? 0,
        maxFrameStep: Math.max(0, ...steps),
        monotonic: steps.every(step => step >= -0.25),
        sampleCount: values.length,
        elapsedMs,
        state: window.bioTunnelSnapshot()
      };
    }""")
    require(result["firstFrame"] < 400, f"wheel scroll jumps instead of easing: {result}")
    require(result["finalPosition"] >= 718, f"wheel scroll did not reach its target before the 10s deadline: {result}")
    require(result["maxFrameStep"] < 220, f"wheel scroll has a large per-frame jump: {result}")
    require(result["monotonic"], f"wheel scroll reverses while settling: {result}")
    require(result["state"]["wheelDamping"] == "critically-damped-spring/10.5", f"wheel damping is not active: {result}")
    page.evaluate("window.scrollTo(0,0)")
    return {key: value for key, value in result.items() if key != "state"} | {
        "wheelDamping": result["state"]["wheelDamping"],
        "frameIntervalMs": result["state"]["frameIntervalMs"],
        "targetPixels": result["state"]["targetPixels"],
        "elapsedMs": round(result["elapsedMs"], 1)
    }

def run_viewport(browser, base_url: str, name: str, width: int, height: int, mobile: bool) -> dict:
    context = browser.new_context(viewport={"width":width,"height":height},device_scale_factor=1,is_mobile=mobile,has_touch=mobile,reduced_motion="no-preference")
    page = context.new_page()
    page_errors, console_errors = [], []
    page.on("pageerror",lambda error:page_errors.append(str(error)))
    page.on("console",lambda message:console_errors.append(message.text) if message.type=="error" else None)
    page.goto(f"{base_url}/experimental/",wait_until="domcontentloaded")
    page.wait_for_function("window.bioTunnelReady===true || document.body.dataset.renderer==='fallback'",timeout=20000)
    require(page.locator("body").get_attribute("data-renderer")=="webgl2",f"{name}: WebGL2 did not initialize")
    page.wait_for_function("window.bioSpatialReady===true && window.bioSpatialContentReady===true",timeout=10000)
    page.wait_for_function("window.bioSpatialSnapshot && window.bioSpatialSnapshot().stationCount===16",timeout=10000)
    initial=page.evaluate("window.bioTunnelSnapshot()")
    layout=page.evaluate("""() => ({stops:document.querySelectorAll('.journey-stop').length,stages:document.querySelectorAll('.world-stage').length,scrollSnap:getComputedStyle(document.documentElement).scrollSnapType,scrollHeight:document.documentElement.scrollHeight,viewport:innerHeight,legacyPanels:document.querySelectorAll('.world-panels,.world-panel').length,fragments:document.querySelectorAll('[data-spatial-fragment]').length})""")
    require(layout["stops"]==STATION_COUNT and layout["stages"]==STATION_COUNT,f"{name}: 16-stage markup mismatch {layout}")
    require(layout["scrollSnap"]=="none",f"{name}: scroll snap remains enabled")
    require(layout["legacyPanels"]==0,f"{name}: legacy card panels remain in the document")
    require(layout["fragments"]>=STATION_COUNT*10,f"{name}: insufficient spatial fragments")
    require(abs((layout["scrollHeight"]-height)/height-15)<0.04,f"{name}: scroll range is not sixteen full-height stations {layout}")
    require(initial["glError"]==0,f"{name}: initial WebGL error")
    wheel_scroll = audit_wheel_smoothing(page) if not mobile else None

    records=[]
    for index,key in enumerate(STATION_KEYS):
        progress=index/(STATION_COUNT-1)
        page.evaluate("p=>{const m=document.documentElement.scrollHeight-innerHeight;window.scrollTo(0,m*p)}",progress)
        page.wait_for_function("p=>Math.abs(window.bioTunnelProgress-p)<0.002",arg=progress,timeout=15000)
        state=page.evaluate("window.bioSpatialSnapshot()")
        title=page.locator("#zone-title").inner_text()
        require(title==STATION_TITLES[index],f"{name} @ station {index+1}: unexpected title {title!r}")
        require(state["stationCount"]==STATION_COUNT and state["activeKey"]==key,f"{name}: wrong active spatial station {state}")
        active=state["states"][index]
        require(active["visible"] and active["visibleFragments"]>=5,f"{name}: active composition is not visible at station {index+1}: {active}")
        require(active["incoming"]>0.98 and active["outgoing"]<0.02,f"{name}: station does not resolve at its focus point: {active}")
        require(state["spacing"]>90 and state["spacing"]<91,f"{name}: station spacing is not 1360/15")
        require(state["projectedFragments"] < layout["fragments"],f"{name}: offscreen fragments are still projected at station {index+1}")
        require(state["skippedStages"] >= STATION_COUNT-3,f"{name}: too many distant stages remain active at station {index+1}")
        require(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"{name}: horizontal overflow at station {index+1}")
        screenshot=OUTPUT/f"{name}-station-{index+1:02d}.png"
        page.screenshot(path=str(screenshot),full_page=False)
        records.append({"station":index+1,"key":key,"title":title,"visibleFragments":active["visibleFragments"],"screenshot":screenshot.name})

    # Mid-transition must show both adjacent compositions and outgoing convergence.
    transition_progress=0.5/(STATION_COUNT-1)
    page.evaluate("p=>{const m=document.documentElement.scrollHeight-innerHeight;window.scrollTo(0,m*p)}",transition_progress)
    page.wait_for_function("p=>Math.abs(window.bioTunnelProgress-p)<0.002",arg=transition_progress,timeout=12000)
    transition=page.evaluate("window.bioSpatialSnapshot()")
    require(transition["visibleStationCount"]>=2,f"{name}: adjacent stations do not overlap during transition {transition}")
    previous=transition["states"][0]
    following=transition["states"][1]
    require(previous["outgoing"]>0.15 and previous["radial"]<1.0,f"{name}: outgoing composition does not converge {previous}")
    require(following["incoming"]>0.1 and following["visibleFragments"]>0,f"{name}: incoming composition does not enter from the edges {following}")

    # A full forward and reverse trip must restore the initial camera position.
    page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight-innerHeight)")
    page.wait_for_function("window.bioTunnelProgress>0.992",timeout=12000)
    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_function("Math.abs(window.bioTunnelSnapshot().cameraPosition[2])<0.5",timeout=12000)
    reverse=page.evaluate("window.bioTunnelSnapshot()")
    require(abs(reverse["cameraPosition"][2]-initial["cameraPosition"][2])<0.5,f"{name}: reverse travel did not restore camera origin")
    require(not page_errors,f"{name}: uncaught page errors {page_errors}")
    require(not console_errors,f"{name}: console errors {console_errors}")
    context.close()
    return {"viewport":{"name":name,"width":width,"height":height},"layout":layout,"wheelScroll":wheel_scroll,"stations":records,"transition":transition,"reverseCamera":reverse["cameraPosition"]}

def run_no_webgl(browser,base_url:str)->dict:
    context=browser.new_context(viewport={"width":390,"height":844})
    page=context.new_page()
    page.add_init_script("""(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){if(name==='webgl2')return null;return original.call(this,name,...args)}})()""")
    page.goto(f"{base_url}/experimental/",wait_until="domcontentloaded")
    require(page.locator("#renderer-fallback").is_visible(),"no-WebGL fallback warning missing")
    require(page.locator("body").get_attribute("data-renderer")=="fallback","no-WebGL fallback state missing")
    detail=page.locator("#renderer-fallback-detail").inner_text()
    context.close()
    return {"webglDisabled":True,"fallback":detail}

def run_reduced_motion(browser,base_url:str)->dict:
    context=browser.new_context(viewport={"width":1280,"height":800},reduced_motion="reduce")
    page=context.new_page(); page.goto(f"{base_url}/experimental/",wait_until="domcontentloaded")
    page.wait_for_function("window.bioTunnelReady===true",timeout=20000)
    page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight-innerHeight)")
    page.wait_for_function("window.bioTunnelProgress>0.99",timeout=12000)
    state=page.evaluate("window.bioTunnelSnapshot()")
    require(abs(state["cameraPosition"][2]-1360)<1,f"reduced motion: camera did not reach final station {state}")
    context.close(); return {"reducedMotion":True,"camera":state["cameraPosition"]}

def main()->int:
    OUTPUT.mkdir(parents=True,exist_ok=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(QuietHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
    report={"result":"FAIL","viewports":[],"reducedMotion":None,"fallback":None}
    try:
        with sync_playwright() as playwright:
            browser=playwright.chromium.launch(headless=True,args=["--no-sandbox","--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist","--enable-unsafe-swiftshader"])
            report["viewports"].append(run_viewport(browser,base,"desktop-1440",1440,900,False))
            report["viewports"].append(run_viewport(browser,base,"tablet-768",768,1024,False))
            report["viewports"].append(run_viewport(browser,base,"mobile-390",390,844,True))
            report["reducedMotion"]=run_reduced_motion(browser,base)
            report["fallback"]=run_no_webgl(browser,base)
            browser.close()
        report["result"]="PASS"; code=0
    except Exception as error:  # noqa: BLE001
        report["error"]=f"{type(error).__name__}: {error}"
        print(report["error"],file=sys.stderr); code=1
    finally:
        server.shutdown()
        out=OUTPUT/"report.json"; out.write_text(json.dumps(report,indent=2),encoding="utf-8")
        print(json.dumps({"result":report["result"],"report":str(out),"error":report.get("error")},indent=2))
    return code

if __name__=="__main__":
    raise SystemExit(main())
