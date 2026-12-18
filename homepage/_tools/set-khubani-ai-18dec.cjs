// Khubani: new AI model photograph (client, 18 Dec 2026), seated sideways on a wooden bench, resting her chin on her hands, the pallu falling to the floor.
// Replaces slide 1 (khubani.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (18 Dec 2026)/Khubani.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs khubani (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-khubani-ai-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Khubani.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/khubani-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'khubani');
const pos = '50% 30%';
p.images[0] = {
  src: '/assets/images/khubani-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Khubani — a peach Banarasi saree woven with pastel floral vines and a broad gold zari border edged in red, worn seated on a wooden bench, the pallu spread to the floor',
  source: 'model photography/AI model images (18 Dec 2026)/Khubani.png',
  frame: { x: 0, y: 0.08, w: 1, h: 0.8889 }, // 3:4 window: room above the head, keeps the pallu end and its tassels
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '50%', oy: '90%' };     // the zari border at the pallu end
c.pallu = { img: 0, s: 1.5, ox: '55%', oy: '55%' };    // the pallu with its floral jaal
c.colour = { img: 0, s: 1.4, ox: '52%', oy: '62%' };   // peach body with pastel flowers
c.styling = { img: 0, s: 1.3, ox: '45%', oy: '24%', op: '45% 15%' }; // face, earrings, gajra and necklace, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('khubani ←', orig);
