// Sawari: new AI model photograph (client, 18 Dec 2026), seated before a painted sunset backdrop beside a white-flowered tree.
// Replaces slide 1 (sawari.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (18 Dec 2026)/Sawari.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs sawari (the "As styled" circle). The reel was made from the older AI picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-sawari-ai-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Sawari.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/sawari-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'sawari');
const pos = '40% 55%';
p.images[0] = {
  src: '/assets/images/sawari-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Sawari — a royal blue silk saree woven with elephants, peacocks and paisleys, with a rani pink and gold zari border, worn seated before a painted sunset backdrop',
  source: 'model photography/AI model images (18 Dec 2026)/Sawari.png',
  frame: { x: 0, y: 0.1111, w: 1, h: 0.8889 }, // 3:4 window from the bottom: keeps the hem and the pallu end
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '25%', oy: '92%' };     // the zari hem border
c.pallu = { img: 0, s: 1.5, ox: '58%', oy: '74%' };    // pallu with its pink border and elephant panel
c.colour = { img: 0, s: 1.4, ox: '36%', oy: '72%' };   // blue body with elephants and peacocks
c.styling = { img: 0, s: 1.3, ox: '35%', oy: '46%', op: '35% 36%' }; // face, jhumkas, gajra and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('sawari ←', orig);
