#!/bin/bash
# Job 500 re-crawl: the districts that still have a "Not found online" or "Can't tell" pair, crawled with the fixed crawler.
# Pages already in the crawl cache cost nothing; new pages go at 1 request/second/host; robots.txt is honored.
# New candidates go to candidates_regap_500; `merge` saves the old candidates in candidates_before_500 first.
set -e
cd "$(dirname "$0")/.."
DATA=~/Hackathons/_data/fairnotice/crawl
export PYTHONPATH=pipeline/crawl FN_REGAP_OUT=candidates_regap_500 FN_REGAP_BACKUP=candidates_before_500 FN_CONC=30 FN_MAX_PAGES=250
"$DATA/.venv/bin/python" -m fncrawl.regap run "${1:-$DATA/findings_before_500.json}"
echo "CRAWL500-DONE $(date)"
