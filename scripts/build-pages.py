"""Prepare a static demo artifact; never include internal source or docs."""
from pathlib import Path
import shutil
import re

src = Path("prototype")
out = Path("_site")
if out.exists():
    shutil.rmtree(out)
out.mkdir()
for name in ("index.html", "app.js", "app.css", "mock-api.js", "favicon.svg", "robots.txt"):
    shutil.copy2(src / name, out / name)
shutil.copytree(src / "assets", out / "assets")
for name in ("index.html", "app.css", "app.js"):
    p = out / name
    s = p.read_text(encoding="utf-8")
    if name == "index.html":
        s = re.sub(r'(href|src)="/(app\.css|app\.js|mock-api\.js|assets/[^"]+)"', r'\1="./\2"', s)
    elif name == "app.css":
        s = s.replace("url(/assets/", "url(./assets/")
    else:
        s = s.replace('"/assets/', '"./assets/').replace("'/assets/", "'./assets/")
    p.write_text(s, encoding="utf-8")
(out / ".nojekyll").touch()
legacy = out / "prototype"
legacy.mkdir()
(legacy / "index.html").write_text('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../"><a href="../">Open prototype</a>', encoding="utf-8")
assert all((out / n).is_file() for n in ("app.css", "app.js", "mock-api.js", "assets/Inter-Medium.woff2"))
print("Static artifact prepared:", out)
