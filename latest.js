// step 424 · guncel rakamlar (43,250 / 5,804), header logosu + Wordmark -> Home, Own profile Account menu -> Shortlists, kontrol olcumu
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const dev = { Web: 'Desktop', Mobile: 'Mobile' };
const plats = {}; for (const k of ['Web', 'Mobile']) plats[k] = p02.children.find(n => n.type === 'SECTION' && n.name === k);
const screens = { Web: [], Mobile: [] };
for (const k of ['Web', 'Mobile']) for (const sec of plats[k].children) if (sec.type === 'SECTION') for (const f of sec.children) if (f.type === 'FRAME' && !/^(Flow|Note) /.test(f.name)) screens[k].push(f);
const scr = (k, name) => screens[k].find(f => f.name === name + ' · ' + dev[k]) || null;
const isNav = a => a && !(a.type === 'NODE' && a.navigation === 'CHANGE_TO');
const actsOf = r => (r.actions || (r.action ? [r.action] : [])).filter(isNav);
const hasNav = n => { try { return !!(n.reactions && n.reactions.some(r => actsOf(r).length)); } catch (e) { return false; } };
const keepHover = n => (n.reactions || []).filter(r => !actsOf(r).length).map(r => ({ trigger: r.trigger, actions: r.actions }));
const nav = dest => ({ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 }, preserveScrollPosition: false, resetVideoPosition: false }] });
const topOf = n => { let c = n; while (c && c.parent && c.parent.type !== 'SECTION' && c.parent.type !== 'PAGE') c = c.parent; return c; };
const startsBefore = p02.flowStartingPoints.map(f => ({ nodeId: f.nodeId, name: f.name }));
const where = n => { const t = topOf(n); return t ? short(t.name) : '?'; };
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }

const FIX = [['42,497', '43,250'], ['5,806', '5,804']];
const OLD = /42[,. ]?497|5[,. ]?806|40[,. ]651|\b(14|35|50)[,. ]000\+?/;
await step('rakamlar', async () => {
  const out = { degisen: 0, yerler: {}, kalan: [] };
  for (const pg of [p01, p02]) {
    const texts = pg.findAllWithCriteria({ types: ['TEXT'] });
    for (const t of texts) {
      if (!FIX.some(f => t.characters.indexOf(f[0]) >= 0)) continue;
      try {
        await loadFonts(t);
        for (const f of FIX) {
          let i = t.characters.indexOf(f[0]);
          while (i >= 0) { t.insertCharacters(i + f[0].length, f[1], 'BEFORE'); t.deleteCharacters(i, i + f[0].length); i = t.characters.indexOf(f[0]); }
        }
        out.degisen++; const k = pg.name.slice(0, 2) + ' ' + where(t); out.yerler[k] = (out.yerler[k] || 0) + 1;
      } catch (e) { report.errors.push('rakam ' + where(t) + ': ' + e.message); }
    }
  }
  for (const pg of [p01, p02]) for (const t of pg.findAllWithCriteria({ types: ['TEXT'] })) if (OLD.test(t.characters) && out.kalan.length < 15) out.kalan.push(pg.name.slice(0, 2) + ' ' + where(t) + ' "' + cut(t.characters, 60) + '"');
  report.info.rakamlar = out;
});

const NOTE = 'Network figures supplied on 26 November 2026. In development, connect them to live database counts.';
await step('rakam notu', async () => {
  const notes = p02.findAll(n => (n.type === 'FRAME' || n.type === 'INSTANCE' || n.type === 'SECTION') && /^Note · (Placeholder|Network) figures/.test(n.name));
  const out = [];
  for (const n of notes) {
    const texts = n.findAll(t => t.type === 'TEXT' && t.visible);
    const before = texts.map(t => t.characters);
    const body = texts.slice().sort((a, b) => b.characters.length - a.characters.length)[0];
    if (!body) { out.push(n.name + ': metin yok'); continue; }
    for (const t of texts) {
      if (t !== body && /placeholder/i.test(t.characters)) { await loadFonts(t); t.characters = 'Network figures'; }
    }
    await loadFonts(body); body.characters = NOTE; n.name = 'Note · Network figures';
    out.push({ boyut: R(n.width) + 'x' + R(n.height), once: before, sonra: texts.map(t => t.characters) });
  }
  report.info.rakamNotu = out.length ? out : 'not bulunamadi';
});

await step('logo -> Home', async () => {
  const out = {};
  for (const k of ['Web', 'Mobile']) {
    const home = scr(k, 'Home / Main'); if (!home) { report.errors.push(k + ': Home / Main yok'); continue; }
    const o = out[k] = { logo: 0, wordmark: 0, zatenBagli: 0, homeKendisi: 0, headerDisi: [] };
    for (const f of screens[k]) {
      const logos = f.findAll(n => n.type === 'INSTANCE' && n.name === 'Logo' && n.visible);
      for (const g of logos) {
        let x = g.parent, inHeader = false; while (x && x !== f) { if (/Navigation|Header/i.test(x.name)) inHeader = true; x = x.parent; }
        if (!inHeader) { if (o.headerDisi.length < 5) o.headerDisi.push(short(f.name) + ' > ' + g.parent.name); continue; }
        if (f === home) { o.homeKendisi++; continue; }
        const targets = [g]; const w = g.parent.children.find(c => c.name === 'Wordmark' && c.visible); if (w) targets.push(w);
        for (const el of targets) {
          if (hasNav(el)) { o.zatenBagli++; continue; }
          try { await el.setReactionsAsync(keepHover(el).concat([nav(home)])); o[el === g ? 'logo' : 'wordmark']++; }
          catch (e) { report.errors.push(k + ' ' + short(f.name) + ' ' + el.name + ': ' + e.message); }
        }
      }
    }
  }
  report.info.logo = out;
});

await step('Account menu -> Shortlists', async () => {
  const out = {};
  for (const k of ['Web', 'Mobile']) {
    const page = scr(k, 'Profiles / Player / Own profile / Account menu'), dest = scr(k, 'Shortlists / Shortlists');
    if (!page || !dest) { report.errors.push(k + ': Account menu ya da Shortlists ekrani yok'); continue; }
    const menu = page.findOne(n => n.type === 'INSTANCE' && /account menu/i.test(n.name));
    if (!menu) { report.errors.push(k + ': menu instance yok'); continue; }
    const texts = menu.findAll(n => n.type === 'TEXT' && n.visible && /^Shortlists?$/.test(n.characters));
    if (texts.length !== 1) {
      const main = await menu.getMainComponentAsync(); const set = main && main.parent && main.parent.type === 'COMPONENT_SET' ? main.parent : null;
      out[k] = { sonuc: 'Shortlists satiri yok, degistirilmedi', varyant: main ? main.name : '?', menuSatirlari: menu.findAll(n => n.type === 'TEXT' && n.visible).map(t => t.characters), varyantlar: set ? set.children.map(v => v.name + (v.findOne(n => n.type === 'TEXT' && /^Shortlists?$/.test(n.characters)) ? ' [Shortlists var]' : '')) : [] };
      continue;
    }
    // ayni menude bagli bir satirin seviyesi ornek alinir
    let el = texts[0];
    while (el.parent && el.parent !== menu && !/row/i.test(el.name)) el = el.parent;
    if (el.type === 'TEXT') { const p = el.parent; if (p !== menu && p.children.length <= 3) el = p; }
    if (hasNav(el)) { out[k] = { sonuc: 'zaten bagli', satir: el.name }; continue; }
    await el.setReactionsAsync(keepHover(el).concat([nav(dest)]));
    out[k] = { sonuc: 'baglandi', satir: el.name };
  }
  report.info.shortlists = out;
});

await step('akis baslangiclari', async () => {
  const now = p02.flowStartingPoints;
  if (now.length !== startsBefore.length || now.some(f => !startsBefore.find(s => s.nodeId === f.nodeId))) p02.flowStartingPoints = startsBefore;
  report.info.akisBaslangici = p02.flowStartingPoints.map(f => f.name);
});

await step('kontrol: yollar ve cikmaz ekranlar', async () => {
  for (const k of ['Web', 'Mobile']) {
    const byId = new Map(screens[k].map(s => [s.id, s])), adj = new Map(), exit = new Set(); let broken = 0; const cache = new Map();
    for (const s of screens[k]) {
      adj.set(s.id, new Set()); const holders = s.findAll(n => hasNav(n)); if (hasNav(s)) holders.push(s);
      for (const h of holders) for (const r of h.reactions) for (const a of actsOf(r)) {
        if (a.type !== 'NODE') { exit.add(s.id); continue; }
        if (a.destinationId && !cache.has(a.destinationId)) cache.set(a.destinationId, await figma.getNodeByIdAsync(a.destinationId));
        const d = cache.get(a.destinationId); const t = d ? topOf(d) : null;
        if (!t || !byId.has(t.id)) { broken++; continue; }
        if (t.id !== s.id) adj.get(s.id).add(t.id);
      }
    }
    const home = scr(k, 'Home / Main'); const prev = new Map([[home.id, null]]), q = [home.id];
    while (q.length) { const id = q.shift(); adj.get(id).forEach(t => { if (!prev.has(t)) { prev.set(t, id); q.push(t); } }); }
    const path = name => { const s = scr(k, name); if (!s) return 'ekran yok'; if (!prev.has(s.id)) return 'ulasilamiyor'; const c = []; let x = s.id; while (prev.get(x) !== null) { c.unshift(short(byId.get(x).name)); x = prev.get(x); } return c.length + ' tik: ' + c.join(' > '); };
    report.info['kontrol' + k] = { ekran: screens[k].length, ulasilan: prev.size, kirik: broken, cikmaz: screens[k].filter(s => prev.has(s.id) && !adj.get(s.id).size && !exit.has(s.id) && s !== home).map(s => short(s.name)), shortlists: path('Shortlists / Shortlists') };
  }
});
return report;
