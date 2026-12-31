# Golden Greens Crop — Multilingual Engineering Website

A static multilingual engineering and R&D website for the Golden Greens Crop brand, founded by Viktors Simonenko, Systems Architect & Integration Engineer. Commercial engineering engagements are offered through SIA “Golden Greens Crop”.

## Public routes

| Route | Language | Source |
|---|---|---|
| `/` | English homepage | `index.html` |
| `/ru/` | Russian homepage | `ru/index.html` |
| `/es/` | Spanish homepage | `es/index.html` |
| `/fr/` | French homepage | `fr/index.html` |
| `/lv/` | Latvian homepage | `lv/index.html` |
| `/pl/` | Polish homepage | `pl/index.html` |
| `/services/` | English Services | `services/index.html` |
| `/ru/services/` | Russian Services | `ru/services/index.html` |
| `/es/services/` | Spanish Services | `es/services/index.html` |
| `/fr/services/` | French Services | `fr/services/index.html` |
| `/lv/services/` | Latvian Services | `lv/services/index.html` |
| `/pl/services/` | Polish Services | `pl/services/index.html` |
| `/experimental/` | Immersive WebGL 2 tunnel study | `experimental/index.html` |
| `/{lang}/expertise/` | Expertise overview in EN, RU, ES, FR, LV and PL | `{lang}/expertise/index.html` |
| `/{lang}/expertise/cyber-physical-systems/` | Cyber-Physical Systems (CPS / CPBS), six languages | `{lang}/expertise/cyber-physical-systems/index.html` |
| `/{lang}/expertise/cea-agtech/` | CEA, hydroponics and AgTech, six languages | `{lang}/expertise/cea-agtech/index.html` |
| `/{lang}/expertise/embedded-linux-edge/` | Embedded Linux and Edge, six languages | `{lang}/expertise/embedded-linux-edge/index.html` |
| `/{lang}/expertise/ai-ml-dl-systems/` | AI / ML / DL systems, six languages | `{lang}/expertise/ai-ml-dl-systems/index.html` |

Here `{lang}` is the route prefix: no prefix for English, or `ru`, `es`, `fr`, `lv` or `pl`. The Expertise section contains five topic groups in all six languages (30 pages). Language switching preserves the current topic and route.

The six profile routes and six matching Services routes are maintained as static HTML pages with localized navigation, language switching, SEO metadata and reciprocal `hreflang` relationships. The Expertise section contains five topic groups, each translated into EN, RU, ES, FR, LV and PL. Its localized navigation and language selector preserve the current topic. The `/experimental/` route is a separate, unlocalized WebGL 2 experience. It renders a continuous procedural 3D tunnel and maps native document scrolling directly to a world-space camera journey.

## Identity and content boundaries

The website distinguishes the independent engineering practice of **Viktors Simonenko** from **SIA “Golden Greens Crop”**, **ERICA OS**, and the **Sovereign Engineering Platform**. The company is the contracting entity for commercial engagements; the other projects and initiatives are described according to their actual development and evidence status.

Project descriptions do not claim a commissioned production greenhouse, certified system, production-ready ERICA OS, or completed enterprise deployment. Catalogue prices are indicative; final scope, responsibilities, acceptance criteria and price are agreed before engagement.

The supplied SVG in `assets/brand/` is the canonical Golden Greens Crop brand mark. Golden Greens Crop is the primary visual identity across all language routes; Viktors Simonenko is identified in the professional profile and as the company's founder.

## Architecture

- **HTML:** twelve localized profile and Services pages across EN, RU, ES, FR, LV and PL, thirty Expertise pages across the same six languages, plus a separate immersive WebGL 2 tunnel experience.
- **CSS:** shared design tokens, base styles, layout, components, responsive rules, and page-scoped commercial Services styling.
- **JavaScript:** vanilla JavaScript for navigation, language switching, diagrams and interaction. The `/experimental/` route uses a self-contained WebGL 2 raymarcher to render a world-space tunnel with procedural surface geometry, reinforcement hoops, longitudinal ribs, emissive lighting and volumetric depth cues. Native scroll progress drives the camera position deterministically; the renderer has explicit shader, WebGL and context-loss handling. No external 3D runtime or model is required. The commercial Services pages use static HTML and prefilled mailto templates.
- **Legacy catalogue data:** `data/catalog.en.json`, `data/catalog.ru.json`, `data/catalog.es.json` and `data/catalog.fr.json` retain the historical 33-offer dataset. These files are not loaded by the current commercial Services pages.
- **SEO:** `seo/site-config.json` is the authoritative source for route metadata and person / organization identity. Python scripts generate and validate managed metadata, `robots.txt` and `sitemap.xml`.
- **Assets:** the supplied SVG brand mark and a reserved location for publication-safe project images.

There is no framework, package manager, Node build, generated frontend bundle or application backend. Profile and Services pages load Google Fonts through an external stylesheet and retain CSS fallback fonts. Service enquiry links use prefilled `mailto:` templates; the site does not collect visitor details through a server-side form.

## Commercial Services

The six localized Services routes share one commercial structure:

- **A. Systems Integration Diagnostic:** fixed scope, one defined device-to-service integration path, read-only review, up to 6 hours, delivery within 3 working days after agreed inputs, €400 plus applicable taxes.
- **B. Industrial IoT / OT–IT Integration Design:** custom scope, with deliverables, price and schedule confirmed after technical scoping.
- **C. CEA Instrumentation & Validation:** custom engagement, with scope, protocol, deliverables and schedule confirmed after reviewing the facility, process and instrumentation.

Implementation, hardware work and commissioning are scoped separately after constraints, responsibilities and acceptance criteria are established. The technical scope is summarized on Services and linked to the fuller Scope and Selected Work sections on each localized profile page.

The legacy 33-offer catalogue under `data/catalog.*.json` is retained as historical source material and is not presented as the current public Services offer set.

## SEO and discovery

`seo/site-config.json` defines 42 localized profile, Services and Expertise routes, canonical URLs, six-language translation groups, titles, descriptions and entity information. The managed HTML blocks contain canonical metadata, reciprocal `hreflang`, localized Open Graph metadata and JSON-LD. The schema distinguishes the Person, Organization, WebSite and page entities.

- `scripts/apply_seo.py` generates managed metadata and the sitemap from the configuration. It is designed to be deterministic and idempotent; by default it makes a `.pre-seo-*.bak` backup before changing an existing file.
- `scripts/verify_seo.py` checks route metadata, language alternates, JSON-LD, robots directives and sitemap consistency.
- `scripts/check_live.sh` performs a live-site smoke check.
- `robots.txt` and `sitemap.xml` are project-site discovery artifacts.
- `google1d7fc4778589f1c1.html` is the Google Search Console HTML verification artifact. Do not remove or replace it without checking the active Search Console property.

This is a GitHub Pages **project site**. The repository-root robots file is served at `https://vitoog.github.io/Landingpage/robots.txt`; it does not control the host-level `https://vitoog.github.io/robots.txt`. The sitemap URL is `https://vitoog.github.io/Landingpage/sitemap.xml`. Search Console setup and monitoring instructions are in `docs/SEARCH-CONSOLE.md`.

## Local development

Run from the repository root:

```bash
python3 -m http.server 8081 --bind 127.0.0.1
```

Open any of the six profile routes (`/`, `/ru/`, `/es/`, `/fr/`, `/lv/`, `/pl/`) or their matching `/services/` routes. The separate `/experimental/` route opens the continuous WebGL 2 tunnel journey.

To regenerate SEO output intentionally:

```bash
python3 scripts/apply_seo.py --site-root . --config seo/site-config.json
```

Review the generated diff and any `*.pre-seo-*.bak` files before committing. To validate without modifying the site, run:

```bash
python3 scripts/verify_seo.py --site-root . --config seo/site-config.json
python3 -m unittest discover -s tests -v
git diff --check
```

For a live deployment smoke check:

```bash
bash scripts/check_live.sh https://vitoog.github.io/Landingpage
```

The `SEO integrity` GitHub Actions workflow runs the SEO validator and regression tests on pushes to `main` and pull requests targeting `main`. GitHub Pages publishing is managed separately by the repository's Pages configuration.

## Repository structure

```text
.
├── .github/workflows/seo-validation.yml
├── assets/
│   ├── brand/golden-greens-crop-mark.svg
│   └── images/                 # reserved for approved project images
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── responsive.css
│   └── services-overview.css
├── data/
│   ├── catalog.en.json
│   └── catalog.ru.json
├── docs/
│   ├── DISCOVERY-PLAN.md
│   └── SEARCH-CONSOLE.md
├── js/
│   ├── main.js
│   └── catalog.js
├── ru/
│   ├── index.html
│   └── services/index.html
├── scripts/
│   ├── apply_seo.py
│   ├── verify_seo.py
│   └── check_live.sh
├── seo/site-config.json
├── services/index.html
├── tests/
├── google1d7fc4778589f1c1.html
├── index.html
├── robots.txt
└── sitemap.xml
```
