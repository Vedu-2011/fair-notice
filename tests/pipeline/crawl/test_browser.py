import json
from fncrawl import browser
from fncrawl.paths import ROOT

FOLDER = "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz012345"


def test_drive_files_keep_the_folder_trail_year_and_language():
    entries = [dict(id="F" * 28, name="Handbook 26-27 / Spanish annual notice.pdf", folder=False)]
    c = browser.drive_candidates(FOLDER, entries)[0]
    assert c["url"] == "https://drive.google.com/file/d/" + "F" * 28 + "/view"
    assert c["lang_hints"] == ["es"] and c["year_hints"] == ["2026-27"] and c["page_url"] == FOLDER and c["rendered"] is True


def test_drive_folder_regex_reads_the_id_from_the_odd_link_shapes():
    for u in (FOLDER, FOLDER + "?usp=sharing", "https://drive.google.com/drive/u/2/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz012345"):
        assert browser.DRIVE_FOLDER.search(u).group(1) == "1AbCdEfGhIjKlMnOpQrStUvWxYz012345"


def test_merge_adds_candidates_once_and_keeps_the_original(monkeypatch):
    (ROOT / "candidates").mkdir(exist_ok=True); browser.OUT_B.mkdir(exist_ok=True)
    cds = "9900002"
    old = dict(cds=cds, pages_fetched=1, error="http 403", candidates=[dict(url="https://d.example/a.pdf")])
    (ROOT / "candidates" / f"{cds}.json").write_text(json.dumps(old))
    new = dict(cds=cds, pages_fetched=7, error="", candidates=[dict(url="https://d.example/a.pdf"), dict(url="https://d.example/b.pdf")])
    (browser.OUT_B / f"{cds}.json").write_text(json.dumps(new))
    browser.merge(); browser.merge()      # a second merge must give the same file
    merged = json.loads((ROOT / "candidates" / f"{cds}.json").read_text())
    assert [c["url"] for c in merged["candidates"]] == ["https://d.example/a.pdf", "https://d.example/b.pdf"]
    assert merged["pages_fetched"] == 8 and merged["error"] == "" and merged["candidates"][1]["rendered"] is True
    assert json.loads((browser.BACKUP / f"{cds}.json").read_text()) == old
