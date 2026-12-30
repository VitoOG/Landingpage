import json,subprocess,sys,tempfile,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class SeoTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name)
  c=json.load(open(ROOT/"seo/site-config.json",encoding="utf-8"));self.cfg=self.root/"site-config.json";json.dump(c,open(self.cfg,"w",encoding="utf-8"),ensure_ascii=False)
  for p in c["site"]["pages"]:
   f=self.root/p["path"];f.parent.mkdir(parents=True,exist_ok=True);f.write_text(f'<html lang="{p["language"]}"><head><title>Old</title></head><body>Content</body></html>')
  subprocess.run([sys.executable,str(ROOT/"scripts/apply_seo.py"),"--site-root",str(self.root),"--config",str(self.cfg),"--no-backup"],check=True)
 def tearDown(self):self.tmp.cleanup()
 def test_all_configured_pages_and_sitemap(self):
  r=subprocess.run([sys.executable,str(ROOT/"scripts/verify_seo.py"),"--site-root",str(self.root),"--config",str(self.cfg)],capture_output=True,text=True)
  self.assertEqual(r.returncode,0,r.stdout+r.stderr)
  self.assertEqual(Path(self.root/"sitemap.xml").read_text().count("<url>"),len(json.loads(self.cfg.read_text(encoding="utf-8"))["site"]["pages"]))
 def test_idempotent(self):
  before={str(p.relative_to(self.root)):p.read_bytes() for p in self.root.rglob("*") if p.is_file() and p!=self.cfg}
  subprocess.run([sys.executable,str(ROOT/"scripts/apply_seo.py"),"--site-root",str(self.root),"--config",str(self.cfg),"--no-backup"],check=True)
  after={str(p.relative_to(self.root)):p.read_bytes() for p in self.root.rglob("*") if p.is_file() and p!=self.cfg}
  self.assertEqual(before,after)
 def test_schema_org_uses_canonical_property_names(self):
  import re
  page=(self.root/"index.html").read_text(encoding="utf-8")
  match=re.search(r'<script type="application/ld\\+json">(.*?)</script>',page,re.S)
  self.assertIsNotNone(match)
  graph=json.loads(match.group(1))["@graph"]
  person=next(x for x in graph if x.get("@type")=="Person")
  org=next(x for x in graph if x.get("@type")=="Organization")
  self.assertIn("jobTitle",person)
  self.assertIn("alternateName",person)
  self.assertIn("sameAs",person)
  self.assertIn("knowsAbout",person)
  self.assertIn("legalName",org)
  self.assertIn("foundingDate",org)
  self.assertIn("alternateName",org)
  self.assertNotIn("job_title",person)
  self.assertNotIn("same_as",person)
  self.assertNotIn("legal_name",org)
if __name__=="__main__":unittest.main()
