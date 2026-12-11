import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class DesignGovernanceTests(unittest.TestCase):
    def test_repository_agent_entrypoint_links_the_master_standard(self):
        content = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
        self.assertIn("docs/PRINCIPAL-DIGITAL-ART-DIRECTOR-MASTER-STANDARD.md", content)
        self.assertIn("Visual Review", content)
        self.assertIn("Design Regression", content)

    def test_master_standard_contains_required_quality_gates(self):
        content = (ROOT / "docs/PRINCIPAL-DIGITAL-ART-DIRECTOR-MASTER-STANDARD.md").read_text(encoding="utf-8")
        for phrase in ("Reference Benchmark", "ORIGIN quality benchmark", "Visual Review", "Design Regression",
                       "KNOWN-GOOD", "CURRENT", "TARGET", "TRANSITION", "RECOVERY", "WCAG 2.2",
                       "LCP", "INP", "CLS"):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, content)

    def test_bio_digital_organic_futurism_is_the_canonical_target(self):
        brief = (ROOT / "docs/BIO-DIGITAL-ORGANIC-FUTURISM-DESIGN-BRIEF.md").read_text(encoding="utf-8")
        art = (ROOT / "docs/BIO-DIGITAL-ART-DIRECTION-RC1.md").read_text(encoding="utf-8")
        readme = (ROOT / "experimental/README.md").read_text(encoding="utf-8")
        for phrase in ("BIO-DIGITAL SYSTEMS", "BIOMIMETIC SYSTEMS ENGINEERING",
                       "BIO-DIGITAL ORGANIC FUTURISM", "Nature as a System of Systems",
                       "SCIENTIFIC DECOMPOSITION", "SYSTEM ABSTRACTION",
                       "ENGINEERING TRANSLATION", "matter", "energy", "feedback"):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase.lower(), brief.lower())
        self.assertIn("BIO-DIGITAL ORGANIC FUTURISM", art)
        self.assertIn("BIO-DIGITAL ORGANIC FUTURISM", readme)
        self.assertIn("DESIGN-DIRECTION IMPLEMENTATION STATUS", (ROOT / "docs/BIO-DIGITAL-RC1-VISUAL-REVIEW.md").read_text(encoding="utf-8").upper())

    def test_visual_review_keeps_unverified_gates_open(self):
        content = (ROOT / "docs/BIO-DIGITAL-RC1-VISUAL-REVIEW.md").read_text(encoding="utf-8")
        self.assertIn("Reference Benchmark | NOT RUN", content)
        self.assertIn("ORIGIN quality benchmark | HISTORICAL DEVIATION", content)
        self.assertIn("Design regression | PENDING", content)
        self.assertIn("Release:** NOT APPROVED / NOT MERGED", content)


if __name__ == "__main__":
    unittest.main()
