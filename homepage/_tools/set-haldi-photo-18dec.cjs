// Haldi: new model photograph (client, 18 Dec 2026), seated on a velvet bench, looking down over her shoulder, pallu spread.
// Replaces slide 1 (haldi.jpg). 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown whole (no frame, 2:3,
// as before). Original: model photography/AI model images (18 Dec 2026)/Haldi.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs haldi ("As styled" circle). The other circles and the close-up slides come from the real photos.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-haldi-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(DIR, 'Haldi.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/haldi-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'haldi');
const pos = '50% 40%';
p.images[0] = {
  src: '/assets/images/haldi-new.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Haldi — a turmeric-yellow Banarasi saree with a broad gold zari border and a pallu woven with trees, an elephant and animals, worn seated on a velvet bench',
  source: 'model photography/AI model images (18 Dec 2026)/Haldi.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '45%', oy: '85%' };
c.pallu = { img: 0, s: 1.5, ox: '60%', oy: '75%' };
c.colour = { img: 0, s: 1.4, ox: '60%', oy: '60%' };
c.styling = { img: 0, s: 1.3, ox: '62%', oy: '45%', op: '62% 36%' }; // face, jhumka, jasmine and blouse back, wide
p.backdrop = { img: 0, pos: '60% 70%', posMobile: '60% 70%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('haldi ← ', orig);
