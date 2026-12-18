"""The "Not found online" gate: the verdict stands only when the crawl read the whole site and nothing that could be a copy was left unread."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "threshold"))
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "publish"))
import publish as p  # noqa: E402

CDS = "0100001" + "0000000"
DISTRICT = {"site_verified": True, "site_url": "https://alpha.example"}
CLEAN = {"recorded": True, "hit_cap": False, "unread_notice_pages": 0, "dropped_at_depth": 0, "thin_notice_pages": 0, "failed_notice_pages": 0, "unopened": []}


def notice(i, lang, year="2026-27", kind="annual-parent-rights", detected=True, skipped=False):
    n = {"id": i, "districtCds": CDS, "kind": kind, "languageClaimed": lang, "languageDetected": lang if detected else None, "schoolYear": year,
         "url": f"https://d.example/{i}.pdf", "format": "pdf", "foundVia": "district-page", "checkedAt": "2026-12-12T10:00:00-08:00", "pdf": None}
    if skipped:
        n["checkSkipped"] = "robots"
    return n


ENGLISH = [notice("en", "English")]


def verdict(language="Spanish", notices=ENGLISH, health=CLEAN, links=None):
    return p.make_finding(CDS, language, DISTRICT, notices, links or {}, health)


def test_clean_crawl_keeps_not_found_online():
    assert verdict()["verdict"] == "Not found online"


def test_no_health_file_means_no_gate_for_old_exports():
    assert verdict(health=None)["verdict"] == "Not found online"


def test_a_district_missing_from_the_health_file_is_cant_tell():
    f = verdict(health={})
    assert f["verdict"] == "Can't tell" and "no record" in f["reason"]


def test_page_limit_hit_is_cant_tell():
    f = verdict(health=dict(CLEAN, hit_cap=True))
    assert f["verdict"] == "Can't tell" and "page limit" in f["reason"]


def test_unread_translation_or_notice_page_is_cant_tell():
    for key in ("unread_notice_pages", "dropped_at_depth", "failed_notice_pages"):
        assert verdict(health=dict(CLEAN, **{key: 1}))["verdict"] == "Can't tell"


def test_thin_notice_page_is_cant_tell():
    assert verdict(health=dict(CLEAN, thin_notice_pages=1))["verdict"] == "Can't tell"


def test_unopened_file_with_no_language_label_blocks():
    h = dict(CLEAN, unopened=[{"linkText": "Parent Handbook 2026-27", "url": "u", "languages": [], "years": ["2026-27"], "why": "http 403"}])
    assert verdict(health=h)["verdict"] == "Can't tell"


def test_unopened_file_labeled_with_another_language_does_not_block():
    h = dict(CLEAN, unopened=[{"linkText": "Annual Notice Chinese", "url": "u", "languages": ["Chinese"], "years": [], "why": "x"}])
    assert verdict(health=h)["verdict"] == "Not found online"


def test_unopened_file_with_only_an_older_year_does_not_block():
    h = dict(CLEAN, unopened=[{"linkText": "Parent Handbook", "url": "u", "languages": [], "years": ["2021-22"], "why": "x"}])
    assert verdict(health=h)["verdict"] == "Not found online"


def test_unopened_athletics_handbook_does_not_block():
    h = dict(CLEAN, unopened=[{"linkText": "Athletics Handbook", "url": "u", "languages": [], "years": [], "why": "x"}])
    assert verdict(health=h)["verdict"] == "Not found online"


def test_robots_blocked_handbook_without_a_language_blocks():
    blocked = notice("hb", None, kind="handbook", detected=False, skipped=True)
    f = verdict(notices=ENGLISH + [blocked], links={"hb": {"text": "Download Handbook", "page": "https://d.example/p", "yearSource": "link-text"}})
    assert f["verdict"] == "Can't tell" and "robots.txt" in f["reason"]


def test_robots_blocked_file_in_english_does_not_block_a_spanish_verdict():
    blocked = notice("enb", "English", skipped=True, detected=False)
    assert verdict(notices=ENGLISH + [blocked])["verdict"] == "Not found online"


def test_robots_blocked_handbook_whose_link_names_both_languages_blocks_a_spanish_verdict():
    blocked = notice("hb", "English", kind="handbook", detected=False, skipped=True)
    f = verdict(notices=ENGLISH + [blocked], links={"hb": {"text": "STUDENT AND FAMILY HANDBOOK (ENGLISH & Spanish)", "page": "https://d.example/p", "yearSource": "link-text"}})
    assert f["verdict"] == "Can't tell" and "robots.txt" in f["reason"]


def test_arabic_script_mix_up_is_cant_tell():
    f = verdict(language="Arabic", notices=ENGLISH + [notice("ur", "Urdu")])
    assert f["verdict"] == "Can't tell" and "Urdu" in f["reason"]


def test_found_is_never_changed_by_the_gate():
    f = verdict(notices=ENGLISH + [notice("es", "Spanish")], health=dict(CLEAN, hit_cap=True))
    assert f["verdict"] == "Found"


def test_a_home_page_that_could_not_be_opened_is_cant_tell():
    f = verdict(health=dict(CLEAN, site_unreadable=True))
    assert f["verdict"] == "Can't tell" and "home page" in f["reason"]
