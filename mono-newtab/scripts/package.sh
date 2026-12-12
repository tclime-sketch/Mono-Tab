#!/usr/bin/env bash
# Empacota a extensão num XPI (ZIP) pronto para o LibreWolf.
# Usa apenas python3; não precisa de zip, node ou bundler.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$ROOT/dist"
OUT="$DIST/mono-newtab.xpi"

command -v python3 >/dev/null || { echo "falta o python3" >&2; exit 1; }

python3 - "$ROOT" "$OUT" <<'PY'
import json
import os
import sys
import zipfile

root, out = sys.argv[1], sys.argv[2]
manifest = os.path.join(root, "manifest.json")
with open(manifest, encoding="utf-8") as fh:
    data = json.load(fh)
if data.get("manifest_version") != 3:
    raise SystemExit("manifest.json inválido: esperava manifest_version 3")

include = ["manifest.json", "newtab.html", "rules.json", "README.md", "css", "js", "icons", "docs"]
skip_dirs = {"dist", "scripts", "__pycache__", ".git"}
files = []
for entry in include:
    path = os.path.join(root, entry)
    if os.path.isfile(path):
        files.append(path)
        continue
    if not os.path.isdir(path):
        continue
    for base, dirs, names in os.walk(path):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for name in names:
            if name in {".DS_Store"} or name.endswith((".pyc", ".xpi")):
                continue
            files.append(os.path.join(base, name))

if not files:
    raise SystemExit("nada para empacotar")

os.makedirs(os.path.dirname(out), exist_ok=True)
if os.path.exists(out):
    os.remove(out)

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for path in sorted(files):
        zf.write(path, os.path.relpath(path, root))

with zipfile.ZipFile(out) as zf:
    bad = zf.testzip()
    if bad:
        raise SystemExit(f"XPI corrompido em {bad}")
    names = set(zf.namelist())
    required = {"manifest.json", "newtab.html", "rules.json", "js/app.js", "css/tui.css", "icons/icon.svg"}
    missing = required - names
    if missing:
        raise SystemExit(f"faltam ficheiros no XPI: {sorted(missing)}")
    size = os.path.getsize(out)
    print(f"XPI criado: {out}")
    print(f"ok: {len(names)} ficheiros, {size / 1024:.1f} KB")
PY
