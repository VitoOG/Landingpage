import { chromium } from "playwright";
import axe from "axe-core";
import fs from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.BIO_DIGITAL_BASE_URL || "http://127.0.0.1:8081";
const outputDir = process.env.BIO_DIGITAL_AUDIT_DIR || "artifacts/biodigital-rc1";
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
const routes = [
  { path: "/experimental/", type: "exhibition" },
  { path: "/", type: "home", locale: "en", expectedHref: "/experimental/", primaryHref: "services/" },
  { path: "/ru/", type: "home", locale: "ru", expectedHref: "/experimental/", primaryHref: "services/" },
  { path: "/es/", type: "home", locale: "es", expectedHref: "/experimental/", primaryHref: "services/" },
  { path: "/fr/", type: "home", locale: "fr", expectedHref: "/experimental/", primaryHref: "services/" },
  { path: "/lv/", type: "home", locale: "lv", expectedHref: "/experimental/", primaryHref: "services/" },
  { path: "/pl/", type: "home", locale: "pl", expectedHref: "/experimental/", primaryHref: "services/" },
];

const failures = [];
const warnings = [];
const records = [];
const screenshots = [];
const pageErrors = [];
const consoleErrors = [];
const contexts = new Map();
async function contextFor(viewport) {
  const key = viewport.name;
  if (!contexts.has(key)) {
    contexts.set(key, await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      isMobile: viewport.width <= 760,
      hasTouch: viewport.width <= 760,
    }));
  }
  return contexts.get(key);
}
async function waitForFonts(page) {
  await page.evaluate(async () => Promise.race([
    document.fonts.ready,
    new Promise(resolve => setTimeout(resolve, 8000)),
  ]));
}

function fail(message) {
  failures.push(message);
}
function warn(message) {
  warnings.push(message);
}
async function scrollIntoViewInstant(locator, block = "center") {
  await locator.evaluate((element, requestedBlock) => {
    element.scrollIntoView({ block: requestedBlock, inline: "nearest", behavior: "instant" });
  }, block);
  await locator.page().waitForTimeout(700);
}
async function auditAxe(page, label) {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
  });
  const violations = result.violations.map(item => ({
    id: item.id,
    impact: item.impact,
    help: item.help,
    nodes: item.nodes.length,
    examples: item.nodes.slice(0, 3).map(node => ({
      target: node.target,
      summary: node.failureSummary,
    })),
  }));
  const blocking = violations.filter(item => item.impact === "critical" || item.impact === "serious");
  if (blocking.length) fail(label + ": axe reports " + blocking.length + " serious/critical WCAG violations");
  if (violations.length) warn(label + ": axe reports " + violations.length + " total WCAG issues; see audit JSON");
  return { passes: result.passes.length, incomplete: result.incomplete.length, violations };
}
async function pageMetrics(page) {
  return await page.evaluate(() => {
    const root = document.documentElement;
    const canvas = document.getElementById("world-canvas");
    const fallback = document.getElementById("world-fallback");
    return {
      viewportWidth: window.innerWidth,
      documentWidth: root.scrollWidth,
      horizontalOverflow: root.scrollWidth > window.innerWidth + 1,
      bodyWidth: document.body.scrollWidth,
      h1Count: document.querySelectorAll("h1").length,
      chapterCount: document.querySelectorAll("section.chapter[data-scene]").length,
      svgCount: document.querySelectorAll("section.chapter svg").length + [...document.querySelectorAll("section.chapter img")].filter(img => [img.currentSrc, img.src, img.dataset.enSrc, img.dataset.ruSrc].some(value => (value || "").toLowerCase().split(/[?#]/, 1)[0].endsWith(".svg"))).length,
      diagramButtons: document.querySelectorAll("button[data-diagram]").length,
      diagramPanels: document.querySelectorAll("[data-detail-panel]").length,
      fallbackActive: document.body.classList.contains("webgl-fallback-active"),
      canvasPresent: Boolean(canvas),
      canvasVisible: Boolean(canvas && getComputedStyle(canvas).display !== "none"),
      fallbackPresent: Boolean(fallback),
      language: document.documentElement.lang,
    };
  });
}
async function fontProbe(page) {
  return await page.evaluate(async () => {
    const samples = {
      latin: "BIO-DIGITAL / Living Systems Architecture",
      cyrillic: "Живая система — инженерная архитектура",
      latvian: "Ā Č Ē Ģ Ī Ķ Ļ Ņ Š Ū Ž",
    };
    const combined = Object.values(samples).join(" ");
    const families = ["Cormorant Garamond", "Manrope", "IBM Plex Mono"];
    const result = {};
    for (const family of families) {
      let loaded = [];
      let error = null;
      try {
        loaded = await Promise.race([
          document.fonts.load('16px "' + family + '"', combined),
          new Promise((_, reject) => setTimeout(() => reject(new Error("font load timeout")), 5000)),
        ]);
      } catch (reason) {
        error = String(reason);
      }
      result[family] = {
        faceCount: loaded.length,
        loaded: loaded.length > 0 && loaded.every(face => face.status === "loaded"),
        checks: Object.fromEntries(Object.entries(samples).map(([script, sample]) => [
          script,
          document.fonts.check('16px "' + family + '"', sample),
        ])),
        error,
      };
    }
    return {
      computedDisplay: getComputedStyle(document.querySelector("h1") || document.body).fontFamily,
      computedBody: getComputedStyle(document.body).fontFamily,
      families: result,
    };
  });
}
async function checkNoOverflow(page, label) {
  const metrics = await pageMetrics(page);
  if (metrics.horizontalOverflow) fail(label + ": horizontal overflow (" + metrics.documentWidth + "px > " + metrics.viewportWidth + "px)");
  return metrics;
}
async function screenshotChapterSet(page, viewportName) {
  for (let scene = 0; scene < 8; scene += 1) {
    const section = page.locator('section.chapter[data-scene="' + scene + '"]');
    await section.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.waitForTimeout(80);
    const file = path.join(outputDir, "exhibition-" + viewportName + "-scene-" + scene + ".png");
    await page.screenshot({ path: file, animations: "disabled" });
    screenshots.push(file);
  }
}
async function checkDiagramInteractions(page, label) {
  const groups = ["biology", "engineering", "intelligence", "integration", "research"];
  for (const group of groups) {
    const buttons = page.locator('button[data-diagram="' + group + '"]');
    const count = await buttons.count();
    if (count < 2) {
      fail(label + ": diagram group " + group + " has fewer than two controls");
      continue;
    }
    await scrollIntoViewInstant(buttons.nth(1));
    try {
      const box = await buttons.nth(1).boundingBox();
      if (!box) throw new Error("Diagram button has no clickable bounding box");
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    } catch (error) {
      const target = await buttons.nth(1).evaluate(el => {
        const rect = el.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return { button: el.outerHTML, hit: hit?.outerHTML || null, rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height } };
      });
      fail(label + ": diagram " + group + " control could not be clicked: " + JSON.stringify(target) + " / " + String(error));
      continue;
    }
    const pressed = await buttons.nth(1).getAttribute("aria-pressed");
    const detail = await page.locator('[data-detail-panel="' + group + '"] [data-detail-title]').textContent();
    if (pressed !== "true") fail(label + ": " + group + " control did not enter selected state");
    if (!detail || !detail.trim()) fail(label + ": " + group + " detail panel is empty");
  }
  await page.locator("#language-toggle").click();
  const language = await page.locator("html").getAttribute("lang");
  if (language !== "ru") fail(label + ": language switch did not change document language to RU");
  await page.locator('button[data-diagram="biology"][data-key="exudates"]').click();
  const russianDetail = await page.locator('[data-detail-panel="biology"] [data-detail-text]').textContent();
  if (!russianDetail || !russianDetail.includes("Корни")) fail(label + ": bilingual biology detail did not update to Russian");
  await page.locator("#language-toggle").click();
  const restoredLanguage = await page.locator("html").getAttribute("lang");
  if (restoredLanguage !== "en") fail(label + ": language switch did not restore EN");
  await page.locator("#motion-toggle").click();
  const paused = await page.locator("#motion-toggle").getAttribute("aria-pressed");
  if (paused !== "true") fail(label + ": pause control did not set aria-pressed=true");
  await page.locator("#motion-toggle").click();
  const resumed = await page.locator("#motion-toggle").getAttribute("aria-pressed");
  if (resumed !== "false") fail(label + ": resume control did not restore aria-pressed=false");
}
async function checkWebGLLifecycle(page, label) {
  const supported = await page.evaluate(() => {
    const canvas = document.getElementById("world-canvas");
    if (!canvas) return false;
    const gl = canvas.getContext("webgl");
    if (!gl) return false;
    const extension = gl.getExtension("WEBGL_lose_context");
    if (!extension) return false;
    window.__bioContextExtension = extension;
    extension.loseContext();
    return true;
  });
  if (!supported) {
    warn(label + ": WEBGL_lose_context extension unavailable; lifecycle test skipped");
    return { supported: false, lossHandled: false, restored: false };
  }
  try {
    await page.waitForFunction(() => document.body.classList.contains("webgl-fallback-active"), { timeout: 5000 });
    await page.evaluate(() => window.__bioContextExtension.restoreContext());
    await page.waitForFunction(() => !document.body.classList.contains("webgl-fallback-active"), { timeout: 7000 });
    return { supported: true, lossHandled: true, restored: true };
  } catch (error) {
    fail(label + ": WebGL context lifecycle failed: " + String(error));
    return { supported: true, lossHandled: false, restored: false, error: String(error) };
  }
}

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=swiftshader",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--enable-unsafe-swiftshader",
  ],
});
try {
  for (const viewport of viewports) {
    const context = await contextFor(viewport);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.setDefaultNavigationTimeout(20000);
    page.on("pageerror", error => pageErrors.push(viewport.name + ": " + String(error)));
    page.on("console", message => {
      if (message.type() === "error") consoleErrors.push(viewport.name + ": " + message.text());
    });
    await page.goto(baseUrl + "/experimental/", { waitUntil: "domcontentloaded", timeout: 15000 });
    await waitForFonts(page);
    await page.waitForTimeout(120);
    const metrics = await checkNoOverflow(page, "experimental/" + viewport.name);
    if (metrics.chapterCount !== 8) fail(viewport.name + ": expected 8 scenes, got " + metrics.chapterCount);
    if (metrics.svgCount < 8) fail(viewport.name + ": expected at least 8 chapter SVGs, got " + metrics.svgCount);
    if (metrics.diagramButtons !== 28) fail(viewport.name + ": expected 28 diagram controls, got " + metrics.diagramButtons);
    if (metrics.diagramPanels !== 5) fail(viewport.name + ": expected 5 detail panels, got " + metrics.diagramPanels);
    const fonts = viewport.name === "desktop-1440" ? await fontProbe(page) : null;
    records.push({ route: "/experimental/", viewport, metrics, fonts });
    if (viewport.name === "desktop-1440" || viewport.name === "mobile-390") {
      await screenshotChapterSet(page, viewport.name);
    }
    if (viewport.name === "mobile-390") {
      const allDiagramButtons = page.locator("button[data-diagram]");
      for (let index = 0; index < await allDiagramButtons.count(); index += 1) {
        const box = await allDiagramButtons.nth(index).boundingBox();
        if (!box || box.width < 44 || box.height < 44) {
          fail("mobile-390: diagram button " + index + " is below 44 CSS px");
        }
      }
      const goldenButtons = page.locator(".golden-stage-controls button, .research-fates button");
      for (let index = 0; index < await goldenButtons.count(); index += 1) {
        const box = await goldenButtons.nth(index).boundingBox();
        if (!box || box.width < 44 || box.height < 44) {
          fail("mobile-390: Golden Thread control " + index + " is below 44 CSS px");
        }
      }
      const dispersionTouch = page.locator('button[data-golden-stage="dispersion"]');
      await scrollIntoViewInstant(dispersionTouch);
      const dispersionBox = await dispersionTouch.boundingBox();
      if (!dispersionBox || dispersionBox.width < 44 || dispersionBox.height < 44) {
        fail("mobile-390: Golden Thread stage target is below 44 CSS px");
      } else {
        await page.touchscreen.tap(dispersionBox.x + dispersionBox.width / 2, dispersionBox.y + dispersionBox.height / 2);
        const stage = await page.locator(".golden-thread-art").getAttribute("data-golden-stage");
        if (stage !== "dispersion") fail("mobile-390: touch did not activate Golden Thread dispersion state");
      }
      const ionicTouch = page.locator('button[data-golden-fate="ionic"]');
      await scrollIntoViewInstant(ionicTouch);
      const ionicBox = await ionicTouch.boundingBox();
      if (!ionicBox || ionicBox.width < 44 || ionicBox.height < 44) {
        fail("mobile-390: Golden Thread fate target is below 44 CSS px");
      } else {
        await page.touchscreen.tap(ionicBox.x + ionicBox.width / 2, ionicBox.y + ionicBox.height / 2);
        const selected = await ionicTouch.getAttribute("aria-pressed");
        const detail = await page.locator("#research-fate-detail").textContent();
        if (selected !== "true" || !detail.includes("ionic gold")) {
          fail("mobile-390: touch did not activate the ionic fate explanation");
        }
      }
      const touchTarget = page.locator('button[data-diagram="biology"][data-key="epidermis"]');
      await scrollIntoViewInstant(touchTarget);
      const touchBox = await touchTarget.boundingBox();
      if (!touchBox || touchBox.height < 44 || touchBox.width < 44) {
        fail("mobile-390: biology hotspot touch target is below 44 CSS px");
      } else {
        await page.touchscreen.tap(touchBox.x + touchBox.width / 2, touchBox.y + touchBox.height / 2);
        const touchSelected = await touchTarget.getAttribute("aria-pressed");
        if (touchSelected !== "true") fail("mobile-390: touch tap did not activate biology hotspot");
      }
    }
    if (viewport.name === "desktop-1440") {
      await checkDiagramInteractions(page, "desktop-1440");
      const dispersionControl = page.locator('button[data-golden-stage="dispersion"]');
      await dispersionControl.focus();
      const goldenFocus = await page.evaluate(() => document.activeElement?.dataset?.goldenStage);
      if (goldenFocus !== "dispersion") fail("Keyboard focus did not reach Golden Thread stage control");
      await page.keyboard.press("Enter");
      let goldenStage = await page.locator(".golden-thread-art").getAttribute("data-golden-stage");
      if (goldenStage !== "dispersion") fail("Keyboard activation did not select dispersion stage");
      await page.locator('button[data-golden-stage="interface"]').click();
      goldenStage = await page.locator(".golden-thread-art").getAttribute("data-golden-stage");
      if (goldenStage !== "interface") fail("Pointer activation did not select root-interface stage");
      const ionicControl = page.locator('button[data-golden-fate="ionic"]');
      await ionicControl.click();
      let ionicDetail = await page.locator("#research-fate-detail").textContent();
      if (await ionicControl.getAttribute("aria-pressed") !== "true" || !ionicDetail.includes("ionic gold")) {
        fail("Ionic material-fate selector did not update its detail text");
      }
      await page.locator("#language-toggle").click();
      ionicDetail = await page.locator("#research-fate-detail").textContent();
      if (!ionicDetail.includes("ионное золото")) fail("Golden Thread fate detail did not switch to Russian");
      await page.locator("#language-toggle").click();
      await page.locator('button[data-golden-stage="material"]').click();
      await page.locator('button[data-golden-fate="surface"]').click();
      const keyboardTarget = page.locator('button[data-diagram="biology"][data-key="epidermis"]');
      await keyboardTarget.focus();
      const focused = await page.evaluate(() => document.activeElement?.dataset?.key);
      if (focused !== "epidermis") fail("Keyboard focus did not reach biology hotspot");
      const lifecycle = await checkWebGLLifecycle(page, "desktop-1440");
      records.push({ route: "/experimental/", webglLifecycle: lifecycle });
      const accessibility = await auditAxe(page, "experimental/desktop-1440");
      records.push({ route: "/experimental/", accessibility });
    }
    await page.close();
  }

  for (const route of routes.filter(item => item.type === "home")) {
    for (const viewport of [viewports[1], viewports[4], viewports[6]]) {
      const context = await contextFor(viewport);
      const page = await context.newPage();
      page.setDefaultTimeout(7000);
      page.setDefaultNavigationTimeout(15000);
      page.on("pageerror", error => pageErrors.push(route.path + " " + viewport.name + ": " + String(error)));
      page.on("console", message => {
        if (message.type() === "error") consoleErrors.push(route.path + " " + viewport.name + ": " + message.text());
      });
      await page.goto(baseUrl + route.path, { waitUntil: "domcontentloaded", timeout: 15000 });
      await waitForFonts(page);
      const metrics = await checkNoOverflow(page, route.path + viewport.name);
      const bridge = page.locator(".bio-digital-bridge");
      const bridgeCount = await bridge.count();
      if (bridgeCount !== 1) fail(route.path + ": expected exactly one BIO-DIGITAL bridge");
      const link = page.locator(".bio-bridge-link");
      const href = await link.getAttribute("href");
      const resolved = new URL(href, baseUrl + route.path).pathname;
      if (resolved !== route.expectedHref) fail(route.path + ": bridge resolves to " + resolved);
      const primary = page.locator(".hero-actions .button-primary");
      if (await primary.count() !== 1) fail(route.path + ": primary commercial hero CTA is missing");
      if (await primary.getAttribute("href") !== route.primaryHref) fail(route.path + ": primary CTA destination changed");
      records.push({ route: route.path, viewport, metrics, bridge: { href, resolved, primaryHref: await primary.getAttribute("href") } });
      if (viewport.name === "desktop-1440" || viewport.name === "mobile-390") {
        await scrollIntoViewInstant(bridge);
        await page.waitForTimeout(120);
        const file = path.join(outputDir, "homepage-" + route.locale + "-" + viewport.name + ".png");
        await page.screenshot({ path: file, animations: "disabled" });
        screenshots.push(file);
      }
      if (viewport.name === "desktop-1440") {
        const accessibility = await auditAxe(page, route.path + "desktop-1440");
        records.push({ route: route.path, accessibility });
      }
      await page.close();
    }
  }


  // Focused layout regression for the English Services catalogue.
  for (const viewport of [viewports[1], viewports[3], viewports[4]]) {
    const context = await contextFor(viewport);
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(15000);
    page.on("pageerror", error => pageErrors.push("/services/ " + viewport.name + ": " + String(error)));
    page.on("console", message => {
      if (message.type() === "error") consoleErrors.push("/services/ " + viewport.name + ": " + message.text());
    });
    await page.goto(baseUrl + "/services/", { waitUntil: "domcontentloaded", timeout: 15000 });
    await waitForFonts(page);
    const metrics = await checkNoOverflow(page, "/services/ " + viewport.name);
    const domainGrid = page.locator(".engineering-domains__grid");
    const domainCards = page.locator(".engineering-domains__grid > .engineering-domain-card");
    const offerGrid = page.locator(".service-offers__grid");
    const offerCards = page.locator(".service-offers__grid > .service-offer-card");
    const domainCount = await domainCards.count();
    const offerCount = await offerCards.count();
    if (domainCount !== 7) fail("/services/ " + viewport.name + ": expected 7 direct domain cards, got " + domainCount);
    if (offerCount !== 3) fail("/services/ " + viewport.name + ": expected 3 direct engagement cards, got " + offerCount);
    if (await page.locator(".service-offers__grid .service-offers__grid").count() !== 0) {
      fail("/services/ " + viewport.name + ": nested service-offer grid detected");
    }
    const geometry = await page.evaluate(() => {
      const gridInfo = selector => {
        const grid = document.querySelector(selector);
        if (!grid) return null;
        const style = getComputedStyle(grid);
        return {
          columns: style.gridTemplateColumns.trim().split(" ").filter(Boolean).length,
          cards: [...grid.children].filter(element => element.matches("article, a")).map(element => {
            const rect = element.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom };
          }),
        };
      };
      return {
        domains: gridInfo(".engineering-domains__grid"),
        offers: gridInfo(".service-offers__grid"),
        scopeNoteInsideGrid: Boolean(document.querySelector(".service-offers__grid .service-scope-note")),
        viewportWidth: window.innerWidth,
      };
    });
    const expectedDomainColumns = viewport.width > 980 ? 3 : viewport.width > 600 ? 2 : 1;
    const expectedOfferColumns = viewport.width > 860 ? 2 : 1;
    if (geometry.domains?.columns !== expectedDomainColumns) {
      fail("/services/ " + viewport.name + ": domain grid expected " + expectedDomainColumns + " columns, got " + geometry.domains?.columns);
    }
    if (geometry.offers?.columns !== expectedOfferColumns) {
      fail("/services/ " + viewport.name + ": engagement grid expected " + expectedOfferColumns + " columns, got " + geometry.offers?.columns);
    }
    if (geometry.scopeNoteInsideGrid) fail("/services/ " + viewport.name + ": scope note must sit outside the card grid");
    const domainRows = new Map();
    for (const card of geometry.domains?.cards || []) {
      const rowKey = Math.round(card.y);
      if (!domainRows.has(rowKey)) domainRows.set(rowKey, []);
      domainRows.get(rowKey).push(card.height);
    }
    for (const heights of domainRows.values()) {
      if (heights.length > 1 && Math.max(...heights) - Math.min(...heights) > 2) {
        fail("/services/ " + viewport.name + ": cards within a domain row are not equal height");
      }
    }
    const b = geometry.offers?.cards[1];
    const c = geometry.offers?.cards[2];
    if (b && c && (Math.abs(b.width - c.width) > 2 || (viewport.width > 860 && (Math.abs(b.y - c.y) > 2 || Math.abs(b.height - c.height) > 2)))) {
      fail("/services/ " + viewport.name + ": B/C engagement cards are not aligned");
    }
    records.push({ route: "/services/", viewport, metrics, geometry });
    if (viewport.name === "desktop-1440" || viewport.name === "tablet-768" || viewport.name === "mobile-390") {
      const file = path.join(outputDir, "services-" + viewport.name + ".png");
      await page.screenshot({ path: file, animations: "disabled", fullPage: true });
      screenshots.push(file);
    }
    if (viewport.name === "desktop-1440") {
      const accessibility = await auditAxe(page, "/services/ desktop-1440");
      records.push({ route: "/services/", accessibility });
    }
    await page.close();
  }


  // Verify translated commercial Services pages at desktop, plus LV/PL on mobile.
  const localizedServices = [
    { path: "/ru/services/", locale: "ru" },
    { path: "/es/services/", locale: "es" },
    { path: "/fr/services/", locale: "fr" },
    { path: "/lv/services/", locale: "lv" },
    { path: "/pl/services/", locale: "pl" },
  ];
  for (const route of localizedServices) {
    const targetViewports = route.locale === "lv" || route.locale === "pl"
      ? [viewports[1], viewports[4]]
      : [viewports[1]];
    for (const viewport of targetViewports) {
      const context = await contextFor(viewport);
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      page.setDefaultNavigationTimeout(15000);
      page.on("pageerror", error => pageErrors.push(route.path + " " + viewport.name + ": " + String(error)));
      page.on("console", message => {
        if (message.type() === "error") consoleErrors.push(route.path + " " + viewport.name + ": " + message.text());
      });
      await page.goto(baseUrl + route.path, { waitUntil: "domcontentloaded", timeout: 15000 });
      await waitForFonts(page);
      const metrics = await checkNoOverflow(page, route.path + viewport.name);
      const result = await page.evaluate(() => {
        const grid = document.querySelector(".service-offers__grid");
        const note = document.querySelector(".service-scope-note");
        const section = document.querySelector(".defined-services");
        const switcher = document.querySelector(".language-switch");
        const links = [...(switcher?.querySelectorAll("a[lang]") || [])].map(a => ({
          lang: a.lang,
          current: a.getAttribute("aria-current") === "page",
          href: a.getAttribute("href"),
        }));
        const noteRect = note?.getBoundingClientRect();
        const sectionRect = section?.getBoundingClientRect();
        return {
          documentLanguage: document.documentElement.lang,
          gridChildren: grid ? grid.querySelectorAll(":scope > .service-offer-card").length : 0,
          nestedGrids: grid?.querySelectorAll(".service-offers__grid").length ?? -1,
          noteTextAlign: note ? getComputedStyle(note).textAlign : null,
          noteLeft: noteRect?.left ?? null,
          sectionLeft: sectionRect?.left ?? null,
          localeLinks: links,
        };
      });
      if (result.documentLanguage !== route.locale) {
        fail(route.path + ": html lang does not match route locale");
      }
      if (result.gridChildren !== 3) {
        fail(route.path + ": expected three direct commercial offer cards");
      }
      if (result.nestedGrids !== 0) {
        fail(route.path + ": nested commercial offer grid detected");
      }
      if (result.noteTextAlign !== "left") {
        fail(route.path + ": implementation / hardware / commissioning note is not left-aligned");
      }
      if (result.noteLeft !== null && result.sectionLeft !== null && Math.abs(result.noteLeft - result.sectionLeft) > 2) {
        fail(route.path + ": scope note is not aligned with the Services content edge");
      }
      if (result.localeLinks.length !== 6 || result.localeLinks.filter(x => x.current).length !== 1) {
        fail(route.path + ": language switch must expose six locales and one current locale");
      }
      if (!result.localeLinks.some(x => x.lang === route.locale && x.current)) {
        fail(route.path + ": current locale is not marked in the language switch");
      }
      records.push({ route: route.path, viewport, metrics, localization: result });
      if (route.locale === "lv" && viewport.name === "desktop-1440") {
        const file = path.join(outputDir, "services-lv-desktop-1440.png");
        await page.screenshot({ path: file, animations: "disabled", fullPage: true });
        screenshots.push(file);
      }
      if ((route.locale === "lv" || route.locale === "pl") && viewport.name === "mobile-390") {
        const file = path.join(outputDir, "services-" + route.locale + "-mobile-390.png");
        await page.screenshot({ path: file, animations: "disabled", fullPage: true });
        screenshots.push(file);
      }
      await page.close();
    }
  }

  if (pageErrors.length) pageErrors.forEach(item => fail("Uncaught browser error: " + item));
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    viewports,
    records,
    screenshots,
    pageErrors,
    consoleErrors,
    warnings,
    failures,
    result: failures.length ? "FAIL" : "PASS",
  };
  await fs.writeFile(path.join(outputDir, "report.json"), JSON.stringify(report, null, 2));
  await fs.writeFile(path.join(outputDir, "summary.md"), [
    "# BIO-DIGITAL RC1 Browser Audit",
    "",
    "Result: **" + report.result + "**",
    "",
    "Failures: " + failures.length,
    "Warnings: " + warnings.length,
    "Screenshots: " + screenshots.length,
    "Browser errors: " + pageErrors.length,
    "",
    "## Failures",
    ...(failures.length ? failures.map(item => "- " + item) : ["- None"]),
    "",
    "## Warnings",
    ...(warnings.length ? warnings.map(item => "- " + item) : ["- None"]),
    "",
    "Detailed measurements and accessibility findings are in report.json.",
  ].join("\n"));
  console.log(JSON.stringify({ result: report.result, failures, warnings, screenshots: screenshots.length, pageErrors: pageErrors.length }));
  if (failures.length) process.exitCode = 1;
} finally {
  await Promise.all([...contexts.values()].map(context => context.close().catch(() => undefined)));
  await browser.close();
}
