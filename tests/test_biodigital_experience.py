import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "experimental/index.html"
CSS = ROOT / "experimental/experimental.css"
TOKENS = ROOT / "experimental/tokens.css"
JS = ROOT / "experimental/experimental.js"
DIAGRAMS = ROOT / "experimental/diagrams.js"


class ExhibitionParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.scenes = []
        self.current_scene = None
        self.scene_svgs = {}
        self.diagram_buttons = []
        self.ids = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        classes = (attrs.get("class") or "").split()
        if tag == "section" and "chapter" in classes:
            self.current_scene = {
                "id": attrs.get("id"),
                "scene": attrs.get("data-scene"),
            }
            self.scenes.append(self.current_scene)
            self.scene_svgs[self.current_scene["id"]] = 0
        elif tag == "svg" and self.current_scene is not None:
            self.scene_svgs[self.current_scene["id"]] += 1
        elif tag == "img" and self.current_scene is not None:
            sources = [attrs.get("src", ""), attrs.get("data-en-src", ""), attrs.get("data-ru-src", "")]
            if any(source.lower().split("?", 1)[0].endswith(".svg") for source in sources):
                self.scene_svgs[self.current_scene["id"]] += 1
        if tag == "button" and attrs.get("data-diagram"):
            self.diagram_buttons.append(attrs)


class BioDigitalRC1Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")
        cls.css = CSS.read_text(encoding="utf-8")
        cls.tokens = TOKENS.read_text(encoding="utf-8")
        cls.js = JS.read_text(encoding="utf-8")
        cls.diagrams = DIAGRAMS.read_text(encoding="utf-8")
        cls.parser = ExhibitionParser()
        cls.parser.feed(cls.html)

    def test_exactly_eight_chapters_have_authored_visual_assets(self):
        self.assertEqual(len(self.parser.scenes), 8)
        self.assertEqual(
            [scene["scene"] for scene in self.parser.scenes],
            [str(value) for value in range(8)],
        )
        self.assertEqual(
            [scene["id"] for scene in self.parser.scenes],
            ["origin", "philosophy", "biology", "engineering",
             "intelligence", "integration", "research", "contact"],
        )
        self.assertTrue(all(count >= 1 for count in self.parser.scene_svgs.values()))

    def test_diagrams_are_semantic_bilingual_and_interactive(self):
        domains = {"biology", "engineering", "intelligence", "integration", "research"}
        self.assertTrue(domains.issubset({item["data-diagram"] for item in self.parser.diagram_buttons}))
        self.assertGreaterEqual(len(self.parser.diagram_buttons), 25)
        self.assertTrue(all(item.get("aria-pressed") in {"true", "false"} for item in self.parser.diagram_buttons))
        self.assertIn("bio:language", self.js)
        for domain in domains:
            self.assertIn(f"{domain}:{{", self.diagrams)
            self.assertIn(f'data-detail-panel="{domain}"', self.html)

    def test_ai_authority_and_integration_contracts_are_explicit(self):
        for label in ("AI", "Validation", "Deterministic controller", "Safety", "Actuator"):
            self.assertIn(label, self.html)
        for stage in ("physical", "sensors", "validation", "state",
                      "control", "safety", "actuation", "feedback"):
            self.assertIn(f'data-key="{stage}"', self.html)
        self.assertIn("AI OUTPUT DOES NOT DIRECTLY DRIVE A SAFETY-CRITICAL ACTUATOR.", self.html)

    def test_webgl_has_fallback_context_recovery_and_frame_budget(self):
        self.assertIn('id="world-fallback"', self.html)
        self.assertIn("webglcontextlost", self.js)
        self.assertIn("webglcontextrestored", self.js)
        self.assertIn("setFallback(true)", self.js)
        self.assertIn("window.innerWidth<700?30:45", self.js)
        self.assertIn("visibilitychange", self.js)
        self.assertIn("prefers-reduced-motion", self.js)


    def test_existing_webgl_renderer_has_distinct_scene_geometry(self):
        for fragment in (
            "float sdBox(vec3 p,vec3 b)",
            "float sdSphere(vec3 p,float r)",
            "else if(uScene<2.5)",
            "else if(uScene<3.5)",
            "else if(uScene<4.5)",
            "else if(uScene<5.5)",
            "else if(uScene<6.5)",
            "boxShell",
            "innerShell",
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.js)

    def test_shared_bilingual_type_and_isolated_tokens_are_loaded(self):
        self.assertIn("Cormorant+Garamond", self.html)
        self.assertIn("Manrope", self.html)
        self.assertIn("IBM+Plex+Mono", self.html)
        self.assertIn('href="tokens.css"', self.html)
        for token in ("--bio-color-obsidian", "--bio-font-display",
                      "--bio-font-body", "--bio-font-mono", "--bio-frame-mobile"):
            self.assertIn(token, self.tokens)
        self.assertIn("--display:var(--bio-font-display)", self.css)


    def test_intelligence_diagram_exposes_signal_state_safety_and_feedback_contract(self):
        intelligence = self.html.split('<section class="chapter intelligence"', 1)[1].split("</section>", 1)[0]
        for label in (
            "01 / SENSOR",
            "02 / VALIDATE",
            "03 / STATE",
            "04 / CONTROLLER",
            "05 / SAFETY",
            "06 / ACTUATE",
            "AI / ADVISORY",
            "OBSERVED RESPONSE / FEEDBACK",
        ):
            with self.subTest(label=label):
                self.assertIn(label, intelligence)
        self.assertIn("Deterministic", intelligence)
        self.assertIn("Proposal only", intelligence)
        self.assertIn("stroke-dasharray", intelligence)
        self.assertIn("AI OUTPUT DOES NOT DIRECTLY DRIVE A SAFETY-CRITICAL ACTUATOR.", intelligence)

    def test_a11y_controls_contrast_and_accessible_names_have_minimum_contract(self):
        self.assertNotIn('aria-label="GOLDEN GREENS CROP', self.html)
        self.assertIn('aria-label="RU — Switch language to Russian"', self.html)
        self.assertIn("RU — Switch language to Russian", self.js)
        self.assertIn("EN — Переключить язык на английский", self.js)
        self.assertIn("color:#9BA39E", self.css)
        self.assertIn("width:32px;height:32px;min-width:32px;min-height:32px", self.css)
        self.assertNotIn(".brand-lockup .wordmark-name:after", self.css)
        self.assertIn(".exhibition-footer>span,.exhibition-footer #year{color:#9BA39E;opacity:1}", self.css)
        self.assertIn("AI OUTPUT DOES NOT DIRECTLY DRIVE A SAFETY-CRITICAL ACTUATOR.", self.html)

    def test_golden_thread_is_integrated_into_the_single_research_chapter(self):
        research = self.html.split('<section class="chapter research"', 1)[1].split("</section>", 1)[0]
        for stage in ("material", "dispersion", "interface"):
            self.assertIn(f'data-golden-stage="{stage}"', research)
        for fate in ("surface", "particle", "ionic"):
            self.assertIn(f'data-golden-fate="{fate}"', research)
        for identifier in ("23102049", "24736522", "PMC4224293", "34102370"):
            self.assertIn(identifier, research)
        self.assertIn("golden-thread.js", self.html)

    def test_golden_thread_controls_have_keyboard_touch_and_language_contracts(self):
        golden_js = (ROOT / "experimental/golden-thread.js").read_text(encoding="utf-8")
        for selector in ('button[data-golden-stage]', 'button[data-golden-fate]'):
            self.assertIn(selector, golden_js)
        self.assertIn('document.addEventListener("bio:language"', golden_js)
        self.assertIn('data-golden-stage="dispersion"', self.html)
        self.assertIn('data-golden-stage="interface"', self.html)
        self.assertIn('data-golden-fate="ionic"', self.html)
        self.assertIn("min-height:44px", self.css)
        self.assertIn("min-width:44px", self.css)

    def test_exhibition_is_noindex_and_ids_are_unique(self):
        self.assertIn('name="robots" content="noindex,follow"', self.html)
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)))

    def test_infinite_depth_camera_and_accessible_scroll_contract(self):
        self.assertIn('id="world-depth"', self.html)
        self.assertIn('class="world-depth-overlay"', self.html)
        self.assertIn('class="origin-capabilities"', self.html)
        self.assertIn('uniform float uTravel;', self.js)
        self.assertIn("sdTunnelRing", self.js)
        self.assertIn("ringPeriod=1.95", self.js)
        self.assertIn("uTravel*12.0", self.js)
        self.assertIn('uniforms.uTravel,paused||reduced?0:travelProgress', self.js)
        self.assertIn('uniforms.uTravel,0', self.js)
        self.assertIn('--depth-scale', self.css)
        self.assertIn('@media(prefers-reduced-motion:reduce)', self.css)


    def test_origin_is_a_three_layer_spatial_benchmark(self):
        for fragment in (
            "float lobeA=sdEllipsoid",
            "float lobeB=sdEllipsoid",
            "float radicle=sdCapsule",
            "float plumuleA=sdCapsule",
            "float cotyledonSeam=sdCapsule",
        ):
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.js)
        self.assertIn(".world #world-canvas{opacity:.68", self.css)
        self.assertIn(".world-depth-overlay{opacity:.30}", self.css)
        self.assertIn("rgba(231,225,212,.68)", self.css)
        self.assertIn(".origin-artwork{opacity:.82}", self.css)


    def test_browser_audit_uses_deterministic_scroll_and_svg_detection(self):
        audit = (ROOT / "scripts/qa/biodigital-browser-audit.mjs").read_text(encoding="utf-8")
        self.assertIn("scrollIntoViewInstant", audit)
        self.assertNotIn("scrollIntoViewIfNeeded", audit)
        self.assertIn('endsWith(".svg")', audit)

    def test_engineering_positioning_is_explicit_and_bilingual(self):
        self.assertIn("Engineering living", self.html)
        self.assertIn("Инженерия живых", self.html)
        self.assertIn("controlled-environment agriculture", self.html)
        self.assertIn("Linux/Edge infrastructure", self.html)
        self.assertIn("ERICA OS is an evolving local-first software architecture", self.html)
        self.assertIn("Integration connects sensors, embedded firmware", self.html)
        self.assertIn("Questions first.", self.html)
        self.assertIn("Evidence decides.", self.html)
    def test_depth_scene_styles_keep_the_tunnel_visible_and_headlines_bounded(self):
        for selector in ('.philosophy:before', '.biology:before', '.engineering:before', '.intelligence:before', '.integration:before', '.research:before', '.contact:before'):
            self.assertIn(selector, self.css)
        self.assertIn('rgba(231,225,212,.86)', self.css)
        self.assertIn('float tunnelRadius=1.56+.12*uTravel', self.js)
        self.assertIn('col+=base*.82', self.js)
        self.assertIn('overflow-x:auto', self.css)
        self.assertIn('Start with the process.', self.html)
        self.assertIn('Questions first.', self.html)

if __name__ == "__main__":
    unittest.main()
