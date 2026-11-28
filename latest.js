// step 432 · duzeltme: 430'da komsu satirin tarihini alan rozetler (her rozet kendi satirindaki tarihe esitlenir) + mobil serit Visitor 2 ve 3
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
const screenName = n => { const a = ancestors(n); const s = a.find(c => c.type === 'FRAME' && / · (Desktop|Mobile)$/.test(c.name)); return s ? s.name : (a.length ? a[a.length - 1].name : '?'); };
const texts = pg => pg.findAllWithCriteria({ types: ['TEXT'] }).filter(t => !archived(t));
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
async function setText(t, next) { if (t.characters === next) return false; await loadFonts(t); t.characters = next; return true; }
const MONTH = /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$/;
const RANGE = /^(\d{1,2})(?: [–-] \d{1,2})? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/;
const ownRow = badgeText => {
  let r = badgeText.parent;
  for (let i = 0; i < 3 && r && r.type !== 'PAGE' && r.type !== 'SECTION'; i++) {
    const all = r.findAll(x => x.type === 'TEXT' && shown(x));
    if (all.filter(x => MONTH.test(x.characters)).length > 1) return null;
    const range = all.find(x => RANGE.test(x.characters));
    if (range) return { row: r, range: range, all: all };
    r = r.parent;
  }
  return null;
};

await step('rozetler', async () => {
  const out = { degisen: {}, satirYok: [] };
  for (const pg of [p01, p02]) for (const t of texts(pg)) {
    if (!MONTH.test(t.characters) || !shown(t)) continue;
    const day = t.parent.children.find(c => c.type === 'TEXT' && c !== t && /^\d{1,2}$/.test(c.characters)); if (!day) continue;
    const o = ownRow(t);
    if (!o) { if (out.satirYok.length < 10) out.satirYok.push(screenName(t) + ' ' + t.characters + ' ' + day.characters); continue; }
    const m = o.range.characters.match(RANGE), mon = m[2].toUpperCase(), d = String(Number(m[1]));
    if (t.characters === mon && day.characters === d) continue;
    try {
      const title = o.all.filter(x => x !== t && x !== day)[0];
      const k = cut(title ? title.characters : '?', 34) + ': ' + t.characters + ' ' + day.characters + ' > ' + mon + ' ' + d;
      await setText(t, mon); await setText(day, d); out.degisen[k] = (out.degisen[k] || 0) + 1;
    } catch (e) { report.errors.push('rozet ' + screenName(t) + ': ' + e.message); }
  }
  report.info.rozetler = out;
});

await step('rozet kontrol', async () => {
  const bad = [], rows = {};
  for (const t of texts(p02)) {
    if (!MONTH.test(t.characters) || !shown(t)) continue;
    const o = ownRow(t); if (!o) continue;
    const day = t.parent.children.find(c => c.type === 'TEXT' && c !== t && /^\d{1,2}$/.test(c.characters)); if (!day) continue;
    const title = o.all.filter(x => x !== t && x !== day)[0];
    const line = t.characters + ' ' + day.characters + ' | ' + cut(title ? title.characters : '?', 34) + ' | ' + o.range.characters;
    rows[line] = true;
    const m = o.range.characters.match(RANGE); if (m[2].toUpperCase() !== t.characters || String(Number(m[1])) !== day.characters) bad.push(screenName(t) + ' ' + line);
  }
  report.info.kontrol = { uyumsuz: bad.slice(0, 10), satirlar: Object.keys(rows) };
});

await step('mobil serit', async () => {
  const NEW = [
    [/connects the football world/i, 'Connecting the football world: search players, clubs and tournaments in one place.'],
    [/your key to global football/i, 'Your key to global football: profiles, search and match booking in one place.']
  ];
  const out = { bilesen: [], tasan: [] };
  const mobileVisitor = p01.findAll(n => n.type === 'COMPONENT' && n.parent && n.parent.name === 'Ticker' && /Mobile/.test(n.name) && /Visitor/.test(n.name));
  for (const k of mobileVisitor) for (const t of k.findAll(x => x.type === 'TEXT' && shown(x) && x.characters.length > 40)) {
    for (const p of NEW) if (p[0].test(t.characters)) await setText(t, p[1]);
    out.bilesen.push(k.name + ': serit ' + R(k.height) + ', metin ' + R(t.height));
  }
  const seen = {};
  for (const t of texts(p02)) {
    if (!shown(t) || t.characters.length <= 40) continue;
    const k = ancestors(t).find(c => c.type === 'INSTANCE' && c.name === 'Ticker'); if (!k || k.width >= 500) continue;
    for (const p of NEW) if (p[0].test(t.characters)) await setText(t, p[1]);
    if (t.height > k.height) { const key = screenName(t) + ' ' + cut(t.characters, 40); if (!seen[key] && out.tasan.length < 10) { seen[key] = true; out.tasan.push(key); } }
  }
  report.info.serit = out;
});
return report;
