import json, glob
from . import ailabel
rows = [json.load(open(p)) for p in glob.glob("docs_cache/*.json")]
ailabel.label_all(rows, workers=8)
