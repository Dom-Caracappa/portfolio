"""Make the browsable snapshot of the pre-Portfolio-V1 site.

Usage: python3 -I make_snapshot.py <astro-build-dir> <output-dir>

Copies the build output twice:
  <output-dir>/as-served/  byte-for-byte, as Netlify served it from the site root
  <output-dir>/site/       the same files, with root-relative addresses ("/x/")
                           rewritten to relative ones ("../x/index.html"), so
                           the pages open from disk (file://) with no server.
Nothing else is changed: no text, markup, style or script is edited.
Then writes <output-dir>/MANIFEST.sha256 for both copies.
"""
import hashlib, os, posixpath, re, shutil, sys

build, out = sys.argv[1], sys.argv[2]
served, site = os.path.join(out, "as-served"), os.path.join(out, "site")
for d in (served, site):
    if os.path.exists(d):
        shutil.rmtree(d)
    shutil.copytree(build, d)

def relative(target, page_dir):
    """Root-relative target ('/a/b/#x') -> path relative to page_dir ('a/...')."""
    path, frag = (target.split("#", 1) + [""])[:2]
    path, query = (path.split("?", 1) + [""])[:2]
    if path.endswith("/"):
        path += "index.html"
    rel = posixpath.relpath(path.lstrip("/") or "index.html", page_dir or ".")
    if not rel.startswith("../"):
        rel = "./" + rel  # a bare "x/y.js" isn't a valid module address
    return rel + ("?" + query if query else "") + ("#" + frag if frag else "")

ATTR = re.compile(r'((?:href|src|action|component-url|renderer-url)=")(/(?!/)[^"]*)(")')
CSSURL = re.compile(r'(url\()(/(?!/)[^)]*)(\))')
changed = 0
for root, _, files in os.walk(site):
    for name in files:
        if not name.endswith((".html", ".css")):
            continue
        full = os.path.join(root, name)
        page_dir = posixpath.relpath(root, site).replace(os.sep, "/")
        page_dir = "" if page_dir == "." else page_dir
        text = open(full, encoding="utf-8").read()
        fix = lambda m: m.group(1) + relative(m.group(2), page_dir) + m.group(3)
        new = CSSURL.sub(fix, text)
        if name.endswith(".html"):
            new = ATTR.sub(fix, new)
        if new != text:
            open(full, "w", encoding="utf-8").write(new)
            changed += 1

with open(os.path.join(out, "MANIFEST.sha256"), "w") as m:
    for top in ("as-served", "site"):
        for root, _, files in sorted(os.walk(os.path.join(out, top))):
            for name in sorted(files):
                full = os.path.join(root, name)
                digest = hashlib.sha256(open(full, "rb").read()).hexdigest()
                m.write(f"{digest}  {os.path.relpath(full, out)}\n")
print(f"rewrote addresses in {changed} files")
