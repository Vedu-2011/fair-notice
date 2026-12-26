"""Write the 20-row table for RESULT.md from score.json, so no verdict is typed by hand. Prints markdown."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
OLIVE = "https://www.olivegrovecharter.org/wp-content/uploads/2026/04/OGCS-Inc.-Student-Parent-Handbook-and-Annual-Notices-4-16-2026.pdf"
IRVINE = "https://iusd.org/about/departments/education-services/student-support-services/student-services/annual-notification"
LACOE = "https://www.lacoe.edu/education/lacoe-schools"
POSTED = {  # what the checkers' notes in answers/ say is posted, and the page
    "R01": ("English only: 2026-27 notice and 2025-26 handbook", "https://www.orchardsd.org/page/parents"),
    "R02": ("English only: 2026-27 handbook with the notices", OLIVE),
    "R06": ("**Posted, 2026-27**, inside two schools' Spanish handbooks", "https://cedarcreek.saugususd.org/"),
    "R16": ("English only: 2025-26 handbook. The page also says \"Parent/Student Handbook - SPAN\", with no link behind the words. **Weaker:** one unlabeled handbook PDF is blocked by robots.txt", "https://www.chowchillahigh.org/apps/pages/index.jsp?uREC_ID=1052943&type=d&pREC_ID=1350168"),
    "R20": ("English only: 2026-27 notice", "https://dunhamsd.org/aboutus-des/document-repository/"),
    "R23": ("English only: 2025-26 notice", "https://www.alpinestudents.org/District/62-Untitled.html"),
    "R25": ("English and Spanish only: 2026-27 notice", "https://www.brssd.org/annual-notification"),
    "R29": ("The Spanish copy is from 2023-24. The 2026-27 notice is in English", "https://www.el-tejon.k12.ca.us/education-services"),
    "R32": ("Same website and handbook as R02", OLIVE),
    "R33": ("English only: 2026-27 handbook", "https://docs.google.com/document/d/1dQWGWnyx0oaWZHalHcGKxFo3R1qcNRLD0w02UymvE54/edit?usp=sharing"),
    "R37": ("English only: 2026-27 notice. **Weaker:** most school sites were not opened", IRVINE),
    "R40": ("Same page as R37, English only. **Weaker:** most school sites were not opened", IRVINE),
    "R42": ("English only: 2025-26 handbook. **Weaker:** the 2026-27 one is on a site robots.txt blocks, so nobody read inside it", "https://santacruzcoe.org/wp-content/uploads/2026/01/2025-2026-Alternative-Education-Family-and-Student-Handbook.pdf"),
    "R43": ("English only: 2026-27 notice", "https://www.bofg.org/student-parents/"),
    "R46": ("English (2026-27) and Spanish (2025-26) only", LACOE),
    "R47": ("**Posted, 2025-26.** The 2026-27 one is in English only", LACOE),
    "R49": ("English and Spanish only: 2026-27 notice on Google Drive. **Weaker:** only the first pages of each could be read", "https://www.acoe.org/58772_3"),
    "R50": ("Same website and handbook as R02", OLIVE),
    "R57": ("English only: 2025-26 handbook. The newest Spanish one is from 2022-23", "https://home.woodvilleschools.org/uploads/1/1/2/5/11259260/student_handbook_25-26_edition-updated.pdf"),
    "R60": ("English only: 2025-26 handbook. It names an \"Annual Notification Guide\" that neither checker found", "https://www.navigatorschools.org/compliance"),
}


def row(r):
    what, link = POSTED[r["pair"]]
    chat = r["chat"]
    if chat != "can't tell":
        chat = f"says {chat} ({'right' if (chat == 'posted') == (r['final'] == 'YES') else 'wrong'})"
    ours = {"YES": "**WRONG**", "NO": "right"}[r["final"]]
    return f"| {r['pair']} | {r['district'].replace('SBE - ', '')} | {r['language']} | {ours} | {what} | [open]({link}) | {chat} |"


rows = [row(r) for r in json.loads((HERE / "score.json").read_text()) if r["fairNotice"] == "Not found online"]
assert len(rows) == len(POSTED) == 20
print("| Pair | District | Language | Fair Notice is | What is posted | Page | Chatbot |\n|---|---|---|---|---|---|---|")
print("\n".join(rows))
