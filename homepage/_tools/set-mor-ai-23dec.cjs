// Mor: new AI model photograph (client, 23 Dec 2026), standing on a dark wooden staircase, looking back over her shoulder, the pallu of birds among flowers falling to the hem.
// Replaces slide 1 (mor.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (23 Dec 2026)/Mor.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs mor (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-mor-ai-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Mor.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/mor-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'mor');
const pos = '58% 35%';
p.images[0] = {
  src: '/assets/images/mor-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Mor — a bottle-green Banarasi silk with gold buti, a mustard-edged zari border and a pallu of peacocks and birds among white flowers, worn standing on a dark wooden staircase, looking back over her shoulder',
  source: 'model photography/AI model images (23 Dec 2026)/Mor.png',
  // no frame: a full-length photo is shown whole (2:3), head to hem
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '55%', oy: '93%' };     // the zari border and mustard edge at the hem
c.pallu = { img: 0, s: 1.5, ox: '62%', oy: '68%' };    // the pallu: birds among white flowers
c.colour = { img: 0, s: 1.4, ox: '62%', oy: '45%' };   // the green body with gold buti
c.styling = { img: 0, s: 1.3, ox: '60%', oy: '26%', op: '60% 14%' }; // face, jhumkas, flowers in the hair, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('mor ←', orig);
