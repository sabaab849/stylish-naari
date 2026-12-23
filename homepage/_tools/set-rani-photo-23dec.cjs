// Rani: new model photograph (client, 23 Dec 2026), seated on the floor against a cushion on a wooden crate, eyes closed,
// hand at her ear, rani-pink Paithani with a cream and floral pallu. Replaces slide 1 (rani.jpg, a 1088px chat copy cropped
// with a frame). The new file is 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown whole (no frame, 2:3).
// Original: model photography/AI model images (23 Dec 2026)/Rani.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs rani ("As styled" circle; the others come from the real photos).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-rani-photo-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(DIR, 'Rani.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/rani-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'rani');
const old = p.images[0];
p.images[0] = {
  src: '/assets/images/rani-new.jpg',
  width: 1024,
  height: 1536,
  pos: '45% 45%',
  alt: 'Rani — a rani-pink Paithani saree with cream and gold polka dots, a floral border and a cream pallu woven with red and green flowers, worn seated on the floor against a cushion',
  source: 'model photography/AI model images (23 Dec 2026)/Rani.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '30%', oy: '88%' };
c.pallu = { img: 0, s: 1.5, ox: '75%', oy: '75%' };
c.colour = { img: 0, s: 1.4, ox: '60%', oy: '50%' };
c.styling = { img: 0, s: 1.3, ox: '38%', oy: '32%', op: '38% 22%' }; // face, jhumka, necklace, bangles and blouse, wide
p.backdrop = { img: 0, pos: '60% 60%', posMobile: '60% 60%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('rani ←', orig, '(was', old.src + ')');
