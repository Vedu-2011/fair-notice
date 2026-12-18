"""End to end on a tiny made-up district: the same crawl output counted with robots honored and not honored."""
import csv, hashlib, json
from fncrawl import export
from fncrawl.paths import ROOT

CDS = "9900001"
URL_OK = "https://d.example/files/Annual_Notice_2026-27.pdf"
URL_BLOCKED = "https://cdn.example/Annual_Notification_2026-27_Spanish.pdf"


def setup_district():
    (ROOT / "candidates").mkdir(exist_ok=True); (ROOT / "docs_cache").mkdir(exist_ok=True)
    with open(ROOT / "districts.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["cds", "name", "enrollment", "site_url", "site_verified"]); w.writeheader()
        w.writerow(dict(cds=CDS, name="Made-Up Unified", enrollment="5000", site_url="https://d.example", site_verified="yes"))
    cands = [dict(url=URL_OK, link_text="Annual Notice 2026-27", page_url="https://d.example/parents", notice_score=2, lang_hints=["en"], kind="pdf", found_via="district-page"),
             dict(url=URL_BLOCKED, link_text="Annual Notification 2026-27 Spanish", page_url="https://d.example/parents", notice_score=2, lang_hints=["es"], kind="pdf", found_via="district-page")]
    (ROOT / "candidates" / f"{CDS}.json").write_text(json.dumps(dict(cds=CDS, name="Made-Up Unified", pages_fetched=9, error="", candidates=cands)))
    base = dict(fetched=True, format="pdf", pages=8, kind="annual-parent-rights", school_year="2026-27", contains_notice=True, strong_hits=5, lang_hints=[],
                fetched_at="2026-12-12T10:00:00-08:00", pdf=dict(readable=True, pages=8, tagged=True, has_text=True, lang="en", title="x"))
    rows = [dict(base, url=URL_OK, lang_primary="en", languages=["en"], language_verdict="code-only", robots_override=False),
            dict(base, url=URL_BLOCKED, lang_primary="es", languages=["es"], language_verdict="code-only", robots_override=True, first_text="SECRET")]
    for r in rows:
        (ROOT / "docs_cache" / (hashlib.sha1(r["url"].encode()).hexdigest() + ".json")).write_text(json.dumps(r))


def by_url(b):
    return {n["url"]: n for n in b["notices"]}


def test_honor_mode_skips_files_robots_said_no_to_but_keeps_link_evidence():
    setup_district()
    b = by_url(export.build("honor", [CDS], {}))
    blocked = b[URL_BLOCKED]
    assert blocked["pdf"] is None and blocked["checkSkipped"] == "robots"
    assert blocked["languageDetected"] is None and blocked["languageClaimed"] == "Spanish" and blocked["schoolYear"] == "2026-27"
    assert b[URL_OK]["pdf"]["tagged"] is True and "checkSkipped" not in b[URL_OK]


def test_all_mode_reproduces_the_old_output():
    setup_district()
    b = by_url(export.build("all", [CDS], {}))
    assert b[URL_BLOCKED]["pdf"]["tagged"] is True and "checkSkipped" not in b[URL_BLOCKED] and b[URL_BLOCKED]["languageDetected"] == "Spanish"


def test_nothing_read_from_a_blocked_file_reaches_the_extra_file():
    setup_district()
    ex = {e["id"]: e for e in export.build("honor", [CDS], {})["extras"]}
    blocked = next(e for e in ex.values() if e["robotsSkipped"])
    assert blocked["localPdf"] is None and blocked["aiUsed"] is False


def test_a_file_robots_blocked_in_this_crawl_is_marked_skipped_for_publish_too():
    # robots_blocked (never fetched) must reach publish as robotsOverride, the flag publish reads to treat the file as "not opened"
    setup_district()
    p = ROOT / "docs_cache" / (hashlib.sha1(URL_BLOCKED.encode()).hexdigest() + ".json")
    r = json.loads(p.read_text()); r.update(robots_override=False, robots_blocked=True, fetched=False); p.write_text(json.dumps(r))
    blocked = next(e for e in export.build("honor", [CDS], {})["extras"] if e["robotsSkipped"])
    assert blocked["robotsOverride"] is True


def test_district_verdict_names_the_year_and_both_modes_count_found():
    setup_district()
    pd = export.build("honor", [CDS], {})["per_district"][CDS]
    assert pd["notice_verdict"] == "Found" and "2026-27" in pd["reason"]


def test_main_writes_side_by_side_coverage_and_never_the_old_files(monkeypatch, tmp_path):
    setup_district()
    monkeypatch.setenv("FN_OUT_DIR", str(tmp_path / "out"))
    assert export.main([CDS], "honor") == 2
    cov = (tmp_path / "out" / "coverage.md").read_text()
    assert "Honored (published)" in cov and "file not opened (robots) | 1 | 0" in cov
    rows = [json.loads(l) for l in (tmp_path / "out" / "notices.jsonl").read_text().splitlines()]
    assert sum(1 for r in rows if r.get("checkSkipped")) == 1
    assert not (ROOT / "notices.jsonl").exists()


def test_default_output_folder_is_out_honor(monkeypatch):
    monkeypatch.delenv("FN_OUT_DIR", raising=False)
    assert export.out_dir("honor") == ROOT / "out-honor"


def test_ai_change_names_the_fields_the_ai_changed(monkeypatch):
    """ai_change re-reads the cached document with no AI label and lists what differs (job 480)."""
    code_alone = dict(url="u", kind="annual-parent-rights", school_year=None, lang_primary="es")
    monkeypatch.setattr(export, "doc_row", lambda url, labels, mode, c: dict(code_alone))
    with_ai = dict(code_alone, ai={"school_year": "2026-27"}, school_year="2026-27", language_verdict="agree")
    assert export.ai_change(with_ai, {}, "honor") == (["schoolYear"], dict(kind="annual-parent-rights", schoolYear=None, languageDetected="Spanish"))
    vetoed = dict(code_alone, ai={"language": "English"}, language_verdict="Can't tell")
    assert export.ai_change(vetoed, {}, "honor")[0] == ["language"]
    assert export.ai_change(dict(code_alone), {}, "honor") == ([], None)   # no AI label at all
    monkeypatch.setattr(export, "doc_row", lambda url, labels, mode, c: dict(code_alone, kind="other"))
    promoted = dict(code_alone, ai={"kind": "handbook"}, kind="handbook")
    assert export.ai_change(promoted, {}, "honor") == (["kind"], None)   # code alone would not list it
