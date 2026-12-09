// Builds guides.json, the file wooter.com/guides reads its content from.
// Run: node wooter-com/build.mjs   Then commit and push. wooter.com picks it up within about ten minutes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const order = JSON.parse(fs.readFileSync(path.join(here, "order.json"), "utf8"));
const extras = JSON.parse(fs.readFileSync(path.join(here, "extras.json"), "utf8"));
const problems = [];
const internal = (href) => typeof href === "string" && /^\/[a-z0-9/_.-]*$/.test(href);

const guides = order.map((slug) => {
  const guide = JSON.parse(fs.readFileSync(path.join(here, "src", `${slug}.json`), "utf8"));
  if (guide.slug !== slug) problems.push(`${slug}: slug in file is ${guide.slug}`);
  if (/[–—]/.test(JSON.stringify(guide))) problems.push(`${slug}: has a long dash`);
  for (const link of [guide.cta, ...(guide.links ?? [])]) {
    if (!internal(link?.href)) problems.push(`${slug}: link "${link?.label}" must be a path on wooter.com`);
  }
  if (guide.price && !internal(guide.price.path)) problems.push(`${slug}: price path must be a path on wooter.com`);
  // Links out to the guide sites are never published to wooter.com.
  return { ...guide, related: [] };
});

const files = fs.readdirSync(path.join(here, "src")).map((name) => name.replace(/\.json$/, ""));
for (const slug of files) if (!order.includes(slug)) problems.push(`${slug}: in src but not in order.json`);
if (new Set(order).size !== order.length) problems.push("order.json lists a slug twice");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const feed = { version: 1, updated: new Date().toISOString().slice(0, 10), guides, ...extras };
fs.writeFileSync(path.join(here, "guides.json"), JSON.stringify(feed));
console.log(`guides.json: ${guides.length} guides, ${Math.round(fs.statSync(path.join(here, "guides.json")).size / 1024)} KB`);
