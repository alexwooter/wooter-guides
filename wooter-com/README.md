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

## Checks

wooter.com refuses the whole file when one check fails, and keeps serving its last good copy. `check.mjs` runs the same checks here, and `build.mjs` writes nothing that fails them.

- `node wooter-com/check.mjs` checks the `guides.json` on disk and lists every problem.
- `node wooter-com/build.mjs --check` also fails when `guides.json` is out of date with `src/`.

## Limits

- Every link must be a path on wooter.com, such as `/category/basketball`: one leading slash, no `//`, no `.` or `..` step. A full URL makes the store reject the whole file.
- Photos must be in Wooter's own photo storage. The three accepted addresses are listed at the top of `check.mjs`.
- No `<` or `>` in any text. Dates are real days: `updated` as `2026-12-08`, a price's `checked` as `December 8, 2026`. No slug twice. The file stays under 2 MB.
- A new kind of section, a new component or a design change still needs a release of the store.
- Five early guides (baseball, softball, volleyball, cheer and wrestling "best of" pages) are not in `src/` yet. They are served from the store's built-in copy.
