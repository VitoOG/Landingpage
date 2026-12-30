import { chromium } from "playwright";
import axe from "axe-core";
import fs from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.BIO_DIGITAL_BASE_URL || "http://127.0.0.1:8081";
const outputDir = process.env.BIO_DIGITAL_AUDIT_DIR || "artifacts/biodigital-spatial";
await fs.mkdir(outputDir, {recursive:true});

const viewports = [
  {name:"desktop-1920", width:1920, height:1080},
  {name:"desktop-1440", width:1440, height:900},
  {name:"laptop-1366", width:1366, height:768},
  {name:"tablet-768", width:768, height:1024},
  {name:"mobile-390", width:390, height:844},
  {name:"mobile-360", width:360, height:800},
  {name:"mobile-320", width:320, height:640}
];
const failures = [];
const warnings = [];
const records = [];
const screenshots = [];
const pageErrors = [];
const consoleErrors = [];

function fail(message) { failures.push(message); }
function warn(message) { warnings.push(message); }
function assert(condition, message) { if (!condition) fail(message); }

async function waitForStableProgress(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.waitForTimeout(90);
}

async function goToProgress(page, progress) {
  const target = await page.evaluate((p) => {
    const trigger = window.ScrollTrigger && window.ScrollTrigger.getById("bio-spatial-scroll");
    if (!trigger) return null;
    return trigger.start + (trigger.end - trigger.start) * p;
  }, progress);
  if (target === null) throw new Error("ScrollTrigger bio-spatial-scroll was not created");
  await page.evaluate(y => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
  }, target);
  await waitForStableProgress(page);
}

async function state(page) {
  return page.evaluate(() => {
    const slides = [...document.querySelectorAll(".spatial-scene > .chapter")];
    const active = Number(document.documentElement.dataset.activeScene);
    const activeSlide = slides[active];
    const opacity = (slide) => Number.parseFloat(getComputedStyle(slide).opacity || "0");
    const cameraZ = Number(document.documentElement.dataset.cameraZ || "NaN");
    return {
      mode: window.bioSpatialMode,
      ready: window.bioSpatialReady,
      progress: Number(window.bioSpatialProgress || 0),
      cameraZ,
      active,
      slideCount: slides.length,
      activeOpacity: activeSlide ? opacity(activeSlide) : 0,
      activeInert: activeSlide ? activeSlide.inert : true,
      activeAriaHidden: activeSlide ? activeSlide.getAttribute("aria-hidden") : null,
      activeNav: document.querySelector(".chapter-nav a.is-active")?.getAttribute("href") || null,
      activeRail: document.querySelector(".chapter-rail a.is-active")?.getAttribute("href") || null,
      activeScrollTop: activeSlide ? activeSlide.scrollTop : 0,
      activeScrollHeight: activeSlide ? activeSlide.scrollHeight : 0,
      activeClientHeight: activeSlide ? activeSlide.clientHeight : 0,
      activeOverflowY: activeSlide ? getComputedStyle(activeSlide).overflowY : null,
      ringCount: document.querySelectorAll(".tunnel-ring").length,
      ribCount: document.querySelectorAll(".tunnel-rib").length,
      helixCount: document.querySelectorAll(".tunnel-helix").length,
      particleCount: document.querySelectorAll(".tunnel-particle").length,
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth,
      scrollHeight: document.documentElement.scrollHeight,
      viewportHeight: innerHeight,
      gsapVersion: window.gsap && window.gsap.version,
      scrollTrigger: !!window.ScrollTrigger,
      sceneTransforms: slides.map(slide => getComputedStyle(slide).transform),
      sceneOpacities: slides.map(opacity),
      sceneFit: slides.map(slide => Number.parseFloat(slide.style.getPropertyValue("--spatial-fit") || "1"))
    };
  });
}

async function auditViewport(browser, viewport) {
  const context = await browser.newContext({
    viewport: {width:viewport.width, height:viewport.height},
    deviceScaleFactor: 1,
    isMobile: viewport.width <= 760,
    hasTouch: viewport.width <= 760,
    reducedMotion: "no-preference"
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", error => pageErrors.push(viewport.name + ": " + String(error)));
  page.on("console", message => {
    if (message.type() === "error") consoleErrors.push(viewport.name + ": " + message.text());
  });

  await page.goto(baseUrl + "/experimental/", {waitUntil:"domcontentloaded"});
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}"});
  await page.waitForFunction(() => window.bioSpatialReady === true);
  await page.waitForFunction(() => document.querySelectorAll(".tunnel-ring").length === 40);
  await waitForStableProgress(page);

  const start = await state(page);
  assert(start.mode === "3d-scroll", viewport.name + ": GSAP 3D mode did not activate");
  assert(start.gsapVersion === "3.15.1", viewport.name + ": expected GSAP 3.15.1, got " + start.gsapVersion);
  assert(start.scrollTrigger, viewport.name + ": ScrollTrigger is unavailable");
  assert(start.slideCount === 8, viewport.name + ": expected eight semantic scenes");
  assert(start.active === 0, viewport.name + ": initial scene is not ORIGIN");
  assert(start.activeOpacity > 0.95, viewport.name + ": ORIGIN is not fully visible at start");
  assert(!start.activeInert && start.activeAriaHidden === "false", viewport.name + ": active scene is not accessible");
  assert(start.ringCount === 40 && start.ribCount === 16 && start.helixCount === 4, viewport.name + ": tunnel geometry count mismatch");
  assert(start.particleCount === 56, viewport.name + ": tunnel particle count mismatch");
  assert(start.scrollWidth <= viewport.width + 1, viewport.name + ": horizontal overflow " + start.scrollWidth + " > " + viewport.width);
  assert(start.sceneFit.every(value => value >= 0.71 && value <= 1.001), viewport.name + ": a scene requires excessive fit scaling");
  assert(start.sceneTransforms.some(value => value !== "none"), viewport.name + ": 3D transforms are missing");

  const startShot = path.join(outputDir, viewport.name + "-start.png");
  await page.screenshot({path:startShot, fullPage:false});
  screenshots.push(startShot);

  const sceneChecks = [];
  for (let index = 0; index < 8; index += 1) {
    const progress = index / 7;
    await goToProgress(page, progress);
    const current = await state(page);
    assert(current.active === index, viewport.name + ": scene index " + index + " was not activated");
    const expectedHref = "#" + ["origin","philosophy","biology","engineering","intelligence","integration","research","contact"][index];
    assert(current.activeNav === expectedHref, viewport.name + ": chapter navigation is out of sync at scene " + index + " (" + current.activeNav + ")");
    if (viewport.width > 760) assert(current.activeRail === expectedHref, viewport.name + ": chapter rail is out of sync at scene " + index);
    assert(current.activeOpacity > 0.94, viewport.name + ": scene " + index + " did not reach full opacity");
    assert(!current.activeInert && current.activeAriaHidden === "false", viewport.name + ": scene " + index + " is not interactive");
    assert(current.cameraZ >= progress * 6400 - 20 && current.cameraZ <= progress * 6400 + 20, viewport.name + ": tunnel camera is out of sync at scene " + index);
    assert(current.scrollWidth <= viewport.width + 1, viewport.name + ": horizontal overflow at scene " + index);
    const otherStates = await page.locator(".spatial-scene > .chapter").evaluateAll((slides, activeIndex) =>
      slides.every((slide, i) => i === activeIndex || (slide.inert && slide.getAttribute("aria-hidden") === "true")),
      index
    );
    assert(otherStates, viewport.name + ": inactive scenes remain keyboard-accessible");
    sceneChecks.push({index, progress, cameraZ:current.cameraZ, opacity:current.activeOpacity, fit:current.sceneFit[index]});
    if (viewport.name === "desktop-1440" || viewport.name === "mobile-390") {
      const shot = path.join(outputDir, viewport.name + "-scene-" + index + ".png");
      await page.screenshot({path:shot, fullPage:false});
      screenshots.push(shot);
    }
  }

  let mobileSceneScroll = null;
  if (viewport.name === "mobile-390") {
    await goToProgress(page, 6 / 7);
    const before = await state(page);
    const scrollable = before.activeScrollHeight > before.activeClientHeight + 8;
    assert(scrollable, "mobile-390: long Research scene must expose its full content through plane scrolling");
    assert(before.activeOverflowY === "auto", "mobile-390: active scene must use native vertical overflow");
    await page.mouse.move(viewport.width * 0.68, viewport.height * 0.68);
    await page.mouse.wheel(0, 260);
    await waitForStableProgress(page);
    const inner = await state(page);
    assert(inner.activeScrollTop > 0, "mobile-390: wheel input did not scroll the active scene content");
    assert(Math.abs(inner.cameraZ - before.cameraZ) < 2, "mobile-390: inner content scroll must not move the camera");
    await page.locator(".chapter.is-active").evaluate(slide => { slide.scrollTop = slide.scrollHeight; });
    await page.mouse.wheel(0, 220);
    await waitForStableProgress(page);
    const chained = await state(page);
    assert(chained.progress > before.progress, "mobile-390: page scroll did not resume after active scene content reached its end");
    assert(chained.cameraZ > before.cameraZ + 10, "mobile-390: camera did not resume after content scroll chaining");
    mobileSceneScroll = {before, inner, chained};
  }

  const transitionChecks = [];
  for (let index = 0; index < 7; index += 1) {
    const progress = (index + 0.5) / 7;
    await goToProgress(page, progress);
    const current = await state(page);
    const outgoing = current.sceneOpacities[index];
    const incoming = current.sceneOpacities[index + 1];
    assert(outgoing > 0.20 && outgoing < 0.80, viewport.name + ": outgoing scene did not fade during transition " + index);
    assert(incoming > 0.20 && incoming < 0.80, viewport.name + ": incoming scene did not fade during transition " + index);
    assert(Math.abs(current.cameraZ - progress * 6400) < 24, viewport.name + ": SVG camera and CSS planes lost sync during transition " + index);
    transitionChecks.push({index, outgoing, incoming, cameraZ:current.cameraZ});
    if (viewport.name === "desktop-1440" && index === 0) {
      const shot = path.join(outputDir, viewport.name + "-origin-philosophy-midpoint.png");
      await page.screenshot({path:shot, fullPage:false});
      screenshots.push(shot);
    }
  }

  let accessibility = null;
  if (viewport.name === "desktop-1440") {
    await goToProgress(page, 0);
    await page.addScriptTag({content:axe.source});
    accessibility = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: {type:"tag", values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}
      });
      return {
        passes: result.passes.length,
        violations: result.violations.map(item => ({
          id:item.id, impact:item.impact, help:item.help,
          nodes:item.nodes.map(node => ({target:node.target, summary:node.failureSummary}))
        }))
      };
    });
    const severe = accessibility.violations.filter(item => item.impact === "critical" || item.impact === "serious");
    assert(severe.length === 0, "desktop-1440: serious/critical accessibility violations: " + severe.map(v => v.id).join(", "));
    if (accessibility.violations.length) warn("desktop-1440: " + accessibility.violations.length + " non-serious axe findings");
  }

  await context.close();
  return {viewport:start, sceneChecks, transitionChecks, accessibility, mobileSceneScroll};
}


async function auditCdnFallback(browser) {
  const context = await browser.newContext({
    viewport:{width:390,height:844}, deviceScaleFactor:1,
    isMobile:true, hasTouch:true, reducedMotion:"no-preference"
  });
  await context.route("https://cdn.jsdelivr.net/**", route => route.abort());
  const page = await context.newPage();
  page.on("pageerror", error => pageErrors.push("cdn-fallback: " + String(error)));
  await page.goto(baseUrl + "/experimental/", {waitUntil:"domcontentloaded"});
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}"});
  await page.waitForFunction(() => window.bioSpatialReady === true);
  const initial = await state(page);
  assert(initial.mode === "static", "CDN failure: static fallback must activate");
  assert(initial.slideCount === 8, "CDN failure: all eight scenes must remain available");
  assert(initial.active === 0, "CDN failure: initial scene state is incorrect");
  const accessible = await page.locator(".chapter").evaluateAll(slides =>
    slides.every(slide => !slide.inert && slide.getAttribute("aria-hidden") === "false")
  );
  assert(accessible, "CDN failure: all scenes must remain keyboard-accessible");
  const shot = path.join(outputDir, "mobile-390-cdn-fallback.png");
  await page.screenshot({path:shot, fullPage:false});
  screenshots.push(shot);
  await context.close();
  return {initial, accessible};
}

async function auditReducedMotion(browser) {
  const context = await browser.newContext({
    viewport:{width:390,height:844}, deviceScaleFactor:1,
    isMobile:true, hasTouch:true, reducedMotion:"reduce"
  });
  const page = await context.newPage();
  page.on("pageerror", error => pageErrors.push("reduced-motion: " + String(error)));
  await page.goto(baseUrl + "/experimental/", {waitUntil:"domcontentloaded"});
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}"});
  await page.waitForFunction(() => window.bioSpatialReady === true);
  const initial = await state(page);
  assert(initial.mode === "static", "reduced motion: spatial 3D mode must be disabled");
  assert(initial.slideCount === 8, "reduced motion: all eight scenes must remain in the document");
  assert(initial.active === 0, "reduced motion: initial scene state is incorrect");
  const accessible = await page.locator(".chapter").evaluateAll(slides =>
    slides.every(slide => !slide.inert && slide.getAttribute("aria-hidden") === "false")
  );
  assert(accessible, "reduced motion: static scenes must remain accessible");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.5));
  await waitForStableProgress(page);
  const middle = await state(page);
  assert(middle.cameraZ === 0, "reduced motion: SVG camera must remain stationary");
  assert(middle.scrollWidth <= 391, "reduced motion: horizontal overflow");
  const shot = path.join(outputDir, "mobile-390-reduced-motion.png");
  await page.screenshot({path:shot, fullPage:false});
  screenshots.push(shot);
  await context.close();
  return {initial, middle, accessible};
}

const browser = await chromium.launch({headless:true,args:["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
try {
  for (const viewport of viewports) {
    records.push(await auditViewport(browser, viewport));
  }
  records.push({reducedMotion: await auditReducedMotion(browser)});
  records.push({cdnFallback: await auditCdnFallback(browser)});
  pageErrors.forEach(message => fail("browser error: " + message));
  consoleErrors.forEach(message => warn("console error: " + message));

  const report = {
    generatedAt:new Date().toISOString(), baseUrl, viewports, records,
    screenshots, pageErrors, consoleErrors, warnings, failures,
    result:failures.length ? "FAIL" : "PASS"
  };
  await fs.writeFile(path.join(outputDir,"report.json"), JSON.stringify(report,null,2));
  await fs.writeFile(path.join(outputDir,"summary.md"), [
    "# BIO-DIGITAL CSS 3D / GSAP / SVG spatial audit", "",
    "Result: **" + report.result + "**", "",
    "Failures: " + failures.length,
    "Warnings: " + warnings.length,
    "Screenshots: " + screenshots.length, "",
    "## Failures", ...(failures.length ? failures.map(value => "- " + value) : ["- None"]), "",
    "## Warnings", ...(warnings.length ? warnings.map(value => "- " + value) : ["- None"]), "",
    "Full measurements and accessibility findings are in report.json."
  ].join("\n"));
  console.log(JSON.stringify({result:report.result, failures, warnings, screenshots:screenshots.length, pageErrors:pageErrors.length}));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
