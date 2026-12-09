# Content for wooter.com/guides

The guide pages on wooter.com read their content from `guides.json` in this folder. The store keeps a built-in copy of each guide and falls back to it if this file cannot be read or fails a check.

## Change or add a guide

1. Edit a file in `src/`, or add a new one. The file name is the slug: `src/jersey-size-chart.json` is wooter.com/guides/jersey-size-chart.
2. Add a new slug to `order.json`. The order there is the order on wooter.com/guides.
3. Run `node wooter-com/build.mjs`, then commit and push.

wooter.com shows the change within about ten minutes. No release is needed.

## What else can be set, in `extras.json`

- `removed`: slugs to take off wooter.com.
- `categoryGuides`: the guide links shown on a category page, as category slug to a list of guide slugs. A category not listed keeps the links built into the store.
- `photos`: product path to photo URL, for a product the store has no guide photo for yet.

## Limits

- Every link must be a path on wooter.com, such as `/category/basketball`. A full URL makes the store reject the whole file.
- A new kind of section, a new component or a design change still needs a release of the store.
- Five early guides (baseball, softball, volleyball, cheer and wrestling "best of" pages) are not in `src/` yet. They are served from the store's built-in copy.
