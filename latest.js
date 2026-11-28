// step 439 · gozle kontrol duzeltmeleri: Riverside sayfalarinda Alman bayragi > Ingiltere, mobil menude Sign up ve Log in tam genislik, mesajlarda ileri tarihli saat etiketi
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = true;
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const plat = k => p02.children.find(n => n.type === 'SECTION' && n.name === k);
const screens = []; for (const k of ['Web', 'Mobile']) for (const sec of plat(k).children) if (sec.type === 'SECTION') for (const f of sec.children) if (f.type === 'FRAME' && !/^(Flow|Note) /.test(f.name)) screens.push({ k: k, sec: sec.name, f: f });
const shown = n => { let c = n; while (c && c.type !== 'PAGE') { if (c.type !== 'SECTION' && c.visible === false) return false; c = c.parent; } return true; };
const inChrome = (n, f) => { let c = n.parent; while (c && c.id !== f.id) { if (/^(Navigation|Footer|Ticker)$/.test(c.name)) return true; c = c.parent; } return false; };
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }

await step('Riverside bayraklari', async () => {
  const out = { degisen: 0, kaynak: null, kalan: [] };
  let england = null;
  for (const s of screens) {
    if (england || !/^Profiles \/ Player ·/.test(s.f.name)) continue;
    for (const fl of s.f.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag' && shown(n))) { const m = await fl.getMainComponentAsync(); if (m && /England/i.test(m.name)) { england = m; break; } }
  }
  if (!england) throw new Error('England bayragi bulunamadi');
  out.kaynak = england.name;
  for (const s of screens) {
    if (s.sec !== 'Riverside') continue;
    for (const fl of s.f.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag' && shown(n))) {
      const m = await fl.getMainComponentAsync(); if (!m || !/German|=DE\b/i.test(m.name)) continue;
      fl.swapComponent(england); out.degisen++;
    }
    for (const fl of s.f.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag' && shown(n))) {
      const m = await fl.getMainComponentAsync(); const near = fl.parent.findAll(x => x.type === 'TEXT' && shown(x)).map(t => t.characters);
      if (near.indexOf('England') >= 0 && near.length < 4 && m && !/England/i.test(m.name) && out.kalan.length < 6) out.kalan.push(short(s.f.name) + ': ' + m.name);
    }
  }
  report.info.bayrak = out;
});

await step('mobil menu dugmeleri', async () => {
  const s = screens.find(x => x.f.name === 'Menu · Mobile'); if (!s) throw new Error('Menu ekrani yok');
  const box = s.f.children.find(c => c.name === 'Account actions'); if (!box) throw new Error('Account actions yok');
  const out = { once: [], sonra: [] };
  for (const b of box.children.filter(c => c.visible)) {
    out.once.push(b.name + ' ' + Math.round(b.width));
    if (box.layoutMode !== 'NONE') b.layoutSizingHorizontal = 'FILL'; else b.resize(box.width - 2 * b.x, b.height);
    out.sonra.push(b.name + ' ' + Math.round(b.width));
  }
  out.kutu = Math.round(box.width) + ' ' + box.layoutMode;
  report.info.mobilMenu = out;
});

await step('mesaj tarihleri', async () => {
  const out = { degisen: {}, digerAralik: [] };
  for (const s of screens) {
    if (!/^Messenger \//.test(s.f.name)) continue;
    for (const t of s.f.findAll(n => n.type === 'TEXT' && /\bDec\b/.test(n.characters) && shown(n))) {
      if (inChrome(t, s.f)) continue;
      if (!/^\d{1,2} Dec$/.test(t.characters)) { const l = cut(t.characters, 60); if (out.digerAralik.indexOf(l) < 0 && out.digerAralik.length < 8) out.digerAralik.push(l); continue; }
      const old = t.characters; await loadFonts(t); t.characters = '23 Nov'; out.degisen[old] = (out.degisen[old] || 0) + 1;
    }
  }
  report.info.mesaj = out;
});
return report;
