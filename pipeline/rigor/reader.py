"""Second reader: a different model (Claude Sonnet, headless `claude -p`) re-labels documents WITHOUT seeing the first label.

  python pipeline/rigor/reader.py            reads every sampled document that has no second reading yet (resumable)

Sends only what the first AI saw (link text, file name, page, first part of the text) plus bench/rigor/READER-INSTRUCTIONS.md.
Never sends the first AI's answers or the code's answers. Answers go to $FN_DATA_DIR/rigor/answers-new-<batch>.jsonl.
Earlier second readings (answers-*.jsonl from the 900-document check, same instructions, Sonnet) are reused, not repeated.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "bench" / "rigor"))
import make_sample  # noqa: E402

RIGOR = make_sample.OUT
INSTRUCTIONS = HERE.parents[1] / "bench" / "rigor" / "READER-INSTRUCTIONS.md"
BATCH_SIZE = 20
MODEL = "sonnet"
KEYS = ("id", "doc_type", "parent_rights_notice", "language", "school_year", "confidence", "note")
DOC_TYPES = {"annual-notice", "handbook", "uniform-complaint", "other"}
TEXT_LIMIT = 1200  # the first AI saw about this much


def existing_answers():
    out = {}
    for f in sorted(RIGOR.glob("answers-*.jsonl")):
        for line in f.read_text().split("\n"):
            if line.strip():
                a = json.loads(line)
                out[a["id"]] = a
    return out


def next_answers_file():
    """A file name no earlier run used, so a rerun never overwrites answers already paid for."""
    n = len(list(RIGOR.glob("answers-new-*.jsonl")))
    while (RIGOR / f"answers-new-{n:03d}.jsonl").exists():
        n += 1
    return RIGOR / f"answers-new-{n:03d}.jsonl"


def parse_answers(stdout, wanted_ids):
    """Keep only well-formed JSON lines for ids we asked about. Returns {id: answer}."""
    got = {}
    for line in stdout.split("\n"):
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            a = json.loads(line)
        except json.JSONDecodeError:
            continue
        if a.get("id") in wanted_ids and a.get("doc_type") in DOC_TYPES and "parent_rights_notice" in a:
            got[a["id"]] = {k: a.get(k) for k in KEYS}
    return got


def build_prompt(batch):
    items = [{k: it[k] if k != "text" else it[k][:TEXT_LIMIT] for k in ("id", "link", "fname", "page", "text")} for it in batch]
    return (INSTRUCTIONS.read_text() + "\n\n---\nThe batch is below as JSON. Do not open files or use tools; judge only from the items.\n"
            "Reply with ONLY the JSON Lines (one object per item, same order, keys id, doc_type, parent_rights_notice, language, "
            "school_year, confidence, note). No other text, no code fences.\n\n" + json.dumps(items, ensure_ascii=False, indent=1))


def ask(prompt):
    claude = shutil.which("claude") or "claude"
    with tempfile.TemporaryDirectory() as cwd:  # empty folder: no project instructions leak into the reader
        r = subprocess.run([claude, "-p", "--settings", '{"disableAllHooks": true}', "--model", MODEL, "--tools", "", "--", prompt],
                           capture_output=True, text=True, cwd=cwd, timeout=900)
    if r.returncode != 0:
        raise RuntimeError(f"claude exited {r.returncode}: {r.stderr[-300:]}")
    return r.stdout


def main():
    sample = json.loads((HERE / "sample.json").read_text())
    inputs = {}
    for f in sorted(RIGOR.glob("inputs*.json")):
        inputs.update({it["id"]: it for it in json.loads(f.read_text())})
    todo = [inputs[it["id"]] for it in sample["items"] if it["id"] not in existing_answers()]
    print(f"{len(todo)} documents need a second reading")
    for start in range(0, len(todo), BATCH_SIZE):
        batch = todo[start:start + BATCH_SIZE]
        wanted = {b["id"] for b in batch}
        got = {}
        for attempt in (1, 2):
            missing = [b for b in batch if b["id"] not in got]
            if not missing:
                break
            try:
                got.update(parse_answers(ask(build_prompt(missing)), wanted))
            except (RuntimeError, subprocess.TimeoutExpired) as e:
                print(f"  batch {start // BATCH_SIZE} try {attempt} failed: {e}")
        name = next_answers_file()
        name.write_text("".join(json.dumps(got[b["id"]], ensure_ascii=False) + "\n" for b in batch if b["id"] in got))
        print(f"  batch {start // BATCH_SIZE}: {len(got)}/{len(batch)} read -> {name.name}")
    left = [it["id"] for it in sample["items"] if it["id"] not in existing_answers()]
    print(f"not read: {len(left)}")


if __name__ == "__main__":
    main()
