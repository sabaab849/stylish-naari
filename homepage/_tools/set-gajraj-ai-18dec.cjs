// Gajraj: new AI model photograph (client, 18 Dec 2026), standing on stepwell stairs, pallu flying to the right.
// Replaces slide 1 (gajraj.jpg). Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4, and shown
// whole (no 3:4 frame: the pallu runs to the top corner and the feet to the bottom). Original: model photography/AI model
// images (18 Dec 2026)/Gajraj.png. Crop centres are shares of the whole photo.
// Then: make-slide-cuts.mjs gajraj (frame shape changed) and make-detail-circles.mjs gajraj ("As styled" circle).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-gajraj-ai-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Gajraj.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/gajraj-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'gajraj');
const pos = '45% 35%';
p.images[0] = {
  src: '/assets/images/gajraj-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Gajraj — a black Kalamkari saree with a saffron border and a magenta pallu of painted elephants, worn standing on old stone stairs with the pallu flying out to the side',
  source: 'model photography/AI model images (18 Dec 2026)/Gajraj.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.colour = { img: 0, s: 1.4, ox: '50%', oy: '62%' };
c.pallu = { img: 0, s: 1.8, ox: '78%', oy: '22%' };
c.motif = { img: 0, s: 2.6, ox: '80%', oy: '19%' };
c.styling = { img: 0, s: 1.3, ox: '46%', oy: '33%', op: '46% 26%' }; // face, earring and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('gajraj ← ', orig);
