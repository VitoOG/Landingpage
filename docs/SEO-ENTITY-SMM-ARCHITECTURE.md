# SEO Entity & SMM Architecture

**Document ID:** GGC-WEB-SEO-001  
**Version:** 1.0.0  
**Status:** IMPLEMENTED ON WORKING BRANCH / LIVE INDEXING NOT YET VERIFIED  
**Canonical site:** https://vitoog.github.io/Landingpage/

## 1. Objective

Build accurate search visibility for the professional identity of Viktors Simonenko and the Golden Greens Crop company without collapsing the person, company and independent projects into one entity.

The site is the canonical professional hub. Search visibility is built through useful pages, consistent entity references, crawlable navigation, valid structured data, original evidence and measured distribution. No ranking or indexing position is guaranteed.

## 2. Entity model

- **Person:** Viktors Simonenko, also known as VitoOG / Виктор Симоненко. Professional positioning: Systems Architect & Integration Engineer.
- **Organization:** Golden Greens Crop / SIA "Golden Greens Crop". GGC LAB and Golden Greens are used as brand aliases in the site content and entity configuration.
- **Independent projects:** keep each project identity, ownership, maturity and repository separate. A link from the professional portfolio does not imply that every project is owned by or operated through the company.
- **Expertise:** topics in `Person.knowsAbout` describe professional areas; they are not certifications, customer references or proof of commercial deployment.

## 3. Search-intent clusters and canonical landing pages

| Cluster | Query vocabulary | Canonical page |
|---|---|---|
| Professional identity | Viktors Simonenko, VitoOG, Systems Architect Latvia, Systems Integration Engineer | `/` |
| Engineering overview | Systems Architecture, Systems Integration, Cybernetics, engineering integration | `/expertise/` |
| CPS / CPBS | Cyber-Physical Systems, Cyber-Physical Biological Systems, CPS engineering, control architecture | `/expertise/cyber-physical-systems/` |
| CEA / AgTech | Controlled-Environment Agriculture, Hydroponics, AgTech, greenhouse automation, nutrient monitoring | `/expertise/cea-agtech/` |
| Linux / Edge | Linux systems engineering, Arch Linux, Embedded Linux, Edge Computing, OT/IT integration | `/expertise/embedded-linux-edge/` |
| AI / ML / DL | Artificial Intelligence, Machine Learning, Deep Learning, local inference, AI systems integration | `/expertise/ai-ml-dl-systems/` |
| Services | Systems integration, industrial IoT, OT/IT data integration, CEA instrumentation | `/services/` |

The acronym `SI` is ambiguous. Use the full phrase **Systems Integration** when that is the intended meaning. Pair ML and DL with their full forms on first use. Do not publish a page targeting only the opaque string "SI ML DL".

## 4. Technical SEO rules

- One self-referencing canonical URL per indexable page.
- Each translated page points to the corresponding real language versions through reciprocal `hreflang`; `x-default` points to English.
- Sitemap contains canonical URLs only and repeats the corresponding language alternates.
- `robots.txt` permits public crawling and references the project-site sitemap. A GitHub Pages project repository cannot control host-level `/robots.txt`.
- JSON-LD uses Schema.org property names (`jobTitle`, `alternateName`, `sameAs`, `knowsAbout`, `legalName`, `foundingDate`). The generator configuration uses snake_case internally and maps to Schema.org vocabulary.
- Structured data must agree with visible content. No hidden keyword lists, fake reviews, unsupported ratings or misleading service claims.
- The HTML body remains the primary content. Metadata and JSON-LD are supporting signals, not substitutes for useful pages.
- Do not add a `meta keywords` tag; Google does not use it for ranking.

## 5. Content and evidence policy

Every technical article or case study should identify the system boundary, problem, architecture, constraints, implementation maturity, test method, observed result and limitations. Distinguish FACT, INFERENCE, HYPOTHESIS, TARGET and UNVERIFIED claims.

Do not turn a roadmap, prototype, personal lab setup or research concept into a production deployment claim. Do not imply certification, conformity assessment, formal qualifications, client references or vendor affiliation without evidence.

Useful future article candidates:
- CPS architecture: sensors → validation → state → deterministic controller → safety → actuators.
- CPS vs CPBS: what changes when biological processes are part of the controlled system.
- Hydroponic pH and EC monitoring: measurement, calibration, uncertainty and dosing boundaries.
- OT/IT integration: segmentation, gateway design, telemetry and recovery.
- Embedded Linux and edge systems: local-first architecture, observability and rollback.
- AI in cyber-physical systems: decision support versus direct physical control.

## 6. SMM distribution

Use the canonical site article as the source, then create channel-specific derivatives:
- **LinkedIn:** engineering insight, architecture diagrams, lessons from verified work, bounded service descriptions.
- **GitHub:** source repositories, READMEs, architecture notes, reproducible tests and release evidence.
- **YouTube:** demonstrations and technical walkthroughs with scope, date and limitations.
- **Instagram / short video:** visual CEA, hydroponics, laboratory and build-process material; link back to the full explanation.
- **Professional communities:** answer the actual question first; share a link only when it adds value and community rules allow it.

Candidate hashtags for relevant posts only: `#SystemsArchitecture`, `#SystemsIntegration`, `#CyberPhysicalSystems`, `#CPBS`, `#Cybernetics`, `#CEA`, `#Hydroponics`, `#AgTech`, `#EmbeddedLinux`, `#ArchLinux`, `#EdgeComputing`, `#IndustrialIoT`, `#MachineLearning`, `#DeepLearning`, `#Industry40`, `#4IR`, `#GoldenGreensCrop`, `#GGCLab`.

Do not append every hashtag to every post. Select a small subset that directly matches the publication. Hashtags are social-discovery labels, not a Google ranking strategy.

## 7. Measurement and release

1. Verify the canonical URL-prefix property in Google Search Console.
2. Add Google's exact verification token to `seo/site-config.json` only after the owner supplies it.
3. Deploy the reviewed branch and confirm the token in live HTML.
4. Submit `https://vitoog.github.io/Landingpage/sitemap.xml`.
5. Inspect representative homepage, expertise and service URLs.
6. Monitor indexed pages, discovered/crawled status, query impressions, clicks, CTR and qualified enquiries.
7. Record baseline and review after 28 days; do not infer ranking changes from one day's data.

A sitemap submission and indexing request do not guarantee crawl timing, inclusion or ranking. Search Console data is the operational source for actual search performance.

## 8. Current release scope

The working branch adds five expertise pages, updates the 17-URL SEO registry and sitemap, expands the Person/Organization entity model, and adds validation for Schema.org property naming. The branch must pass the repository SEO validation workflow before merge. Live indexing and ranking remain UNVERIFIED until checked in Search Console.
