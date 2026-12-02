"""Builds index.html from src/template.html + data/tools.json. Usage: python3 scripts/build_site.py"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data" / "tools.json").read_text())
blob = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
html = (ROOT / "src" / "template.html").read_text().replace("/*DATA*/", blob)
assert "/*DATA*/" not in html, "template placeholder not replaced"
(ROOT / "index.html").write_text(html)
print(f"index.html written: {len(data['tools'])} tools, {len(html) // 1024} KB")
