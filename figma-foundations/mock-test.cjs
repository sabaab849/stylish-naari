// Runs plugin/code.js against a STRICT mock of the Figma Plugin API. It cannot prove the plugin works inside Figma, but it
// catches typos, wrong call order (font before text, auto-layout before FILL), invalid enums and unbound references.
// Usage: node mock-test.cjs [--missing-fonts] [--page-limit] [--existing-page]
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const args = process.argv.slice(2);
let idc = 0;
const fail = (m) => { throw new Error('MOCK: ' + m); };
const loaded = new Set();
const fkey = (f) => f && f.family + '|' + f.style;
const stylesById = new Map();
const ENUM = {
  layoutMode: ['NONE', 'HORIZONTAL', 'VERTICAL', 'GRID'], axisSizing: ['FIXED', 'AUTO'], counterAlign: ['MIN', 'CENTER', 'MAX', 'BASELINE'], primaryAlign: ['MIN', 'CENTER', 'MAX', 'SPACE_BETWEEN'],
  sizing: ['FIXED', 'HUG', 'FILL'], autoResize: ['NONE', 'WIDTH_AND_HEIGHT', 'HEIGHT', 'TRUNCATE'], strokeAlign: ['INSIDE', 'OUTSIDE', 'CENTER'],
};
const need = (v, list, what) => { if (!list.includes(v)) fail('bad ' + what + ': ' + v); return v; };
const checkPaints = (arr, what) => {
  if (!Array.isArray(arr)) fail(what + ' must be an array');
  arr.forEach((p) => { if (p.color && 'a' in p.color) fail(what + ' paint colour has an "a" field'); ['r', 'g', 'b'].forEach((k) => { if (p.color && (p.color[k] < 0 || p.color[k] > 1)) fail(what + ' colour out of 0..1'); }); });
  return arr;
};

class Node {
  constructor(type, name) {
    Object.assign(this, { type, id: 'n' + ++idc, name: name || type, children: [], parent: null, width: 100, height: 100, x: 0, y: 0, opacity: 1, rotation: 0 });
    this._fills = []; this._strokes = []; this._layoutMode = 'NONE'; this._fontName = { family: 'Inter', style: 'Regular' }; this._chars = '';
    this._lsh = 'FIXED'; this._lsv = 'FIXED'; this._autoResize = 'WIDTH_AND_HEIGHT'; this._wrap = 'NO_WRAP';
    this.paddingLeft = this.paddingRight = this.paddingTop = this.paddingBottom = 0; this.itemSpacing = 0; this.clipsContent = true;
    this.primaryAxisSizingMode = 'FIXED'; this.counterAxisSizingMode = 'FIXED';
  }
  get fills() { return this._fills; } set fills(v) { this._fills = checkPaints(v, 'fills'); }
  get strokes() { return this._strokes; } set strokes(v) { this._strokes = checkPaints(v, 'strokes'); }
  get layoutMode() { return this._layoutMode; } set layoutMode(v) { if (this.type !== 'FRAME' && this.type !== 'COMPONENT') fail('layoutMode on ' + this.type); this._layoutMode = need(v, ENUM.layoutMode, 'layoutMode'); }
  set primaryAxisSizingMode(v) { this._pas = need(v, ENUM.axisSizing, 'primaryAxisSizingMode'); } get primaryAxisSizingMode() { return this._pas; }
  set counterAxisSizingMode(v) { this._cas = need(v, ENUM.axisSizing, 'counterAxisSizingMode'); } get counterAxisSizingMode() { return this._cas; }
  set counterAxisAlignItems(v) { need(v, ENUM.counterAlign, 'counterAxisAlignItems'); this._caa = v; } get counterAxisAlignItems() { return this._caa; }
  set primaryAxisAlignItems(v) { need(v, ENUM.primaryAlign, 'primaryAxisAlignItems'); this._paa = v; } get primaryAxisAlignItems() { return this._paa; }
  set strokeAlign(v) { need(v, ENUM.strokeAlign, 'strokeAlign'); this._sa = v; } get strokeAlign() { return this._sa; }
  set layoutWrap(v) { if (this._layoutMode !== 'HORIZONTAL') fail('layoutWrap needs HORIZONTAL'); this._wrap = v; } get layoutWrap() { return this._wrap; }
  set counterAxisSpacing(v) { if (this._wrap !== 'WRAP') fail('counterAxisSpacing needs WRAP'); this._cs = v; }
  get cornerRadius() { return this._cr; } set cornerRadius(v) { if (typeof v !== 'number') fail('cornerRadius'); this._cr = v; }
  get fontName() { return this._fontName; }
  set fontName(v) { if (this.type !== 'TEXT') fail('fontName on ' + this.type); if (!loaded.has(fkey(v))) fail('fontName set to unloaded font ' + fkey(v)); this._fontName = v; }
  get characters() { return this._chars; }
  set characters(v) { if (this.type !== 'TEXT') fail('characters on ' + this.type); if (!loaded.has(fkey(this._fontName))) fail('characters written with unloaded font ' + fkey(this._fontName)); this._chars = String(v); }
  get textAutoResize() { return this._autoResize; } set textAutoResize(v) { if (this.type !== 'TEXT') fail('textAutoResize on ' + this.type); this._autoResize = need(v, ENUM.autoResize, 'textAutoResize'); }
  get layoutSizingHorizontal() { return this._lsh; }
  set layoutSizingHorizontal(v) { need(v, ENUM.sizing, 'layoutSizingHorizontal'); if (v === 'FILL') { if (!this.parent || this.parent._layoutMode === 'NONE' || !this.parent._layoutMode) fail('FILL needs an auto-layout parent (' + this.name + ')'); if (this.type === 'TEXT' && this._autoResize === 'WIDTH_AND_HEIGHT') fail('FILL on text with WIDTH_AND_HEIGHT auto-resize (' + this.name + ')'); } if (v === 'HUG' && !(this._layoutMode && this._layoutMode !== 'NONE') && this.type !== 'TEXT') fail('HUG on non auto-layout'); this._lsh = v; }
  get layoutSizingVertical() { return this._lsv; } set layoutSizingVertical(v) { need(v, ENUM.sizing, 'layoutSizingVertical'); this._lsv = v; }
  appendChild(c) { if (!(c instanceof Node)) fail('appendChild non-node'); if (c.parent) c.parent.children = c.parent.children.filter((x) => x !== c); c.parent = this; this.children.push(c); if (this._layoutMode && this._layoutMode !== 'NONE') { c._lsh = c._lsh || 'FIXED'; } }
  resize(w, h) { if (!(w > 0) || !(h > 0)) fail('resize ' + w + 'x' + h + ' on ' + this.name); this.width = w; this.height = h; if (this.type === 'TEXT') this._autoResize = 'NONE'; }
  findOne(fn) { for (const c of this.children) { if (fn(c)) return c; const d = c.findOne(fn); if (d) return d; } return null; }
  createInstance() { if (this.type !== 'COMPONENT') fail('createInstance on non-component'); const clone = (n) => { const c = new Node(n.type === 'COMPONENT' ? 'INSTANCE' : n.type, n.name); ['width', 'height', '_fills', '_strokes', '_layoutMode', '_fontName', '_chars', '_autoResize', '_lsh', '_lsv', '_pas', '_cas'].forEach((k) => { c[k] = Array.isArray(n[k]) ? n[k].slice() : n[k]; }); n.children.forEach((ch) => { const cc = clone(ch); cc.parent = c; c.children.push(cc); }); return c; }; return clone(this); }
  async setTextStyleIdAsync(id) { if (this.type !== 'TEXT') fail('setTextStyleIdAsync on ' + this.type); const s = stylesById.get(id); if (!s || s.kind !== 'text') fail('unknown text style ' + id); this.styleId = id; this._fontName = s.fontName; }
  async setEffectStyleIdAsync(id) { const s = stylesById.get(id); if (!s || s.kind !== 'effect') fail('unknown effect style'); this.effectStyleId = id; }
  set strokeTopWeight(v) { this._st = v; } set strokeBottomWeight(v) { this._sb = v; } set strokeLeftWeight(v) { this._sl = v; } set strokeRightWeight(v) { this._sr = v; }
}
const walkAll = (n, fn) => { fn(n); n.children.forEach((c) => walkAll(c, fn)); };

const fontsAvailable = [];
['Inter', 'Inter Tight'].forEach((f) => ['Regular', 'Medium', 'Semi Bold'].forEach((s) => fontsAvailable.push({ fontName: { family: f, style: s } })));
if (!args.includes('--missing-fonts')) fontsAvailable.push({ fontName: { family: 'Instrument Serif', style: 'Italic' } });

const collections = [], variables = [], textStyles = [], effectStyles = [];
const pages = [new Node('PAGE', 'Page 1')]; if (args.includes('--existing-page')) pages.push(new Node('PAGE', 'FOUNDATIONS'));
pages.forEach((p) => { p.type = 'PAGE'; });
let result = null, done;
const finished = new Promise((r) => { done = r; });
const figma = {
  showUI() {}, viewport: { scrollAndZoomIntoView() {} },
  closePlugin(m) { result = m; done(); },
  root: { children: pages },
  currentPage: pages[0],
  async setCurrentPageAsync(p) { if (!pages.includes(p)) fail('unknown page'); this._cur = p; },
  createPage() { if (args.includes('--page-limit')) throw new Error('page limit'); const p = new Node('PAGE', 'Page'); pages.push(p); return p; },
  createFrame: () => new Node('FRAME', 'Frame'), createRectangle: () => new Node('RECTANGLE', 'Rectangle'), createEllipse: () => new Node('ELLIPSE', 'Ellipse'),
  createText: () => new Node('TEXT', 'Text'), createComponent: () => new Node('COMPONENT', 'Component'),
  createNodeFromSvg(svg) { if (!/^<svg[\s\S]*<\/svg>$/.test(svg)) fail('bad svg'); const f = new Node('FRAME', 'svg'); return f; },
  async listAvailableFontsAsync() { return fontsAvailable; },
  async loadFontAsync(f) { if (!fontsAvailable.some((x) => fkey(x.fontName) === fkey(f)) && fkey(f) !== 'Inter|Regular') fail('loadFont of unavailable ' + fkey(f)); loaded.add(fkey(f)); },
  async getLocalTextStylesAsync() { return textStyles.slice(); }, async getLocalEffectStylesAsync() { return effectStyles.slice(); },
  createTextStyle() { const s = { kind: 'text', id: 'S:t' + ++idc, name: '' }; textStyles.push(s); stylesById.set(s.id, s); return s; },
  createEffectStyle() { const s = { kind: 'effect', id: 'S:e' + ++idc, name: '' }; effectStyles.push(s); stylesById.set(s.id, s); return s; },
  variables: {
    async getLocalVariableCollectionsAsync() { return collections.slice(); }, async getLocalVariablesAsync() { return variables.slice(); },
    createVariableCollection(name) { const c = { id: 'C' + ++idc, name, modes: [{ modeId: 'm' + idc, name: 'Mode 1' }], renameMode(id, n) { this.modes.find((m) => m.modeId === id).name = n; } }; collections.push(c); return c; },
    createVariable(name, c, type) { if (typeof c !== 'object' && typeof c !== 'string') fail('collection'); if (!['COLOR', 'FLOAT', 'STRING', 'BOOLEAN'].includes(type)) fail('var type'); const v = { id: 'V' + ++idc, name, variableCollectionId: c.id, resolvedType: type, values: {}, scopes: ['ALL_SCOPES'], syntax: {}, setValueForMode(m, val) { if (type === 'COLOR' && !(val && 'r' in val)) fail('colour value'); if (type === 'FLOAT' && typeof val !== 'number') fail('float value ' + name); this.values[m] = val; }, setVariableCodeSyntax(p, s) { if (!['WEB', 'ANDROID', 'iOS'].includes(p)) fail('syntax platform'); if (p === 'WEB' && !/^var\(--[a-z0-9-]+\)$/.test(s)) fail('WEB syntax needs var(): ' + s); this.syntax[p] = s; } }; variables.push(v); return v; },
    setBoundVariableForPaint(p, field, v) { if (field !== 'color' || !v || !v.id) fail('bad bind'); return Object.assign({}, p, { boundVariables: { color: { type: 'VARIABLE_ALIAS', id: v.id } } }); },
  },
};
const ctx = vm.createContext({ figma, console, Promise, Math, JSON, Set, Object, Array, String, Number, Error, parseInt, setTimeout });
const code = fs.readFileSync(path.join(__dirname, 'plugin', 'code.js'), 'utf8');
vm.runInContext(code, ctx, { filename: 'code.js' });
Promise.race([finished, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout: plugin never closed')), 20000))]).then(() => {
  console.log('closePlugin:', result);
  const page = pages.find((p) => p.name === 'FOUNDATIONS' && p.children.length);
  if (!page) { console.log('(no FOUNDATIONS content built)'); return; }
  const counts = {}; let unboundText = 0, texts = 0, unstyled = 0;
  page.children.forEach((c) => walkAll(c, (n) => { counts[n.type] = (counts[n.type] || 0) + 1; if (n.type === 'TEXT') { texts++; if (!n.styleId && n.parent && n.parent.type !== 'INSTANCE' && !n.styleId) unstyled++; if (!n.fills.length || !n.fills[0].boundVariables) unboundText++; } }));
  const unboundFills = []; page.children.forEach((c) => walkAll(c, (n) => { if (n.type === 'RECTANGLE' && n.fills.length && !n.fills[0].boundVariables) unboundFills.push(n.name); }));
  console.log('page top-level:', page.children.map((c) => c.name + ' (' + c.type + ')').join(' | '));
  console.log('node counts:', JSON.stringify(counts));
  console.log('variables:', variables.length, 'collections:', collections.map((c) => c.name + '=' + variables.filter((v) => v.variableCollectionId === c.id).length).join(', '));
  console.log('text styles:', textStyles.length, 'effect styles:', effectStyles.length);
  console.log('text nodes:', texts, '| not variable-bound:', unboundText, '| no text style:', unstyled, '| unbound rectangles:', unboundFills.length);
  const ALLSCOPES = variables.filter((v) => v.scopes.includes('ALL_SCOPES')).length; console.log('variables left at ALL_SCOPES:', ALLSCOPES, '| without WEB syntax:', variables.filter((v) => !v.syntax.WEB).length);
  const sections = page.children.find((c) => c.name === 'Foundations').children.map((c) => c.name); console.log('sections:', sections.join(' | '));
}).catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
