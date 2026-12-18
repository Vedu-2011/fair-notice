"""Second method, part 1: plain code rules, written for this check and separate from the crawler's classifier.

They read the same stored inputs the AI saw (link text, file name, page, first ~1,200 characters of text) and answer the
same three questions. Each rule may abstain (None) when it has nothing to go on. They share no code with
pipeline/crawl/fncrawl (no lingua, no keyword tables from there), but they look at similar signals, so they are a
cross-check, not an independent truth.
"""
import re
from collections import Counter

SCHOOL_YEAR = re.compile(r"(?<!\d)(20\d\d)\s*[-–—/_]\s*(?:20)?(\d\d)(?!\d)")
SHORT_YEAR = re.compile(r"(?<![\d.])(?:sy\s*)?(\d\d)\s*[-–—_]\s*(\d\d)(?![\d.])", re.I)


def _years(blob, allow_short=False):
    out = [f"{a}-{b}" for a, b in SCHOOL_YEAR.findall(blob) if (int(a) + 1) % 100 == int(b)]
    if allow_short:
        out += [f"20{a}-{b}" for a, b in SHORT_YEAR.findall(blob) if 18 <= int(a) <= 30 and (int(a) + 1) % 100 == int(b)]
    return out


def year_rule(item):
    """One school year in the link text or file name wins; else the only (or clearly most frequent) one in the text."""
    title = _years(f"{item['link']} {item['fname']}", allow_short=True)
    if len(set(title)) == 1:
        return title[0]
    body = Counter(_years(item["text"]))
    if not body:
        return None
    top = body.most_common(2)
    if len(top) == 1 or top[0][1] > top[1][1]:
        return top[0][0]
    return None


# Unicode scripts: one script is enough to name the language.
SCRIPTS = [("Khmer", r"[\u1780-\u17ff]"), ("Armenian", r"[\u0530-\u058f]"), ("Punjabi", r"[\u0a00-\u0a7f]"),
           ("Korean", r"[\uac00-\ud7af]"), ("Japanese", r"[\u3040-\u30ff]"), ("Chinese", r"[\u4e00-\u9fff]"),
           ("Russian", r"[\u0400-\u04ff]"), ("Thai", r"[\u0e00-\u0e7f]"), ("Hindi", r"[\u0900-\u097f]"),
           ("Lao", r"[\u0e80-\u0eff]"), ("Amharic", r"[\u1200-\u137f]")]
# Arabic script: Urdu and Farsi have letters Arabic lacks.
URDU, FARSI, ARABIC_SCRIPT = re.compile(r"[ےٹڈڑں]"), re.compile(r"[پچژگ]"), re.compile(r"[\u0600-\u06ff]")
# Latin script: very common short words, counted as whole words.
FUNCTION_WORDS = {
    "English": "the and of to in for is are your you with this that be will on or by school student students parent parents",
    "Spanish": "el la los las de del y en que para por con su sus es una un se al padres estudiantes escuela usted",
    "Vietnamese": "và của các cho học sinh trường phụ huynh được không trong với những là này",
    "Tagalog": "ang ng mga sa na at ay para ito mag magulang paaralan",
    "Portuguese": "não você são dos das uma seu seus pais escola",
    "Hmong": "thiab rau cov tsev kawm ntawv niam txiv menyuam",
}
WORDS = {lang: set(ws.split()) for lang, ws in FUNCTION_WORDS.items()}
NAMED = [("Spanish", r"\bspanish\b|espa[nñ]ol"), ("Chinese", r"\bchinese\b|mandarin|cantonese"), ("Vietnamese", r"vietnamese"),
         ("Korean", r"\bkorean\b"), ("Tagalog", r"tagalog|filipino"), ("Arabic", r"\barabic\b"), ("Farsi", r"farsi|persian"),
         ("Punjabi", r"punjabi"), ("Armenian", r"armenian"), ("Russian", r"russian"), ("Hmong", r"\bhmong\b"),
         ("Khmer", r"khmer|cambodian"), ("Japanese", r"japanese"), ("English", r"\benglish\b")]


def language_rule(item):
    text = item["text"]
    letters = len(re.findall(r"\w", text))
    if letters >= 60:
        for name, rx in SCRIPTS:
            if len(re.findall(rx, text)) >= 0.2 * letters:
                return name
        if len(ARABIC_SCRIPT.findall(text)) >= 0.2 * letters:
            return "Urdu" if URDU.search(text) else "Farsi" if FARSI.search(text) else "Arabic"
        words = re.findall(r"[^\W\d_]+", text.lower())
        hits = Counter({lang: sum(w in ws for w in words) for lang, ws in WORDS.items()})
        (best, n), (_, n2) = hits.most_common(2)
        if n >= 5 and n >= 2 * n2:
            return best
        return None
    # Little or no text: only a language spelled out in the link text or file name (one name, not two).
    blob = f"{item['link']} {item['fname']}".lower()
    named = [name for name, rx in NAMED if re.search(rx, blob)]
    return named[0] if len(named) == 1 else None


KIND_RULES = [
    ("uniform-complaint", r"uniform\s+complaint|quejas?\s+uniformes?|\bucp\b"),
    ("annual-parent-rights", r"annual\s+(parent(al)?\s+)?notif|annual\s+notice|parent(s'?|al)?\s+rights|notificaci[oó]n\s+anual|"
                             r"derechos\s+de\s+(los\s+)?padres|\b48980\b"),
    ("handbook", r"handbook|manual\s+(para|de)\s+(padres|estudiantes|familias)|parent\s+guide|student\s+guide|gu[ií]a\s+para\s+padres"),
]


def kind_rule(item):
    """First the title (link text + file name), then the first 600 characters of text. No match anywhere: abstain."""
    for blob in (f"{item['link']} {item['fname']}", item["text"][:600]):
        for kind, rx in KIND_RULES:
            if re.search(rx, blob, re.I):
                return kind
    return None
