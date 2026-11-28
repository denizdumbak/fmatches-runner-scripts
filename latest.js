// step 430 · tarihler 1 Aralik gorusmelerine gore: etkinlik satirlari, ticker, aralik takvimi, Berlin/Riverside Winter Cup, 7 months left
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)), p02 = figma.root.children.find(p => /^02/.test(p.name));
await p01.loadAsync(); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = false;
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const ancestors = n => { const a = []; let c = n; while (c && c.type !== 'PAGE') { a.push(c); c = c.parent; } return a; };
const archived = n => ancestors(n).some(c => /Archive/i.test(c.name));
const shown = n => ancestors(n).every(c => c.type === 'SECTION' || c.visible !== false);
const screenName = n => { const a = ancestors(n); for (let i = 0; i < a.length; i++) if (/ · (Desktop|Mobile)$/.test(a[i].name) && a[i].type === 'FRAME') return a[i].name; return a.length ? a[a.length - 1].name : '?'; };
const texts = pg => pg.findAllWithCriteria({ types: ['TEXT'] }).filter(t => !archived(t));
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
async function setText(t, next) {
  await loadFonts(t);
  const old = t.characters; if (old === next) return false;
  let a = 0; while (a < old.length && a < next.length && old[a] === next[a]) a++;
  let b = 0; while (b < old.length - a && b < next.length - a && old[old.length - 1 - b] === next[next.length - 1 - b]) b++;
  const ins = next.slice(a, next.length - b), del = old.length - a - b;
  if (ins.length) t.insertCharacters(a, ins, a > 0 ? 'BEFORE' : 'AFTER');
  if (del) t.deleteCharacters(a + ins.length, a + ins.length + del);
  if (t.characters !== next) t.characters = next;
  return true;
}
const D = '\u2013';
const norm = s => s.replace(/\s*[\u2013-]\s*/g, '-').trim();
const range = (orig, v) => v.replace('~', /\s[\u2013-]\s/.test(orig) || !/[\u2013-]/.test(orig) ? ' ' + D + ' ' : D);
const EXACT = {
  '17-25 Oct': '5~13 Dec', '23-25 Oct': '11~13 Dec', '24-25 Oct': '12~13 Dec', '25-26 Oct': '13~14 Dec', '2-6 Nov': '21~25 Dec',
  '17 Oct': '5 Dec', '18 Oct': '6 Dec', '24 Oct': '12 Dec', '1 Nov': '20 Dec', '8 Nov': '27 Dec', '22 Nov': '10 Jan',
  '6-10 Dec': '24~28 Jan', '28-29 Nov': '12~13 Dec', '2 Dec': '16 Dec', '9 Nov': '14 Dec', '5-7 Dec': '19~21 Dec'
};
const rx = s => new RegExp(s.replace(/[.]/g, '\\.').replace(/ ~ /g, '\\s*[\\u2013-]\\s*'), 'g');
const SUB = [
  ['14 ~ 15 Nov', '5 ' + D + ' 6 Dec'], ['16 ~ 17 Nov', '7 ' + D + ' 8 Dec'], ['19 ~ 20 Nov', '10 ' + D + ' 11 Dec'], ['21 ~ 22 Nov', '12 ' + D + ' 13 Dec'], ['14 ~ 22 Nov', '5 ' + D + ' 13 Dec'],
  ['Sat 8 ~ Sun 9 Nov', 'Sat 12 ' + D + ' Sun 13 Dec'], ['Sat 8 Nov', 'Sat 12 Dec'], ['Sun 9 Nov', 'Sun 13 Dec'], ['Sat 15 Nov', 'Sat 19 Dec'],
  ['Saturday 17 October', 'Saturday 5 December'], ['October 2026', 'December 2026'], ['Fri 23 Oct', 'Fri 11 Dec'], ['on 23 Oct', 'on 11 Dec'],
  ['14.11.2026', '05.12.2026'], ['22.11.2026', '13.12.2026'], ['8 months left', '7 months left'], ['Autumn Friendly Cup', 'Winter Friendly Cup'], ['Autumn Cup', 'Winter Cup']
].map(p => [rx(p[0]), p[1]]);
const FINISHED = [['14 ~ 15 Nov', '3 ' + D + ' 4 Oct'], ['16 ~ 17 Nov', '5 ' + D + ' 6 Oct'], ['19 ~ 20 Nov', '8 ' + D + ' 9 Oct'], ['21 ~ 22 Nov', '10 ' + D + ' 11 Oct'], ['14 ~ 22 Nov', '3 ' + D + ' 11 Oct']].map(p => [rx(p[0]), p[1]]);
const BADGE = {
  'Football Cup': ['DEC', '5'], 'Elite Neon Cup': ['DEC', '11'], 'Kaazi Cup': ['DEC', '12'], 'Lisbon Football Youth Cup': ['DEC', '13'],
  'Riverside Autumn Cup': ['DEC', '5'], 'Riverside Winter Cup': ['DEC', '5'], 'Northgate Athletic open trial': ['DEC', '5'], 'Harbour City vs Coastal United': ['DEC', '5'],
  'Berlin Autumn Cup': ['DEC', '5'], 'Berlin Winter Cup': ['DEC', '5'], 'Riverside Open Trial': ['DEC', '27'], 'Riverside v Northgate': ['JAN', '10'], 'Riverside Winter Camp': ['JAN', '24'],
  'Harbour City Cup': ['DEC', '12'], 'Riverside Spring Match': ['DEC', '16'], 'Coastal United Friendly': ['DEC', '14'], 'Havelblick Youth Cup': ['DEC', '19']
};

await step('tarih rozetleri', async () => {
  const out = { degisen: {}, eslesmeyen: [] };
  for (const pg of [p01, p02]) {
    for (const t of texts(pg)) {
      if (!/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$/.test(t.characters)) continue;
      try {
        const day = t.parent.children.find(c => c.type === 'TEXT' && c !== t && /^\d{1,2}$/.test(c.characters.trim())); if (!day) continue;
        let row = t.parent, title = null;
        for (let hop = 0; hop < 4 && row && row.type !== 'PAGE' && row.type !== 'SECTION' && !title; hop++) { const hit = row.findAll(x => x.type === 'TEXT' && BADGE[x.characters.trim()] && shown(x)); if (hit.length === 1) title = hit[0].characters.trim(); if (hit.length > 1) break; row = row.parent; }
        const target = title ? BADGE[title] : [t.characters, String(Number(day.characters))];
        const m = await setText(t, target[0]), d = await setText(day, target[1]);
        if (m || d) { const k = (title || 'basta sifir') + ' > ' + target.join(' '); out.degisen[k] = (out.degisen[k] || 0) + 1; }
        if (!title && /^(OCT|NOV)$/.test(target[0]) && shown(t) && out.eslesmeyen.length < 10) out.eslesmeyen.push(screenName(t) + ' ' + target.join(' '));
      } catch (e) { report.errors.push('rozet ' + screenName(t) + ': ' + e.message); }
    }
  }
  report.info.rozetler = out;
});

await step('tarih metinleri', async () => {
  const out = {};
  for (const pg of [p01, p02]) {
    for (const t of texts(pg)) {
      const old = t.characters; const fin = /Finished/.test(screenName(t));
      let next = old;
      if (fin) { for (const p of FINISHED) next = next.replace(p[0], p[1]); next = next.replace(rx('8 months left'), '7 months left'); }
      else if (EXACT[norm(old)]) next = range(old, EXACT[norm(old)]);
      else for (const p of SUB) next = next.replace(p[0], p[1]);
      if (next === old) continue;
      try { await setText(t, next); const k = cut(old, 40) + ' > ' + cut(next, 40); out[k] = (out[k] || 0) + 1; }
      catch (e) { report.errors.push('metin ' + screenName(t) + ' "' + cut(old, 30) + '": ' + e.message); }
    }
  }
  report.info.metinler = Object.keys(out).map(k => k + '  [' + out[k] + ']');
});

await step('aralik takvimi', async () => {
  const cals = p02.findAll(n => n.name === 'Month grid' && /Calendar view/.test(screenName(n)));
  const COUNT = { 5: 3, 9: 1, 11: 1, 12: 2, 13: 1, 16: 2, 19: 2, 22: 1, 27: 1, 30: 1 };
  const seq = [{ d: 30, off: true }]; for (let d = 1; d <= 31; d++) seq.push({ d: d }); for (let d = 1; d <= 3; d++) seq.push({ d: d, off: true });
  const out = [];
  for (const g of cals) {
    const cells = []; for (const w of g.children) if (/^Week \d/.test(w.name)) for (const c of w.children) cells.push(c);
    if (cells.length !== 35) { report.errors.push(screenName(g) + ': hucre sayisi ' + cells.length); continue; }
    const states = cells.map(c => c.variantProperties ? c.variantProperties.State : '');
    const sel = states.find(s => s && s !== 'Default' && s !== 'Muted');
    const row = { ekran: screenName(g), secili: sel || 'yok', isaretsiz: [], gunler: '' };
    for (let i = 0; i < 35; i++) {
      const c = cells[i], s = seq[i];
      const want = s.off ? 'Muted' : (s.d === 5 && sel ? sel : 'Default');
      if (c.variantProperties && c.variantProperties.State !== want) c.setProperties({ State: want });
      const label = c.findOne(x => x.type === 'TEXT' && x.name === 'Day'); if (label) await setText(label, String(s.d));
      const n = s.off ? 0 : (COUNT[s.d] || 0);
      const ev = c.findOne(x => x.name === 'Events');
      if (ev) { ev.visible = n > 0; if (n > 0) { const cnt = ev.findOne(x => x.type === 'TEXT'); if (cnt) await setText(cnt, n + (n > 1 ? ' events' : ' event')); } }
      else if (n > 0) row.isaretsiz.push(s.d);
      try { c.name = 'Day ' + s.d; } catch (e) {}
    }
    row.gunler = cells.map(c => { const l = c.findOne(x => x.type === 'TEXT' && x.name === 'Day'); const ev = c.findOne(x => x.name === 'Events'); return (l ? l.characters : '?') + (ev && ev.visible ? '*' : '') + (c.variantProperties && c.variantProperties.State !== 'Default' ? '(' + c.variantProperties.State.slice(0, 1) + ')' : ''); }).join(' ');
    out.push(row);
  }
  report.info.takvim = out.length ? out : 'takvim bulunamadi';
});

await step('kontrol', async () => {
  const left = {};
  for (const pg of [p01, p02]) for (const t of texts(pg)) {
    if (!shown(t) || !/\b(Oct|Nov|OCT|NOV|October|November)\b|Autumn|8 months|\.1[01]\.2026/.test(t.characters)) continue;
    const k = cut(t.characters, 60); const o = left[k] || (left[k] = { n: 0, e: screenName(t) }); o.n++;
  }
  report.info.kalan = Object.keys(left).slice(0, 25).map(k => k + '  [' + left[k].n + ': ' + left[k].e + ']');
});
return report;
