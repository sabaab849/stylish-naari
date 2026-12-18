// Renames (client, 18 Dec 2026): names must be simple, easy to say and in the site's style (Kajal, Haldi, Mitti, Neem).
//   Amavas (SN-074, black malmal)  → Koyal "the cuckoo" (the black bird; ivory and flower colour on black)
//   Zamurrad (SN-066, deep emerald) → Peepal "the peepal leaf" (deep green leaf, the gold lattice like its veins)
// Changes slug, name, name meaning and every sentence that says the name; the old address keeps working (aliases → 301).
// Image / video FILE names keep the old slug (internal only). Older scripts in _tools still look these sarees up by the OLD
// slug (set-ai-models-26nov.cjs, add-semi-silk.cjs ...): use 'koyal' / 'jheel' if you re-run them.
// Run from homepage/: node _tools/rename-semi-silk-18dec.cjs   (safe to re-run)
const fs = require('fs');
const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const MAP = [
  { from: 'amavas', old: 'Amavas', to: 'koyal', name: 'Koyal', meaning: 'the cuckoo' },
  { from: 'zamurrad', old: 'Zamurrad', to: 'peepal', name: 'Peepal', meaning: 'the peepal leaf', tried: ['jheel', 'Jheel'] },
];
const SKIP = new Set(['src', 'srcSmall', 'poster', 'source', 'from', 'sources', 'slug']);
function fix(node, m) {
  if (Array.isArray(node)) return node.forEach((x, i) => { if (typeof x === 'string') node[i] = x.split(m.old).join(m.name); else fix(x, m); });
  if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) {
      if (SKIP.has(k)) continue;
      if (typeof node[k] === 'string') node[k] = node[k].split(m.old).join(m.name);
      else fix(node[k], m);
    }
  }
}
for (const m of MAP) {
  const p = data.products.find((x) => [m.from, m.to, m.tried && m.tried[0]].includes(x.slug));
  if (!p) { console.log('missing', m.from); continue; }
  fix(p, m);
  if (m.tried) fix(p, { old: m.tried[1], name: m.name });
  p.slug = m.to;
  p.name = m.name;
  p.nameMeaning = m.meaning;
  p.aliases = [...(p.aliases || []).filter((a) => a.slug !== m.from), { slug: m.from }].filter((a) => a.slug !== (m.tried && m.tried[0]));
  console.log(`${m.old} → ${m.name} (${m.meaning}); alias /products/${m.from} → /products/${m.to}`);
}
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
