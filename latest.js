// step 440 · Riverside sayfalarina Londra haritasi + 439'da bulunamayan uc oge icin olcum
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = true;
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, ' [$1]');
const plat = k => p02.children.find(n => n.type === 'SECTION' && n.name === k);
const screens = []; for (const k of ['Web', 'Mobile']) for (const sec of plat(k).children) if (sec.type === 'SECTION') for (const f of sec.children) if (f.type === 'FRAME' && !/^(Flow|Note) /.test(f.name)) screens.push({ k: k, sec: sec.name, f: f });
const shown = n => { let c = n; while (c && c.type !== 'PAGE') { if (c.type !== 'SECTION' && c.visible === false) return false; c = c.parent; } return true; };
const path = (n, f) => { const a = []; let c = n; while (c && c.id !== f.id) { a.unshift(c.name); c = c.parent; } return a.slice(-4).join(' > '); };
const imgs = n => 'fills' in n && Array.isArray(n.fills) && n.fills.some(p => p.type === 'IMAGE' && p.visible !== false);

await step('harita', async () => {
  const out = { sayfa: [], degisen: 0, ornek: [], bulunamayan: [], digerGorsel: [] };
  const img = await figma.createImageAsync('https://raw.githubusercontent.com/denizdumbak/fmatches-runner-scripts/main/img/map/harrow-v1.png');
  for (const s of screens) {
    if (!/Riverside/.test(s.f.name)) continue;
    out.sayfa.push(short(s.f.name) + ' @' + s.sec);
    let n = 0;
    for (const x of s.f.findAll(y => imgs(y) && shown(y))) {
      const p = path(x, s.f);
      if (!/(^|> )(Map|Location|Event location)/i.test(p) || /photo|crest|avatar/i.test(x.name)) { const l = p + ' ' + Math.round(x.width) + 'x' + Math.round(x.height); if (out.digerGorsel.length < 8 && out.digerGorsel.indexOf(l) < 0) out.digerGorsel.push(l); continue; }
      x.fills = x.fills.map(q => q.type === 'IMAGE' ? { type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' } : q);
      n++; out.degisen++;
      if (out.ornek.length < 4) out.ornek.push(p + ' ' + Math.round(x.width) + 'x' + Math.round(x.height));
    }
    if (!n) out.bulunamayan.push(short(s.f.name));
  }
  report.info.harita = out;
});

await step('olcum bayrak', async () => {
  const out = [];
  for (const id of ['1080:57200', '1080:58637']) {
    const f = await figma.getNodeByIdAsync(id); if (!f) { out.push(id + ' yok'); continue; }
    const o = { sayfa: short(f.name), bolum: f.parent.name, satir: [] };
    for (const t of f.findAll(n => n.type === 'TEXT' && /England|Germany/.test(n.characters) && shown(n)).slice(0, 5)) {
      let box = t.parent; if (box.findAll(n => n.type === 'INSTANCE' || imgs(n)).length === 0) box = box.parent;
      const near = [];
      for (const n of box.findAll(y => (y.type === 'INSTANCE' || /flag/i.test(y.name) || imgs(y)) && shown(y)).slice(0, 4)) { let m = null; if (n.type === 'INSTANCE') m = await n.getMainComponentAsync(); near.push(n.type + ' ' + n.name + (m ? ' = ' + m.name : '')); }
      o.satir.push({ metin: t.characters, yol: path(t, f), yakin: near });
    }
    out.push(o);
  }
  report.info.bayrak = out;
});

await step('olcum mobil menu', async () => {
  const f = await figma.getNodeByIdAsync('688:25569'); if (!f) throw new Error('menu yok');
  const box = f.findOne(n => n.name === 'Account actions');
  const o = { sayfa: short(f.name), genislik: Math.round(f.width), kutu: box ? [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)] : null, dugme: [] };
  if (box) for (const b of box.children) o.dugme.push({ ad: b.name, x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), gorunur: b.visible, yerlesim: b.layoutMode, hiza: b.primaryAxisAlignItems, dolgu: Array.isArray(b.fills) ? b.fills.filter(p => p.visible !== false).length : '?', kenar: Array.isArray(b.strokes) ? b.strokes.filter(p => p.visible !== false).length : '?', ic: 'children' in b ? b.children.filter(c => c.visible).map(c => c.type + ' ' + c.name + ' x' + Math.round(c.x) + ' w' + Math.round(c.width)) : [] });
  report.info.menu = o;
});

await step('olcum mesaj', async () => {
  const f = await figma.getNodeByIdAsync('729:27057'); if (!f) throw new Error('mesaj listesi yok');
  const o = { sayfa: f.name, bolum: f.parent.name, metin: [] };
  for (const t of f.findAll(n => n.type === 'TEXT' && /Dec|Nov|Yesterday|^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$|^\d{1,2}[:.]\d\d$/.test(n.characters) && shown(n))) o.metin.push(t.characters.slice(0, 40) + ' | ' + path(t, f));
  report.info.mesaj = o;
});
return report;
