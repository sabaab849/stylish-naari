// Megh: new model photograph (client, 18 Dec 2026), seated on a carved stool, chin on her knee, pallu draped over it.
// Replaces slide 1 (megh.jpg). 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown whole (no frame, 2:3,
// as before). Original: model photography/AI model images (18 Dec 2026)/Megh.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs megh ("As styled" circle). The other circles and the close-up slides come from the real photos.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-megh-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(DIR, 'Megh.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/megh-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'megh');
const pos = '50% 40%';
p.images[0] = {
  src: '/assets/images/megh-new.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Megh — a slate-lavender tissue Banarasi saree woven with gold flowers and a multicolour floral pallu, worn seated on a carved wooden stool with the pallu draped over her knee',
  source: 'model photography/AI model images (18 Dec 2026)/Megh.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '50%', oy: '88%' };
c.pallu = { img: 0, s: 1.5, ox: '60%', oy: '72%' };
c.colour = { img: 0, s: 1.4, ox: '45%', oy: '55%' };
c.styling = { img: 0, s: 1.3, ox: '50%', oy: '20%', op: '50% 2%' }; // face, earrings, bangle and the draped tissue, wide
p.backdrop = { img: 0, pos: '72% 55%', posMobile: '72% 55%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('megh ← ', orig);
