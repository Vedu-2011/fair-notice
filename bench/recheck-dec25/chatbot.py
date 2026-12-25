"""Step 3: ask the plain chatbot once per pair (see PLAIN-PROMPT.md). Saves every raw answer; a finished pair is never asked again.

  chatbot.py [pair-id ...]      no ids = all 60
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE / "chatbot"
MODEL = "claude-opus-5-6"
PROMPT = "Does {district} post its yearly parents' rights notice in {language}? Give the link or say you can't tell."
AT_ONCE = 5
TIMEOUT = 600


def full_name(pair):
    return f"{pair['district']} (school district in {pair['county']} County, California)"


def ask(pair):
    target = OUT / f"{pair['id']}.json"
    if target.exists():
        return f"{pair['id']} kept"
    prompt = PROMPT.format(district=full_name(pair), language=pair["language"])
    env = {k: v for k, v in os.environ.items() if not re.match(r"CLAUDE|ANTHROPIC", k)}
    command = [shutil.which("claude"), "-p", "--safe-mode", "--model", MODEL, "--tools", "WebSearch", "--allowedTools", "WebSearch",
               "--strict-mcp-config", "--no-session-persistence", "--output-format", "json", prompt]
    with tempfile.TemporaryDirectory() as empty:
        done = subprocess.run(command, cwd=empty, env=env, capture_output=True, text=True, timeout=TIMEOUT, stdin=subprocess.DEVNULL)
    try:
        reply = json.loads(done.stdout)
    except json.JSONDecodeError:
        return f"{pair['id']} NO ANSWER, not saved: {(done.stderr or done.stdout)[:200]}"
    reply = reply[-1] if isinstance(reply, list) else reply
    if reply.get("is_error") or not reply.get("result"):
        return f"{pair['id']} ERROR, not saved: {str(reply.get('result'))[:200]}"
    target.write_text(json.dumps({
        "id": pair["id"], "askedAt": datetime.now().astimezone().isoformat(timespec="seconds"), "prompt": prompt,
        "models": sorted(reply.get("modelUsage", {})), "turns": reply.get("num_turns"),
        "webSearches": reply.get("usage", {}).get("server_tool_use", {}).get("web_search_requests"),
        "answer": reply["result"]}, indent=1, ensure_ascii=False) + "\n")
    return f"{pair['id']} saved"


def main():
    OUT.mkdir(exist_ok=True)
    pairs = json.loads((HERE / "prompts-input.json").read_text())
    wanted = [p for p in pairs if not sys.argv[1:] or p["id"] in sys.argv[1:]]
    with ThreadPoolExecutor(AT_ONCE) as pool:
        for line in pool.map(ask, wanted):
            print(line, flush=True)


if __name__ == "__main__":
    main()
