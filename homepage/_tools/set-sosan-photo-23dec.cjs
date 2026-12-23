// Sosan: new model photograph (client, 23 Dec 2026), seated side-on on a carved wooden bench, chin on her hand, purple
// floral Banarasi, pallu spread. Replaces slide 1 (sosan.jpg, a 1088px chat copy cropped with a frame). The new file is
// 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown whole (no frame, 2:3). Original:
// model photography/AI model images (23 Dec 2026)/Sosan.png. Crop centres are shares of the whole photo.
// Then: make-slide-cuts.mjs sosan and make-detail-circles.mjs sosan ("As styled" circle; the others come from the real photos).
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-sosan-photo-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(DIR, 'Sosan.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/sosan-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'sosan');
const old = p.images[0];
p.images[0] = {
  src: '/assets/images/sosan-new.jpg',
  width: 1024,
  height: 1536,
  pos: '40% 40%',
  alt: 'Sosan — a purple Banarasi saree woven with large orange and lilac peonies and a broad lilac zari border, worn seated side-on on a carved wooden bench',
  source: 'model photography/AI model images (23 Dec 2026)/Sosan.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '40%', oy: '88%' };
c.pallu = { img: 0, s: 1.5, ox: '70%', oy: '60%' };
c.colour = { img: 0, s: 1.4, ox: '50%', oy: '75%' };
c.styling = { img: 0, s: 1.3, ox: '40%', oy: '36%', op: '40% 28%' }; // face, jhumka, necklace and blouse, wide
p.backdrop = { img: 0, pos: '50% 60%', posMobile: '50% 60%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('sosan ←', orig, '(was', old.src + ')');
