/* Neel PDP (client, 18 Dec 2026): the standing photo (forest backdrop, flower-braided plait, neel-standing.jpg) becomes the
   main image and the old main photo (neel.jpg) moves to slide 2. The standing photo had a lot of empty backdrop above the
   head and floor below the hem, so it gets a 3:4 frame around the model: head to hem, centred on her (x .045–.955,
   y .06–.97 of the photo; frame w = h because the photo itself is 3:4). Crop / feature / backdrop indexes follow the
   photos. Run from homepage/: node _tools/set-neel-main-standing.cjs, then make-slide-cuts.mjs and make-detail-circles.mjs neel. */
const fs = require('fs');
const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'neel');
const old = p.images.map((im) => im.src);
const st = p.images.find((im) => im.src.endsWith('/neel-standing.jpg'));
const main = p.images.find((im) => im.src.endsWith('/neel.jpg'));
st.frame = { x: 0.045, y: 0.06, w: 0.91, h: 0.91 };
p.images = [st, main, ...p.images.filter((im) => im !== st && im !== main)];
const idx = (n) => p.images.findIndex((im) => im.src === old[n]);
for (const g of [p.crops, p.features]) for (const c of Object.values(g || {})) if (c && c.img != null && old[c.img]) c.img = idx(c.img);
if (p.backdrop && p.backdrop.img != null) p.backdrop.img = idx(p.backdrop.img);
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(p.images.map((im, i) => `${i} ${im.src.split('/').pop()}${im.frame ? ' (framed)' : ''}`).join('\n'));
