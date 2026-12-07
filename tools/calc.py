# Gives every buying and design-tool site a price section: which Wooter products it prices
# (keys of data/prices.json, the first one leads), the roster size used in the worked example,
# and the section heading. Info pages (template "field") are left alone.
# Re-run after adding a site or a product: python3 tools/calc.py
import glob, json, re

DATA = json.load(open("data/prices.json"))
PRICES = DATA["products"]

JERSEY_FIRST = {
    "baseball": ["baseballjersey", "baseballpkg"],
    "basketball": ["bballjersey", "revbball", "bballpkg"],
    "softball": ["softballjersey", "softballpkg"],
    "flag": ["flagjersey", "flagpkg"],
    "football": ["football", "fbpractice"],
    "soccer": ["soccerjersey"],
    "volleyball": ["volleyjersey"],
    "wrestling": ["singlet"],
    "cheer": ["cheerpkg"],
    "varsity": ["varsity"],
}
UNIFORM_FIRST = {
    "baseball": ["baseballpkg", "baseballjersey"],
    "basketball": ["bballpkg", "bballjersey", "revbball"],
    "softball": ["softballpkg", "softballjersey"],
    "flag": ["flagpkg", "flagjersey", "sevenpkg"],
}
GENERAL = ["bballjersey", "soccerjersey", "baseballjersey", "football", "volleyjersey", "flagjersey", "softballjersey", "singlet"]
APPAREL = ["hoodie", "warmup", "jacket", "backpack", "compression", "shooting"]
BY_DOMAIN = {
    "7v7uniforms.com": ["sevenpkg", "flagpkg", "flagjersey"],
    "basketballpracticejerseys.com": ["revbball", "bballjersey", "shooting"],
    "reversiblebasketballjerseys.com": ["revbball", "bballjersey", "bballpkg"],
    "youthfootballpracticejerseys.com": ["fbpractice", "football"],
    "custompracticejerseys.com": ["revbball", "fbpractice", "shooting", "bballjersey", "soccerjersey"],
    "cheapcustomjerseys.com": ["soccerjersey", "bballjersey", "baseballjersey", "football", "volleyjersey", "flagjersey"],
    "sublimationuniforms.com": ["bballpkg", "baseballpkg", "softballpkg", "flagpkg", "cheerpkg", "soccerjersey"],
    "personalizedsportsapparel.com": APPAREL,
    "personalizedsportsgear.com": ["backpack", "hoodie", "warmup", "jacket", "compression", "shooting"],
    "personalizedteamapparel.com": ["hoodie", "warmup", "shooting", "jacket", "backpack", "compression"],
    "customcompressionshirts.com": ["compression", "shooting"],
    "customshootingshirts.com": ["shooting", "warmup", "hoodie"],
    "customteambackpacks.com": ["backpack"],
    "customteamhoodies.com": ["hoodie", "warmup"],
    "customteamjackets.com": ["jacket", "warmup", "varsity"],
    "customwarmupjackets.com": ["warmup", "jacket", "hoodie"],
}
# Pieces in the worked example. A round number near a typical roster for the sport, nothing more.
QTY = {"basketball": 12, "soccer": 18, "baseball": 15, "softball": 14, "football": 30, "flag": 10,
       "volleyball": 12, "cheer": 20, "wrestling": 14, "varsity": 10, "apparel": 15, "general": 15}
# What the planner counts back from.
EVENT = {"wrestling": "first meet", "cheer": "first event", "apparel": "date you need it", "varsity": "date you need it"}
HEAD = {
    "bestcustomjerseys.com": "What custom jerseys cost",
    "customjerseysnearme.com": "What custom jerseys cost",
    "customjerseyswithlogo.com": "What custom jerseys with a logo cost",
    "personalizedsportsapparel.com": "What personalized sports apparel costs",
    "personalizedsportsgear.com": "What personalized sports gear costs",
    "personalizedteamapparel.com": "What personalized team apparel costs",
    "createcustomjerseys.com": "What custom jerseys cost",
}
PLURAL = re.compile(r"(jerseys|uniforms|packages|singlets|shirts|backpacks|hoodies|jackets|teams)$")
SINGULAR = re.compile(r"(jersey|jacket|singlet)$")


def heading(site):
    if site["domain"] in HEAD:
        return HEAD[site["domain"]]
    if site["template"] in ("studio", "bench"):
        return "What the order will cost"
    q = site["query"]
    if PLURAL.search(q):
        return f"What {q} cost"
    if SINGULAR.search(q):
        return f"What a {q} costs"
    return "What the order will cost"


def products(site):
    d, c, q = site["domain"], site["cluster"], site["query"]
    if d in BY_DOMAIN:
        return BY_DOMAIN[d]
    if c == "general":
        return GENERAL
    if c in UNIFORM_FIRST and re.search(r"uniform|package", q):
        return UNIFORM_FIRST[c]
    return JERSEY_FIRST[c]


def d_apparel(site):
    # General sites that price apparel, not uniforms.
    return site["domain"] in ("personalizedsportsapparel.com", "personalizedsportsgear.com", "personalizedteamapparel.com")


n = 0
for f in sorted(glob.glob("sites/*.json")):
    site = json.load(open(f))
    if site["template"] == "field":
        continue
    keys = products(site)
    for k in keys:
        assert k in PRICES, f"{site['domain']}: no price for {k}"
    site["calc"] = {"h": heading(site), "products": keys, "qty": QTY[site["cluster"]]}
    if site["cluster"] in EVENT:
        site["calc"]["event"] = EVENT[site["cluster"]]
    if d_apparel(site):
        site["calc"]["event"] = EVENT["apparel"]
    # The page changes when the prices are read again.
    site["updated"] = max(site["updated"], DATA["checked"])
    open(f, "w").write(json.dumps(site, indent=2, ensure_ascii=False))
    n += 1
print(n, "sites priced")
