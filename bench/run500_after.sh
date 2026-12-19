#!/bin/bash
# Job 500, after the re-crawl: merge the new candidates, read the new documents, re-read saved PDFs with the new phrase lists,
# label what code could not settle (headless Haiku, $0), export, publish. Every step is resumable; nothing is deleted.
set -e
cd "$(dirname "$0")/.."
DATA=~/Hackathons/_data/fairnotice/crawl
export PYTHONPATH=pipeline/crawl FN_REGAP_OUT=candidates_regap_500 FN_REGAP_BACKUP=candidates_before_500
PY="$DATA/.venv/bin/python"
echo "== merge";    "$PY" -m fncrawl.regap merge
echo "== classify"; "$PY" -m fncrawl.classify
echo "== rekind";   "$PY" -m fncrawl.classify rekind
echo "== rescan";   "$PY" -m fncrawl.classify rescan-handbooks
echo "== ailabel";  "$PY" -m fncrawl.ailabel
echo "== export";   "$PY" -m fncrawl.export
echo "== publish";  "$PY" pipeline/publish/publish.py
echo "AFTER500-DONE $(date)"
