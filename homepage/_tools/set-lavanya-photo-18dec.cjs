// Lavanya: new model photograph (client, 18 Dec 2026), seated with a bowl of rose petals by a wooden pillar.
// Replaces slide 1 (lavanya.jpg). 1122×1240 chat copy, kept at its own size (never upscaled), JPEG q2 4:4:4: ask for the
// full-size file. Original: model photography/Lavanya shoot (18 Dec 2026)/Lavanya.png. Shown in the 3:4 frame, cut at the left
// (loose petals and chair) so the whole saree, hem and pallu stay in. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs lavanya ("As styled" circle) and make-slide-cuts.mjs lavanya.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-lavanya-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'Lavanya shoot (18 Dec 2026)');
const orig = path.join(DIR, 'Lavanya.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/lavanya-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'lavanya');
const pos = '55% 45%';
p.images[0] = {
  src: '/assets/images/lavanya-new.jpg',
  width: 1122,
  height: 1240,
  pos,
  alt: 'Lavanya — a lavender saree with multicolour woven paisleys and a silver zari border, worn seated by a wooden pillar with a brass bowl of rose petals',
  source: 'model photography/Lavanya shoot (18 Dec 2026)/Lavanya.png',
  frame: { x: 0.16, y: 0, w: 0.828, h: 1 }, // 3:4 window: 929×1240 px of the photo
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.colour = { img: 0, s: 1.4, ox: '45%', oy: '75%' };
c.pallu = { img: 0, s: 1.8, ox: '75%', oy: '80%' };
c.motif = { img: 0, s: 2.6, ox: '60%', oy: '62%' };
c.styling = { img: 0, s: 1.3, ox: '46%', oy: '33%', op: '46% 26%' }; // face, jhumka, necklace and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('lavanya ← ', orig);
