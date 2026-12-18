// Aasmaan: new AI model photograph (client, 18 Dec 2026), standing before a painted landscape, pallu swept out to the left.
// Replaces slide 1 (aasmaan.jpg). 1024×1536 = the generator's full size, kept at its own size (never upscaled), JPEG q2 4:4:4,
// shown whole (no 3:4 frame: the pallu runs to the left edge and the hem to the bottom, head to hem). Original: model
// photography/AI model images (18 Dec 2026)/Aasmaan.png. Crop centres are shares of the whole photo.
// Then: make-slide-cuts.mjs aasmaan (frame shape changed) and make-detail-circles.mjs aasmaan ("As styled" circle).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-aasmaan-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(DIR, 'Aasmaan.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/aasmaan-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'aasmaan');
const pos = '50% 40%';
p.images[0] = {
  src: '/assets/images/aasmaan-new.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Aasmaan — a sky-blue saree with fine gold zari stripes and a pallu hem embroidered with multicolour flowers, worn standing with the pallu swept out to the side',
  source: 'model photography/AI model images (18 Dec 2026)/Aasmaan.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '65%', oy: '88%' };
c.pallu = { img: 0, s: 1.5, ox: '25%', oy: '45%' };
c.colour = { img: 0, s: 1.4, ox: '60%', oy: '55%' };
c.styling = { img: 0, s: 1.3, ox: '62%', oy: '16%', op: '62% 0%' }; // face, earrings and blouse, wide
p.backdrop = { img: 0, pos: '30% 50%', posMobile: '30% 50%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('aasmaan ← ', orig);
