// Mehfil: new AI model photograph (client, 23 Dec 2026), perched on an armchair, laughing, one hand raised to her forehead.
// Replaces slide 1 (mehfil.jpg); the original product, print, border and blouse slides after it are unchanged.
// Kept at the generator's full size, 1024×1536 (never upscaled), JPEG q2 4:4:4.
// Original: model photography/AI model images (23 Dec 2026)/Mehfil.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs mehfil (the "As styled" circle). The reel was made from the older picture.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-mehfil-ai-23dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const ORIG_DIR = path.join('..', 'model photography', 'AI model images (23 Dec 2026)');
const orig = path.join(ORIG_DIR, 'Mehfil.png');
fs.mkdirSync(ORIG_DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/mehfil-ai.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'mehfil');
const pos = '45% 35%';
p.images[0] = {
  src: '/assets/images/mehfil-ai.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Mehfil — a rani pink saree with woven floral buti and a broad gold medallion border and pallu, worn perched on an armchair, laughing with one hand raised to her forehead',
  source: 'model photography/AI model images (23 Dec 2026)/Mehfil.png',
  frame: { x: 0, y: 0.08, w: 1, h: 0.8889 }, // 3:4 window: keeps her raised hand and her feet
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '20%', oy: '84%' };     // the medallion border at the hem
c.pallu = { img: 0, s: 1.5, ox: '75%', oy: '75%' };    // the pallu, broad gold medallions
c.colour = { img: 0, s: 1.4, ox: '25%', oy: '62%' };   // rani pink body with floral buti
c.styling = { img: 0, s: 1.3, ox: '45%', oy: '24%', op: '45% 14%' }; // face, jhumkas, necklace and blouse, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('mehfil ←', orig);
