// step 425 · gorsel kucuk duzeltmeler: mobil filtre cipleri 44, Messenger Unverified soluk yazi, ekrana binen not kutulari, cozulmemis gri boya
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const plats = {}; for (const k of ['Web', 'Mobile']) plats[k] = p02.children.find(n => n.type === 'SECTION' && n.name === k);
const topOf = n => { let c = n; while (c && c.parent && c.parent.type !== 'SECTION' && c.parent.type !== 'PAGE') c = c.parent; return c; };
const shown = n => { let c = n; while (c && c.type !== 'PAGE') { if (c.visible === false) return false; c = c.parent; } return true; };
const startsBefore = p02.flowStartingPoints.map(f => ({ nodeId: f.nodeId, name: f.name }));
const hit = (a, b) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;

await step('mobil filtre cipleri 44', async () => {
  const chips = plats.Mobile.findAll(n => n.type === 'INSTANCE' && /^Filter chip/.test(n.name) && n.height < 43.5 && shown(n));
  const out = { bulunan: chips.length, duzelen: 0, ornek: [], kalan: [] };
  const heights = new Map();
  for (const c of chips) { const t = topOf(c); if (!heights.has(t.id)) heights.set(t.id, { t, h: t.height }); }
  for (const c of chips) {
    try {
      const before = R(c.height), p = c.parent, ph = R(p.height), hs = 'layoutSizingHorizontal' in c ? c.layoutSizingHorizontal : null;
      if ('layoutSizingVertical' in c && p.layoutMode && p.layoutMode !== 'NONE') c.layoutSizingVertical = 'FIXED';
      c.resize(c.width, 44);
      if (hs === 'HUG' || hs === 'FILL') c.layoutSizingHorizontal = hs;
      let x = p;
      while (x && x.type === 'FRAME' && x.height < 43.5 && x.layoutMode && x.layoutMode !== 'NONE') { x.layoutSizingVertical = 'HUG'; x = x.parent; }
      if (out.ornek.length < 3) out.ornek.push(short(topOf(c).name) + ' ' + c.name + ' ' + before + ' -> ' + R(c.height) + ' · ' + p.name + ' ' + ph + ' -> ' + R(p.height) + ' · ' + p.parent.name + ' ' + R(p.parent.height));
      if (c.height >= 43.5 && p.height >= 43.5) out.duzelen++; else out.kalan.push(short(topOf(c).name) + ' ' + c.name + ' cip ' + R(c.height) + ' kap ' + R(p.height));
    } catch (e) { report.errors.push('cip ' + short(topOf(c).name) + ' ' + c.name + ': ' + e.message); }
  }
  out.ekranBoyu = [...heights.values()].map(v => short(v.t.name) + ' ' + R(v.h) + ' -> ' + R(v.t.height));
  out.kalan = out.kalan.slice(0, 8);
  report.info.cipler = out;
});

await step('Unverified soluk yazi', async () => {
  const out = [];
  const texts = p02.findAll(n => n.type === 'TEXT' && /^Messaging is avail/.test(n.characters) && shown(n));
  for (const t of texts) {
    const top = topOf(t); const chain = []; let x = t; while (x && x !== top) { chain.unshift(x); x = x.parent; }
    const before = chain.filter(n => n.opacity < 0.999).map(n => n.name + ' ' + n.opacity.toFixed(2));
    const paintOp = Array.isArray(t.fills) ? t.fills.filter(f => f.opacity !== undefined && f.opacity < 0.999).map(f => +f.opacity.toFixed(2)) : [];
    // soluklugu yazinin yolundan alip yanindaki ogelere tasi
    for (let i = 0; i < chain.length; i++) {
      const n = chain[i]; if (n.opacity >= 0.999) continue;
      const o = n.opacity; n.opacity = 1;
      if (i < chain.length - 1) for (const c of n.children) if (c !== chain[i + 1]) c.opacity = c.opacity * o;
    }
    if (paintOp.length) t.fills = t.fills.map(f => Object.assign({}, f, { opacity: 1 }));
    out.push({ ekran: short(top.name) + ' (' + t.characters.slice(0, 30) + ')', yol: chain.map(n => n.name).join(' > '), oncekiSolukluk: before, boyaSoluklugu: paintOp, sonra: chain.filter(n => n.opacity < 0.999).length ? 'hala soluk' : 'tam' });
  }
  report.info.unverified = out.length ? out : 'metin bulunamadi';
});

function noteBoxes() {
  const boxes = [];
  for (const k of ['Web', 'Mobile']) { boxes.push({ k, box: plats[k] }); for (const s of plats[k].children) if (s.type === 'SECTION') boxes.push({ k, box: s }); }
  return boxes;
}
function noteHits() {
  const out = [];
  for (const b of noteBoxes()) {
    const kids = b.box.children.filter(c => c.visible !== false);
    for (const n of kids) { if (!/^Note/.test(n.name)) continue; const o = kids.filter(c => c !== n && hit(n, c)); if (o.length) out.push({ k: b.k, box: b.box, note: n, over: o }); }
  }
  return out;
}
await step('not kutulari', async () => {
  const out = [];
  for (const h of noteHits()) {
    const n = h.note, box = h.box, kids = box.children.filter(c => c !== n && c.visible !== false);
    if (!kids.some(c => hit(n, c))) continue;
    const G = 40, cand = [];
    for (const c of h.over) cand.push({ x: n.x, y: c.y - n.height - G }, { x: n.x, y: c.y + c.height + G }, { x: c.x + c.width + G, y: n.y }, { x: c.x - n.width - G, y: n.y });
    const free = p => p.x >= 20 && p.y >= 20 && !kids.some(c => hit({ x: p.x - 16, y: p.y - 16, width: n.width + 32, height: n.height + 32 }, c));
    const dist = p => Math.abs(p.x - n.x) + Math.abs(p.y - n.y);
    let best = cand.filter(free).sort((a, b) => dist(a) - dist(b))[0];
    if (!best) best = { x: n.x, y: Math.max.apply(null, kids.map(c => c.y + c.height)) + G };
    const from = R(n.x) + ',' + R(n.y);
    n.x = Math.round(best.x); n.y = Math.round(best.y);
    out.push(h.k + ' > ' + box.name + ' :: ' + cut(n.name, 30) + ' ' + from + ' -> ' + R(n.x) + ',' + R(n.y) + ' (binen: ' + h.over.map(c => cut(short(c.name), 30)).join(', ') + ')');
  }
  report.info.notlar = out.length ? out : 'binen not yok';
});

await step('Section oturtma', async () => {
  const moved = [];
  for (const k of ['Web', 'Mobile']) {
    const plat = plats[k], secs = plat.children.filter(n => n.type === 'SECTION').sort((a, b) => a.y - b.y);
    for (const s of secs) {
      if (!s.children.length) continue;
      const rt = Math.max.apply(null, s.children.map(c => c.x + c.width)), bt = Math.max.apply(null, s.children.map(c => c.y + c.height));
      if (rt > s.width + 1 || bt > s.height + 1) { const w = R(s.width), h = R(s.height); s.resizeWithoutConstraints(rt > s.width + 1 ? Math.ceil(rt + 80) : s.width, bt > s.height + 1 ? Math.ceil(bt + 80) : s.height); moved.push(k + ' ' + s.name + ' boyut ' + w + 'x' + h + ' -> ' + R(s.width) + 'x' + R(s.height)); }
    }
    for (let i = 1; i < secs.length; i++) { const s = secs[i]; for (let j = 0; j < i; j++) { const a = secs[j]; if (hit(a, s)) { const y = Math.ceil(a.y + a.height + 160); moved.push(k + ' ' + s.name + ' y ' + R(s.y) + ' -> ' + y); s.y = y; } } }
    const rt = Math.max.apply(null, plat.children.map(c => c.x + c.width)), bt = Math.max.apply(null, plat.children.map(c => c.y + c.height));
    if (rt > plat.width + 1 || bt > plat.height + 1) plat.resizeWithoutConstraints(Math.max(plat.width, rt + 120), Math.max(plat.height, bt + 120));
  }
  if (hit(plats.Web, plats.Mobile)) { plats.Mobile.x = plats.Web.x + plats.Web.width + 400; moved.push('Mobile platformu saga alindi'); }
  report.info.sectionDuzeni = moved.length ? moved : 'degisiklik gerekmedi';
});

await step('cozulmemis gri', async () => {
  const out = { duzelen: [], cozulemeyen: [] };
  const hx = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  for (const pg of [p01, p02]) {
    const all = pg.findAll(n => ('fills' in n && Array.isArray(n.fills) && n.fills.some(p => p.type === 'SOLID' && hx(p.color) === '#808080')) || ('strokes' in n && Array.isArray(n.strokes) && n.strokes.some(p => p.type === 'SOLID' && hx(p.color) === '#808080')));
    for (const n of all) for (const prop of ['fills', 'strokes']) {
      if (!(prop in n) || !Array.isArray(n[prop]) || !n[prop].some(p => p.type === 'SOLID' && hx(p.color) === '#808080')) continue;
      const next = []; let changed = false; const names = [];
      for (const p of n[prop]) {
        const bv = p.type === 'SOLID' && hx(p.color) === '#808080' && p.boundVariables && p.boundVariables.color;
        if (!bv) { next.push(p); continue; }
        const v = await figma.variables.getVariableByIdAsync(bv.id);
        if (!v) { next.push(p); continue; }
        const c = v.resolveForConsumer(n).value;
        next.push(figma.variables.setBoundVariableForPaint(Object.assign({}, p, { color: { r: c.r, g: c.g, b: c.b } }), 'color', v));
        changed = true; names.push(v.name + ' ' + hx(c));
      }
      const label = pg.name.slice(0, 2) + ' ' + cut(n.parent.name, 30) + ' > ' + n.name + ' ' + prop;
      if (changed) { n[prop] = next; out.duzelen.push(label + ' = ' + names.join(', ') + ' (simdi ' + hx(n[prop][0].color) + ')'); }
      else out.cozulemeyen.push(label + ' (degiskene bagli degil ya da degisken yok)');
    }
  }
  report.info.gri = out;
});

await step('kontrol', async () => {
  const now = p02.flowStartingPoints;
  if (now.length !== startsBefore.length) p02.flowStartingPoints = startsBefore;
  const ov = [];
  for (const b of noteBoxes()) { const kids = b.box.children.filter(c => c.visible !== false && /^(SECTION|FRAME)$/.test(c.type)); for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (hit(kids[i], kids[j])) ov.push(b.k + ' ' + b.box.name + ': ' + cut(kids[i].name, 30) + ' x ' + cut(kids[j].name, 30)); }
  report.info.kontrol = {
    mobil44AltiCip: plats.Mobile.findAll(n => n.type === 'INSTANCE' && /^Filter chip/.test(n.name) && n.height < 43.5 && shown(n)).length,
    binenNot: noteHits().length, cakisma: ov.slice(0, 8), akisBaslangici: p02.flowStartingPoints.map(f => f.name)
  };
});
return report;
