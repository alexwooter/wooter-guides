// Images for the guide sites: the publisher's logo, the photo from each product page, and two
// graphics drawn at build time (price by quantity, order timeline). Every image gets a file name
// that says what it shows, alt text and a caption. Photos and logos are copied from the publisher's
// own storage when the build can reach it. When it cannot, pages link the originals instead.
const usd = (n) => "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const x = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lowerFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const longDate = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const tierLabel = (t, last) => (last ? `${t[0].toLocaleString("en-US")}+` : `${t[0].toLocaleString("en-US")} to ${t[1].toLocaleString("en-US")}`);

// Best effort: returns Map(url -> Buffer) for the files that came back in time.
export async function fetchAssets(urls, ms = 9000) {
  const got = new Map();
  await Promise.all([...new Set(urls)].map(async (u) => {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(ms) });
      if (!r.ok) return;
      const b = Buffer.from(await r.arrayBuffer());
      if (b.length > 200 && b.length < 3_000_000) got.set(u, b);
    } catch { /* offline or blocked: the page links the original */ }
  }));
  return got;
}

const FONT = "system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

export function priceChart(product, tiers, checked, publisher) {
  const W = 760, H = 380, L = 28, R = 28, T = 104, B = 64;
  const max = Math.max(...product.prices), bw = (W - L - R) / tiers.length;
  const title = `${publisher} price per ${lowerFirst(product.name)} by order size`;
  const desc = `Bar chart. ${tiers.map((t, i) => `${tierLabel(t, i === tiers.length - 1)} pieces: ${usd(product.prices[i])} each`).join(". ")}. Read from ${new URL(product.url).hostname} on ${longDate(checked)}.`;
  const bars = tiers.map((t, i) => {
    const h = Math.max(4, ((H - T - B) * product.prices[i]) / max), bx = L + i * bw + 8, by = H - B - h;
    return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${(bw - 16).toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${i === 0 ? "#151619" : "#d32f2f"}"/><text x="${(bx + (bw - 16) / 2).toFixed(1)}" y="${(by - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#151619">${usd(product.prices[i])}</text><text x="${(bx + (bw - 16) / 2).toFixed(1)}" y="${H - B + 22}" text-anchor="middle" font-size="12.5" fill="#5a5d66">${tierLabel(t, i === tiers.length - 1)}</text>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" font-family="${FONT}"><title>${x(title)}</title><desc>${x(desc)}</desc><rect width="${W}" height="${H}" rx="14" fill="#ffffff" stroke="#e3e4e8"/><text x="${L}" y="36" font-size="19" font-weight="800" fill="#151619">${x(title)}</text><text x="${L}" y="58" font-size="13" fill="#5a5d66">Price each in US dollars. Pieces in one order along the bottom. ${x(longDate(checked))}.</text>${bars}<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="#151619" stroke-width="1.5"/><text x="${W / 2}" y="${H - 14}" text-anchor="middle" font-size="12.5" fill="#5a5d66">Pieces in the order</text></svg>`;
  const first = usd(product.prices[0]), last = usd(product.prices[tiers.length - 1]);
  const flat = product.prices.every((p) => p === product.prices[0]);
  return {
    svg, title,
    alt: flat ? `Bar chart of ${publisher}'s price per ${lowerFirst(product.name)}: ${first} at every order size` : `Bar chart of ${publisher}'s price per ${lowerFirst(product.name)} by order size, from ${first} for 1 to 9 pieces down to ${last} at 1,001 and up`,
    caption: flat ? `${product.name}: ${first} each at any quantity. Source: ${new URL(product.url).hostname}, ${longDate(checked)}.` : `${product.name}: the price each falls from ${first} to ${last} as the order grows. Source: ${new URL(product.url).hostname}, ${longDate(checked)}.`,
  };
}

export function timeline(publisher) {
  const W = 760, H = 230;
  const steps = [["Send your idea", "Colors, logo, names"], ["Design comes back", "1 to 2 business days"], ["You approve", "Proof shows every name"], ["Delivered", "About 3 weeks later"]];
  const gap = (W - 180) / (steps.length - 1);
  const title = `From idea to delivery at ${publisher}`;
  const desc = `Timeline in four steps. Send your idea. The design comes back in 1 to 2 business days. You approve the proof. Delivery is about three weeks after approval, on average. Rush takes one to two weeks and costs extra.`;
  const nodes = steps.map((s, i) => {
    const cx = 90 + i * gap;
    return `<circle cx="${cx.toFixed(1)}" cy="104" r="15" fill="${i === steps.length - 1 ? "#d32f2f" : "#151619"}"/><text x="${cx.toFixed(1)}" y="109" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${i + 1}</text><text x="${cx.toFixed(1)}" y="146" text-anchor="middle" font-size="14.5" font-weight="700" fill="#151619">${x(s[0])}</text><text x="${cx.toFixed(1)}" y="166" text-anchor="middle" font-size="12.5" fill="#5a5d66">${x(s[1])}</text>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" font-family="${FONT}"><title>${x(title)}</title><desc>${x(desc)}</desc><rect width="${W}" height="${H}" rx="14" fill="#ffffff" stroke="#e3e4e8"/><text x="28" y="36" font-size="19" font-weight="800" fill="#151619">${x(title)}</text><text x="28" y="58" font-size="13" fill="#5a5d66">Standard order. Rush takes one to two weeks and costs extra.</text><line x1="90" y1="104" x2="${W - 90}" y2="104" stroke="#151619" stroke-width="2"/>${nodes}<text x="28" y="206" font-size="12.5" fill="#5a5d66">Three weeks is ${x(publisher)}'s average from design approval to delivery.</text></svg>`;
  return { svg, title, alt: `Timeline of a ${publisher} order: design back in 1 to 2 business days, then about three weeks from approval to delivery`, caption: `From idea to delivery at ${publisher}. Design takes 1 to 2 business days and production averages three weeks after you approve.` };
}

// Everything one site shows: where each image lives, what it is called and what it says.
export function siteVisuals({ site, prices, wooter, publisher, fetched, write }) {
  const ext = (u) => (u.match(/\.(svg|webp|png|jpe?g)(?:$|\?)/i)?.[1] ?? "webp").toLowerCase().replace("jpeg", "jpg");
  const local = (url, name) => {
    const b = fetched.get(url);
    if (!b) return url;
    write(`${name}.${ext(url)}`, b);
    return `/img/${name}.${ext(url)}`;
  };
  const dark = site.template === "terminal" || site.template === "bench";
  const v = { dark, images: [] };
  v.logo = { src: local(dark ? wooter.logo.dark : wooter.logo.light, `${slugify(publisher.name)}-logo${dark ? "-white" : ""}`), width: 118, height: 20, alt: publisher.name };
  const q = slugify(site.query);
  if (site.calc) {
    const list = site.calc.products.map((k) => ({ key: k, ...prices.products[k] }));
    v.photos = list.slice(0, 4).filter((p) => wooter.photos[p.key]).map((p) => {
      const at10 = p.prices[1];
      const o = { key: p.key, url: p.url, src: local(wooter.photos[p.key], `custom-${slugify(p.name)}-${slugify(publisher.name)}`), alt: `${publisher.name} custom ${lowerFirst(p.name)}`, name: `Custom ${lowerFirst(p.name)} by ${publisher.name}`, caption: `${p.name}. ${usd(at10)} each at 10 to 25 pieces.` };
      v.images.push({ url: o.src, name: o.name, caption: o.caption });
      return o;
    });
    const c = priceChart(list[0], prices.tiers, prices.checked, publisher.name);
    write(`${q}-price-by-quantity.svg`, c.svg);
    v.chart = { src: `/img/${q}-price-by-quantity.svg`, alt: c.alt, caption: c.caption, name: c.title };
    const t = timeline(publisher.name);
    write(`${q}-order-timeline.svg`, t.svg);
    v.timeline = { src: `/img/${q}-order-timeline.svg`, alt: t.alt, caption: t.caption, name: t.title };
    v.images.push({ url: v.chart.src, name: v.chart.name, caption: v.chart.caption }, { url: v.timeline.src, name: v.timeline.name, caption: v.timeline.caption });
  }
  // Links into the publisher's own site: the matching guide, the products this page prices, the sport's
  // category, sizing and design help. Plain anchors, one per destination.
  const base = publisher.url, links = [];
  const g = wooter.guides[site.domain];
  if (g) links.push({ href: `${base}/guides/${g.slug}`, text: `${publisher.name}'s guide: ${g.title}` });
  for (const p of (site.calc?.products ?? []).slice(0, 4).map((k) => prices.products[k])) links.push({ href: p.url, text: `${p.name} on ${new URL(base).hostname}` });
  if (wooter.category[site.cluster]) links.push({ href: base + wooter.category[site.cluster], text: `Everything ${publisher.name} makes for ${site.cluster === "flag" ? "flag football" : site.cluster === "cheer" ? "cheer" : site.cluster === "varsity" ? "team apparel" : site.cluster === "apparel" ? "team apparel" : site.cluster}` });
  links.push({ href: base + wooter.pages.design, text: "Ask for a free design" }, { href: base + wooter.pages.sizing, text: `${publisher.name} size charts` }, { href: base + wooter.pages.builder, text: "Open the uniform builder" }, { href: base + wooter.pages.guides, text: `All ${publisher.name} buying guides` });
  v.links = links;
  return v;
}

export const visualCss = (dark) => `
.pubbar{background:${dark ? "#0d1117" : "#fff"};border-bottom:1px solid ${dark ? "#262b33" : "#e3e4e8"};padding:10px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;font:600 13px/1 system-ui,sans-serif}
.pubbar img{display:block;height:20px;width:auto}.pubbar a{color:${dark ? "#e6e6e6" : "#151619"};text-decoration:none}.pubbar a:hover{text-decoration:underline}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,220px));gap:14px;margin:18px 0}.shots figure{margin:0}
.shots img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;background:#fff;border:1px solid var(--line,var(--rule,#ddd));border-radius:10px}
.cost figcaption,.shots figcaption{font:13px/1.45 system-ui,sans-serif;color:var(--muted);margin-top:6px}
figure.g{margin:18px 0}figure.g img{display:block;width:100%;height:auto;border-radius:10px}
.deeper{margin:32px 0 8px;padding:20px 22px;border:1px solid var(--line,var(--rule,#ddd));border-radius:12px}
.deeper h2{margin:0 0 10px;font:700 18px/1.3 system-ui,sans-serif}.deeper ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px 20px;font:15px/1.4 system-ui,sans-serif}
`;

export function pubBar(v, publisher, esc) {
  return `<div class="pubbar"><a href="${publisher.url}" aria-label="${esc(publisher.name)} home"><img src="${v.logo.src}" alt="${esc(v.logo.alt)}" width="${v.logo.width}" height="${v.logo.height}"></a><a href="${publisher.url}/guides">Buying guides by ${esc(publisher.name)}</a></div>`;
}
export function deeperBlock(v, publisher, esc) {
  return `<nav class="deeper" aria-label="More on ${esc(new URL(publisher.url).hostname)}"><h2>Go deeper on ${esc(new URL(publisher.url).hostname)}</h2><ul>${v.links.map((l) => `<li><a href="${l.href}">${esc(l.text)}</a></li>`).join("")}</ul></nav>`;
}
export function photoRow(v, esc) {
  if (!v?.photos?.length) return "";
  return `<div class="shots">${v.photos.map((p) => `<figure><a href="${p.url}"><img src="${p.src}" alt="${esc(p.alt)}" title="${esc(p.name)}" width="600" height="600" loading="lazy" decoding="async"></a><figcaption>${esc(p.caption)}</figcaption></figure>`).join("")}</div>`;
}
export function graphic(g, esc) {
  return g ? `<figure class="g"><img src="${g.src}" alt="${esc(g.alt)}" title="${esc(g.name)}" width="760" height="${g.src.includes("timeline") ? 230 : 380}" loading="lazy" decoding="async"><figcaption>${esc(g.caption)}</figcaption></figure>` : "";
}
