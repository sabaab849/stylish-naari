// Gulaal: new AI model photograph (client, 18 Dec 2026), standing among red roses, looking back over her shoulder, pallu falling in stripes.
// Replaces slide 1 (gulaal.jpg). 1024×1536, kept at its own size (never upscaled), JPEG q2 4:4:4, shown whole (no 3:4 frame: head to hem,
// roses and all). Original: model photography/AI model images (18 Dec 2026)/Gulaal.png. Crop centres are shares of the whole photo.
// Then: make-detail-circles.mjs gulaal ("As styled" circle). The other circles and the close-up slides come from the real photos.
// Run from homepage/: FFMPEG=<ffmpeg.exe> node _tools/set-gulaal-photo-18dec.cjs <chat image>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg';
const DIR = path.join('..', 'model photography', 'AI model images (18 Dec 2026)');
const orig = path.join(DIR, 'Gulaal.png');
fs.mkdirSync(DIR, { recursive: true });
if (process.argv[2]) fs.copyFileSync(process.argv[2], orig);
const out = 'assets/images/gulaal-new.jpg';
execFileSync(FF, ['-v', 'error', '-y', '-i', orig, '-pix_fmt', 'yuvj444p', '-q:v', '2', out]);

const file = 'assets/data/products.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const p = data.products.find((x) => x.slug === 'gulaal');
const pos = '45% 40%';
p.images[0] = {
  src: '/assets/images/gulaal-new.jpg',
  width: 1024,
  height: 1536,
  pos,
  alt: 'Gulaal — a rose-pink Banarasi saree woven with gold, with a red pallu of striped zari borders, worn standing among red roses and looking back over the shoulder',
  source: 'model photography/AI model images (18 Dec 2026)/Gulaal.png',
};
const c = (p.crops = p.crops || {});
c.silhouette = { img: 0 };
c.fall = { img: 0, s: 1.5, ox: '45%', oy: '85%' };
c.pallu = { img: 0, s: 1.5, ox: '40%', oy: '55%' };
c.colour = { img: 0, s: 1.4, ox: '40%', oy: '38%' };
c.styling = { img: 0, s: 1.3, ox: '45%', oy: '16%', op: '45% 0%' }; // face, earring, rose and blouse back, wide
p.backdrop = { img: 0, pos: '68% 50%', posMobile: '68% 50%' };
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log('gulaal ← ', orig);
