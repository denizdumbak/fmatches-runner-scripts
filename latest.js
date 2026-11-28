// step 431 · metin ve gorunum hatalari: cift uyruk, upcoming sayaci, Clients basligi, bildirim rozeti, menude secili sayfa, kisi rolleri, mobil serit, stat kartlari
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)), p02 = figma.root.children.find(p => /^02/.test(p.name));
await p01.loadAsync(); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = false;
const R = n => Math.round(n);
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const ancestors = n => { const a = []; let c = n; while (c && c.type !== 'PAGE') { a.push(c); c = c.parent; } return a; };
const archived = n => ancestors(n).some(c => /Archive/i.test(c.name));
const shown = n => ancestors(n).every(c => c.type === 'SECTION' || c.visible !== false);
const screenOf = n => ancestors(n).find(c => c.type === 'FRAME' && / · (Desktop|Mobile)$/.test(c.name)) || null;
const screenName = n => { const s = screenOf(n); if (s) return s.name; const a = ancestors(n); return a.length ? a[a.length - 1].name : '?'; };
const texts = pg => pg.findAllWithCriteria({ types: ['TEXT'] }).filter(t => !archived(t));
const both = () => texts(p01).concat(texts(p02));
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
async function setText(t, next) { if (t.characters === next) return false; await loadFonts(t); t.characters = next; return true; }
const count = (o, k) => { o[k] = (o[k] || 0) + 1; };
const within = (n, hops, test) => { let r = n.parent; for (let i = 0; i < hops && r && r.type !== 'PAGE' && r.type !== 'SECTION' && r !== screenOf(n); i++) { const hit = r.findOne(x => x.type === 'TEXT' && test(x.characters)); if (hit) return { box: r, hit: hit }; r = r.parent; } return null; };

await step('cift uyruk', async () => {
  const out = {};
  for (const t of texts(p02).concat(texts(p01))) {
    const v2 = t.parent; if (!v2 || v2.name !== 'Value 2' || !shown(t)) continue;
    const first = v2.parent.findOne(x => x.type === 'TEXT' && x.parent.name === 'Value');
    if (first && first.characters === t.characters) { v2.visible = false; count(out, screenName(t) + ' ' + t.characters); }
  }
  report.info.ciftUyruk = out;
});

await step('upcoming sayaci', async () => {
  const out = {};
  for (const t of texts(p02)) {
    if (!/^2 clubs · since 2021$/.test(t.characters)) continue;
    const hit = within(t, 3, s => s === 'Upcoming events' || s === 'Tenants' || s === 'Career');
    if (hit && hit.hit.characters === 'Upcoming events') { await setText(t, '2 upcoming'); count(out, screenName(t)); }
  }
  report.info.upcoming = out;
});

await step('Clients basligi', async () => {
  const out = {};
  for (const t of both()) {
    if (t.characters !== 'Qualification') continue;
    let row = t.parent; for (let i = 0; i < 3 && row && !/^(Person|State=|Device=)/.test(row.name); i++) row = row.parent;
    if (!row || row.type === 'PAGE') continue;
    const clients = row.findOne(x => x.type === 'TEXT' && /^\d+ clients$/.test(x.characters) && shown(x));
    if (clients && row.findAll(x => x.type === 'TEXT' && x.characters === 'Qualification').length === 1) { await setText(t, 'Clients'); count(out, screenName(t)); }
  }
  report.info.clients = out;
});

await step('bildirim rozeti', async () => {
  const out = { degisen: 0, kalan3: 0 };
  const isBadge = t => ancestors(t).slice(1, 4).some(c => /Icon button · Notifications/.test(c.name));
  for (const t of both()) if (t.characters === '3' && isBadge(t)) { await setText(t, '2'); out.degisen++; }
  for (const t of both()) if (t.characters === '3' && isBadge(t) && shown(t)) out.kalan3++;
  report.info.rozet = out;
});

await step('menude secili sayfa', async () => {
  const out = {}; let green = null, dark = null;
  const key = t => { const p = t.fills !== figma.mixed && t.fills[0] && t.fills[0].color; return p ? [p.r, p.g, p.b].map(v => ('0' + R(v * 255).toString(16)).slice(-2)).join('') : '?'; };
  const navs = [];
  for (const f of p02.findAll(n => n.type === 'FRAME' && / · Desktop$/.test(n.name) && screenOf(n) === n)) {
    const links = f.findOne(n => n.name === 'Navigation links' && shown(n)); if (!links) continue;
    const items = {}; for (const t of links.findAll(x => x.type === 'TEXT')) items[t.characters] = t;
    const ev = items['Events calendar'], db = items['Football database']; if (!ev || !db) continue;
    if (key(ev) === '0a783a') green = green || ev; if (key(ev) === '111613') dark = dark || ev;
    navs.push({ f: f, ev: ev, db: db });
  }
  if (!green || !dark) throw new Error('referans renk bulunamadi');
  const paint = async (t, ref) => { await loadFonts(t); if (ref.fillStyleId && ref.fillStyleId !== figma.mixed) await t.setFillStyleIdAsync(ref.fillStyleId); else t.fills = ref.fills; };
  const G = { fills: green.fills, fillStyleId: green.fillStyleId }, K = { fills: dark.fills, fillStyleId: dark.fillStyleId };
  for (const n of navs) {
    const name = n.f.name;
    const wantEv = /^Events /.test(name) || /Events calendar|^Map /.test(name) && key(n.ev) === '0a783a';
    const wantDb = /^(Profiles|Clubs|Facilities|Search) /.test(name);
    const none = /^(Messenger|Notifications|Contacts|Settings|Shortlists|Signup|System) /.test(name);
    if (!wantEv && key(n.ev) === '0a783a') { await paint(n.ev, K); count(out, 'Events kapatildi: ' + name.split(' / ')[0]); }
    if (wantDb && key(n.db) !== '0a783a') { await paint(n.db, G); count(out, 'Database acildi: ' + name.split(' / ')[0]); }
    if (none && key(n.db) === '0a783a') { await paint(n.db, K); count(out, 'Database kapatildi: ' + name.split(' / ')[0]); }
  }
  report.info.menu = out;
});

await step('kisi rolleri', async () => {
  const out = {};
  const RULES = [
    ['Tom Reilly', /^Manager · Riverside FC$/, 'Head coach · Riverside FC'],
    ['Sofia Lindqvist', /^Intermediary · (Lindqvist Sports|Northgate Athletic)$/, 'Intermediary · Northline Sports Agency'],
    ['Ana Ferreira', /^Referee · (Lisbon|Berlin) FA$/, 'Referee']
  ];
  for (const t of both()) {
    if (t.characters === 'Northline Sports Management') { await setText(t, 'Northline Sports Agency'); count(out, 'Northline Sports Agency'); continue; }
    for (const r of RULES) { if (!r[1].test(t.characters)) continue; if (within(t, 3, s => s === r[0])) { await setText(t, r[2]); count(out, r[0] + ' > ' + r[2]); } }
  }
  const left = {};
  for (const t of texts(p02)) if (shown(t) && /(Manager · Riverside|Lindqvist Sports|Northline Sports Management| FA$)/.test(t.characters)) count(left, cut(t.characters, 50) + ' @ ' + screenName(t));
  report.info.roller = { degisen: out, kalan: Object.keys(left).slice(0, 12) };
});

await step('mobil serit', async () => {
  const SHORT = 'The global football platform: verified profiles, friendly matches and direct chat. Join for free!';
  const out = [];
  const tickers = p01.findAll(n => n.type === 'COMPONENT' && n.parent && n.parent.name === 'Ticker' && /Mobile/.test(n.name) && /Visitor/.test(n.name))
    .concat(p02.findAll(n => n.type === 'INSTANCE' && n.name === 'Ticker' && n.width < 500 && n.variantProperties && /Visitor/.test(n.variantProperties.Role || '')));
  const seen = {};
  for (const k of tickers) {
    for (const t of k.findAll(x => x.type === 'TEXT' && shown(x) && x.characters.length > 40)) {
      const before = R(t.height);
      if (/global football platform/i.test(t.characters)) await setText(t, SHORT);
      const row = k.type + ' ' + (k.type === 'COMPONENT' ? k.name : screenName(k).split(' / ')[0]) + ': serit ' + R(k.height) + ', metin ' + before + ' > ' + R(t.height);
      if (!seen[row]) { seen[row] = true; out.push(row + (t.height > k.height ? ' TASIYOR "' + cut(t.characters, 90) + '"' : '')); }
    }
  }
  report.info.serit = out.slice(0, 16);
});

await step('stat kartlari', async () => {
  const out = {};
  for (const row of p02.findAll(n => n.name === 'Stat cards' && n.width < 500)) {
    const cards = row.children.filter(c => /^Stat card/.test(c.name)); if (!cards.length) continue;
    const h = Math.max.apply(null, cards.map(c => c.height));
    for (const c of cards) if (c.height < h) { c.layoutSizingVertical = 'FIXED'; c.resize(c.width, h); }
    count(out, cards.map(c => R(c.height)).join('/'));
  }
  report.info.statKart = out;
});

await step('tarih dogrulama', async () => {
  const rows = {}, jan = {};
  for (const t of texts(p02)) {
    if (!shown(t) || !screenOf(t)) continue;
    if (t.characters === '10 Jan') count(jan, screenName(t));
    if (!/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$/.test(t.characters)) continue;
    let r = t.parent; for (let i = 0; i < 3 && r.findAll(x => x.type === 'TEXT' && shown(x)).length < 4; i++) r = r.parent;
    const s = r.findAll(x => x.type === 'TEXT' && shown(x)).map(x => x.characters); count(rows, cut([s[0], s[1], s[2], s[s.length - 1]].join(' | '), 90));
  }
  report.info.tarihKontrol = { satirlar: Object.keys(rows), onJan: jan };
});
return report;
