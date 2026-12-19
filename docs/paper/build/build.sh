#!/bin/bash
# Build docs/paper/fair-notice-preprint.pdf from the Markdown.
# Run from the repo root. Needs pandoc. Playwright is taken from $PW_DIR (a folder with node_modules/playwright; default: this folder).
set -e
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
pandoc "$ROOT/docs/paper/fair-notice-preprint.md" -s --resource-path="$ROOT/docs/paper" --css "$ROOT/docs/paper/build/style.css" --embed-resources \
  --metadata pagetitle="Fair Notice preprint" -o "$ROOT/docs/paper/fair-notice-preprint.html"
cd "${PW_DIR:-$ROOT}"
node "$ROOT/docs/paper/build/make-pdf.mjs" "$ROOT/docs/paper"
