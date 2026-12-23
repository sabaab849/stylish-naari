// Khus: new AI model photograph (client, 23 Dec 2026), standing in profile, looking back, with a jasmine-wound plait, against a dappled brown backdrop.
// Replaces slide 1 (khus.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (23 Dec 2026)/Khus.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs khus (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-khus-ai-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Khus.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/khus-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'khus');
const pos = '50% 25%';
p.images[0] = {
  src: '/assets/images/khus-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Khus — a sage green saree with woven buti, a zari border and coloured square motifs on the pallu, worn in profile with a jasmine-wound plait against a dappled brown backdrop',
  source: 'model photography/AI model images (23 Dec 2026)/Khus.png',
  // no frame: her head sits at the top edge, so the photo is shown whole (2:3)
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '55%', oy: '94%' };     // the zari border at the hem
c.pallu = { img: 0, s: 1.5, ox: '55%', oy: '66%' };    // the pallu with its coloured square motifs
c.colour = { img: 0, s: 1.4, ox: '62%', oy: '55%' };   // the sage body with buti
c.styling = { img: 0, s: 1.3, ox: '50%', oy: '15%', op: '50% 5%' }; // face, earrings, necklace and the jasmine plait, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('khus ←', orig);
