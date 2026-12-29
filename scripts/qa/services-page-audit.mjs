import { chromium } from "playwright";
import axe from "axe-core";
import fs from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.BIO_DIGITAL_BASE_URL || "http://127.0.0.1:8081";
const outputDir = process.env.BIO_DIGITAL_AUDIT_DIR || "artifacts/biodigital-rc1/services";
await fs.mkdir(outputDir, { recursive: true });

const routes = [
  { path: "/services/", locale: "en" },
  { path: "/ru/services/", locale: "ru" },
  { path: "/es/services/", locale: "es" },
  { path: "/fr/services/", locale: "fr" },
];
const viewports = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-320", width: 320, height: 640 },
];
const failures = [];
const warnings = [];
const pageErrors = [];
const consoleErrors = [];
const records = [];
const screenshots = [];

function fail(message) {
  failures.push(message);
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
  for (const route of routes) {
    for (const viewport of viewports) {
      const page = await browser.newPage({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        isMobile: viewport.width <= 760,
        hasTouch: viewport.width <= 760,
      });
      page.setDefaultTimeout(7000);
      page.on("pageerror", error => pageErrors.push(route.path + " " + viewport.name + ": " + String(error)));
      page.on("console", message => {
        if (message.type() === "error") consoleErrors.push(route.path + " " + viewport.name + ": " + message.text());
      });

      await page.goto(baseUrl + route.path, { waitUntil: "domcontentloaded", timeout: 15000 });
      await Promise.race([
        page.evaluate(() => document.fonts.ready),
        new Promise(resolve => setTimeout(resolve, 6000)),
      ]);

      const metrics = await page.evaluate(() => {
        const grid = document.querySelector(".service-offers__grid");
        const gridStyle = grid ? getComputedStyle(grid) : null;
        const cards = [...document.querySelectorAll(".service-offer-card")];
        return {
          viewportWidth: window.innerWidth,
          documentWidth: document.documentElement.scrollWidth,
          horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          mainHeadingCount: document.querySelectorAll("main h1").length,
          gridDisplay: gridStyle?.display || null,
          gridColumns: gridStyle ? gridStyle.gridTemplateColumns.trim().split(/\s+/).length : 0,
          cardCount: cards.length,
          cards: cards.map(card => {
            const rect = card.getBoundingClientRect();
            const style = getComputedStyle(card);
            return {
              id: card.id,
              href: card.getAttribute("href"),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              display: style.display,
              pointerEvents: style.pointerEvents,
            };
          }),
          processStepCount: document.querySelectorAll(".engagement-process__step").length,
          contactCount: document.querySelectorAll(".services-contact").length,
          orphanText: document.body.innerText.split(/\n/).map(line => line.trim()).includes("n>"),
          stylesheetLoaded: [...document.styleSheets].some(sheet => sheet.href?.endsWith("/css/services-overview.css")),
        };
      });

      const label = route.path + viewport.name;
      if (metrics.horizontalOverflow) fail(label + ": horizontal overflow (" + metrics.documentWidth + "px > " + metrics.viewportWidth + "px)");
      if (metrics.mainHeadingCount !== 1) fail(label + ": expected exactly one main h1");
      if (metrics.gridDisplay !== "grid") fail(label + ": service card CSS grid is not active");
      const expectedColumns = viewport.width > 760 ? 2 : 1;
      if (metrics.gridColumns !== expectedColumns) fail(label + ": expected " + expectedColumns + " card columns, got " + metrics.gridColumns);
      if (metrics.cardCount !== 4) fail(label + ": expected four cards, got " + metrics.cardCount);
      if (metrics.processStepCount !== 3) fail(label + ": expected three engagement steps, got " + metrics.processStepCount);
      if (metrics.contactCount !== 1) fail(label + ": expected one general contact section");
      if (metrics.orphanText) fail(label + ": orphan text node 'n>' is visible");
      if (!metrics.stylesheetLoaded) fail(label + ": isolated services stylesheet did not load");
      for (const card of metrics.cards) {
        if (!card.href?.startsWith("mailto:viksim1221@gmail.com?")) fail(label + ": card " + card.id + " has no valid mailto target");
        if (!card.href?.includes("subject=") || !card.href?.includes("body=")) fail(label + ": card " + card.id + " inquiry template is incomplete");
        if (card.width < 240 || card.height < 180) fail(label + ": card " + card.id + " has invalid rendered dimensions");
        if (card.display !== "flex" || card.pointerEvents === "none") fail(label + ": card " + card.id + " is not an interactive flex surface");
      }

      if (viewport.width <= 760) {
        const toggle = page.locator(".nav-toggle");
        await toggle.click();
        if (await toggle.getAttribute("aria-expanded") !== "true") fail(label + ": mobile navigation did not open");
        await toggle.click();
        if (await toggle.getAttribute("aria-expanded") !== "false") fail(label + ": mobile navigation did not close");
      }

      if (viewport.name === "desktop-1440") {
        await page.addScriptTag({ content: axe.source });
        const accessibility = await page.evaluate(async () => {
          const result = await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          });
          return {
            violations: result.violations.map(item => ({
              id: item.id,
              impact: item.impact,
              help: item.help,
              nodes: item.nodes.length,
            })),
            incomplete: result.incomplete.length,
          };
        });
        const blocking = accessibility.violations.filter(item => item.impact === "critical" || item.impact === "serious");
        if (blocking.length) fail(label + ": axe reports " + blocking.length + " serious/critical accessibility violations");
        if (accessibility.violations.length) warnings.push(label + ": axe reports " + accessibility.violations.length + " total violations; inspect report.json");
        records.push({ route: route.path, viewport, metrics, accessibility });
      } else {
        records.push({ route: route.path, viewport, metrics });
      }

      if (viewport.name === "desktop-1440" || viewport.name === "mobile-390") {
        const file = path.join(outputDir, "services-" + route.locale + "-" + viewport.name + ".png");
        await page.screenshot({ path: file, fullPage: true, animations: "disabled" });
        screenshots.push(file);
      }

      await page.close();
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    routes,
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
    "# Engineering Services Browser Audit",
    "",
    "Result: **" + report.result + "**",
    "",
    "Routes: " + routes.length,
    "Viewport combinations: " + records.length,
    "Screenshots: " + screenshots.length,
    "Browser errors: " + pageErrors.length,
    "Console errors: " + consoleErrors.length,
    "",
    "## Failures",
    ...(failures.length ? failures.map(item => "- " + item) : ["- None"]),
    "",
    "## Warnings",
    ...(warnings.length ? warnings.map(item => "- " + item) : ["- None"]),
  ].join("\n"));
  console.log(JSON.stringify({
    result: report.result,
    failures,
    warnings,
    screenshots: screenshots.length,
    pageErrors,
    consoleErrors,
  }));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
