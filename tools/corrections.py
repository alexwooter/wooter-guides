# Applies fact corrections made after the batch files were written, so a full rebuild keeps them.
# tools/facts_dec4.json maps each outdated sentence to the one that replaced it on 2026-12-04, when
# every competitor fact was re-read on that company's own site (Cliff Keen lead time, the All Sports
# small-order fee, Nike Team build-to-order timing). Whole strings only, so nothing else can match.
import glob, json

FIX = json.load(open("tools/facts_dec4.json"))
CHECKED = "2026-12-04"


def fix(x, hit):
    if isinstance(x, dict):
        return {k: fix(v, hit) for k, v in x.items()}
    if isinstance(x, list):
        return [fix(v, hit) for v in x]
    if isinstance(x, str) and x in FIX:
        hit.append(x)
        return FIX[x]
    return x


n = 0
for f in ["data/products.json"] + sorted(glob.glob("sites/*.json")):
    hit = []
    out = fix(json.load(open(f)), hit)
    if not hit:
        continue
    if f.startswith("sites/") and out["updated"] < CHECKED:
        out["updated"] = CHECKED
    open(f, "w").write(json.dumps(out, indent=2, ensure_ascii=False))
    n += len(hit)
print(n, "corrections applied")
