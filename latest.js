// step 423 · SALT OKUNUR senior cila taramasi: 01 + 02 (tasma, cakisma, renk, stil, 12 px, kontrast, 44 px, uzun tire, yer tutucu, prototip, acik isler). Hicbir sey degistirmez.
const report = { done: [], errors: [], ozet: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const vars = await figma.variables.getLocalVariablesAsync();
const varName = new Map(vars.map(v => [v.id, v.name.replace(/^color\//, '')]));

// yatirimci yolu (oncelikli ekranlar)
const PATH = /^(Home \/ Main|Search|Clubs \/ Club card|Facilities \/ Stadium card|Log in ·|Profiles \/ Player \/ Own profile( ·| \/ Account menu)|Notifications \/ Notifications|Messenger \/ (Default|Chat list|Thread)|Shortlists \/ Shortlists)/;
// grafik ici: renk ve tasma olculmez
const GRAPH = /^(Flag|Club crest|Silhouette|Icon$|Glyph|Social icon|Social links|Logo|Map area|Map tint|Pitch|Hero visual|Photo$|Gallery photo|Player photo|Person photo|Stage|Scrim|Google|Lightbox|Map marker|Map cluster)/;
// bilincli birakilanlar (ayri listelenir)
const KNOWN = /(Lightbox|menu|dialog|^Messages$|Ticker|Filter chip|Chips|Tabs|Tab ·|Gallery photo|Key facts|Catalogue|Preview)/i;
const VEC = { VECTOR: 1, BOOLEAN_OPERATION: 1, STAR: 1, LINE: 1, POLYGON: 1 };
const FLOW = /^Flow ·/;

const B = {};
function add(cat, key, where, star) {
  if (!B[cat]) B[cat] = new Map();
  let g = B[cat].get(key);
  if (!g) { g = { n: 0, s: 0, ex: where }; B[cat].set(key, g); }
  g.n++; if (star) { if (!g.s) g.ex = where; g.s++; }
}
const list = (cat, k) => !B[cat] ? [] : [...B[cat].entries()].sort((a, b) => (b[1].s > 0) - (a[1].s > 0) || b[1].n - a[1].n).slice(0, k || 15).map(([key, g]) => (g.s ? '* ' : '') + g.n + 'x ' + key + ' @ ' + g.ex);
const total = cat => !B[cat] ? '0' : [...B[cat].values()].reduce((a, g) => a + g.n, 0) + ' (' + B[cat].size + ' grup)';

// ekranlar
const platforms = p02.children.filter(n => n.type === 'SECTION' && (n.name === 'Web' || n.name === 'Mobile'));
const screens = [];
for (const pl of platforms) for (const c of pl.children) {
  if (c.type === 'SECTION') { for (const s of c.children) if (s.type === 'FRAME' && !FLOW.test(s.name)) screens.push({ page: '02', plat: pl.name, sec: c.name, s, proto: !/^Note /.test(s.name) }); }
  else if (c.type === 'FRAME' && !FLOW.test(c.name)) screens.push({ page: '02', plat: pl.name, sec: '(kok)', s: c, proto: false });
}
const units01 = [];
for (const c of p01.children) {
  if (/Archive/i.test(c.name)) continue;
  if (c.type === 'SECTION') { for (const s of c.children) units01.push({ page: '01', plat: '01', sec: c.name, s }); }
  else units01.push({ page: '01', plat: '01', sec: '(kok)', s: c });
}

const solidTop = n => { if (!('fills' in n) || !Array.isArray(n.fills)) return null; const f = n.fills.filter(p => p.visible !== false && p.opacity !== 0); return f.length ? f[f.length - 1] : null; };
const lin = v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const lum = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const blend = (f, a, b) => ({ r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a) });
// kontrast yalniz zemini net olan metinde: foto, gradyan ya da arkada ayri katman varsa olculmez
function bgFor(node) {
  let x = node, layers = [];
  while (x.parent && x.parent.type !== 'SECTION' && x.parent.type !== 'PAGE') {
    const par = x.parent;
    const nb = BB(x);
    if (nb && 'children' in par) for (const sib of par.children) {
      if (sib === x) break;
      if (sib.visible === false || sib.type === 'TEXT') continue;
      const sb = BB(sib);
      if (sb && sb.x <= nb.x && sb.y <= nb.y && sb.x + sb.width >= nb.x + nb.width && sb.y + sb.height >= nb.y + nb.height && (solidTop(sib) || 'children' in sib)) return null;
    }
    const p = solidTop(par);
    if (p) {
      if (p.type !== 'SOLID') return null;
      const a = (p.opacity === undefined ? 1 : p.opacity) * (par.opacity === undefined ? 1 : par.opacity);
      layers.push({ c: p.color, a });
      if (a >= 0.99) break;
    }
    x = par;
  }
  if (!layers.length) return null;
  let bg = { r: 1, g: 1, b: 1 };
  for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i].c, layers[i].a, bg);
  return bg;
}
const navActs = n => { const out = []; let rs = []; try { rs = n.reactions || []; } catch (e) {} for (const r of rs) for (const a of (r.actions || (r.action ? [r.action] : []))) { if (!a) continue; if (a.type === 'NODE' && a.navigation === 'CHANGE_TO') continue; out.push(a); } return out; };
const inter = (a, b) => { const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.width, b.x + b.width), y2 = Math.min(a.y + a.height, b.y + b.height); return x2 > x1 && y2 > y1 ? { x: x1, y: y1, width: x2 - x1, height: y2 - y1 } : null; };

const JARGON = /\b(faz|phase \d|TODO|TBD|lorem|ipsum|xxx|placeholder)\b/i;
const TR = /[ğışİŞĞ]/;
const DEFAULTS = /^(Label|Value|Title|Text|Placeholder|Sub|Heading|Button|Eyebrow|Description)$/;
const links = []; // {from, dest}
let nodes = 0, measured = 0, notMeasured = 0;

function walk(n, ctx, flags) {
  if (n.visible === false || FLOW.test(n.name)) return;
  nodes++;
  const star = ctx.star, where = ctx.where, is02 = ctx.page === '02';
  const graph = flags.graph || (n !== ctx.s && GRAPH.test(n.name));
  const known = flags.known || (n !== ctx.s && KNOWN.test(n.name));
  const pn = n.parent ? n.parent.name : '';

  if (is02) {
    const acts = navActs(n);
    if (acts.length) {
      for (const a of acts) links.push({ from: ctx.s, fromWhere: where, node: n.name, a });
      if (ctx.plat === 'Mobile' && n !== ctx.s && (n.width < 43.5 || n.height < 43.5)) add('tapLinked', cut(n.name, 40) + ' ' + R(n.width) + 'x' + R(n.height), where, star);
    }
    if (ctx.plat === 'Mobile' && n.type === 'INSTANCE' && /^(Button|Icon button|Filter chip|Edit button|Menu row|Link row|Option row|Role option)( ·|$)/.test(n.name) && (n.width < 43.5 || n.height < 43.5)) add('tapControls', cut(n.name, 40) + ' ' + R(n.width) + 'x' + R(n.height), where, star);
  }

  // baglanmamis ya da cozulmemis renk
  if (!graph && !VEC[n.type] && n.type !== 'SECTION') {
    for (const prop of ['fills', 'strokes']) {
      if (!(prop in n) || !Array.isArray(n[prop])) continue;
      if (prop === 'fills' && n.fillStyleId) continue;
      if (n.type === 'COMPONENT_SET' && prop === 'strokes') continue;
      for (const p of n[prop]) {
        if (p.visible === false || p.type !== 'SOLID') continue;
        const h = hex(p.color);
        if (h === '#808080') add('grayFills', cut(pn, 24) + ' :: ' + cut(n.name, 24), where, star);
        else if (!(p.boundVariables && p.boundVariables.color)) add(ctx.page === '01' ? 'unbound01' : 'unbound02', cut(pn, 24) + ' :: ' + cut(n.name, 24) + ' ' + prop + ' ' + h, where, star);
      }
    }
  }

  if (n.type === 'TEXT') {
    const chars = n.characters;
    let styled = typeof n.textStyleId === 'string' && n.textStyleId !== '';
    if (!styled && typeof n.textStyleId !== 'string') styled = n.getStyledTextSegments(['textStyleId']).every(s => s.textStyleId);
    if (!styled) add(ctx.page === '01' ? 'unstyled01' : 'unstyled02', ctx.plat + ' > ' + cut(ctx.sec, 22) + ' :: ' + cut(n.name, 20), where, star);
    const fs = typeof n.fontSize === 'number' ? n.fontSize : null;
    if (fs !== null && fs < 12) add('small', ctx.plat + ' :: ' + cut(pn, 20) + ' "' + cut(chars, 20) + '" ' + fs, where, star);
    if (chars.indexOf('\u2014') >= 0) add('longDash', '"' + cut(chars, 40) + '"', where, star);
    if (JARGON.test(chars) || TR.test(chars)) add('jargon', ctx.page + ' "' + cut(chars, 50) + '"', where, star);
    if (is02 && DEFAULTS.test(chars.trim())) add('defaultText', '"' + chars.trim() + '" ' + cut(pn, 24) + ' :: ' + cut(n.name, 20), where, star);
    if (is02 && !graph && fs !== null) {
      const p = solidTop(n);
      if (p && p.type === 'SOLID') {
        const bg = bgFor(n);
        if (!bg) notMeasured++;
        else {
          measured++;
          let a = p.opacity === undefined ? 1 : p.opacity; let x = n; while (x && x !== ctx.s) { a *= x.opacity === undefined ? 1 : x.opacity; x = x.parent; }
          const fg = blend(p.color, a, bg);
          const l1 = lum(fg), l2 = lum(bg), cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          const w = typeof n.fontWeight === 'number' ? n.fontWeight : 400;
          const need = (fs >= 24 || (fs >= 18.66 && w >= 700)) ? 3 : 4.5;
          if (cr < need - 0.01) {
            const bv = p.boundVariables && p.boundVariables.color;
            const vn = bv ? varName.get(bv.id) : hex(p.color);
            const disabled = /disabled|tertiary/i.test(String(vn)) || /Disabled/.test(pn);
            add(disabled ? 'contrastPassive' : 'contrast', vn + ' on ' + hex(bg) + ' = ' + cr.toFixed(2) + ' (' + fs + 'px) "' + cut(chars, 18) + '"', where, star);
          }
        }
      }
    }
    return;
  }
  if (VEC[n.type]) return;
  if (!('children' in n)) return;

  // ebeveyninden tasma
  if (!graph && (n.type === 'FRAME' || n.type === 'INSTANCE' || n.type === 'COMPONENT')) {
    const pb = BB(n);
    if (pb) for (const c of n.children) {
      if (c.visible === false || VEC[c.type] || GRAPH.test(c.name) || /^Focus ring/.test(c.name)) continue;
      const b = BB(c); if (!b) continue;
      const dr = R(b.x + b.width - pb.x - pb.width), dl = R(pb.x - b.x), db = R(b.y + b.height - pb.y - pb.height);
      const abs = c.layoutPositioning === 'ABSOLUTE';
      const msg = [];
      if (dr > 1) msg.push('sag +' + dr);
      if (dl > 1) msg.push('sol +' + dl);
      if (db > 1 && !(abs && n !== ctx.s)) msg.push('alt +' + db);
      if (!msg.length) continue;
      const isKnown = known || KNOWN.test(c.name) || abs;
      add(isKnown ? 'overflowKnown' : (ctx.page === '01' ? 'overflow01' : 'overflow02'), ctx.plat + ' :: ' + cut(n.name, 24) + ' > ' + cut(c.name, 24) + ' ' + msg.join(' ') + (n.clipsContent ? ' (kirpik)' : ''), where, star);
    }
  }
  for (const c of n.children) walk(c, ctx, { graph, known });
}

await step('01 ve 02 tarama', async () => {
  for (const x of screens.concat(units01)) {
    const where = x.page === '02' ? x.plat[0] + ' ' + short(x.s.name) : '01 ' + cut(x.sec, 20) + ' / ' + cut(x.s.name, 24);
    const ctx = { page: x.page, plat: x.plat, sec: x.sec, s: x.s, where, star: x.page === '02' && PATH.test(x.s.name) };
    try { walk(x.s, ctx, { graph: false, known: false }); } catch (e) { report.errors.push(where + ': ' + e.message); }
  }
});

await step('metin cakismasi', async () => {
  const SKIPSUB = /^(Ticker|Scrim|Lightbox|Badge|Profile menu|Message menu|Thread menu|Account menu|Confirm dialog|Book dialog|Option list|Date picker|Map card|Bottom sheet|Map marker|Map cluster|Map controls|Map panel|Silhouette|Club crest|Hero visual|Preview ·|Stage|Flow ·|Note ·|Cookie)/;
  const SKIPSCR = /(Gallery lightbox|menu|Block person|Delete message|dialog|Book tournament|Request sent|Date picker|Cookie|banner)/i;
  for (const x of screens) {
    if (SKIPSCR.test(x.s.name)) continue;
    const texts = [];
    const go = (n, clip) => {
      if (n.visible === false || !BB(n) || SKIPSUB.test(n.name)) return;
      let c = clip;
      if (n !== x.s && n.clipsContent) { c = inter(c, BB(n)); if (!c) return; }
      if (n.type === 'TEXT') { const b = inter(BB(n), c); if (b) texts.push({ b, t: cut(n.characters, 20) }); return; }
      if ('children' in n) for (const k of n.children) go(k, c);
    };
    go(x.s, BB(x.s));
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j], o = inter(a.b, b.b); if (!o || o.width <= 4 || o.height <= 4) continue;
      if ((o.width * o.height) / Math.min(a.b.width * a.b.height, b.b.width * b.b.height) < 0.2) continue;
      add('textOverlap', x.plat + ' :: "' + a.t + '" x "' + b.t + '"', x.plat[0] + ' ' + short(x.s.name), PATH.test(x.s.name));
    }
  }
});

await step('yerlesim', async () => {
  const check = (box, label) => {
    const k = box.children.filter(c => c.visible !== false && !FLOW.test(c.name) && /^(SECTION|FRAME|COMPONENT|COMPONENT_SET|TEXT|GROUP|INSTANCE)$/.test(c.type) && BB(c));
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const o = inter(BB(k[i]), BB(k[j])); if (o && o.width > 2 && o.height > 2) add('layout', label + ': "' + cut(k[i].name, 30) + '" x "' + cut(k[j].name, 30) + '" ' + R(o.width) + 'x' + R(o.height), label, false); }
    if (box.type === 'SECTION') { const s = BB(box); for (const c of k) { const b = BB(c); if (b.x < s.x - 1 || b.y < s.y - 1 || b.x + b.width > s.x + s.width + 1 || b.y + b.height > s.y + s.height + 1) add('layout', label + ': "' + cut(c.name, 30) + '" Section disina tasiyor', label, false); } }
  };
  for (const pg of [p01, p02]) {
    check(pg, pg.name.slice(0, 2) + ' kok');
    for (const s of pg.children) if (s.type === 'SECTION') { check(s, pg.name.slice(0, 2) + ' ' + s.name); for (const t of s.children) if (t.type === 'SECTION') check(t, s.name + ' > ' + t.name); }
  }
  report.kokOgeleri02 = p02.children.map(n => n.type + ' ' + cut(n.name, 40));
  report.kokOgeleri01 = p01.children.map(n => n.type + ' ' + cut(n.name, 40));
});

await step('component aciklamalari', async () => {
  const comps = p01.findAll(n => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'));
  const empty = [];
  for (const c of comps) {
    let x = c, arch = false; while (x) { if (/Archive/i.test(x.name)) arch = true; x = x.parent; }
    if (arch) continue;
    const d = c.description || '';
    if (!d.trim()) empty.push(c.name);
    if (d.indexOf('\u2014') >= 0) add('longDash', 'aciklama ' + c.name, '01', false);
    if (JARGON.test(d) || TR.test(d)) add('jargon', 'aciklama ' + c.name + ' "' + cut(d, 40) + '"', '01', false);
  }
  report.aciklamasizComponent = { adet: empty.length + ' / ' + comps.length, adlar: empty.slice(0, 30) };
});

await step('prototip', async () => {
  const proto = screens.filter(x => x.proto);
  const byId = new Map(proto.map(x => [x.s.id, x]));
  const adj = new Map(proto.map(x => [x.s.id, new Set()]));
  const exit = new Set(); const cache = new Map(); let total = 0;
  for (const l of links) {
    const a = l.a;
    if (a.type === 'BACK' || a.type === 'CLOSE' || a.type === 'URL') { exit.add(l.from.id); continue; }
    if (a.type !== 'NODE') continue;
    total++;
    const star = PATH.test(l.from.name);
    if (!a.destinationId) { add('brokenLinks', cut(l.node, 30) + ' hedefsiz', l.fromWhere, star); continue; }
    if (!cache.has(a.destinationId)) cache.set(a.destinationId, await figma.getNodeByIdAsync(a.destinationId));
    const d = cache.get(a.destinationId);
    if (!d) { add('brokenLinks', cut(l.node, 30) + ' hedef silinmis', l.fromWhere, star); continue; }
    let t = d; while (t.parent && t.parent.type !== 'SECTION' && t.parent.type !== 'PAGE') t = t.parent;
    if (!byId.has(t.id)) { add('brokenLinks', cut(l.node, 30) + ' -> ekran disi "' + cut(t.name, 40) + '"', l.fromWhere, star); continue; }
    const from = byId.get(l.from.id);
    if (from && byId.get(t.id).plat !== from.plat) { add('brokenLinks', cut(l.node, 30) + ' -> diger platform "' + short(t.name) + '"', l.fromWhere, star); continue; }
    if (adj.has(l.from.id) && t.id !== l.from.id) adj.get(l.from.id).add(t.id);
  }
  const out = { sayfaGecisi: total, akisBaslangici: p02.flowStartingPoints.map(f => f.name) };
  for (const plat of ['Web', 'Mobile']) {
    const mine = proto.filter(x => x.plat === plat);
    const home = mine.find(x => /^Home \/ Main · /.test(x.s.name));
    if (!home) { report.errors.push(plat + ': Home / Main yok'); continue; }
    const seen = new Set([home.s.id]), q = [home.s.id];
    while (q.length) { const id = q.shift(); adj.get(id).forEach(t => { if (!seen.has(t)) { seen.add(t); q.push(t); } }); }
    const dead = mine.filter(x => seen.has(x.s.id) && !adj.get(x.s.id).size && !exit.has(x.s.id)).map(x => short(x.s.name));
    out[plat] = { ekran: mine.length, ulasilan: seen.size, cikmazEkranlar: dead };
  }
  report.prototip = out;

  // acik isler
  const open = {};
  for (const x of proto.filter(y => /^Profiles \/ Player \/ Own profile( ·| \/ Account menu)/.test(y.s.name))) open[x.plat + ' · ' + short(x.s.name)] = [...adj.get(x.s.id)].map(id => short(byId.get(id).s.name));
  report.ownProfileCikislari = open;
  const logo = {};
  for (const x of proto) {
    const logos = x.s.findAll(n => n.type === 'INSTANCE' && n.name === 'Logo' && n.visible !== false);
    for (const g of logos) {
      let linked = false, y = g; while (y && y !== x.s) { if (navActs(y).length) linked = true; y = y.parent; }
      if (!linked && g.findAll(c => navActs(c).length).length) linked = true;
      const k = x.plat; if (!logo[k]) logo[k] = { bagli: 0, bagsiz: 0, ornek: [] };
      if (linked) logo[k].bagli++; else { logo[k].bagsiz++; if (logo[k].ornek.length < 5) logo[k].ornek.push(short(x.s.name)); }
    }
  }
  report.logoBaglantisi = logo;
});

await step('ana sayfa M7 M8', async () => {
  const home = {};
  for (const x of screens.filter(y => /^Home \/ Main · /.test(y.s.name))) {
    const s = x.s, sb = BB(s);
    const box = n => { const b = BB(n); return R(b.width) + 'x' + R(b.height) + ' y' + R(b.y - sb.y); };
    const fig = s.findOne(n => n.name === 'Network and figures');
    home[x.plat] = {
      boyut: R(s.width) + 'x' + R(s.height),
      bloklar: s.children.map(c => cut(c.name, 30) + ' ' + box(c) + (c.visible === false ? ' gizli' : '')),
      rakamBlogu: fig ? fig.findAll(n => n.type === 'TEXT' && n.visible !== false).slice(0, 30).map(t => cut(t.characters, 60)) : 'yok',
      rakamliMetinler: s.findAll(n => n.type === 'TEXT' && n.visible !== false && /\d{1,3}[,.]\d{3}|\d{2,}\+/.test(n.characters)).slice(0, 15).map(t => cut(t.characters, 40) + ' y' + R(BB(t).y - sb.y)),
      aramaKatmanlari: s.findAll(n => /search/i.test(n.name) && n.visible !== false).slice(0, 8).map(n => cut(n.name, 40) + ' ' + box(n))
    };
  }
  report.anaSayfa = home;
});

const CATS = [['layout', 25], ['overflow02', 30], ['textOverlap', 20], ['brokenLinks', 20], ['grayFills', 10], ['unbound02', 20], ['unstyled02', 15], ['small', 15], ['contrast', 20], ['tapControls', 15], ['tapLinked', 25], ['longDash', 10], ['jargon', 15], ['defaultText', 20], ['overflow01', 15], ['unbound01', 15], ['unstyled01', 10], ['contrastPassive', 8], ['overflowKnown', 15]];
for (const [c, k] of CATS) { report.ozet[c] = total(c); report[c] = list(c, k); }
report.ozet.taranan = screens.length + ' ekran (02) + ' + units01.length + ' oge (01), ' + nodes + ' node';
report.ozet.kontrast = measured + ' metin olculdu, ' + notMeasured + ' foto/gradyan/katman ustunde (gozle bakilacak)';
report.ozet.not = '* = yatirimci yolundaki ekran';
return report;
