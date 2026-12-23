// Palash: new model photograph (client, 23 Dec 2026), looking back over her shoulder, a pink flower in her hair, long hair
// down, sheer orange saree with the violet, green and yellow diamond border running across the pallu. Replaces slide 1
// (palash.jpg, a 963px chat copy). The new file is 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown
// whole (no frame, 2:3). Original: model photography/AI model images (23 Dec 2026)/Palash.png. Crop centres are shares of the photo.
// Then: make-detail-circles.mjs palash ("As styled" circle; the others come from the real photos).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-palash-photo-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(DIR, 'Palash.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/palash-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'palash');
const old = p.images[0];
p.images[0] = {
  src: '/assets/images/palash-new.jpg',
  width: 1024,
  height: 1536,
  pos: '60% 30%',
  alt: 'Palash — a sheer orange saree with small flowering stems and a wide ivory, violet, green and yellow diamond border across the pallu, worn looking back over the shoulder with a pink flower in her hair',
  source: 'model photography/AI model images (23 Dec 2026)/Palash.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '60%', oy: '90%' };
c.pallu = { img: 0, s: 1.5, ox: '62%', oy: '60%' };
c.colour = { img: 0, s: 1.4, ox: '75%', oy: '85%' };
c.styling = { img: 0, s: 1.3, ox: '58%', oy: '20%', op: '58% 10%' }; // face, jhumka, hair flower and the pallu, wide
p.backdrop = { img: 0, pos: '62% 40%', posMobile: '62% 40%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('palash ←', orig, '(was', old.src + ')');
