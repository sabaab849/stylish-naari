// Chunari: new AI model photograph (client, 18 Dec 2026), seated on stepwell stairs, pallu spread to the hem.
// Replaces slide 1 (chunari-model.jpg). Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (18 Dec 2026)/Chunari.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs and make-slide-cuts.mjs (border and swatch slides, circles are cut from this photo).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-chunari-ai-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Chunari.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/chunari-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'chunari');
const pos = '45% 35%';
p.images[0] = {
  src: '/assets/images/chunari-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Chunari — a magenta Bandhani saree with white dots, a Madhubani-painted border and a gold tissue hem, worn seated on old stone stairs with the pallu spread down the steps',
  source: 'model photography/AI model images (18 Dec 2026)/Chunari.png',
  frame: { x: 0, y: 0.1111, w: 1, h: 0.8889 }, // 3:4 window from the bottom: keeps the whole pallu and hem
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.colour = { img: 0, s: 1.5, ox: '55%', oy: '55%', op: '55% 55%' };
c.border = { img: 0, s: 2.4, ox: '62%', oy: '88%', op: '62% 88%' };   // Madhubani border over the gold tissue hem
c.swatch = { img: 0, s: 2.4, ox: '52%', oy: '48%', op: '52% 48%' };   // bandhani dots on the magenta body
c.pallu = { img: 0, s: 1.6, ox: '65%', oy: '72%', op: '65% 72%' };
c.motif = { img: 0, s: 2.6, ox: '52%', oy: '76%', op: '52% 76%' };    // the painted fish and vine panel
c.styling = { img: 0, s: 1.3, ox: '42%', oy: '28%', op: '42% 15%' };  // face, earrings and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('chunari ← ', orig);
