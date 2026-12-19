"""How the publish step folds CDE's separate Chinese codes (Mandarin, Cantonese, other Chinese) into one written language.

The engine decides 15% per CDE code; publish.merge_pairs only adds pairs that each already qualified. These tests pin that."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "publish"))
import publish as p  # noqa: E402


def pair(code, label, el, fep, enrollment=100, unknown=False, lc="17"):
    return {"school": "S", "district": "D", "cds_code": code, "lc": lc, "language": label, "el": el, "fep": fep,
            "enrollment": enrollment, "percent": "0", "count_unknown": unknown, "charter": False, "tiny_enrollment": False}


C1, C2 = "01000011000001", "01000011000002"


def test_mandarin_and_cantonese_at_one_school_become_one_chinese_row_with_summed_counts():
    rows = p.merge_pairs([pair(C1, "Mandarin (Putonghua)", 10, 6, lc="17"), pair(C1, "Cantonese", 12, 4, lc="18")])
    assert len(rows) == 1
    assert (rows[0]["language"], rows[0]["el"], rows[0]["fep"], rows[0]["percent"]) == ("Chinese", 22, 10, "32.0000")


def test_other_chinese_label_joins_the_same_row():
    rows = p.merge_pairs([pair(C1, "Chinese (Other Chinese languages)", 20, 0), pair(C1, "Cantonese", 15, 0)])
    assert [(r["language"], r["el"]) for r in rows] == [("Chinese", 35)]


def test_two_schools_stay_two_rows():
    rows = p.merge_pairs([pair(C1, "Cantonese", 20, 0), pair(C2, "Cantonese", 20, 0)])
    assert [r["cds_code"] for r in rows] == [C1, C2]


def test_chinese_and_spanish_do_not_merge():
    rows = p.merge_pairs([pair(C1, "Cantonese", 20, 0), pair(C1, "Spanish; Castilian", 30, 0, lc="01")])
    assert sorted(r["language"] for r in rows) == ["Chinese", "Spanish"]


def test_hidden_count_pair_is_dropped_not_merged():
    rows = p.merge_pairs([pair(C1, "Cantonese", "", 20, unknown=True), pair(C1, "Mandarin", 20, 0)])
    assert [(r["language"], r["el"]) for r in rows] == [("Chinese", 20)]


def test_folded_percent_never_exceeds_100():
    rows = p.merge_pairs([pair(C1, "Mandarin", 40, 10), pair(C1, "Cantonese", 40, 10)])
    assert float(rows[0]["percent"]) <= 100


def test_input_pairs_are_not_changed():
    a, b = pair(C1, "Mandarin", 10, 6), pair(C1, "Cantonese", 12, 4)
    p.merge_pairs([a, b])
    assert (a["el"], a["language"]) == (10, "Mandarin")


def test_output_order_is_sorted_and_stable():
    rows = p.merge_pairs([pair(C2, "Cantonese", 20, 0), pair(C1, "Spanish; Castilian", 20, 0), pair(C1, "Cantonese", 20, 0)])
    assert [(r["cds_code"], r["language"]) for r in rows] == [(C1, "Chinese"), (C1, "Spanish"), (C2, "Chinese")]


def test_written_name_table_covers_the_chinese_labels_cde_uses():
    for label in ("Mandarin (Putonghua)", "Cantonese", "Chinese (Other Chinese languages)"):
        assert p.written(label) == "Chinese"
    assert p.written("  Spanish; Castilian ") == "Spanish"
    assert p.written("Hmong; Mong") == "Hmong"
    assert p.written("Some New Language") == "Some New Language"
