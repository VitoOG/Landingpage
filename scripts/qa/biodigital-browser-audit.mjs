import { chromium } from "playwright";
import axe from "axe-core";
import fs from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.BIO_DIGITAL_BASE_URL || "http://127.0.0.1:8081";
const outputDir = process.env.BIO_DIGITAL_AUDIT_DIR || "artifacts/biodigital-spatial";
await fs.mkdir(outputDir, { recursive: true });

const viewports = [
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-320", width: 320, height: 640 },
];
const failures = [];
const warnings = [];
const records = [];
const screenshots = [];
const pageErrors = [];
const consoleErrors = [];
const contexts = new Map();

function fail(message) { failures.push(message); }
function warn(message) { warnings.push(message); }

async function contextFor(viewport, reducedMotion = false) {
  const key = viewport.name + (reducedMotion ? "-reduced" : "");
  if (!contexts.has(key)) {
    contexts.set(key, await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      isMobile: viewport.width <= 760,
      hasTouch: viewport.width <= 760,
      reducedMotion: reducedMotion ? "reduce" : "no-preference",
    }));
  }
  return contexts.get(key);
}

async function auditAxe(page, label) {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate(async () => window.axe.run(document, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
  }));
  const violations = result.violations.map(item => ({
    id: item.id, impact: item.impact, help: item.help, nodes: item.nodes.length,
  }));
  const blocking = violations.filter(item => item.impact === "critical" || item.impact === "serious");
  if (blocking.length) fail(label + ": " + blocking.length + " serious/critical accessibility violations");
  if (violations.length) warn(label + ": " + violations.length + " accessibility findings");
  return { passes: result.passes.length, violations };
}

async function inspectPage(page, viewport) {
  await page.goto(baseUrl + "/experimental/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll(".portal").length === 13);
  const initial = await page.evaluate(() => {
    const root = document.documentElement;
    const portals = [...document.querySelectorAll(".portal")];
    const rects = portals.slice(0, 3).map(node => {
      const r = node.getBoundingClientRect();
      return { x:r.x, y:r.y, width:r.width, height:r.height };
    });
    return {
      title: document.title,
      width: innerWidth,
      documentWidth: root.scrollWidth,
      documentHeight: root.scrollHeight,
      portalCount: portals.length,
      svgCount: document.querySelectorAll(".portal svg").length,
      legacyCanvas: Boolean(document.querySelector("#world-canvas")),
      legacyChapterCount: document.querySelectorAll(".chapter").length,
      cameraTransform: getComputedStyle(document.querySelector("#world-space")).transform,
      portalRects: rects,
    };
  });
  if (!initial.title.includes("Spatial Mechanics")) fail(viewport.name + ": prototype title missing");
  if (initial.documentWidth > viewport.width + 1) fail(viewport.name + ": horizontal overflow " + initial.documentWidth + " > " + viewport.width);
  if (initial.portalCount !== 13 || initial.svgCount !== 13) fail(viewport.name + ": expected 13 portal contours, got " + initial.portalCount + "/" + initial.svgCount);
  if (initial.legacyCanvas || initial.legacyChapterCount) fail(viewport.name + ": legacy exhibition implementation is still present");
  if (initial.documentHeight < viewport.height * 6) fail(viewport.name + ": camera travel runway is too short");
  const screenshotStart = path.join(outputDir, viewport.name + "-start.png");
  await page.screenshot({ path: screenshotStart });
  screenshots.push(screenshotStart);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * .48));
  await page.waitForTimeout(100);
  const middle = await page.evaluate(() => ({
    scrollY: window.scrollY,
    cameraTransform: getComputedStyle(document.querySelector("#world-space")).transform,
    readout: document.querySelector("#camera-readout").textContent,
    progressWidth: document.querySelector("#progress").getBoundingClientRect().width,
  }));
  if (middle.scrollY < 100) fail(viewport.name + ": page did not scroll");
  if (middle.cameraTransform === initial.cameraTransform) fail(viewport.name + ": scroll did not move the camera");
  if (Number(middle.readout) < 1000) fail(viewport.name + ": camera Z readout did not advance");
  if (middle.progressWidth <= 0) fail(viewport.name + ": progress indicator did not advance");
  const screenshotMiddle = path.join(outputDir, viewport.name + "-middle.png");
  await page.screenshot({ path: screenshotMiddle });
  screenshots.push(screenshotMiddle);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(100);
  const end = await page.evaluate(() => ({
    readout: document.querySelector("#camera-readout").textContent,
    progressWidth: document.querySelector("#progress").getBoundingClientRect().width,
  }));
  if (Number(end.readout) < 6000) fail(viewport.name + ": camera did not reach terminal travel coordinate");
  if (end.progressWidth < viewport.width - 3) fail(viewport.name + ": progress indicator did not reach the end");
  const screenshotEnd = path.join(outputDir, viewport.name + "-end.png");
  await page.screenshot({ path: screenshotEnd });
  screenshots.push(screenshotEnd);

  return { viewport, initial, middle, end };
}

const browser = await chromium.launch({
  headless: true,
  args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});
try {
  for (const viewport of viewports) {
    const context = await contextFor(viewport);
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => pageErrors.push(viewport.name + ": " + String(error)));
    page.on("console", message => { if (message.type() === "error") consoleErrors.push(viewport.name + ": " + message.text()); });
    records.push(await inspectPage(page, viewport));
    if (viewport.name === "desktop-1440") {
      const accessibility = await auditAxe(page, "desktop-1440");
      records.push({ viewport: viewport.name, accessibility });
    }
    await page.close();
  }

  const mobile = viewports.find(item => item.name === "mobile-390");
  const reducedContext = await contextFor(mobile, true);
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(baseUrl + "/experimental/", { waitUntil: "domcontentloaded" });
  await reducedPage.waitForFunction(() => document.querySelectorAll(".portal").length === 13);
  await reducedPage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * .5));
  await reducedPage.waitForTimeout(100);
  const reduced = await reducedPage.evaluate(() => ({
    cameraTransform: getComputedStyle(document.querySelector("#world-space")).transform,
    readout: document.querySelector("#camera-readout").textContent,
  }));
  if (Number(reduced.readout) !== 0) fail("reduced-motion: camera travel must remain disabled");
  records.push({ reducedMotion: reduced });
  await reducedPage.close();

  if (pageErrors.length) pageErrors.forEach(item => fail("Uncaught browser error: " + item));
  if (consoleErrors.length) consoleErrors.forEach(item => warn("Browser console error: " + item));
  const report = {
    generatedAt: new Date().toISOString(), baseUrl, viewports, records,
    screenshots, pageErrors, consoleErrors, warnings, failures,
    result: failures.length ? "FAIL" : "PASS",
  };
  await fs.writeFile(path.join(outputDir, "report.json"), JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(outputDir, "summary.md"), [
    "# BIO-DIGITAL Spatial Mechanics Audit", "",
    "Result: **" + report.result + "**", "",
    "Failures: " + failures.length, "Warnings: " + warnings.length,
    "Screenshots: " + screenshots.length, "Browser errors: " + pageErrors.length, "",
    "## Failures", ...(failures.length ? failures.map(item => "- " + item) : ["- None"]), "",
    "## Warnings", ...(warnings.length ? warnings.map(item => "- " + item) : ["- None"]), "",
    "Full viewport measurements and accessibility findings are in report.json.",
  ].join("\n"));
  console.log(JSON.stringify({ result: report.result, failures, warnings, screenshots: screenshots.length, pageErrors: pageErrors.length }));
  if (failures.length) process.exitCode = 1;
} finally {
  await Promise.all([...contexts.values()].map(context => context.close().catch(() => undefined)));
  await browser.close();
}
