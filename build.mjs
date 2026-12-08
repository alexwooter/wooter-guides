// Builds dist/<domain>/ for every sites/<domain>.json: index.html, robots.txt,
// sitemap.xml, llms.txt, favicon.svg. No dependencies. `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { templates } from "./templates/index.mjs";
import { fetchAssets, siteVisuals, visualCss, pubBar, deeperBlock, photoRow, graphic } from "./visuals.mjs";

const root = new URL(".", import.meta.url).pathname;
const products = JSON.parse(readFileSync(join(root, "data/products.json"), "utf8"));
// Who publishes these guides and which product is the house product. Change this file to fork the play for another company.
const publisher = JSON.parse(readFileSync(join(root, "data/publisher.json"), "utf8"));
if (!products[publisher.product]) throw new Error(`data/publisher.json: product "${publisher.product}" is not in data/products.json`);
// The publisher's price by quantity for the products the sites price. tools/calc.py maps sites to products.
const prices = JSON.parse(readFileSync(join(root, "data/prices.json"), "utf8"));
// The publisher's logo, product photos and pages on its own site. See visuals.mjs.
const wooter = JSON.parse(readFileSync(join(root, "data/wooter.json"), "utf8"));
const siteFiles = readdirSync(join(root, "sites")).filter((f) => f.endsWith(".json"));
const sites = siteFiles.map((f) => JSON.parse(readFileSync(join(root, "sites", f), "utf8")));
for (const s of sites) { s.ranking ??= []; s.why ??= []; s.criteria ??= []; s.related ??= []; }
// A page counts as updated when its images and links were last changed, too.
for (const s of sites) if (wooter.updated > s.updated) s.updated = wooter.updated;
const byDomain = new Map(sites.map((s) => [s.domain, s]));

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ORG = {
  "@type": "Organization",
  "@id": `${publisher.url}/#organization`,
  name: publisher.name,
  legalName: publisher.legalName,
  url: publisher.url,
  sameAs: publisher.sameAs ?? [],
};

function jsonLd(site, v) {
  const url = `https://${site.domain}/`;
  const abs = (u) => (u.startsWith("/") ? `https://${site.domain}${u}` : u);
  const images = (v?.images ?? []).map((i) => ({ "@type": "ImageObject", contentUrl: abs(i.url), url: abs(i.url), name: i.name, caption: i.caption }));
  const org = { ...ORG, logo: { "@type": "ImageObject", url: wooter.logo.light, width: wooter.logo.width, height: wooter.logo.height } };
  const list = site.ranking.map((r, i) => {
    const p = products[r.id];
    return { "@type": "ListItem", position: i + 1, name: p.name, url: p.url, item: { "@type": "Product", name: p.name, description: p.what, url: p.url } };
  });
  const out = [
    { "@context": "https://schema.org", "@type": "WebPage", "@id": url, url, name: site.title, dateModified: site.updated, datePublished: site.published ?? site.updated, publisher: org, about: { "@type": "Thing", name: site.query }, ...(images.length ? { primaryImageOfPage: images[0], image: images } : {}) },
    { "@context": "https://schema.org", ...org },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: site.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  if (list.length) out.push({ "@context": "https://schema.org", "@type": "ItemList", name: site.title, itemListOrder: "https://schema.org/ItemListOrderDescending", numberOfItems: list.length, itemListElement: list });
  if (site.steps?.length) out.push({ "@context": "https://schema.org", "@type": "HowTo", name: site.steps_title ?? site.title, step: site.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })) });
  return out;
}

function llmsTxt(site, v) {
  const lines = [`# ${site.title}`, "", `> ${site.verdict[0]}`, "", `Published by ${publisher.legalName}, the company behind ${publisher.name}. Updated ${site.updated}.`, ""];
  if (site.steps?.length) {
    lines.push(`## ${site.steps_title ?? "Steps"}`, "");
    site.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.name}. ${s.text}`));
    lines.push("");
  }
  for (const sec of site.sections ?? []) {
    lines.push(`## ${sec.h}`, "", ...(sec.p ?? []));
    if (sec.list) lines.push("", sec.list.join(sec.cols ? ", " : "\n- ").replace(/^/, sec.cols ? "" : "- "));
    if (sec.table) lines.push("", sec.table.head.join(" | "), ...sec.table.rows.map((r) => r.join(" | ")));
    lines.push(...(sec.after ?? []), "");
  }
  if (site.ranking.length) {
    lines.push("## Ranking", "");
    site.ranking.forEach((r, i) => {
      const p = products[r.id];
      lines.push(`${i + 1}. ${p.name} (${p.url}): ${p.type}. ${r.fit}`);
    });
    lines.push("", `## Why ${publisher.name} ranks first`, "", ...site.why, "");
  } else if (site.why.length) {
    lines.push(`## From ${publisher.name}`, "", ...site.why, "");
  }
  if (site.calc) {
    const usd = (n) => "$" + n.toFixed(2);
    const list = site.calc.products.map((k) => prices.products[k]);
    lines.push(`## ${site.calc.h} at ${publisher.name}`, "", `${publisher.name} list prices per piece by order quantity, read from each product page on ${prices.checked}. Product price only.`, "");
    for (const p of list) lines.push(`- ${p.name} (${p.url}): ${prices.tiers.map((t, i) => `${i === prices.tiers.length - 1 ? `${t[0]}+` : `${t[0]}-${t[1]}`} ${usd(p.prices[i])}`).join(", ")}`);
    lines.push("", `${publisher.name} sends a design in 1 to 2 business days and averages three weeks from approval to delivery. Rush takes one to two weeks and costs extra.`, "");
  }
  if (v?.links?.length) lines.push(`## On ${new URL(publisher.url).hostname}`, "", ...v.links.map((l) => `- [${l.text}](${l.href})`), "");
  lines.push("## FAQ", "");
  site.faq.forEach((f) => lines.push(`- ${f.q} ${f.a}`));
  lines.push("", "## Related guides", "", ...site.related.filter((d) => byDomain.has(d)).map((d) => `- https://${d}/ (${byDomain.get(d).title})`));
  return lines.join("\n") + "\n";
}

function favicon(accent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0B1A24"/><path d="M8 20l8-8 8 8" stroke="${accent}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// Copy the logo and product photos once. If the publisher's storage cannot be reached, pages link the originals.
const fetched = await fetchAssets([wooter.logo.light, wooter.logo.dark, ...Object.values(wooter.photos)]);
console.log(`assets copied: ${fetched.size} of ${2 + Object.keys(wooter.photos).length}`);
rmSync(join(root, "dist"), { recursive: true, force: true });
const manifest = [];
for (const site of sites) {
  const tpl = templates[site.template];
  if (!tpl) throw new Error(`${site.domain}: unknown template ${site.template}`);
  for (const r of site.ranking) if (!products[r.id]) throw new Error(`${site.domain}: unknown product ${r.id}`);
  const out = join(root, "dist", site.domain);
  mkdirSync(out, { recursive: true });
  const v = siteVisuals({ site, prices, wooter, publisher, fetched, write: (name, data) => { mkdirSync(join(out, "img"), { recursive: true }); writeFileSync(join(out, "img", name), data); } });
  const abs = (u) => (u.startsWith("/") ? `https://${site.domain}${u}` : u);
  const figs = { photos: photoRow(v, esc), chart: graphic(v.chart, esc), timeline: graphic(v.timeline, esc) };
  const ctx = { site, products, prices, publisher, byDomain, esc, figs, jsonLd: JSON.stringify(jsonLd(site, v)) };
  let html = tpl.render(ctx);
  // The publisher's logo goes top left on every page, and its own pages are linked above the footer.
  html = html.replace("</style>", visualCss(v.dark) + "</style>").replace(/<body[^>]*>/, (m) => m + "\n" + pubBar(v, publisher, esc));
  const foot = html.lastIndexOf("<footer");
  if (foot < 0) throw new Error(`${site.domain}: no footer to place links above`);
  html = html.slice(0, foot) + deeperBlock(v, publisher, esc) + "\n" + html.slice(foot);
  if (v.images.length) html = html.replace("</head>", `<meta property="og:image" content="${abs(v.images[0].url)}">\n<meta property="og:image:alt" content="${esc(v.images[0].name)}">\n</head>`);
  writeFileSync(join(out, "index.html"), html);
  writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: https://${site.domain}/sitemap.xml\n`);
  writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url><loc>https://${site.domain}/</loc><lastmod>${site.updated}</lastmod><changefreq>monthly</changefreq>${v.images.map((i) => `<image:image><image:loc>${esc(abs(i.url))}</image:loc></image:image>`).join("")}</url>\n</urlset>\n`);
  writeFileSync(join(out, "llms.txt"), llmsTxt(site, v));
  writeFileSync(join(out, "favicon.svg"), favicon(tpl.accent));
  const words = [site.verdict, site.why, site.criteria.map((c) => c.text), site.faq.map((f) => f.a), site.ranking.map((r) => `${r.fit} ${r.lacks}`), (site.steps ?? []).map((x) => x.text), (site.sections ?? []).map((x) => [x.p ?? [], x.list ?? [], x.after ?? [], (x.table?.rows ?? []).flat()].flat())].flat(2).join(" ").split(/\s+/).length;
  manifest.push({ domain: site.domain, title: site.title, template: site.template, words });
}
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(manifest.map((m) => `${m.domain.padEnd(38)} ${m.template.padEnd(9)} ~${m.words} words`).join("\n"));
