// Darbar: new AI model photograph (client, 18 Dec 2026), standing in a studio looking back over her shoulder, pallu trailing.
// Replaces slide 1 (darbar.jpg). 1024×1444, kept at its own size (never upscaled), JPEG q2 4:4:4. Original: model photography/
// AI model images (18 Dec 2026)/Darbar.png. 3:4 window from the bottom (only a strip of backdrop above the head is cut), so
// the whole pallu stays in. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs darbar ("As styled" circle) and make-slide-cuts.mjs darbar.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-darbar-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(DIR, 'Darbar.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/darbar-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'darbar');
const pos = '50% 60%';
p.images[0] = {
  src: '/assets/images/darbar-new.jpg',
  width: 1024,
  height: 1444,
  pos,
  alt: 'Darbar — a black Kalamkari saree with painted processions of elephants and palanquins, a green border, a magenta zari edge and a peacock pallu, worn standing and looking back over the shoulder',
  source: 'model photography/AI model images (18 Dec 2026)/Darbar.png',
  frame: { x: 0, y: 0.0547, w: 1, h: 0.9453 }, // 3:4 window: 1024×1365 px of the photo
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.colour = { img: 0, s: 1.4, ox: '45%', oy: '55%' };
c.pallu = { img: 0, s: 1.8, ox: '55%', oy: '75%' };
c.motif = { img: 0, s: 2.6, ox: '62%', oy: '88%' };
c.styling = { img: 0, s: 1.3, ox: '52%', oy: '21%', op: '52% 10%' }; // face, earring and blouse back, wide
p.backdrop = { img: 0, pos, posMobile: pos };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('darbar ← ', orig);
