// step 436 · prototip tutarliligi: Leo Marsh satiri (435'te dusen adim) + Riverside FC ve Riverside Park sayfalari (Spreeufer kopyasindan) ve arama satirlarinin yeni sayfalara baglanmasi
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = true;
const R = n => Math.round(n);
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const dev = { Web: 'Desktop', Mobile: 'Mobile' };
const screens = { Web: [], Mobile: [] };
for (const k of ['Web', 'Mobile']) { const sec0 = p02.children.find(n => n.type === 'SECTION' && n.name === k); for (const sec of sec0.children) if (sec.type === 'SECTION') for (const f of sec.children) if (f.type === 'FRAME' && !/^(Flow|Note) /.test(f.name)) screens[k].push(f); }
const scr = (k, name) => screens[k].find(f => f.name === name + ' · ' + dev[k]) || null;
const topOf = n => { let c = n; while (c && c.parent && c.parent.type !== 'SECTION' && c.parent.type !== 'PAGE') c = c.parent; return c; };
const shown = n => { let c = n; while (c && c.type !== 'PAGE') { if (c.type !== 'SECTION' && c.visible === false) return false; c = c.parent; } return true; };
const relY = (n, f) => R(n.absoluteTransform[1][2] - f.absoluteTransform[1][2]);
const relX = (n, f) => R(n.absoluteTransform[0][2] - f.absoluteTransform[0][2]);
const isNav = a => a && !(a.type === 'NODE' && a.navigation === 'CHANGE_TO');
const actsOf = r => (r.actions || (r.action ? [r.action] : [])).filter(isNav);
const hasNav = n => { try { return !!(n.reactions && n.reactions.some(r => actsOf(r).length)); } catch (e) { return false; } };
const keepHover = n => (n.reactions || []).filter(r => !actsOf(r).length).map(r => ({ trigger: r.trigger, actions: r.actions }));
const nav = dest => ({ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 }, preserveScrollPosition: false, resetVideoPosition: false }] });
const holderOf = el => { if (hasNav(el)) return el; if (el.findOne) { const c = el.findOne(hasNav); if (c) return c; } let p = el.parent; while (p && p.type !== 'SECTION' && p.type !== 'PAGE') { if (hasNav(p)) return p; p = p.parent; } return null; };
const cache = new Map();
async function destName(n) { if (!n) return null; for (const r of n.reactions) for (const a of actsOf(r)) { if (a.type !== 'NODE') return a.type; if (!a.destinationId) return 'bos'; if (!cache.has(a.destinationId)) cache.set(a.destinationId, await figma.getNodeByIdAsync(a.destinationId)); const d = cache.get(a.destinationId); return d ? short(topOf(d).name) : 'kirik'; } return null; }
const HEAD = /^(Button · (Log in|Sign up)|Icon button · (Messages|Menu)|Account actions)$/;
const headers = new Map();
function headerOf(f) {
  if (headers.has(f.id)) return headers.get(f.id);
  let out = null;
  for (const g of f.findAll(n => n.type === 'INSTANCE' && n.name === 'Logo' && shown(n))) {
    if (relY(g, f) > 200) continue;
    let x = g.parent;
    while (x && x.id !== f.id) { if (x.findOne(n => (HEAD.test(n.name) || n.name === 'Icon button · Search') && shown(n))) { out = x; break; } x = x.parent; }
    if (out) break;
  }
  headers.set(f.id, out); return out;
}
const inHeader = (h, name) => h.findAll(n => n.name === name && shown(n));
const textsOf = n => n.findAll(x => x.type === 'TEXT' && shown(x)).map(t => cut(t.characters, 40));
const startsBefore = p02.flowStartingPoints.map(f => ({ nodeId: f.nodeId, name: f.name }));
const SKIP = /(menu|lightbox|Block person|dialog|Book tournament|Request sent|Delete account|Delete message|Cookie|Offline|Date picker)/i;
const back = { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'BACK' }] };
const full = n => (n.reactions || []).map(r => ({ trigger: r.trigger, actions: r.actions || (r.action ? [r.action] : []) }));
const accountButton = (f, k) => { const h = headerOf(f); if (!h) return null; if (k === 'Mobile') return inHeader(h, 'Icon button · Menu')[0] || null; const a = inHeader(h, 'Account actions')[0]; return a && a.children.length ? a.children[a.children.length - 1] : null; };
const link = async (el, r) => { await el.setReactionsAsync(keepHover(el).concat([r])); };

async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
const imagePaint = n => (n.fills && n.fills !== figma.mixed && n.fills.find) ? n.fills.find(p => p.type === 'IMAGE' && p.visible !== false) : null;
const NOTPHOTO = /(crest|logo|flag|map|banner|cover|background|badge)/i;

async function imageSize(hash) {
  const img = figma.getImageByHash(hash); if (!img) return null;
  try { return await img.getSizeAsync(); } catch (e) {}
  try {
    const b = await img.getBytesAsync();
    if (b[0] === 137) return { width: b[18] * 256 + b[19], height: b[22] * 256 + b[23] };
    let i = 2;
    while (b[0] === 255 && i + 9 < b.length) {
      if (b[i] !== 255 || b[i + 1] === 255) { i++; continue; }
      const m = b[i + 1];
      if (m >= 192 && m <= 207 && m !== 196 && m !== 200 && m !== 204) return { height: b[i + 5] * 256 + b[i + 6], width: b[i + 7] * 256 + b[i + 8] };
      i += 2 + b[i + 2] * 256 + b[i + 3];
    }
  } catch (e) {}
  return null;
}
let leoFlag = null, leoPhoto = null;
await step('Leo Marsh satiri', async () => {
  const out = { degisen: 0, bayrak: 0, foto: 0, kaynak: null, sorun: [] };
  const page = scr('Web', 'Profiles / Player'); if (!page) { report.errors.push('Profiles / Player yok'); return; }
  const photos = page.findAll(n => n.type !== 'TEXT' && shown(n) && imagePaint(n) && !NOTPHOTO.test(n.name) && relY(n, page) < 700 && relY(n, page) > 100);
  photos.sort((x, y) => y.width * y.height - x.width * x.height);
  const photo = photos[0] || null; let paint = null, size = null;
  if (photo) { paint = imagePaint(photo); size = await imageSize(paint.imageHash); out.kaynak = photo.name + ' ' + R(photo.width) + 'x' + R(photo.height) + (size ? ' gorsel ' + size.width + 'x' + size.height : ''); out.adaylar = photos.slice(0, 4).map(n => n.name + ' ' + R(n.width) + 'x' + R(n.height)); }
  let flagMain = null;
  for (const fl of page.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag' && shown(n))) {
    const near = textsOf(fl.parent); if (near.indexOf('England') >= 0 && near.indexOf('Ireland') < 0) { flagMain = await fl.getMainComponentAsync(); break; }
  }
  if (!flagMain) for (const fl of page.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag' && shown(n))) { const m = await fl.getMainComponentAsync(); if (m && /England|ENG/i.test(m.name)) { flagMain = m; break; } }
  out.bayrakKaynak = flagMain ? flagMain.name : 'bulunamadi';
  leoFlag = flagMain;
  if (paint) leoPhoto = s => {
    const p = { type: 'IMAGE', imageHash: paint.imageHash, scaleMode: 'FILL' };
    if (size) { const box = s.width / s.height, pic = size.width / size.height; if (pic < box) { const sy = pic / box; p.scaleMode = 'CROP'; p.imageTransform = [[1, 0, 0], [0, sy, Math.min(0.05, 1 - sy)]]; } }
    return p;
  };
  for (const k of ['Web', 'Mobile']) for (const f of screens[k]) {
    if (!/^(Search|Shortlists) \//.test(f.name)) continue;
    for (const row of f.findAll(n => n.type === 'INSTANCE' && n.name === 'Player · Jonas Weber')) {
      try {
        for (const t of row.findAll(n => n.type === 'TEXT')) {
          let next = t.characters.replace('Jonas Weber', 'Leo Marsh').replace('Poland', 'England');
          if (next === '19') next = '21';
          if (next !== t.characters) { await loadFonts(t); t.characters = next; }
        }
        if (flagMain) for (const fl of row.findAll(n => n.type === 'INSTANCE' && n.name === 'Flag')) { fl.swapComponent(flagMain); out.bayrak++; break; }
        if (leoPhoto) {
          const spots = row.findAll(n => n.type !== 'TEXT' && imagePaint(n) && !NOTPHOTO.test(n.name));
          if (spots.length) { spots[0].fills = [leoPhoto(spots[0])]; out.foto++; }
          else if (out.sorun.length < 4) out.sorun.push(short(f.name) + ': foto katmani yok');
        }
        row.name = 'Player · Leo Marsh'; out.degisen++;
      } catch (e) { if (out.sorun.length < 8) out.sorun.push(short(f.name) + ': ' + e.message); }
    }
  }
  report.info.leo = out;
});

const inChrome = (n, f) => { let c = n; while (c && c.id !== f.id) { if (/^(Navigation|Footer|Ticker)$/.test(c.name)) return true; c = c.parent; } return false; };
const unlink = async el => { await el.setReactionsAsync(keepHover(el)); };

await step('Riverside sayfalari', async () => {
  const out = { olusan: [], kalanMetin: [], arma: [], leoSatiri: 0, aramaBaglantisi: 0, yonlenen: 0, kaldirilan: 0 };
  for (const k of ['Web', 'Mobile']) {
    const club = scr(k, 'Clubs / Club card'), stad = scr(k, 'Facilities / Stadium card'), search = scr(k, 'Search / All results');
    const player = scr(k, 'Profiles / Player'), map = scr(k, 'Map / Default'), base = scr(k, 'Events / Account menu');
    if (!club || !stad || !search || !player || !map) { report.errors.push(k + ': kaynak ekran yok'); continue; }
    const rows = search.findAll(n => n.type === 'INSTANCE' && /^(Club|Facility) · Riverside/.test(n.name));
    const parkRow = rows.find(r => r.name === 'Facility · Riverside Park'), clubRow = rows.find(r => r.name === 'Club · Riverside FC'), youthRow = rows.find(r => r.name === 'Club · Riverside Youth');
    const capHit = parkRow ? parkRow.findAll(n => n.type === 'TEXT').map(t => t.characters).join(' ').match(/\d,\d{3}/) : null;
    const cap = capHit ? capHit[0] : '4,200';
    const crestOf = row => row ? row.findOne(n => n.type === 'INSTANCE' && /crest/i.test(n.name)) : null;
    const MAP = [['spreeufer-fc.de', 'riverside-fc.example'], ['Spreeufer Stadium', 'Riverside Park'], ['Spreeufer', 'Riverside'], ['SPREEUFER', 'RIVERSIDE'], ['Berlin Winter Cup', 'Riverside Winter Cup'], ['Nordpark SC', 'Riverside Youth'], ['Mitte, Berlin, Germany', 'Riverside, England'], ['Mitte, Berlin', 'Riverside, England'], ['Berlin, Germany', 'Riverside, England'], ['Regionalliga Nordost', 'Third Division'], ['Tier 4', 'Tier 3'], ['Fourth Division', 'Third Division'], ['Fifth Division', 'Under-18 league'], ['4,200', cap], ['Berlin', 'Riverside'], ['Germany', 'England'], ['Peter Hartmann', 'Peter Hallam'], ['Anna Vogel', 'Anna Fletcher'], ['Lukas Weiss', 'Lewis Ward'], ['Maria Keller', 'Maria Kendall'], ['Mateus Kowalczyk-Brun', 'Daniel Okafor-Hayes'], ['Liam Hartley', 'Sam Whitlock'], ['Noah Peeters', 'Ben Carver']];
    const swap = s => { let v = s; for (const p of MAP) v = v.split(p[0]).join(p[1]); return v; };

    const plat = p02.children.find(n => n.type === 'SECTION' && n.name === k), subName = 'Riverside';
    let sub = plat.children.find(c => c.type === 'SECTION' && c.name === subName);
    const others = plat.children.filter(c => c.type === 'SECTION' && c.name !== subName);
    if (!sub) { sub = figma.createSection(); sub.name = subName; plat.appendChild(sub); if (others.length) sub.fills = others[0].fills; }
    for (const dead of sub.children.slice()) { const gone = dead.id; screens[k] = screens[k].filter(s => s.id !== gone); dead.remove(); }
    let x = 100, maxH = 0;
    const place = (src, name) => { const c = src.clone(); sub.appendChild(c); c.name = name + ' · ' + dev[k]; c.x = x; c.y = 100; x += c.width + 100; maxH = Math.max(maxH, c.height); return c; };
    const newClub = place(club, 'Clubs / Club card / Riverside FC'), newStad = place(stad, 'Facilities / Stadium card / Riverside Park');

    const keep = {};
    for (const f of [newClub, newStad]) {
      for (const row of f.findAll(n => n.type === 'INSTANCE' && n.name === 'Player · Jonas Weber')) {
        for (const t of row.findAll(n => n.type === 'TEXT')) { const next = t.characters === '19' ? '21' : t.characters.replace('Jonas Weber', 'Leo Marsh').replace('Poland', 'England'); if (next !== t.characters) { await loadFonts(t); t.characters = next; } }
        const fl = row.findOne(n => n.type === 'INSTANCE' && n.name === 'Flag'); if (fl && leoFlag) fl.swapComponent(leoFlag);
        const spot = row.findOne(n => n.type !== 'TEXT' && !!imagePaint(n) && !/(crest|logo|flag)/i.test(n.name)); if (spot && leoPhoto) spot.fills = [leoPhoto(spot)];
        try { row.name = 'Player · Leo Marsh'; } catch (e) {} await link(row, nav(player)); keep[row.id] = true; out.leoSatiri++;
      }
      for (const t of f.findAll(n => n.type === 'TEXT' && !inChrome(n, f))) {
        const next = swap(t.characters); if (next === t.characters) continue;
        try { await loadFonts(t); t.characters = next; } catch (e) { if (report.errors.length < 8) report.errors.push(k + ' metin: ' + e.message); }
      }
      for (const n of f.findAll(n => n.type !== 'TEXT' && /(Spreeufer|Mateus Kowalczyk|Liam Hartley|Noah Peeters|Nordpark SC)/.test(n.name))) { try { n.name = swap(n.name); } catch (e) {} }

      for (const c of f.findAll(n => n.type === 'INSTANCE' && /crest/i.test(n.name) && !inChrome(n, f))) {
        let p = c.parent, label = '';
        for (let i = 0; i < 3 && p && p.id !== f.id; i++) { label = textsOf(p).join(' '); if (/Riverside/.test(label)) break; p = p.parent; }
        const from = crestOf(/Riverside Youth/.test(label) && !/Riverside FC/.test(label) ? youthRow : clubRow);
        if (!from) { if (out.arma.length < 4) out.arma.push(short(f.name) + ': aramada arma bulunamadi (' + c.name + ')'); continue; }
        const m = await from.getMainComponentAsync(); if (!m) continue;
        try { c.swapComponent(m); if (out.arma.length < 6) out.arma.push(short(f.name) + ': ' + m.name); } catch (e) { if (out.arma.length < 6) out.arma.push('hata ' + e.message); }
      }

      for (const n of [f].concat(f.findAll(n => hasNav(n)))) {
        if (!hasNav(n) || inChrome(n, f) || keep[n.id]) continue;
        const d = await destName(n); if (!d) continue;
        if (/^Facilities \/ Stadium card/.test(d)) { if (f.id === newStad.id) { await unlink(n); out.kaldirilan++; } else { await link(n, nav(newStad)); out.yonlenen++; } }
        else if (/^Clubs \/ Club card/.test(d)) { if (f.id === newClub.id) { await unlink(n); out.kaldirilan++; } else { await link(n, nav(newClub)); out.yonlenen++; } }
        else if (/^(Events|Profiles) \//.test(d)) { await unlink(n); out.kaldirilan++; }
        else if (/^Map \//.test(d)) { await link(n, nav(map)); out.yonlenen++; }
      }
      for (const t of f.findAll(n => n.type === 'TEXT' && !inChrome(n, f) && /(Spreeufer|spreeufer|Berlin|German|Nordost|Nordpark|Mitte|Hartmann|Vogel|Weiss|Keller|Weber)/.test(n.characters))) if (out.kalanMetin.length < 12) out.kalanMetin.push(short(f.name) + ': ' + cut(t.characters, 40));
    }

    const panel = base ? base.children.find(c => c.type === 'INSTANCE' && c.name === 'Account menu') : null;
    for (const f of [newClub, newStad]) {
      const b = accountButton(f, k); if (!panel || !b) continue;
      const menuPage = place(f, short(f.name) + ' / Account menu');
      for (const n of [menuPage].concat(menuPage.findAll(n => hasNav(n)))) if (hasNav(n)) await unlink(n);
      const menu = panel.clone(); menuPage.appendChild(menu); if (menuPage.layoutMode !== 'NONE') menu.layoutPositioning = 'ABSOLUTE'; menu.x = panel.x; menu.y = panel.y;
      await link(menuPage, back); const cb = accountButton(menuPage, k); if (cb) await link(cb, back);
      await link(b, nav(menuPage));
    }

    for (const pair of [[clubRow, newClub, 'Clubs / Club card'], [parkRow, newStad, 'Facilities / Stadium card']]) {
      if (!pair[0]) { report.errors.push(k + ': arama satiri yok ' + pair[2]); continue; }
      const rowName = pair[0].name;
      for (const f of screens[k]) {
        if (!/^Search \//.test(f.name)) continue;
        for (const row of f.findAll(n => n.type === 'INSTANCE' && n.name === rowName)) for (const el of [row].concat(row.findAll(n => hasNav(n)))) {
          if (!hasNav(el)) continue; const d = await destName(el);
          if (d === pair[2] || d === 'kirik') { await link(el, nav(pair[1])); out.aramaBaglantisi++; }
        }
      }
    }
    for (const c of sub.children) out.olusan.push(c.name);
    sub.x = others.length ? Math.min.apply(null, others.map(s => s.x)) : 100;
    sub.y = others.length ? Math.max.apply(null, others.map(s => s.y + s.height)) + 200 : 100;
    sub.resizeWithoutConstraints(x, maxH + 200);
    plat.resizeWithoutConstraints(Math.max(plat.width, sub.x + sub.width + 100), Math.max(plat.height, sub.y + sub.height + 100));
    out['kapasite' + k] = cap;
  }
  const w = p02.children.find(n => n.type === 'SECTION' && n.name === 'Web'), m = p02.children.find(n => n.type === 'SECTION' && n.name === 'Mobile');
  const hit = () => w.x < m.x + m.width && m.x < w.x + w.width && w.y < m.y + m.height && m.y < w.y + w.height;
  if (hit()) { if (m.y >= w.y) m.y = w.y + w.height + 200; else w.y = m.y + m.height + 200; }
  out.cakisma = hit();
  report.info.riverside = out;
});

await step('kontrol', async () => {
  const now = p02.flowStartingPoints;
  if (now.length !== startsBefore.length || now.some(f => !startsBefore.find(s => s.nodeId === f.nodeId))) p02.flowStartingPoints = startsBefore;
  let broken = 0; const bad = [];
  for (const k of ['Web', 'Mobile']) { const sub = p02.children.find(n => n.type === 'SECTION' && n.name === k).children.find(c => c.name === 'Riverside'); if (!sub) continue; for (const f of sub.children) for (const n of [f].concat(f.findAll(x => hasNav(x)))) if (hasNav(n)) { const d = await destName(n); if (d === 'kirik' || d === 'bos') { broken++; if (bad.length < 6) bad.push(short(f.name) + ' ' + n.name); } } }
  report.info.kontrol = { kirik: broken, ornek: bad, akisBaslangici: p02.flowStartingPoints.map(f => f.name) };
});
return report;
