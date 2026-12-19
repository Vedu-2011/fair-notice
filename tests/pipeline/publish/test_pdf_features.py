"""pdf_features.py: small PDFs made on the fly, so no real notice is needed."""
import pytest

pikepdf = pytest.importorskip("pikepdf")
pytest.importorskip("pymupdf")

import pdf_features as pf  # noqa: E402


def _pdf(path, struct=None, role_map=None, marked=True, lang=None, title=None):
    """A one-page PDF. struct: list of (tag, extra dict) children placed straight under the tag tree root."""
    pdf = pikepdf.new()
    pdf.add_blank_page(page_size=(200, 200))
    if lang:
        pdf.Root.Lang = lang
    if title:
        pdf.docinfo["/Title"] = title
    if struct is not None:
        kids = []
        for tag, extra in struct:
            kids.append(pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name.StructElem, S=pikepdf.Name("/" + tag), **extra)))
        root = pikepdf.Dictionary(Type=pikepdf.Name.StructTreeRoot, K=pikepdf.Array(kids))
        if role_map:
            root.RoleMap = pikepdf.Dictionary({"/" + k: pikepdf.Name("/" + v) for k, v in role_map.items()})
        pdf.Root.StructTreeRoot = pdf.make_indirect(root)
    if marked:
        pdf.Root.MarkInfo = pikepdf.Dictionary(Marked=True)
    pdf.save(path)
    return path


def _walk(path):
    with pikepdf.open(path) as pdf:
        return pf.walk_structure(pdf)


def test_untagged_file_has_no_tree(tmp_path):
    assert _walk(_pdf(tmp_path / "a.pdf")) is None


def test_counts_standard_tags_and_alt(tmp_path):
    path = _pdf(tmp_path / "a.pdf", struct=[
        ("H1", {}), ("P", {}), ("P", {}), ("L", {}), ("Table", {}), ("TH", {}), ("Link", {}),
        ("Figure", {"Alt": pikepdf.String("A school bus")}), ("Figure", {}),
    ])
    tree = _walk(path)
    c = tree["counts"]
    assert (c["headings"], c["paragraphs"], c["lists"], c["tables"], c["tableHeaders"], c["links"]) == (1, 2, 1, 1, 1, 1)
    assert (tree["figures"], tree["figuresWithAlt"]) == (2, 1)


def test_actual_text_counts_as_alt_text(tmp_path):
    path = _pdf(tmp_path / "a.pdf", struct=[("Figure", {"ActualText": pikepdf.String("Logo")})])
    tree = _walk(path)
    assert (tree["figures"], tree["figuresWithAlt"]) == (1, 1)


def test_role_map_resolves_custom_names(tmp_path):
    path = _pdf(tmp_path / "a.pdf", struct=[("Heading", {}), ("Pic", {})], role_map={"Heading": "H2", "Pic": "Figure"})
    tree = _walk(path)
    assert tree["counts"]["headings"] == 1
    assert tree["figures"] == 1


def test_tag_tree_is_read_even_when_not_marked(tmp_path):
    path = _pdf(tmp_path / "a.pdf", struct=[("Figure", {})], marked=False)
    assert _walk(path)["figures"] == 1


@pytest.mark.parametrize("figures,with_alt,images,status", [
    (0, 0, 0, "no-pictures"),
    (0, 0, 3, "pictures-untagged"),
    (2, 2, 2, "all"),
    (2, 0, 2, "none"),
    (2, 1, 2, "some"),
])
def test_alt_status_words(figures, with_alt, images, status):
    assert pf.alt_status(True, figures, with_alt, images) == status


def test_loop_in_tag_tree_ends(tmp_path):
    pdf = pikepdf.new()
    pdf.add_blank_page()
    elem = pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name.StructElem, S=pikepdf.Name.P))
    elem.K = pikepdf.Array([elem])  # points at itself
    pdf.Root.StructTreeRoot = pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name.StructTreeRoot, K=elem))
    tree = pf.walk_structure(pdf)
    assert tree["counts"]["paragraphs"] == 1


def test_features_on_a_real_file(tmp_path):
    path = _pdf(tmp_path / "a.pdf", struct=[("P", {})], lang="en-US", title="Parent rights")
    rec = pf.features(path)
    assert rec["tagged"] is True and rec["langSet"] is True and rec["titleSet"] is True
    assert rec["alt"]["status"] == "no-pictures"
    assert rec["structure"]["paragraphs"] == 1


def test_broken_file_is_an_error_not_a_crash(tmp_path):
    bad = tmp_path / "bad.pdf"
    bad.write_bytes(b"not a pdf")
    assert "error" in pf.features(bad)


def _notice(tagged=True, **kw):
    return {"id": "n1", "pdf": {"tagged": tagged, "hasText": True, "langSet": True, "titleSet": False, "pages": 3}, **kw}


RECORD = {"tagged": True, "hasText": True, "langSet": True, "titleSet": False, "lang": "en", "textPagesPct": 100,
          "alt": {"status": "all", "figures": 1, "figuresWithAlt": 1, "images": 1},
          "structure": {"elements": 2, "headings": 0, "paragraphs": 1, "lists": 0, "tables": 0, "tableHeaders": 0, "links": 0},
          "pages": 3}


def test_attach_adds_features_when_basics_match():
    notices = [_notice()]
    assert pf.attach_features(notices, {"n1": RECORD}) == (1, 0)
    assert notices[0]["pdf"]["features"]["alt"]["status"] == "all"
    assert "pages" not in notices[0]["pdf"]["features"]


def test_attach_skips_when_basics_differ():
    notices = [_notice(tagged=False)]
    assert pf.attach_features(notices, {"n1": RECORD}) == (0, 1)
    assert "features" not in notices[0]["pdf"]


def test_attach_ignores_error_records_and_html_notices():
    notices = [_notice(), {"id": "n2", "pdf": None}]
    assert pf.attach_features(notices, {"n1": {"error": "cannot open"}, "n2": RECORD}) == (0, 0)


def test_unknown_image_count_is_not_reported_as_no_pictures(tmp_path, monkeypatch):
    path = _pdf(tmp_path / "a.pdf", struct=[("P", {})], lang="en")

    def boom(_):
        raise RuntimeError("cannot scan")

    monkeypatch.setattr(pf, "count_images", boom)
    rec = pf.features(path)
    assert rec["error"] == "image count"
    assert pf.publishable(rec) is None
