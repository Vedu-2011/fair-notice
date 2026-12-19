"""R2 step 3: one fresh blind Haiku reader per pair, via headless `claude -p --model haiku` (subscription, $0 paid API).
The reader sees only: district, county, start page, language (validation-input-r2.json) + READER-PROMPT.md. Never the verdict or evidence.
Its only tool is bench/validation/browse.sh. Saved per pair: ~/Hackathons/_data/fairnotice/bench/validation/answers/<id>.json (+ .log).
Resumable: pairs with an answer file are skipped.   usage: run_reader.py [parallel=6] [id ...]"""
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
BROWSE = "bash " + str(HERE / "browse.sh")
CLAUDE = Path.home() / ".local/bin/claude"
OUT = Path.home() / "Hackathons/_data/fairnotice/bench/validation/answers"
INPUT = Path.home() / "Hackathons/_data/fairnotice/bench/validation-input-r2.json"
TIMEOUT = 900


def parse(out):
    for line in reversed(out.strip().splitlines()):
        line = line.strip()
        if line.startswith("{") and '"answer"' in line:
            try:
                return json.loads(line)
            except ValueError:
                pass
    m = re.search(r'\{[^{}]*"answer"[^{}]*\}', out)
    if m:
        try:
            return json.loads(m.group(0))
        except ValueError:
            pass
    return {"answer": "CANT_CHECK", "notes": "reader gave no parsable answer"}


def run(item):
    f = OUT / f"{item['id']}.json"
    if f.exists():
        return item["id"], "skip"
    prompt = (HERE / "READER-PROMPT.md").read_text().format(browse=BROWSE, **item)
    cmd = [str(CLAUDE), "-p", "--settings", '{"disableAllHooks": true}', "--model", "haiku",
           "--allowedTools", f"Bash({BROWSE}:*)", "--disallowedTools", "WebFetch,WebSearch,Read,Write,Edit,Glob,Grep,Agent",
           "--no-session-persistence", prompt]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=TIMEOUT, cwd="/tmp").stdout
    except subprocess.TimeoutExpired as e:
        out = (e.stdout.decode() if isinstance(e.stdout, bytes) else (e.stdout or "")) + "\nTIMEOUT"
    (OUT / f"{item['id']}.log").write_text(out)
    ans = parse(out)
    f.write_text(json.dumps({"id": item["id"], "checker": "haiku", **ans}, ensure_ascii=False, indent=1))
    return item["id"], ans.get("answer")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    par = int(sys.argv[1]) if len(sys.argv) > 1 else 6
    only = set(sys.argv[2:])
    items = [i for i in json.loads(INPUT.read_text()) if not only or i["id"] in only]
    with ThreadPoolExecutor(par) as ex:
        for pid, ans in ex.map(run, items):
            print(pid, ans, flush=True)


main()
