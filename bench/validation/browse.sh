#!/bin/bash
# Wrapper so the blind reader can run exactly one command: browse.sh <PAIR> <URL> [link-filter-regex]
# (checker id is fixed to "h"; blind_browse.py enforces robots.txt, 1 s per host, 15 page loads per pair.)
HERE="$(cd "$(dirname "$0")" && pwd)"
cd /tmp && exec "$HOME/Hackathons/_data/fairnotice/crawl/.venv/bin/python" "$HERE/../blind_browse.py" "$1" h "${@:2}"
