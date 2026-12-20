#!/bin/sh
# Genera ../manual-de-marca.pdf desde manual.html con el Chrome (o Edge) ya instalado. Uso: sh generar-pdf.sh
cd "$(dirname "$0")" || exit 1
B="/c/Program Files/Google/Chrome/Application/chrome.exe"
[ -f "$B" ] || B="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
T=$(mktemp -d)
"$B" --headless=new --user-data-dir="$(cygpath -w "$T")" --no-first-run --no-pdf-header-footer --virtual-time-budget=3000 \
  --print-to-pdf="$(cygpath -w "$PWD/../manual-de-marca.pdf")" "file:///$(cygpath -m "$PWD/manual.html")"
rm -rf "$T"
