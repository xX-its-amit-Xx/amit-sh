"""Merge card sets from C:/Temp/personal-website/cards/*.json into src/cards/all.json; report closure.
Duplicate ids: the card with more sources wins. Run: python -P scripts/merge-cards.py"""
import json, re, glob, os, sys
SRC = r"C:\Temp\personal-website\cards"
sets = [f for f in glob.glob(os.path.join(SRC, "*.json"))]
cards = {}
for f in sorted(sets, key=lambda x: os.path.basename(x) == "upgrades.json"):
    for c in json.load(open(f, encoding="utf8")):
        o = cards.get(c["id"])
        if os.path.basename(f) == "upgrades.json" or o is None or len(c.get("sources", [])) > len(o.get("sources", [])):
            cards[c["id"]] = c
R = re.compile(r"\{\{([a-z0-9-]+)(?:\|[^}]*)?\}\}")
def walk(o):
    if isinstance(o, str): yield from R.findall(o)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k != "sources": yield from walk(v)
missing = {}; inbound = {k: 0 for k in cards}; dead = []
for c in cards.values():
    out = set(walk(c))
    for i in out:
        if i in cards: inbound[i] += 1
        else: missing[i] = missing.get(i, 0) + 1
    if not out and not c.get("bedrock"): dead.append(c["id"])
orph = [k for k, v in inbound.items() if v == 0]
print(f"cards={len(cards)} unresolved_terms={len(missing)} dead_ends={len(dead)} unreachable={len(orph)}")
print("unresolved:", sorted(missing)); print("dead:", dead); print("unreachable:", orph)
# drop unresolved links to plain text so the site never shows a broken term
def fix(o):
    if isinstance(o, str): o = o.replace("**", ""); return re.sub(r"\{\{([a-z0-9-]+)(?:\|([^}]*))?\}\}", lambda m: m.group(0) if m.group(1) in cards else (m.group(2) or m.group(1).replace("-", " ")), o)
    if isinstance(o, list): return [fix(v) for v in o]
    if isinstance(o, dict): return {k: (v if k == "sources" else fix(v)) for k, v in o.items()}
    return o
out = [fix(c) for c in cards.values()]
os.makedirs("src/cards", exist_ok=True)
json.dump(out, open("src/cards/all.json", "w", encoding="utf8"), ensure_ascii=False)
if os.path.exists("src/cards/_empty.json"): os.remove("src/cards/_empty.json")
