# Wooter guides

One codebase that serves a separate page on each exact-match domain in `data/domains.txt`. The server reads the request's hostname and serves `dist/<domain>/`. Adding a domain is adding a JSON file in `sites/`. Forked from `alexwooter/best-guides`; PLAYBOOK.md is the full runbook.

## Status (18 Nov 2026)

- Search terms: 479 ranked from Google Ads Keyword Planner (wooterapparel.com account, US). GoDaddy bulk check the same day: 315 open at standard price, 54 premium, 110 taken.
- First batch: 95 standard-price names, listed in `research/first-95.csv`.
- Pending before pages are written: bought list, Wooter legal entity name (publisher.json carries the site footer's "Wooter Apparel"), one production time, the competitor set.

## Page types

- Buyer's guide: ranked, Wooter first, alternatives described from their own sites.
- Design tool: opens the Wooter builder for that sport.
- Tool / info: working generator or size chart on the page.
- Local and fundraising guides.

One real page per intent. Variant domains 301 to the closest page.

## Rules

- Publisher disclosure in every footer. No other company's trademark in a domain.
- Competitor facts come from their own public pages, with a `verified` date. Prices only when verified.
- Related links only to pages that are built.

## Facts to refresh

`data/products.json` is the single place for Wooter's and competitors' facts. Rebuild and redeploy; every page updates.

## Pages

All 95 domains in `data/domains.txt` have a page in `sites/`. They come in three kinds:

- Buyer's guides (layouts `ledger`, `terminal`, `paper`, `brief`): a ranked comparison with Wooter first and the reason stated.
- Design-tool pages (`studio`, `bench`): steps first, then the tools compared.
- Info and tool pages (`field`): name generators, size charts, number fonts, fundraising and design ideas. No ranking.

The pages are written in `tools/batch*.py` and the fact sheet in `tools/batch1.py` and `tools/facts.py`. Edit there, then run `./tools/build_all.sh`, which regenerates `sites/*.json`, sets related links and builds `dist/`. The last step before the build is `tools/timing.py`, which keeps Wooter's lead time consistent on every page: three weeks on average, rush in one to two weeks at extra cost. After it, `tools/corrections.py` reapplies the competitor facts re-read on 2026-12-04 (`tools/facts_dec4.json`) and `tools/calc.py` gives each buying and design-tool site its price section.

`data/wooter.json` holds Wooter's own assets and pages: the logo, the photo from each product page, category pages and the matching wooter.com guide for each site. `visuals.mjs` puts the logo top left on every page, draws a price chart and an order timeline as image files named after the page's query, adds alt text and captions, lists the images in the sitemap and the page schema, and adds a block of links into wooter.com above the footer. The build copies the logo and photos into `dist/<domain>/img/` under descriptive names when it can reach Wooter's storage, and links the originals when it cannot.

`data/prices.json` holds Wooter's price by quantity for 23 products, read from the Price Breakdown table on each wooter.com product page on 2026-12-07. Each site's `calc` key names the products it prices. The page shows the table, a calculator over the same numbers and a planner that works back from the first game. To refresh, read the product pages again, update `prices` and `checked`, then run `./tools/build_all.sh`.

Every claim about another company comes from that company's own pages, listed under `sources` in `data/products.json`. Wooter prices on pages carry the date they were read from wooter.com.
