// Shikara: new AI model photograph (client, 18 Dec 2026), standing full length against an olive green backdrop.
// Replaces slide 1 (shikara.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (18 Dec 2026)/Shikara.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs shikara (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-shikara-ai-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Shikara.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/shikara-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'shikara');
const pos = '35% 30%';
p.images[0] = {
  src: '/assets/images/shikara-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Shikara — a royal blue saree with a deep border and pallu of woven paisleys in orange, rani pink and sky blue, worn standing full length against an olive green backdrop',
  source: 'model photography/AI model images (18 Dec 2026)/Shikara.png',
  // no frame: a full-length photo is shown whole (2:3), head to hem
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '40%', oy: '90%' };     // the paisley border at the hem
c.pallu = { img: 0, s: 1.5, ox: '68%', oy: '60%' };    // the pallu, densely woven with paisleys
c.colour = { img: 0, s: 1.4, ox: '40%', oy: '50%' };   // the plain royal blue body beside the border
c.styling = { img: 0, s: 1.3, ox: '28%', oy: '20%', op: '28% 10%' }; // face, earrings and high-neck blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('shikara ←', orig);
