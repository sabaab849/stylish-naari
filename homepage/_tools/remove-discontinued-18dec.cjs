// Discontinued Banarasi Premium Silk sarees (client, 18 Dec 2026): Shringaar (SN-0xx), Firoza (SN-048), Basant (SN-019),
// Moti (SN-010). Removes the product records and every file named after them (photos, circles, reels, posters), so nothing
// links to them and no page, menu, search result or sitemap entry is built. Git history keeps the files.
// Do NOT re-run add-*.cjs scripts that list these four (add-blouse-day1.cjs, set-feature-crops.cjs, saree-clips ...) without
// removing them there first. Basanti (Kasni's colour sibling) is a different saree and stays.
// Run from homepage/: node _tools/remove-discontinued-18dec.cjs
const fs = require('fs');
const path = require('path');
const SLUGS = ['shringaar', 'firoza', 'basant', 'moti'];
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
