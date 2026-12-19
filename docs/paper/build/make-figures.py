"""Figures for docs/paper/fair-notice-preprint.md, built only from the published files in public-data/live/.
Run from the repo root:  python3 docs/paper/build/make-figures.py
Writes docs/paper/figures/fig1-verdicts-by-language.png, fig2-students-by-language.png and figures/figure-data.json
(the numbers behind both figures). Needs matplotlib. No network, no randomness."""
import json, collections, pathlib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

D = pathlib.Path("public-data/live")
OUT = pathlib.Path("docs/paper/figures"); OUT.mkdir(parents=True, exist_ok=True)
fin = json.load(open(D / "findings.json"))
need = json.load(open(D / "language-needs.json"))
verdict = {(f["districtCds"], f["language"]): f["verdict"] for f in fin}
ORDER = ["Found", "Not found online", "Can't tell"]
COLOR = {"Found": "#0072B2", "Not found online": "#D55E00", "Can't tell": "#B8B8B8"}   # blue / orange / gray: safe for common color blindness
TEXT = {"Found": "white", "Not found online": "white", "Can't tell": "black"}
GROUP_MIN = 8      # languages with fewer pairs than this are pooled, so every bar has enough pairs to read

pairs_by_lang = collections.Counter(f["language"] for f in fin)
def group(lang):
    if lang in ("Spanish", "Chinese", "Vietnamese"): return lang
    return "21 other languages" if pairs_by_lang[lang] < GROUP_MIN else lang
GROUPS = ["Spanish", "Chinese", "Vietnamese", "21 other languages"]
assert all(group(l) in GROUPS for l in pairs_by_lang), "a language has 8+ pairs but no bar"

# --- Figure 1: share of district-language pairs by verdict
pairs = collections.defaultdict(collections.Counter)
for f in fin:
    pairs[group(f["language"])][f["verdict"]] += 1
    pairs["All 803 pairs"][f["verdict"]] += 1
# --- Figure 2: share of students (English learners + fluent former learners who speak the language, at schools at or above 15%)
students = collections.defaultdict(collections.Counter)
for n in need:
    if not n["meetsThreshold"]: continue
    v = verdict[(n["districtCds"], n["language"])]
    s = n["el"] + n["fep"]
    students[group(n["language"])][v] += s
    students["All languages"][v] += s

def draw(data, labels, title, unit, fname, alt_note):
    fig, ax = plt.subplots(figsize=(10, 4.2), dpi=200)
    ys = list(range(len(labels)))[::-1]
    for y, lab in zip(ys, labels):
        tot = sum(data[lab].values()); left = 0
        for v in ORDER:
            share = 100 * data[lab][v] / tot
            ax.barh(y, share, left=left, color=COLOR[v], height=0.62, label=v if y == ys[0] else None)
            if share >= 6:
                ax.text(left + share / 2, y, f"{share:.0f}%", ha="center", va="center", color=TEXT[v], fontsize=10, fontweight="bold")
            left += share
        ax.text(101.5, y, f"{tot:,} {unit}\n{100 * data[lab]['Not found online'] / tot:.1f}% not found online", va="center", ha="left", fontsize=9)
    ax.set_yticks(ys); ax.set_yticklabels(labels, fontsize=10.5)
    ax.set_xlim(0, 100); ax.set_xticks([0, 25, 50, 75, 100]); ax.set_xticklabels([f"{t}%" for t in (0, 25, 50, 75, 100)], fontsize=9.5)
    for side in ("top", "right", "left"): ax.spines[side].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.set_title(title, loc="left", fontsize=12, fontweight="bold", pad=24)
    ax.legend(ncol=3, loc="lower left", bbox_to_anchor=(0, 1.0), frameon=False, fontsize=10, handlelength=1.2)
    fig.text(0.01, 0.01, alt_note, fontsize=8, color="#444444", ha="left", va="bottom")
    fig.subplots_adjust(left=0.2, right=0.74, top=0.82, bottom=0.2)
    fig.savefig(OUT / fname); plt.close(fig)

draw(pairs, ["All 803 pairs"] + GROUPS, "Verdict for each district-language pair, by language", "pairs", "fig1-verdicts-by-language.png",
     "Source: public-data/live/findings.json. Spanish, Chinese and Vietnamese are shown alone; the other 21 languages are pooled.")
draw(students, ["All languages"] + GROUPS, "Students in each verdict, by language spoken", "students", "fig2-students-by-language.png",
     "Source: public-data/live/language-needs.json and findings.json. Students = English learners + fluent former learners who speak the language, at schools at or above 15%.")
json.dump({"pairs": {k: dict(v) for k, v in pairs.items()}, "students": {k: dict(v) for k, v in students.items()}},
          open(OUT / "figure-data.json", "w"), indent=1)
for name, d in (("pairs", pairs), ("students", students)):
    for k, v in d.items():
        t = sum(v.values()); print(name, k, t, {x: f"{100*v[x]/t:.1f}%" for x in ORDER})
