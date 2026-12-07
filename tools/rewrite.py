# Rewords sentences the sites share word for word with the guides on wooter.com, so a site and its
# wooter.com guide state the same facts in different words. tools/rewrites.json maps each shared
# sentence to its replacement. Whole sentences only. Runs after corrections.py, over the fact sheet
# (data/products.json) and every site.
import glob, json, re

MAP = json.load(open("tools/rewrites.json"))
DATED = "2026-12-07"  # the day of the latest batch of rewrites
SPLIT = re.compile(r"(?<=[.!?])\s+")
SKIP = {"related", "calc", "domain", "cluster", "template", "query", "site_name", "title", "cta", "cta2", "generator",
        "name", "url", "sources", "verified", "open_questions"}


def fix(x, hit):
    if isinstance(x, dict):
        return {k: (v if k in SKIP else fix(v, hit)) for k, v in x.items()}
    if isinstance(x, list):
        return [fix(v, hit) for v in x]
    if isinstance(x, str):
        parts = SPLIT.split(x)
        if " ".join(parts) != x or not any(p in MAP for p in parts):
            return x
        hit.append(1)
        return " ".join(MAP.get(p, p) for p in parts)
    return x


n = 0
for f in ["data/products.json"] + sorted(glob.glob("sites/*.json")):
    hit = []
    out = fix(json.load(open(f)), hit)
    if hit:
        if f.startswith("sites/"):
            out["updated"] = max(out["updated"], DATED)
        open(f, "w").write(json.dumps(out, indent=2, ensure_ascii=False))
        n += len(hit)
print(n, "strings reworded")
