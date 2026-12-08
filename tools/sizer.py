"""Adds the size finder to the two size chart sites. It reads the same numbers as the tables on the page."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATED = "2026-12-08"

def table(site, start):
    return next(s["table"] for s in site["sections"] if s["h"].startswith(start))

def span(cell):
    lo, hi = cell.split(" to ")
    return float(lo), float(hi)

def run():
    # Adults: the chest column of the example chart.
    p = os.path.join(ROOT, "sites", "jerseysizechart.com.json"); s = json.load(open(p))
    sizes = [[r[0], *span(r[1])] for r in table(s, "Example")["rows"]]
    s["sizer"] = {
        "label": "Jersey size finder", "button": "Find the size",
        "how": "The finder matches the number to the example chart below. Between two sizes it picks the larger one, and it goes up one size when a layer is worn underneath.",
        "fields": [{
            "id": "chest", "label": "Chest, in inches", "min": 20, "max": 70, "step": 0.5, "unit": "inches", "sizes": sizes,
            "one": "{a}. The chart lists {a} at {lo} to {hi} inches.",
            "two": "Between {a} and {b}. Take {b} for room to move.",
            "below": "Smaller than Adult S on this chart. Try an adult extra small or a youth size.",
            "above": "Larger than Adult XL on this chart. Wooter lists men's sizes up to M7XL on most jerseys, so use the size guide on the product.",
        }],
        "bump": {"label": "A compression shirt or other layer goes underneath", "text": "With a layer underneath, go up to {b}.", "top": "With a layer underneath, go up one size. Use the size guide on the product for sizes past Adult XL."},
    }
    line = "For a quick answer, type a chest measurement into the size finder below."
    if line not in s["verdict"]:
        s["verdict"].append(line)
    s["updated"] = max(s["updated"], DATED)
    json.dump(s, open(p, "w"), indent=2, ensure_ascii=False)

    # Youth: the age guide, and the flat chest width of a jersey that already fits.
    p = os.path.join(ROOT, "sites", "youthjerseysizechart.com.json"); s = json.load(open(p))
    full = {"YXS": "Youth XS", "YS": "Youth S", "YM": "Youth M", "YL": "Youth L", "YXL": "Youth XL"}
    ages = [[full[r[0]], *span(r[1])] for r in table(s, "Rough")["rows"]]
    flat = [[r[0], *span(r[1])] for r in table(s, "Example")["rows"]]
    s["sizer"] = {
        "label": "Youth jersey size finder", "button": "Find the size",
        "how": "The finder reads the two tables below. Age gives a rough size. The width of a jersey that already fits, laid flat and measured across the chest, gives a closer one. Between two sizes it picks the larger.",
        "fields": [
            {"id": "age", "label": "Age", "min": 2, "max": 18, "step": 1, "unit": "years", "sizes": ages,
             "one": "By age: {a}, which usually fits ages {lo} to {hi}.",
             "two": "By age: {a} or {b}. Take {b} for a long season or a child who is growing fast.",
             "below": "By age: younger than this chart. Look for toddler sizes on the product.",
             "above": "By age: likely an adult size. Start at Adult S and measure the chest."},
            {"id": "flat", "label": "Chest of a jersey that fits, laid flat, in inches", "min": 8, "max": 30, "step": 0.25, "unit": "inches", "sizes": flat,
             "one": "By measurement: {a}. The chart lists {a} at {lo} to {hi} inches across.",
             "two": "By measurement: between {a} and {b}. Take {b}.",
             "below": "By measurement: smaller than Youth XS on this chart.",
             "above": "By measurement: wider than Youth XL on this chart. Try Adult S."},
        ],
    }
    line = "The size finder below turns an age or a measurement into a size."
    if line not in s["verdict"]:
        s["verdict"].append(line)
    s["updated"] = max(s["updated"], DATED)
    json.dump(s, open(p, "w"), indent=2, ensure_ascii=False)

if __name__ == "__main__":
    run(); print("size finder set on 2 sites")
