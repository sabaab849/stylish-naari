// Mishri: new model photograph (client, 23 Dec 2026), seated on the floor beside a carved side table, a radio and bowls of
// marigolds, head resting on her hand, peach tissue saree with the violet floral pallu spread, before a cream arched wall.
// Replaces slide 1 (mishri.jpg, a 963px chat copy). The new file is 1024×1536, kept at its own size (never upscaled), JPEG
// q2 4:4:4, shown whole (no frame, 2:3). Original: model photography/AI model images (23 Dec 2026)/Mishri.png.
// Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs mishri ("As styled" circle; the others come from the real photos).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-mishri-photo-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(DIR, 'Mishri.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/mishri-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'mishri');
const old = p.images[0];
p.images[0] = {
  src: '/assets/images/mishri-new.jpg',
  width: 1024,
  height: 1536,
  pos: '40% 55%',
  alt: 'Mishri — a peach tissue saree with gold buta, a violet zari border and a violet pallu of flowering branches, worn seated on the floor beside a wooden side table and a bowl of marigolds',
  source: 'model photography/AI model images (23 Dec 2026)/Mishri.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '35%', oy: '85%' };
c.pallu = { img: 0, s: 1.5, ox: '72%', oy: '75%' };
c.colour = { img: 0, s: 1.4, ox: '45%', oy: '75%' };
c.styling = { img: 0, s: 1.3, ox: '42%', oy: '45%', op: '42% 35%' }; // face, jhumka, choker and blouse, wide
p.backdrop = { img: 0, pos: '60% 60%', posMobile: '60% 60%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('mishri ←', orig, '(was', old.src + ')');
