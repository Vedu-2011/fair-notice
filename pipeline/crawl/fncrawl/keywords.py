"""Keyword scoring for links. Scores are additive; a link is FOLLOWED if page_score>0 and a DOC CANDIDATE if doc_score>0."""
import re

# strong signals for the annual notice itself
NOTICE = [r"annual\s+(?:parent\s+)?(?:notification|notice)s?", r"annual\s+(?:parent|student)\s+rights", r"parents?['’]?\s*rights",
          r"parent(?:s)?\s*(?:and|&|/|-)?\s*student\s+handbook", r"parent(?:/|-|\s)?(?:student|guardian)\s+(?:handbook|notif)",
          r"student\s+(?:and|&)\s+parent\s+handbook", r"family\s+handbook", r"student\s*(?:and|&)?\s*family\s+handbook", r"district\s+handbook",
          r"parent\s+handbook", r"student\s+handbook", r"48980", r"48982", r"48985", r"uniform\s+complaint", r"notification\s+of\s+(?:parent|student)",
          r"annual\s+notif", r"notice\s+of\s+(?:parent|student)\s+rights", r"rights\s+and\s+responsibilities",
          r"derechos\s+de\s+(?:los\s+)?padres", r"notificaci[oó]n(?:es)?\s+anual", r"manual\s+(?:(?:para|de)\s+)?(?:los\s+|las\s+)?(?:padres|familia|estudiante)", r"gu[ií]a\s+(?:para|de)\s+(?:los\s+)?(?:padres|familias)",
          r"handbook", r"manual\s+del\s+estudiante", r"notificaciones\s+anuales",
          r"derechos\s+y\s+responsabilidades", r"aviso\s+anual", r"parent\s+notifications?", r"notificaciones\s+(?:a|para)\s+(?:los\s+)?padres",
          r"first[\s-]day\s+packet", r"anual\s+para\s+padres"]
# navigation pages that likely lead there
NAV = [r"parents?", r"famil(?:y|ies)", r"families", r"students?\s*(?:&|and)?\s*famil", r"student\s+services", r"departments?", r"forms?", r"resources?",
       r"policies|policy", r"notices?", r"notifications?", r"publications?", r"registration|enrol", r"about", r"programs?", r"translat", r"language",
       r"back\s+to\s+school", r"school\s+year", r"padres|familias", r"informaci[oó]n", r"documents?", r"board", r"compliance", r"uniform\s+complaint",
       r"title\s+ix", r"civil\s+rights", r"educational\s+services", r"pupil", r"attendance", r"child\s+welfare"]
LANG_WORDS = {
    "en": r"english|ingl[eé]s|\beng\b|\ben\b",
    "es": r"spanish|espa[nñ]ol|\bspa\b|\bsp\b|\bes\b", "zh": r"chinese|mandarin|cantonese|\bchi\b|\bzh\b|中文|简体|繁體|繁体|chino|\bcn\b|\bsimplified\b|\btraditional\b",
    "vi": r"vietnamese|ti[eế]ng\s*vi[eệ]t|\bviet\b|\bvn\b|\bvie\b", "ko": r"korean|\bkor\b|한국|\bko\b|coreano", "tl": r"tagalog|filipino|pilipino|\btgl\b|\bfil\b",
    "hmn": r"hmong|hmoob", "pa": r"punjabi|panjabi|ਪੰਜਾਬੀ|\bpun\b|\bpan\b", "hy": r"armenian|հայերեն|\barm\b|armenio", "ar": r"arabic|العربية|\bara\b|\bar\b|árabe",
    "ru": r"russian|русский|\brus\b|\bru\b|ruso", "fa": r"farsi|persian|\bfas\b|\bper\b|فارسی", "ja": r"japanese|日本語|\bjpn\b|\bja\b|japon[eé]s",
    "km": r"khmer|cambodian|ភាសាខ្មែរ|\bkhm\b", "th": r"thai|ไทย", "hi": r"hindi", "ur": r"urdu", "pt": r"portuguese|portugu[eê]s", "mix": r"mixteco|mixtec",
    "lo": r"lao\b", "so": r"somali", "ps": r"pashto", "am": r"amharic", "tr": r"tigrinya", "bg": r"bengali",
}
LANG_RE = {k: re.compile(v, re.I) for k, v in LANG_WORDS.items()}
NOTICE_RE = re.compile("|".join(NOTICE), re.I)
NAV_RE = re.compile("|".join(NAV), re.I)
YEAR_RE = re.compile(r"(?<![\d.])(?:20)?(\d{2})\s*[-–—/]\s*(?:20)?(\d{2})(?![\d])")
BAD_RE = re.compile(r"(?:mailto:|tel:|javascript:|facebook\.com|twitter\.com|instagram\.com|youtube\.com|linkedin\.com|\.(?:jpg|jpeg|png|gif|svg|webp|mp4|zip|css|js|ico)(?:\?|$))", re.I)
DOC_HOSTS = ("drive.google.com", "docs.google.com", "flippingbook.com", "heyzine.com", "issuu.com", "edl.io", "finalsite.net", "parentsquare.com",
             "campussuite", "cloudfront.net", "smartsites", "scschoolfiles", "amazonaws.com", "boardpolicyonline", "boarddocs", "calameo.com", "yumpu.com",
             "dropbox.com", "sharepoint.com", "onedrive", "blob.core.windows.net", "azureedge", "thrillshare", "cmsmedia", "blackboard", "schoolwires",
             "ca01.edlio", "finalsite", "smore.com", "canva.com", "fliphtml5", "anyflip", "lucidpress", "view.officeapps")

def languages_in(text: str) -> list[str]:
    text = squash(text)
    return [k for k, rx in LANG_RE.items() if rx.search(text)]

def years_in(text: str) -> list[str]:
    """School years in link text / file names. Handles 2026-27, 2026-2027, 26-27, 26/27."""
    out = []
    for a, b in YEAR_RE.findall(text or ""):
        if int(b) == (int(a) + 1) % 100 and 18 <= int(a) <= 27: out.append(f"20{a}-{b}")
    return list(dict.fromkeys(out))

def is_doc_url(url: str) -> bool:
    u = url.lower()
    return bool(re.search(r"\.(pdf|docx?)(\?|#|$)", u) or any(h in u for h in DOC_HOSTS)
                or "/fs/resource-manager/view/" in u or "/media/" in u and "/handbook" in u or "/cms/lib/" in u or "/documents/" in u or "/download" in u)

def squash(s: str) -> str:
    """Make URLs match the phrase regexes: 'annual-notification_of%20parents' -> 'annual notification of parents'."""
    from urllib.parse import unquote
    return re.sub(r"[-_/.+]+|%20", " ", unquote(s or ""))

def link_scores(text: str, url: str):
    t = squash(f"{text} {url}")
    notice = len(NOTICE_RE.findall(t))
    nav = 1 if NAV_RE.search(t) else 0
    return notice, nav
