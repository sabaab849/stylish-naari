// Discontinued (client, 23 Dec 2026): Gulistan (SN-025, Banarasi Premium silk) is no longer sold. Removes the product record
// (and its old folded-PDP alias, ivory-kora-meenakari-jungla-embroidery, which now simply 404s) and every file named after it
// (photos, circles, reel, poster), so no page, menu, search result or sitemap entry is built. Git history keeps the files.
// Do NOT re-run add-nov16.cjs / set-borders-nov16.cjs without removing gulistan there first.
// Run from homepage/: node _tools/remove-gulistan-23dec.cjs
const fs = require('fs');
const path = require('path');
const SLUGS = ['gulistan'];
const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const before = data.products.length;
data.products = data.products.filter((p) => !SLUGS.includes(p.slug));
for (const p of data.products) {
  if (Array.isArray(p.colourSiblings)) p.colourSiblings = p.colourSiblings.filter((s) => !SLUGS.includes(s));
}
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`products: ${before} → ${data.products.length}`);
let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f);
    else if (SLUGS.some((s) => e.name.startsWith(s + '-') || e.name.startsWith(s + '.'))) { fs.unlinkSync(f); n++; }
  }
})('assets');
console.log(`files deleted: ${n}`);
