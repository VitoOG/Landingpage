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
OUTPUT = ROOT / "artifacts" / "biodigital-webgl"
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
    page.evaluate("document.scrollingElement.scrollTop=0")
    page.mouse.move(640, 400)
    page.mouse.wheel(0, 720)
    result = page.evaluate("""async () => {
      const values = [];
      const startTime = performance.now();
      await new Promise(resolve => {
        const deadline = performance.now() + 10000;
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
    require(result["state"]["wheelDamping"] == "critically-damped-spring/3.5", f"wheel damping is not active: {result}")
    return {key: value for key, value in result.items() if key != "state"} | {
        "wheelDamping": result["state"]["wheelDamping"],
        "frameIntervalMs": result["state"]["frameIntervalMs"],
        "targetPixels": result["state"]["targetPixels"],
        "elapsedMs": round(result["elapsedMs"], 1)
    }

def wait_for_camera_progress(page, target: float, context: str, timeout: int = 30000) -> dict:
    try:
        page.wait_for_function(
            "p=>Math.abs(window.bioTunnelProgress-p)<0.002",
            arg=target,
            timeout=timeout
        )
    except Exception as error:  # noqa: BLE001
        try:
            state = page.evaluate("""() => ({
              scrollY:window.scrollY,
              scrollHeight:document.documentElement.scrollHeight,
              progress:window.bioTunnelProgress ?? null,
              targetProgress:window.bioTunnelTargetProgress ?? null,
              camera:window.bioTunnelSnapshot ? window.bioTunnelSnapshot() : null
            })""")
        except Exception as state_error:  # noqa: BLE001
            state = {"snapshotError":str(state_error)}
        raise AssertionError(
            f"{context}: camera did not settle at progress {target:.6f}; state={state}; cause={error}"
        ) from error
    return page.evaluate("window.bioTunnelSnapshot()")

def audit_editorial_layout(page, width: int, height: int, mobile: bool) -> dict:
    result = page.evaluate("""() => {
      const rect = element => {
        const r = element.getBoundingClientRect();
        return {top:r.top,right:r.right,bottom:r.bottom,left:r.left,width:r.width,height:r.height};
      };
      const stage = document.querySelector(".world-stage.is-active");
      if (!stage) return {error:"no active editorial stage"};
      const head = stage.querySelector(".editorial-head");
      const title = stage.querySelector(".spatial-title");
      const statement = stage.querySelector(".spatial-statement");
      const opening = stage.querySelector(".spatial-opening");
      const copyGroup = stage.querySelector(".spatial-copy-group");
      const copy = copyGroup?.querySelector(".spatial-copy");
      const copyLines = [...(copyGroup?.querySelectorAll(".spatial-copy") || [])];
      const terms = stage.querySelector(".spatial-terms");
      const field = stage.querySelector(".editorial-field");
      const foot = stage.querySelector(".editorial-foot");
      const blocks = [title, statement, opening, copyGroup, terms];
      const overlapPairs = [];
      for (let i=0;i<blocks.length;i++) {
        for (let j=i+1;j<blocks.length;j++) {
          const a=blocks[i].getBoundingClientRect(), b=blocks[j].getBoundingClientRect();
          if (a.left < b.right-1 && a.right > b.left+1 && a.top < b.bottom-1 && a.bottom > b.top+1) {
            overlapPairs.push([blocks[i].className,blocks[j].className]);
          }
        }
      }
      const style = selector => parseFloat(getComputedStyle(stage.querySelector(selector)).fontSize);
      const frame=stage.querySelector(".editorial-frame").getBoundingClientRect();
      return {
        titleFont:style(".spatial-title"),
        statementFont:style(".spatial-statement"),
        openingFont:style(".spatial-opening"),
        copyFont:style(".spatial-copy"),
        termFont:style(".spatial-term"),
        title:rect(title), statement:rect(statement), opening:rect(opening),
        copy:rect(copy), copyGroup:rect(copyGroup), copyLines:copyLines.map(rect),
        terms:rect(terms), head:rect(head), field:rect(field), foot:rect(foot),
        frame:{top:frame.top,bottom:frame.bottom},
        overlapPairs,
        rainColumns:stage.querySelectorAll(".field-rain-lane").length,
        notation:stage.querySelector(".field-notation").textContent,
        titleText:title.textContent
      };
    }""")
    require("error" not in result, f"editorial layout missing on {width}px viewport: {result}")
    require(not result["overlapPairs"], f"editorial text blocks overlap at {width}px: {result['overlapPairs']}")
    for first, second in zip(result["copyLines"], result["copyLines"][1:]):
        require(first["bottom"] <= second["top"] + 1,
                f"sentence fragments overlap at {width}px: {result['copyLines']}")
    require(result["title"]["top"] >= result["head"]["bottom"] - 2, f"title collides with chapter heading at {width}px: {result}")
    require(result["terms"]["bottom"] <= result["foot"]["top"] + 3, f"chapter content collides with footer or is clipped at {width}px: {result}")
    require(result["field"]["right"] <= width + 1, f"discipline notation overflows viewport at {width}px: {result}")
    require(result["rainColumns"] == 3 and result["notation"].strip(), f"discipline-specific notation missing at {width}px: {result}")
    if mobile:
        require(result["titleFont"] >= 30, f"mobile title is too small: {result}")
        require(result["copyFont"] >= 12.5, f"mobile body text is too small: {result}")
        require(result["openingFont"] >= 19, f"mobile opening text is too small: {result}")
        require(result["termFont"] >= 7.8, f"mobile topic text is too small: {result}")
    else:
        require(result["titleFont"] >= 38, f"desktop/tablet title is too small: {result}")
        require(result["copyFont"] >= 13.5, f"desktop/tablet body text is too small: {result}")
        require(result["openingFont"] >= 24, f"desktop/tablet opening text is too small: {result}")
        require(result["termFont"] >= 9, f"desktop/tablet topic text is too small: {result}")
    return {
        "titleFont":result["titleFont"],
        "copyFont":result["copyFont"],
        "openingFont":result["openingFont"],
        "termFont":result["termFont"],
        "overlapPairs":result["overlapPairs"],
        "notationChars":len(result["notation"]),
        "rainColumns":result["rainColumns"]
    }

def audit_transition_clearance(page, width: int, name: str, position: str) -> dict:
    result = page.evaluate("""() => {
      const stages = [...document.querySelectorAll(".world-stage.is-present")];
      const rect = node => {
        const r = node.getBoundingClientRect();
        return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};
      };
      const effectiveOpacity = node => {
        let opacity = 1;
        for (let current=node;current && current!==document.documentElement;current=current.parentElement) {
          const value = Number.parseFloat(getComputedStyle(current).opacity);
          opacity *= Number.isFinite(value) ? value : 1;
          if (current.classList.contains("world-stage")) break;
        }
        return opacity;
      };
      const boxes = stages.map(stage => ({
        chapter:stage.dataset.stage,
        active:stage.classList.contains("is-active"),
        rect:rect(stage),
        fragments:[...stage.querySelectorAll(".spatial-fragment")]
          .filter(node => effectiveOpacity(node) > 0.08)
          .map(node => ({text:node.textContent,rect:rect(node)}))
      }));
      const collisions = [];
      if (boxes.length === 2) {
        for (const a of boxes[0].fragments) {
          for (const b of boxes[1].fragments) {
            const overlapWidth = Math.min(a.rect.right,b.rect.right) - Math.max(a.rect.left,b.rect.left);
            const overlapHeight = Math.min(a.rect.bottom,b.rect.bottom) - Math.max(a.rect.top,b.rect.top);
            if (overlapWidth > 2 && overlapHeight > 2) {
              collisions.push({
                a:a.text,b:b.text,
                overlapWidth:Number(overlapWidth.toFixed(2)),
                overlapHeight:Number(overlapHeight.toFixed(2))
              });
            }
          }
        }
      }
      return {
        activeIndex:window.bioSpatialSnapshot().activeIndex,
        stageCount:boxes.length,
        boxes:boxes.map(x=>({chapter:x.chapter,active:x.active,rect:x.rect,fragmentCount:x.fragments.length})),
        horizontalGap:boxes.length===2 ? boxes[1].rect.left-boxes[0].rect.right : null,
        collisions:collisions.slice(0,20),
        collisionCount:collisions.length
      };
    }""")
    require(result["stageCount"] == 2,
            f"{name} {position}: expected exactly two transition stages: {result}")
    require(result["boxes"][0]["active"] != result["boxes"][1]["active"],
            f"{name} {position}: transition must have one semantic active chapter: {result}")
    require(result["horizontalGap"] >= width * 0.025,
            f"{name} {position}: adjacent chapter lanes collide horizontally: {result}")
    require(result["collisionCount"] == 0,
            f"{name} {position}: visible text fragments overlap across chapters: {result}")
    return result

def audit_hierarchical_assembly(page, width: int, name: str) -> dict:
    samples = []
    clearances = []
    phases = (-0.52, -0.26, -0.16, -0.04)
    expected_layers = ("head", "title", "statement", "opening", "copy", "terms", "field", "footer")
    screenshot_names = []

    for sample_index, phase in enumerate(phases):
        target = (1.0 + phase) / (STATION_COUNT - 1)
        page.evaluate(
            "p=>{const m=document.documentElement.scrollHeight-innerHeight;document.scrollingElement.scrollTop=m*p}",
            target,
        )
        wait_for_camera_progress(page, target, f"{name} hierarchical assembly phase {phase:+.2f}")
        sample = page.evaluate("""() => {
          const stage = document.querySelector('.world-stage[data-stage="physics"]');
          if (!stage) return {error:"incoming physics stage missing"};
          const nodes = [...stage.querySelectorAll("[data-assembly-layer]")];
          const fragments = nodes.flatMap(layer => [...layer.querySelectorAll(".spatial-fragment")]);
          const fragmentProgress = fragments.map(node =>
            Number.parseFloat(node.style.getPropertyValue("--fragment-progress")) || 0
          );
          const copyWords = [...stage.querySelectorAll(".spatial-copy-group [data-motion-part='word']")];
          const copyWordProgress = copyWords.map(node =>
            Number.parseFloat(node.style.getPropertyValue("--fragment-progress")) || 0
          );
          return {
            activeIndex:window.bioSpatialSnapshot().activeIndex,
            stageVisible:stage.classList.contains("is-present"),
            stageOpacity:Number(getComputedStyle(stage).opacity),
            layerCount:nodes.length,
            fragmentCount:fragmentProgress.length,
            partialFragmentCount:fragmentProgress.filter(value => value >= 0.08 && value <= 0.92).length,
            fragmentProgressMin:fragmentProgress.length ? Math.min(...fragmentProgress) : 1,
            fragmentProgressMax:fragmentProgress.length ? Math.max(...fragmentProgress) : 1,
            copyWordCount:copyWordProgress.length,
            partialCopyWordCount:copyWordProgress.filter(value => value >= 0.08 && value <= 0.92).length,
            copyWordProgressMin:copyWordProgress.length ? Math.min(...copyWordProgress) : 1,
            copyWordProgressMax:copyWordProgress.length ? Math.max(...copyWordProgress) : 1,
            dualRoleLayers:nodes.filter(node => node.classList.contains("spatial-fragment"))
              .map(node => node.dataset.assemblyLayer),
            layers:Object.fromEntries(nodes.map(node => [
              node.dataset.assemblyLayer,
              Number.parseFloat(node.style.getPropertyValue("--assembly-progress")) || 0
            ])),
            layerOpacity:Object.fromEntries(nodes.map(node => [
              node.dataset.assemblyLayer,
              Number.parseFloat(node.style.opacity) || 0
            ]))
          };
        }""")
        require("error" not in sample, f"{name}: {sample}")
        require(sample["stageVisible"], f"{name}: incoming chapter is not visible during assembly: {sample}")
        require(sample["layerCount"] == len(expected_layers), f"{name}: incomplete assembly structure: {sample}")
        require(not sample["dualRoleLayers"], f"{name}: assembly layers must not also be fragment targets: {sample}")
        require(sample["fragmentCount"] > 0, f"{name}: text fragment animation targets are missing: {sample}")
        if sample_index == 2:
            require(
                sample["partialFragmentCount"] >= 3,
                f"{name}: text fragments do not fly within their parent layers: {sample}",
            )
            require(
                sample["fragmentProgressMin"] < 0.5 < sample["fragmentProgressMax"],
                f"{name}: text fragment sequence has no visible in-flight interval: {sample}",
            )
            require(
                sample["copyWordCount"] >= 20,
                f"{name}: editorial copy is not split into independently moving words: {sample}",
            )
            require(
                sample["partialCopyWordCount"] >= 4,
                f"{name}: copy words are not visibly assembling in sequence: {sample}",
            )
            require(
                sample["copyWordProgressMin"] < 0.5 < sample["copyWordProgressMax"],
                f"{name}: copy-word sequence has no visible in-flight interval: {sample}",
            )
        require(tuple(sample["layers"].keys()) == expected_layers, f"{name}: assembly layer order changed: {sample}")
        require(all(0 <= value <= 1 for value in sample["layers"].values()), f"{name}: invalid assembly progress: {sample}")

        if sample_index == 0:
            clearances.append(audit_transition_clearance(page, width, name, "assembly-entry"))

        screenshot_name = f"{name}-assembly-{sample_index + 1:02d}.png"
        page.screenshot(path=str(OUTPUT / screenshot_name), full_page=False)
        screenshot_names.append(screenshot_name)
        samples.append({"phase":phase, **sample})

    for layer in expected_layers:
        values = [sample["layers"][layer] for sample in samples]
        require(
            all(current >= previous for previous, current in zip(values, values[1:])),
            f"{name}: {layer} assembly progress is not monotonic: {values}",
        )

    early = samples[0]["layers"]
    middle = samples[1]["layers"]
    late = samples[-1]["layers"]
    require(
        early["head"] > early["title"] > early["copy"],
        f"{name}: the composition does not form in the intended hierarchy: {early}",
    )
    require(
        middle["title"] > middle["statement"] > middle["opening"] > middle["copy"],
        f"{name}: narrative layers did not assemble progressively: {middle}",
    )
    require(
        all(value >= 0.98 for value in late.values()),
        f"{name}: the incoming chapter is not fully assembled before its readable hold: {late}",
    )
    require(
        samples[-1]["activeIndex"] == 1,
        f"{name}: the completed incoming chapter is not the semantic active chapter: {samples[-1]}",
    )
    return {
        "layerOrder":list(expected_layers),
        "samples":[
            {
                "phase":sample["phase"],
                "activeIndex":sample["activeIndex"],
                "layers":sample["layers"],
                "fragmentMotion":{
                    "count":sample["fragmentCount"],
                    "partialCount":sample["partialFragmentCount"],
                    "progressMin":sample["fragmentProgressMin"],
                    "progressMax":sample["fragmentProgressMax"],
                    "copyWordCount":sample["copyWordCount"],
                    "partialCopyWordCount":sample["partialCopyWordCount"],
                    "copyWordProgressMin":sample["copyWordProgressMin"],
                    "copyWordProgressMax":sample["copyWordProgressMax"]
                }
            }
            for sample in samples
        ],
        "transitionClearance":clearances,
        "screenshots":screenshot_names,
        "monotonic":True,
        "completeAtHold":True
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
    layout=page.evaluate("""() => ({stops:document.querySelectorAll('.journey-stop').length,stages:document.querySelectorAll('.world-stage').length,scrollSnap:getComputedStyle(document.documentElement).scrollSnapType,scrollHeight:document.documentElement.scrollHeight,viewport:innerHeight,legacyPanels:document.querySelectorAll('.world-panels,.world-panel').length,notations:document.querySelectorAll('.field-notation').length,orbits:document.querySelectorAll('.spatial-orbit,svg.spatial-orbit').length})""")
    require(layout["stops"]==STATION_COUNT and layout["stages"]==STATION_COUNT,f"{name}: 16-stage markup mismatch {layout}")
    require(layout["scrollSnap"]=="none",f"{name}: scroll snap remains enabled")
    require(layout["legacyPanels"]==0 and layout["orbits"]==0,f"{name}: distracting legacy panels or abstract orbit diagrams remain {layout}")
    require(layout["notations"]==STATION_COUNT,f"{name}: discipline notation missing from one or more chapters {layout}")
    require(abs(layout["scrollHeight"]/height-24)<0.04,f"{name}: scroll range is not twenty-four viewport heights {layout}")
    require(initial["glError"]==0,f"{name}: initial WebGL error")
    wheel_scroll = None

    records=[]
    for index,key in enumerate(STATION_KEYS):
        progress=index/(STATION_COUNT-1)
        page.evaluate("p=>{const m=document.documentElement.scrollHeight-innerHeight;document.scrollingElement.scrollTop=m*p}",progress)
        camera_state=wait_for_camera_progress(page,progress,f"{name} station {index+1}")
        state=page.evaluate("window.bioSpatialSnapshot()")
        title=page.locator("#zone-title").inner_text()
        require(title==STATION_TITLES[index],f"{name} @ station {index+1}: unexpected title {title!r}")
        require(state["stationCount"]==STATION_COUNT and state["activeKey"]==key,f"{name}: wrong active spatial station {state}")
        active=state["states"][index]
        require(active["visible"] and active["visibleFragments"]>=9,f"{name}: active editorial page is incomplete at station {index+1}: {active}")
        require(state["activeIndex"]==index and state["visibleStationCount"]==1,f"{name}: more than one chapter is visible or the active chapter is incorrect: {state}")
        require(state["stageMode"]=="scroll-driven-spatial-composition",f"{name}: the composition is not scroll-driven: {state}")
        require(page.locator(".world-stage.is-active").count()==1,f"{name}: multiple editorial stages are visible at station {index+1}")
        require(state["spacing"]>90 and state["spacing"]<91,f"{name}: camera station spacing is not 1360/15")
        editorial=audit_editorial_layout(page,width,height,mobile)
        require(page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"{name}: horizontal overflow at station {index+1}")
        screenshot=OUTPUT/f"{name}-station-{index+1:02d}.png"
        page.screenshot(path=str(screenshot),full_page=False)
        records.append({"station":index+1,"key":key,"title":title,"visibleContent":active["visibleFragments"],"editorial":editorial,"screenshot":screenshot.name})

    assembly_audit = audit_hierarchical_assembly(page, width, name)

    # The chapter boundary is a bounded spatial crossfade; only the nearest chapter
    # remains exposed to assistive technology while both visual compositions transform.
    before_progress=0.46/(STATION_COUNT-1)
    page.evaluate("p=>{const m=document.documentElement.scrollHeight-innerHeight;document.scrollingElement.scrollTop=m*p}",before_progress)
    wait_for_camera_progress(page,before_progress,f"{name} before chapter boundary",timeout=20000)
    before=page.evaluate("window.bioSpatialSnapshot()")
    require(before["activeIndex"]==0 and before["visibleStationCount"]==2,f"{name}: outgoing and incoming compositions do not overlap during transition {before}")
    require(before["accessibilityStationCount"]==1,f"{name}: more than one chapter is exposed to assistive technology {before}")
    require(page.locator(".world-stage.is-present").count()==2,f"{name}: transition should render exactly two adjacent compositions")
    require(before["transitionModel"]=="per-fragment-enter-form-hold-transform-exit",f"{name}: fragment timeline is not active {before}")
    before_clearance = audit_transition_clearance(page,width,name,"outgoing")
    before_screenshot=OUTPUT/f"{name}-transition-outgoing.png"
    page.screenshot(path=str(before_screenshot),full_page=False)
    after_progress=0.54/(STATION_COUNT-1)
    page.evaluate("p=>{const m=document.documentElement.scrollHeight-innerHeight;document.scrollingElement.scrollTop=m*p}",after_progress)
    wait_for_camera_progress(page,after_progress,f"{name} after chapter boundary",timeout=20000)
    transition=page.evaluate("window.bioSpatialSnapshot()")
    require(transition["activeIndex"]==1 and transition["visibleStationCount"]==2,f"{name}: spatial crossfade did not move to the next chapter {transition}")
    require(page.locator(".world-stage.is-active").count()==1,f"{name}: semantic active chapter is not unique")
    require(page.locator(".world-stage.is-present").count()==2,f"{name}: transition leaves the spatial crossfade")
    fragment_motion=page.evaluate("""() => {
      const visible=[...document.querySelectorAll(".world-stage.is-present")];
      return visible.map(stage => {
        const fragments=[...stage.querySelectorAll(".spatial-fragment")];
        const animated=fragments.filter(node =>
          getComputedStyle(node).opacity !== "0" &&
          getComputedStyle(node).transform !== "none"
        );
        const animatedByLayer={};
        animated.forEach(node => {
          const layer=node.closest("[data-assembly-layer]")?.dataset.assemblyLayer || "unowned";
          animatedByLayer[layer]=(animatedByLayer[layer] || 0)+1;
        });
        return {
          chapter:stage.dataset.stage,
          opacity:parseFloat(getComputedStyle(stage).opacity),
          fragments:fragments.length,
          animated:animated.length,
          animatedByLayer
        };
      });
    }""")
    require(
        fragment_motion[0]["fragments"]>=10 and fragment_motion[0]["animated"]>=5,
        f"{name}: outgoing chapter text fragments are not individually transforming {fragment_motion}",
    )
    require(
        fragment_motion[1]["fragments"]>=10 and
        fragment_motion[1]["animated"]>=3 and
        fragment_motion[1]["animatedByLayer"].get("title",0)>=1,
        f"{name}: incoming chapter title does not begin assembling during the crossfade {fragment_motion}",
    )
    after_clearance = audit_transition_clearance(page,width,name,"incoming")
    after_screenshot=OUTPUT/f"{name}-transition-incoming.png"
    page.screenshot(path=str(after_screenshot),full_page=False)

    # A full forward and reverse trip must restore the initial camera position.
    page.evaluate("document.scrollingElement.scrollTop=document.documentElement.scrollHeight-innerHeight")
    page.wait_for_function("window.bioTunnelProgress>0.992",timeout=30000)
    page.evaluate("document.scrollingElement.scrollTop=0")
    try:
        page.wait_for_function("Math.abs(window.bioTunnelSnapshot().cameraPosition[2])<0.5",timeout=30000)
    except Exception as error:  # noqa: BLE001
        state=page.evaluate("window.bioTunnelSnapshot()")
        raise AssertionError(f"{name}: reverse camera did not return to origin; state={state}; cause={error}") from error
    reverse=page.evaluate("window.bioTunnelSnapshot()")
    require(abs(reverse["cameraPosition"][2]-initial["cameraPosition"][2])<0.5,f"{name}: reverse travel did not restore camera origin")
    require(not page_errors,f"{name}: uncaught page errors {page_errors}")
    require(not console_errors,f"{name}: console errors {console_errors}")
    wheel_scroll = audit_wheel_smoothing(page) if not mobile else None
    context.close()
    return {"viewport":{"name":name,"width":width,"height":height},"layout":layout,"wheelScroll":wheel_scroll,"stations":records,"hierarchicalAssembly":assembly_audit,"editorialTransition":transition,"transitionClearance":{"outgoing":before_clearance,"incoming":after_clearance},"reverseCamera":reverse["cameraPosition"]}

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
    page.evaluate("document.scrollingElement.scrollTop=document.documentElement.scrollHeight-innerHeight")
    page.wait_for_function("window.bioTunnelProgress>0.99",timeout=30000)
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
