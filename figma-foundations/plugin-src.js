// Stylissh Naari — FOUNDATIONS page builder (Figma plugin). GENERATED into plugin/code.js by generate.cjs: edit plugin-src.js
// and tokens-data.cjs, never code.js. `DATA` (the extracted tokens) is injected above this file.
//
// What it does, in order: refuses if a page called FOUNDATIONS already exists (it never overwrites a page) → adds the page →
// creates variables (Colour, Spacing, Radius, Layout) and text and effect styles, skipping any that already exist by name →
// builds the page with Auto Layout, two reusable components (Swatch, Type specimen) and every section bound to the variables.
// Standard Plugin API only. Single mode per collection, so it works on the Starter plan.

const PAGE_NAME = 'FOUNDATIONS';
const FAM = { display: 'Inter Tight', body: 'Inter', serif: 'Instrument Serif' };
const hexRgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const rgbText = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ');
const ALL_COLOURS = [].concat(...Object.values(DATA.colours));
const HEX = {}; ALL_COLOURS.forEach((c) => { HEX[c.name] = c.hex; });

figma.showUI('<p style="font:12px sans-serif;padding:12px">Building the FOUNDATIONS page…</p>', { width: 240, height: 64 });
main().catch((e) => figma.closePlugin('Foundations stopped: ' + (e && e.message ? e.message : e)));

/* ─── Fonts ─────────────────────────────────────────── */
async function resolveFonts() {
  const list = await figma.listAvailableFontsAsync();
  const has = (family, style) => list.some((f) => f.fontName.family === family && f.fontName.style === style);
  const fonts = {}, missing = [];
  const need = new Set(DATA.type.map((t) => t.fam + '|' + t.w));
  need.add('body|Regular'); need.add('display|Medium');
  need.forEach((k) => {
    const [fam, style] = k.split('|');
    if (has(FAM[fam], style)) fonts[k] = { family: FAM[fam], style };
    else {
      missing.push(FAM[fam] + ' ' + style);
      fonts[k] = has('Inter', style) ? { family: 'Inter', style } : { family: 'Inter', style: 'Regular' };
    }
  });
  const loaded = new Set();
  for (const f of Object.values(fonts).concat([{ family: 'Inter', style: 'Regular' }])) {
    const key = f.family + '|' + f.style;
    if (!loaded.has(key)) { loaded.add(key); await figma.loadFontAsync(f); }
  }
  return { fonts, missing };
}

/* ─── Variables ─────────────────────────────────────── */
async function makeVariables() {
  const V = {};
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const coll = (name) => {
    let c = cols.find((x) => x.name === name);
    if (!c) { c = figma.variables.createVariableCollection(name); c.renameMode(c.modes[0].modeId, 'Value'); cols.push(c); }
    return c;
  };
  const make = (c, name, type, value, scopes, syntax, desc) => {
    let v = vars.find((x) => x.name === name && x.variableCollectionId === c.id);
    if (!v) { v = figma.variables.createVariable(name, c, type); vars.push(v); }
    v.setValueForMode(c.modes[0].modeId, value);
    v.scopes = scopes;
    if (syntax) v.setVariableCodeSyntax('WEB', syntax);
    if (desc) v.description = desc;
    V[name] = v;
    return v;
  };

  const colour = coll('Colour');
  const scopeOf = (n) => (/\/text/.test(n) ? ['TEXT_FILL'] : /border/.test(n) ? ['STROKE_COLOR'] : /^(story|studio)\//.test(n) ? ['ALL_FILLS'] :
    /(ink|ivory|accent|focus|error|success)/.test(n) ? ['ALL_FILLS', 'STROKE_COLOR'] : ['FRAME_FILL', 'SHAPE_FILL']);
  ALL_COLOURS.forEach((c) => make(colour, c.name, 'COLOR', hexRgb(c.hex), scopeOf(c.name), 'var(' + c.css + ')', c.role + (c.note ? '. ' + c.note : '')));

  const spacing = coll('Spacing');
  const sp = (n) => (n === 'space/section' ? '--section-spacing' : n === 'space/section-header-gap' ? '--section-header-gap' : '--' + n.replace('/', '-'));
  DATA.spacingFixed.forEach(([n, v, note]) => make(spacing, n, 'FLOAT', v, ['GAP', 'WIDTH_HEIGHT'], 'var(' + sp(n) + ')', 'Fixed step' + (note ? ' (' + note + ')' : '')));
  DATA.spacingFluid.forEach(([n, max, min]) => make(spacing, n, 'FLOAT', max, ['GAP', 'WIDTH_HEIGHT'], 'var(' + sp(n) + ')', 'Desktop value. Phone ' + min + 'px to desktop ' + max + 'px. ' + (DATA.spacingUse[n] || '')));

  const radius = coll('Radius');
  DATA.radius.forEach(([n, v, use]) => make(radius, n, 'FLOAT', v, ['CORNER_RADIUS'], /checkout/.test(n) ? null : 'var(--' + n.replace('/', '-') + ')', use));

  const layout = coll('Layout');
  const L = DATA.layout;
  [['layout/container-width', L.container, '--container-width'], ['layout/page-margin', 48, '--page-margin'], ['layout/grid-gutter', 24, '--grid-gutter'],
    ['layout/header-height', L.headerHeight[0], '--header-height'], ['layout/header-height-compact', L.headerCompact[0], '--header-height-compact'],
    ['layout/announcement-height', L.announcement, '--announcement-height'], ['breakpoint/tablet', 768, null], ['breakpoint/laptop', 1024, null], ['breakpoint/desktop', 1280, null]]
    .forEach(([n, v, css]) => make(layout, n, 'FLOAT', v, ['WIDTH_HEIGHT'], css ? 'var(' + css + ')' : null, 'Desktop value'));
  return V;
}

/* ─── Text and effect styles ────────────────────────── */
async function makeStyles(fonts) {
  const S = {};
  const existing = await figma.getLocalTextStylesAsync();
  for (const t of DATA.type) {
    for (const mode of ['Desktop', 'Mobile']) {
      const name = t.key + '/' + mode;
      let s = existing.find((x) => x.name === name);
      if (!s) { s = figma.createTextStyle(); s.name = name; existing.push(s); }
      s.fontName = fonts[t.fam + '|' + t.w];
      s.fontSize = mode === 'Desktop' ? t.d : t.m;
      s.lineHeight = { unit: 'PERCENT', value: Math.round(t.lh * 1000) / 10 };
      s.letterSpacing = { unit: 'PERCENT', value: Math.round(t.ls * 1000) / 10 };
      s.textCase = t.upper ? 'UPPER' : 'ORIGINAL';
      s.description = t.use + ' (' + t.css + ')';
      S[name] = s;
    }
  }
  const effects = await figma.getLocalEffectStylesAsync();
  const ring = (name, color, spread) => {
    let e = effects.find((x) => x.name === name);
    if (!e) { e = figma.createEffectStyle(); e.name = name; effects.push(e); }
    e.effects = [{ type: 'DROP_SHADOW', color, offset: { x: 0, y: 0 }, radius: 0, spread, visible: true, blendMode: 'NORMAL' }];
    return e;
  };
  S.ringHairline = ring('Ring/Hairline', { r: 0.8667, g: 0.8275, b: 0.7765, a: 1 }, 1);
  S.ringHalo = ring('Ring/Focus halo (checkout)', { r: 0.4392, g: 0.3961, b: 0.3529, a: 0.38 }, 3);
  return S;
}

/* ─── Page ──────────────────────────────────────────── */
async function main() {
  if (figma.root.children.some((p) => p.name === PAGE_NAME)) {
    figma.closePlugin('A page called FOUNDATIONS already exists. Rename or delete it, then run the plugin again. Nothing was changed.');
    return;
  }
  const { fonts, missing } = await resolveFonts();
  let page;
  try { page = figma.createPage(); } catch (e) { page = null; }
  if (!page) { figma.closePlugin('Figma would not add a page. Starter files allow 3 pages: delete or merge one and run again. Nothing was changed.'); return; }
  page.name = PAGE_NAME;
  const V = await makeVariables();
  const S = await makeStyles(fonts);
  await figma.setCurrentPageAsync(page);
  const root = await buildPage(page, V, S);
  figma.viewport.scrollAndZoomIntoView([root]);
  figma.closePlugin('FOUNDATIONS built: ' + Object.keys(V).length + ' variables, ' + DATA.type.length * 2 + ' text styles.' + (missing.length ? ' Missing fonts replaced by Inter: ' + missing.join(', ') + '.' : ''));
}

async function buildPage(page, V, S) {
  /* helpers */
  const paint = (name) => {
    if (!V[name]) throw new Error('No variable ' + name);
    return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: hexRgb(HEX[name]) }, 'color', V[name]);
  };
  const add = (parent, child, fill) => {
    parent.appendChild(child);
    if (fill) { if (child.type === 'TEXT') child.textAutoResize = 'HEIGHT'; child.layoutSizingHorizontal = 'FILL'; } // a wrapping text needs HEIGHT auto-resize before FILL
    return child;
  };
  function F(name, o = {}) {
    const f = figma.createFrame();
    f.name = name;
    f.fills = o.fill ? [paint(o.fill)] : [];
    f.layoutMode = o.dir || 'VERTICAL';
    f.itemSpacing = o.gap || 0;
    f.paddingLeft = f.paddingRight = o.px != null ? o.px : (o.p || 0);
    f.paddingTop = f.paddingBottom = o.py != null ? o.py : (o.p || 0);
    f.counterAxisAlignItems = o.align || 'MIN';
    f.primaryAxisAlignItems = o.justify || 'MIN';
    f.clipsContent = !!o.clip;
    if (o.w || o.h) f.resize(o.w || f.width, o.h || f.height);
    const wFixed = !!o.w, hFixed = !!o.h, vertical = f.layoutMode === 'VERTICAL';
    f.primaryAxisSizingMode = (vertical ? hFixed : wFixed) ? 'FIXED' : 'AUTO';
    f.counterAxisSizingMode = (vertical ? wFixed : hFixed) ? 'FIXED' : 'AUTO';
    if (o.wrap) { f.layoutWrap = 'WRAP'; f.counterAxisSpacing = o.gapY != null ? o.gapY : (o.gap || 0); }
    if (o.stroke) { f.strokes = [paint(o.stroke)]; f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
    if (o.r != null) f.cornerRadius = o.r;
    return f;
  }
  function R(name, w, h, fillVar, o = {}) {
    const r = figma.createRectangle();
    r.name = name; r.resize(w, h);
    r.fills = fillVar ? [paint(fillVar)] : [];
    if (o.r != null) r.cornerRadius = o.r;
    if (o.stroke) { r.strokes = [paint(o.stroke)]; r.strokeWeight = o.sw || 1; r.strokeAlign = 'INSIDE'; }
    return r;
  }
  // text in a named style: style first, then colour; o.width = a wrapping block of that width
  async function T(str, key, o = {}) {
    const st = S[key + '/' + (o.mobile ? 'Mobile' : 'Desktop')];
    if (!st) throw new Error('No text style ' + key);
    const t = figma.createText();
    t.fontName = st.fontName;
    t.characters = str;
    await t.setTextStyleIdAsync(st.id);
    t.fills = [paint(o.color || 'color/text')];
    t.name = o.name || str.slice(0, 40);
    if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
    return t;
  }
  const label = (s, o) => T(s, 'Caption', Object.assign({ color: 'color/text-muted' }, o));

  /* reusable components (parked below the page content in their own frame) */
  const lib = F('Foundation components (used by this page, keep)', { gap: 48, p: 48, fill: 'color/surface', dir: 'HORIZONTAL', align: 'MIN' });
  const SW_W = 208;
  const swatch = figma.createComponent();
  swatch.name = 'Swatch';
  swatch.layoutMode = 'VERTICAL'; swatch.itemSpacing = 8; swatch.fills = [];
  swatch.resize(SW_W, 120); swatch.primaryAxisSizingMode = 'AUTO'; swatch.counterAxisSizingMode = 'FIXED';
  swatch.appendChild(R('chip', SW_W, 88, 'color/bg', { stroke: 'color/border' })); swatch.children[0].layoutSizingHorizontal = 'FILL';
  for (const [nm, key, col] of [['name', 'Product Name', 'color/text'], ['hex', 'Caption', 'color/text'], ['rgb', 'Caption', 'color/text-muted'], ['role', 'Caption', 'color/text-muted']]) {
    const t = await T(nm, key, { color: col, name: nm, width: SW_W });
    add(swatch, t, true);
  }
  swatch.description = 'One colour: chip bound to its variable, name, HEX, RGB and role.';
  lib.appendChild(swatch);

  const specimen = figma.createComponent();
  specimen.name = 'Type specimen';
  specimen.layoutMode = 'VERTICAL'; specimen.itemSpacing = 12; specimen.fills = [];
  specimen.paddingBottom = 28; specimen.resize(1440, 100); specimen.primaryAxisSizingMode = 'AUTO'; specimen.counterAxisSizingMode = 'FIXED';
  specimen.strokes = [paint('color/border')]; specimen.strokeWeight = 1; specimen.strokeAlign = 'INSIDE';
  specimen.strokeTopWeight = 0; specimen.strokeLeftWeight = 0; specimen.strokeRightWeight = 0; specimen.strokeBottomWeight = 1;
  add(specimen, await T('meta', 'Caption', { color: 'color/text-muted', name: 'meta', width: 1440 }), true);
  add(specimen, await T('sample', 'H2', { name: 'sample', width: 1440 }), true);
  specimen.description = 'A text style on show: spec line above, sample set in the style below.';
  lib.appendChild(specimen);
  page.appendChild(lib);

  /* page frame */
  const root = F('Foundations', { w: 1600, p: 80, gap: 128, fill: 'color/bg' });
  page.appendChild(root);
  const section = async (num, title, intro) => {
    const s = F(num + ' ' + title, { gap: 48 });
    const head = F('Header', { gap: 16 });
    add(head, await T(num + '  /  ' + title.toUpperCase(), 'Eyebrow', { color: 'color/text-muted', name: 'eyebrow' }));
    add(head, await T(title, 'H1', { name: 'title' }));
    add(head, await T(intro, 'Body Large', { color: 'color/text-secondary', width: 900, name: 'intro' }));
    add(s, head, true);
    add(root, s, true);
    return s;
  };
  const sub = async (parent, str) => add(parent, await T(str, 'H3', { name: str }), true);
  const note = async (parent, str, w = 1000) => add(parent, await T(str, 'Body', { color: 'color/text-secondary', width: w, name: 'note' }));
  async function table(parent, headers, rows, widths) {
    const t = F('Table', { gap: 0 });
    const row = async (cells, head) => {
      const r = F(head ? 'Header row' : 'Row', { dir: 'HORIZONTAL', gap: 24, py: 12, stroke: null, align: 'MIN' });
      for (let i = 0; i < cells.length; i++) {
        add(r, await T(String(cells[i]), head ? 'Eyebrow' : 'Caption', { color: head ? 'color/text-muted' : 'color/text', width: widths[i], name: 'cell' }));
      }
      const line = R('divider', 100, 1, 'color/border');
      add(t, r, true); add(t, line, true);
    };
    await row(headers, true);
    for (const r of rows) await row(r, false);
    add(parent, t, true);
    return t;
  }

  /* cover */
  const cover = F('Cover', { gap: 24 });
  add(cover, await T('Foundations', 'Display', { name: 'cover title' }));
  add(cover, await T(DATA.brand.name + ': the design system as it is built.', 'H2', { color: 'color/text-secondary', width: 1000, name: 'cover subtitle' }));
  add(cover, await T('Every value was read from the site’s source CSS (tokens.css, homepage.css, shop.css, checkout.css) and brand-guidelines.md. Nothing is estimated from screenshots, and nothing is invented: where the site has no value, this page says so.', 'Body Large', { color: 'color/text-muted', width: 900, name: 'cover note' }));
  add(root, cover, true);

  /* 01 Brand identity */
  const s1 = await section('01', 'Brand Identity', DATA.brand.essence);
  const logo = F('Logo (placeholder)', { w: 360, h: 200, fill: 'color/surface', stroke: 'color/border-strong', align: 'CENTER', justify: 'CENTER', gap: 8 });
  logo.appendChild(await T(DATA.brand.name, 'H2', { name: 'wordmark' }));
  logo.appendChild(await label('Place the logo file here', { name: 'hint' }));
  const brandRow = F('Name and logo', { dir: 'HORIZONTAL', gap: 48, align: 'MIN' });
  brandRow.appendChild(logo);
  const nameCol = F('Name', { gap: 12, w: 900 });
  add(nameCol, await T(DATA.brand.name, 'H2', { name: 'brand name' }));
  add(nameCol, await T(DATA.brand.spellingNote, 'Caption', { color: 'color/text-muted', width: 900, name: 'spelling' }));
  add(nameCol, await T('Logo: ' + DATA.brand.logo, 'Caption', { color: 'color/text-muted', width: 900, name: 'logo files' }));
  brandRow.appendChild(nameCol);
  add(s1, brandRow, true);
  await sub(s1, 'Three words');
  const words = F('Three words', { dir: 'HORIZONTAL', gap: 48 });
  for (const [w, d] of DATA.brand.words) {
    const col = F(w, { gap: 12, w: 420 });
    add(col, await T(w, 'H2', { name: w }));
    add(col, await T(d, 'Body', { color: 'color/text-secondary', width: 420, name: 'desc' }));
    words.appendChild(col);
  }
  add(s1, words, true);
  add(s1, await T(DATA.brand.isNot, 'Body', { color: 'color/text-muted', width: 1000, name: 'is not' }));
  await sub(s1, 'Visual personality (from the brand guidelines)');
  const pers = F('Personality', { gap: 10 });
  for (const [q, n] of DATA.brand.personality) {
    const r = F(q, { dir: 'HORIZONTAL', gap: 16, align: 'CENTER' });
    add(r, await T(q, 'Caption', { width: 220, name: 'quality' }));
    const dots = F('level', { dir: 'HORIZONTAL', gap: 6 });
    for (let i = 1; i <= 5; i++) { const d = figma.createEllipse(); d.resize(12, 12); d.name = 'dot'; d.fills = i <= n ? [paint('color/ink')] : []; d.strokes = [paint('color/ink')]; d.strokeWeight = 1; dots.appendChild(d); }
    r.appendChild(dots); pers.appendChild(r);
  }
  add(s1, pers);
  await sub(s1, 'Core design principles');
  for (const p of DATA.brand.principles) add(s1, await T('•  ' + p, 'Body', { color: 'color/text-secondary', width: 1100, name: 'principle' }));

  /* 02 Colour */
  const s2 = await section('02', 'Color System', 'The palette as implemented: tokens.css, plus the checkout theme that redefines the same tokens on one page. Every chip is bound to a Figma variable in the Colour collection.');
  await note(s2, 'The brand is monochrome by design: Ink on Ivory. Primary = Ink, secondary = Ivory, accent = Ink (the accent is ink). Colour lives in the photography; studio and story colours are for campaign and Colour Story use only. Not defined by the site, and not invented here: ' + DATA.notDefined.join('; ') + '.', 1200);
  const swatches = async (title, list, desc) => {
    await sub(s2, title);
    if (desc) add(s2, await T(desc, 'Caption', { color: 'color/text-muted', width: 1100, name: 'group note' }));
    const w = F(title, { dir: 'HORIZONTAL', gap: 24, wrap: true, gapY: 32, w: 1440 });
    add(s2, w, true);
    for (const c of list) {
      const inst = swatch.createInstance();
      inst.name = c.name;
      const set = (n, v) => { const x = inst.findOne((y) => y.type === 'TEXT' && y.name === n); x.characters = v; };
      set('name', c.name); set('hex', c.hex + '   ' + c.css); set('rgb', 'RGB ' + rgbText(c.hex)); set('role', c.role);
      inst.findOne((y) => y.name === 'chip').fills = [paint(c.name)];
      w.appendChild(inst);
    }
  };
  await swatches('Neutrals and surfaces', DATA.colours.foundation, 'Primary background = color/bg. Secondary background = color/surface. Elevated surface = color/warm-white. Border and divider are the same token, color/border.');
  await swatches('Interactive', DATA.colours.interactive);
  await swatches('Semantic (functional)', DATA.colours.functional, 'Only success and error exist in the implementation.');
  await swatches('Studio neutrals (campaign backgrounds only)', DATA.colours.studio);
  await swatches('Colour Story (content colours, one section only)', DATA.colours.story);
  await swatches('Checkout theme (page-scoped overrides)', DATA.colours.checkout, 'checkout.css redefines the tokens on body.co: a warmer palette used only on /checkout.');

  /* 03 Typography */
  const s3 = await section('03', 'Typography', 'Three families, five weights, one fluid scale. Every style exists as a Desktop (1440px) and a Mobile (390px) text style: the site scales smoothly between them with clamp().');
  await sub(s3, 'Families');
  const fam = F('Families', { dir: 'HORIZONTAL', gap: 48 });
  const famStyle = ['Display', 'Body Large', 'Accent Serif Italic'];
  for (let i = 0; i < DATA.fonts.length; i++) {
    const f = DATA.fonts[i];
    const col = F(f.family, { gap: 10, w: 420, p: 24, stroke: 'color/border' });
    add(col, await T(f.family, famStyle[i] === 'Display' ? 'H1' : famStyle[i], { name: 'family' }));
    add(col, await T(f.token + '\n' + f.weights + '\n' + f.use, 'Caption', { color: 'color/text-muted', width: 372, name: 'spec' }));
    fam.appendChild(col);
  }
  add(s3, fam, true);
  await sub(s3, 'Type scale');
  for (const t of DATA.type) {
    const inst = specimen.createInstance();
    inst.name = t.key;
    const meta = inst.findOne((y) => y.type === 'TEXT' && y.name === 'meta');
    meta.characters = t.key + '   |   ' + FAM[t.fam] + ' ' + t.w + '   |   ' + t.d + 'px desktop / ' + t.m + 'px phone   |   line-height ' + t.lh + '   |   tracking ' + t.ls + 'em' + (t.upper ? '   |   uppercase' : '') + '   |   ' + t.css + '   |   ' + t.use;
    const sample = inst.findOne((y) => y.type === 'TEXT' && y.name === 'sample');
    const st = S[t.key + '/Desktop'];
    sample.fontName = st.fontName;
    sample.characters = t.key === 'Product Price' ? '₹ 24,500' : t.key === 'Eyebrow' ? 'New arrivals' : t.key === 'Header Nav' ? 'Shop    Edits    Craft    About' : t.key === 'Accent Serif Italic' ? 'in the present tense' : 'Banarasi, in the present tense.';
    await sample.setTextStyleIdAsync(st.id);
    sample.fills = [paint(t.key === 'Product Descriptor' ? 'color/text-muted' : 'color/text')];
    add(s3, inst, true);
  }
  await note(s3, DATA.typeNotDefined, 1200);

  /* 04 Spacing */
  const s4 = await section('04', 'Spacing System', 'The site is built on a 4px base with two scales: fixed steps (spacing/1 to 12) and a fluid, responsive scale (space/2xs to 3xl) that grows from phone to desktop. It is not forced into an 8-point system.');
  const bars = async (title, rows, fn) => {
    await sub(s4, title);
    const g = F(title, { gap: 14 });
    for (const r of rows) {
      const [n, w, text] = fn(r);
      const line = F(n, { dir: 'HORIZONTAL', gap: 24, align: 'CENTER' });
      add(line, await T(n, 'Caption', { width: 220, name: 'token' }));
      line.appendChild(R('bar', Math.max(1, Math.min(w, 700)), 16, 'color/ink'));
      add(line, await T(text, 'Caption', { color: 'color/text-muted', width: 520, name: 'value' }));
      g.appendChild(line);
    }
    add(s4, g, true);
  };
  await bars('Fixed steps', DATA.spacingFixed, (r) => [r[0], r[1], r[1] + 'px' + (r[2] ? '   (' + r[2] + ')' : '')]);
  await bars('Fluid scale (bar = desktop value)', DATA.spacingFluid, (r) => [r[0], r[1], 'phone ' + r[2] + 'px  to  desktop ' + r[1] + 'px   ' + (DATA.spacingUse[r[0]] || '')]);
  await sub(s4, 'Reference scale vs the site');
  await table(s4, ['Reference', 'Where the site has it'], DATA.spacingCompare.map((r) => [r[0] + 'px', r[1]]), [140, 900]);

  /* 05 Layout */
  const s5 = await section('05', 'Layout and Grid', 'Container ' + DATA.layout.container + 'px, centred, with a page margin that steps down with the screen. The grid is 12 columns on laptop and desktop, 8 on tablet and 4 on phone.');
  await table(s5, ['Breakpoint', 'Width (px)', 'Columns', 'Page margin', 'Gutter', 'Notes'],
    DATA.layout.breakpoints.map((b) => [b[0], b[1], b[2], b[3] + 'px', b[4] + 'px', b[5]]), [120, 140, 100, 120, 100, 520]);
  for (const o of DATA.layout.other) add(s5, await T(o, 'Caption', { color: 'color/text-muted', width: 1200, name: 'layout note' }));
  const grid = (name, w, cols, margin, gutter, h) => {
    const g = F(name, { w, h, fill: 'color/surface', dir: 'HORIZONTAL', gap: gutter, px: margin, py: 0 });
    for (let i = 0; i < cols; i++) {
      const c = R('col', 10, h, 'color/border-strong'); c.opacity = 0.45;
      g.appendChild(c); c.layoutSizingHorizontal = 'FILL';
    }
    return g;
  };
  await sub(s5, 'Grid demonstrations (true size)');
  const wrap = async (title, node) => { const f = F(title, { gap: 12 }); f.appendChild(await label(title, { name: 'caption' })); f.appendChild(node); return f; };
  add(s5, await wrap('Desktop, 1440: 12 columns, margin 48, gutter 24', grid('Desktop grid', 1440, 12, 48, 24, 220)));
  const small = F('Tablet and phone', { dir: 'HORIZONTAL', gap: 48, align: 'MIN' });
  small.appendChild(await wrap('Tablet, 820: 8 columns, margin 32, gutter 16', grid('Tablet grid', 820, 8, 32, 16, 220)));
  small.appendChild(await wrap('Phone, 390: 4 columns, margin 16, gutter 12', grid('Phone grid', 390, 4, 16, 12, 220)));
  add(s5, small);

  /* 06 Borders, radius, elevation */
  const s6 = await section('06', 'Borders, Radius and Elevation', 'Flat by design: hairlines instead of shadows, 0 radius on images and 2px on controls. The only soft edge is the checkout theme’s 3px.');
  await sub(s6, 'Radius');
  const rad = F('Radius', { dir: 'HORIZONTAL', gap: 40, align: 'MIN' });
  for (const [n, v, use] of DATA.radius) {
    const c = F(n, { gap: 10, w: 220 });
    const box = R(n, 120, 120, 'color/surface-2', { r: v === 999 ? 60 : v, stroke: 'color/border-strong' });
    c.appendChild(box);
    add(c, await T(n + '   ' + v + 'px', 'Caption', { width: 220, name: 'name' }));
    add(c, await T(use, 'Caption', { color: 'color/text-muted', width: 220, name: 'use' }));
    rad.appendChild(c);
  }
  add(s6, rad);
  await sub(s6, 'Borders');
  const bor = F('Borders', { gap: 18 });
  const bdef = [['color/border', 1, DATA.borders[0][1]], ['color/border-strong', 1, DATA.borders[1][1]], ['color/ink', 1, DATA.borders[2][1]]];
  for (const [col, w, use] of bdef) {
    const r = F(col, { dir: 'HORIZONTAL', gap: 24, align: 'CENTER' });
    r.appendChild(R('sample', 320, w, col));
    add(r, await T(w + 'px ' + col + '   ' + use, 'Caption', { width: 800, name: 'use' }));
    bor.appendChild(r);
  }
  add(s6, bor);
  await sub(s6, 'Elevation');
  const el = F('Elevation', { dir: 'HORIZONTAL', gap: 40, align: 'MIN' });
  const ringDemo = async (name, style, text) => {
    const c = F(name, { gap: 12, w: 260 });
    const box = F(name + ' sample', { w: 220, h: 88, fill: 'color/warm-white' });
    if (style) await box.setEffectStyleIdAsync(style.id);
    c.appendChild(box);
    add(c, await T(name, 'Caption', { width: 260, name: 'name' }));
    add(c, await T(text, 'Caption', { color: 'color/text-muted', width: 260, name: 'text' }));
    el.appendChild(c);
  };
  await ringDemo('None', null, DATA.elevation[0][1]);
  await ringDemo('Hairline ring', S.ringHairline, DATA.elevation[1][1]);
  await ringDemo('Focus halo (checkout)', S.ringHalo, DATA.elevation[4][1]);
  add(s6, el);
  add(s6, await T(DATA.elevation[2][0] + ': ' + DATA.elevation[2][1] + '   ' + DATA.elevation[3][0] + ': ' + DATA.elevation[3][1], 'Caption', { color: 'color/text-muted', width: 1200, name: 'more' }));

  /* 07 Imagery */
  const s7 = await section('07', 'Imagery and Art Direction', 'The sarees carry the colour. Photography is full-bleed and uncropped by UI: no frames, no radius, no overlays except the one permitted shade behind live text.');
  const crops = F('Crop system', { dir: 'HORIZONTAL', gap: 24, wrap: true, gapY: 32, w: 1440, align: 'MIN' });
  add(s7, crops, true);
  for (const [name, w, h, use] of DATA.crops) {
    const H = 240, W = Math.round(H * w / h);
    const c = F(name, { gap: 10, w: Math.max(W, 180) });
    const ph = F(w + ':' + h + ' placeholder', { w: W, h: H, fill: 'color/surface-2', align: 'CENTER', justify: 'CENTER' });
    ph.appendChild(await T(w + ' : ' + h, 'H3', { name: 'ratio' }));
    c.appendChild(ph);
    add(c, await T(name, 'Caption', { width: Math.max(W, 180), name: 'name' }));
    add(c, await T(use, 'Caption', { color: 'color/text-muted', width: Math.max(W, 180), name: 'use' }));
    crops.appendChild(c);
  }
  for (const line of DATA.imagery) add(s7, await T('•  ' + line, 'Body', { color: 'color/text-secondary', width: 1200, name: 'imagery note' }));
  add(s7, await T('Photographs are not embedded in this page. Each frame above is a ratio placeholder in color/surface-2: drop the real photograph in as a fill.', 'Caption', { color: 'color/text-muted', width: 1200, name: 'placeholder note' }));

  /* 08 Iconography */
  const s8 = await section('08', 'Iconography', DATA.icons.family + ' ' + DATA.icons.stroke + ' ' + DATA.icons.sizes);
  const icons = F('Icons', { dir: 'HORIZONTAL', gap: 40, wrap: true, gapY: 32, w: 1440 });
  add(s8, icons, true);
  for (const [name, body, group] of DATA.icons.set) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1F1A16" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
    const cell = F(name, { gap: 10, w: 120, align: 'CENTER' });
    const tile = F(name + ' tile', { w: 72, h: 72, fill: 'color/surface', align: 'CENTER', justify: 'CENTER' });
    const ic = figma.createNodeFromSvg(svg); ic.name = name + ' icon';
    tile.appendChild(ic);
    cell.appendChild(tile);
    cell.appendChild(await T(name, 'Caption', { name: 'name' }));
    cell.appendChild(await T(group, 'Caption', { color: 'color/text-muted', name: 'group' }));
    icons.appendChild(cell);
  }

  /* 09 Components and states */
  const s9 = await section('09', 'Component Specs and States', 'The components as built, with the exact numbers. Live examples use the same variables and text styles as the page above.');
  const demo = F('Examples', { dir: 'HORIZONTAL', gap: 32, align: 'CENTER', wrap: true, gapY: 32, w: 1440 });
  add(s9, demo, true);
  const btn = async (name, fill, text, stroke) => {
    const b = F(name, { dir: 'HORIZONTAL', h: 48, px: 24, fill, r: 2, align: 'CENTER', justify: 'CENTER', stroke });
    b.appendChild(await T('Add to bag', 'Nav and Button', { color: text, name: 'label' }));
    const c = F(name + ' wrap', { gap: 8, align: 'MIN' });
    c.appendChild(b); c.appendChild(await label(name, { name: 'caption' }));
    demo.appendChild(c);
  };
  await btn('Filled', 'color/accent', 'color/accent-contrast');
  await btn('Filled, hover', 'color/accent-hover', 'color/accent-contrast');
  await btn('Filled, disabled', 'color/surface-2', 'color/text-muted');
  await btn('Outline', null, 'color/text', 'color/ink');
  const field = async (name, stroke, msg) => {
    const c = F(name, { gap: 8, w: 300 });
    add(c, await T('Email address', 'Nav and Button', { name: 'label' }));
    const inp = F('input', { dir: 'HORIZONTAL', h: 48, w: 300, px: 16, fill: 'color/bg', r: 2, stroke, align: 'CENTER' });
    inp.appendChild(await T('asha@example.com', 'Body', { name: 'value' }));
    c.appendChild(inp);
    if (msg) add(c, await T(msg, 'Caption', { color: 'color/error', width: 300, name: 'error' }));
    c.appendChild(await label(name, { name: 'caption' }));
    demo.appendChild(c);
  };
  await field('Input, default', 'color/border');
  await field('Input, focus', 'color/ink');
  await field('Input, error', 'color/error', 'Enter an email address like name@example.com.');
  const card = F('Product card', { gap: 0, w: 240 });
  card.appendChild(R('image 3:4', 240, 320, 'color/surface'));
  const ct = F('text', { gap: 4, w: 240, py: 16 });
  add(ct, await T('Kairi', 'Product Name', { name: 'title' }));
  add(ct, await T('Chartreuse and rose ombré, silk', 'Product Descriptor', { color: 'color/text-muted', width: 240, name: 'descriptor' }));
  add(ct, await T('₹ 24,500', 'Product Price', { name: 'price' }));
  ct.itemSpacing = 4; add(card, ct, true);
  demo.appendChild(card);
  for (const c of DATA.components) {
    const col = F(c.name, { gap: 6 });
    add(col, await T(c.name, 'H3', { name: c.name }), true);
    for (const line of c.spec) add(col, await T('•  ' + line, 'Caption', { color: 'color/text-secondary', width: 1200, name: 'spec' }));
    add(s9, col, true);
  }
  await sub(s9, 'Interactive states');
  await table(s9, ['State', 'Treatment'], DATA.states, [160, 1100]);
  await sub(s9, 'Motion');
  await table(s9, ['Token', 'Value'], DATA.motion, [260, 600]);

  /* verification */
  const sv = await section('10', 'Verification Notes', 'What was checked against the implementation, and what could not be.');
  for (const u of DATA.unverified) add(sv, await T('•  ' + u, 'Body', { color: 'color/text-secondary', width: 1200, name: 'note' }));

  // park the components frame below the content
  lib.x = 0; lib.y = root.height + 240; root.x = 0; root.y = 0;
  return root;
}
