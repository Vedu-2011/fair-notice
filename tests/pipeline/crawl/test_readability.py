from fncrawl.readability import measure_text, long_sentence_pct, clean

EASY = "The cat sat on the mat. It was a warm day. " * 40
HARD = ("Notwithstanding the aforementioned provisions, the administration of the district shall, in accordance with applicable "
        "statutory requirements and subject to the conditions enumerated herein, provide written notification to parents and guardians. ") * 12

def test_english_easy_is_low_grade():
    r = measure_text(EASY, 2, "English")
    assert r["fkGrade"] is not None and r["fkGrade"] < 3
    assert r["longSentencePct"] == 0 and r["words"] > 100

def test_english_hard_is_high_grade_and_long_sentences():
    r = measure_text(HARD, 5, "English")
    assert r["fkGrade"] > 12 and r["longSentencePct"] == 100

def test_spanish_gets_fernandez_huerta_not_grade():
    r = measure_text("El gato se sentó en la alfombra. Estaba muy contento hoy. " * 30, 1, "Spanish")
    assert r["fkGrade"] is None and r["fhScore"] is not None

def test_other_language_pages_and_words_only():
    r = measure_text("word " * 300, 3, "Vietnamese")
    assert (r["pages"], r["words"]) == (3, 300) and r["fkGrade"] is None and r["longSentencePct"] is None

def test_scan_has_reason():
    r = measure_text("", 12, "English")
    assert r["words"] == 0 and r["fkGrade"] is None and "no text layer" in r["method"]

def test_spanish_setting_does_not_leak_into_english():
    measure_text("El gato se sentó en la alfombra. " * 30, 1, "Spanish")
    assert measure_text(EASY, 1, "English")["fkGrade"] < 3

def test_clean_joins_hyphenated_lines():
    assert clean("parent-\nal rights") == "parental rights"
