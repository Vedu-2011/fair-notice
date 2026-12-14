from fncrawl.langid import lang_shares, primary_and_all
from fncrawl.pick import clean_row

EN = ("Parents and guardians have the right to review the curriculum used in classrooms. Each school district must send this annual notice "
      "to every family at the start of the school year and explain how to file a complaint about any school program.")
ES = ("Los padres y tutores tienen derecho a revisar el plan de estudios que se usa en las aulas. Cada distrito escolar debe enviar este aviso "
      "anual a todas las familias al comenzar el año escolar y explicar cómo presentar una queja sobre cualquier programa escolar.")


def test_english_text_is_english():
    primary, langs = primary_and_all(lang_shares(EN))
    assert primary == "en" and langs == ["en"]


def test_spanish_text_is_spanish_not_portuguese():
    primary, _ = primary_and_all(lang_shares(ES))
    assert primary == "es"


def test_bilingual_text_lists_both():
    _, langs = primary_and_all(lang_shares(EN + " " + ES))
    assert {"en", "es"} <= set(langs)


def test_too_short_text_gives_no_language():
    assert lang_shares("hola") == {}
    assert primary_and_all({}) == (None, [])


def test_chinese_script_is_found_even_when_a_small_part_of_the_text():
    shares = lang_shares(EN * 3 + " 家长和监护人有权审查课程。 " * 2)
    assert "zh" in primary_and_all(shares)[1]


def test_noisy_rare_language_is_dropped_unless_named_or_big():
    row = dict(url="https://d.example/handbook.pdf", kind="handbook", format="pdf", pages=50, contains_notice=True, languages=["en", "so"], lang_primary="en",
               lang_shares={"en": 0.8, "so": 0.2}, lang_hints=[], link_text="Student Handbook", first_text="Student handbook")
    assert clean_row(row)["languages"] == ["en"]


def test_rare_language_named_in_the_link_is_kept():
    row = dict(url="https://d.example/handbook_somali.pdf", kind="handbook", format="pdf", pages=50, contains_notice=True, languages=["en", "so"], lang_primary="en",
               lang_shares={"en": 0.8, "so": 0.2}, lang_hints=["so"], link_text="Somali", first_text="Student handbook")
    assert clean_row(row)["languages"] == ["en", "so"]


def test_staff_handbook_is_not_a_family_document():
    row = dict(url="https://d.example/staff.pdf", kind="handbook", format="pdf", pages=50, contains_notice=False, languages=["en"], lang_primary="en",
               lang_shares={"en": 1.0}, lang_hints=[], link_text="Substitute Teacher Handbook", first_text="Substitute handbook for employees")
    assert clean_row(row)["kind"] == "other"
