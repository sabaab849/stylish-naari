// Kattha: new AI model photograph (client, 23 Dec 2026), standing full length against a grey studio backdrop, the pallu flying out.
// Replaces slide 1 (kattha.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (23 Dec 2026)/Kattha.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs kattha (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-kattha-ai-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Kattha.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/kattha-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'kattha');
const pos = '35% 30%';
p.images[0] = {
  src: '/assets/images/kattha-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Kattha — a deep brown saree with a copper border and gold embroidered floral buti on the hem and pallu, worn standing full length with the pallu flying out against a grey backdrop',
  source: 'model photography/AI model images (23 Dec 2026)/Kattha.png',
  // no frame: a full-length photo is shown whole (2:3), head to hem
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '30%', oy: '92%' };     // the copper border and embroidered buti at the hem
c.pallu = { img: 0, s: 1.5, ox: '78%', oy: '70%' };    // the flying pallu with its embroidered buti
c.colour = { img: 0, s: 1.4, ox: '40%', oy: '55%' };   // the brown body
c.styling = { img: 0, s: 1.3, ox: '30%', oy: '24%', op: '30% 12%' }; // face, maang tikka, earrings and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('kattha ←', orig);
