// step 433 · prototip: header arama, mesaj, bildirim, Log in, Sign up ve Open on map baglantilari (yalniz eksik olanlar) + hesap menusu, mobil menu, ad uyumu, View facility, Add to shortlist olcumu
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

await step('header baglantilari', async () => {
  const out = { baglanan: {}, farkliHedef: [], headerYok: [], hedefYok: [] }, seen = {};
  for (const k of ['Web', 'Mobile']) {
    const o = out.baglanan[k] = {};
    for (const f of screens[k]) {
      if (SKIP.test(short(f.name))) continue;
      const h = headerOf(f); if (!h) { if (out.headerYok.length < 12) out.headerYok.push(short(f.name)); continue; }
      const loggedOut = k === 'Web' ? !!(inHeader(h, 'Button · Log in').length || inHeader(h, 'Button · Sign up').length) : !inHeader(h, 'Icon button · Messages').length;
      const plan = [
        [k === 'Web' ? 'Search' : 'Icon button · Search', loggedOut ? 'Search / Players · Logged out' : 'Search / All results', 'arama'],
        ['Icon button · Messages', k === 'Web' ? 'Messenger / Default' : 'Messenger / Chat list', 'mesaj'],
        ['Icon button · Notifications', 'Notifications / Notifications', 'bildirim'],
        ['Button · Log in', 'Log in', 'login'],
        ['Button · Sign up', 'Sign up / Account', 'signup']
      ];
      for (const p of plan) for (const el of inHeader(h, p[0])) {
        const dest = scr(k, p[1]);
        if (!dest) { if (out.hedefYok.indexOf(k + ' ' + p[1]) < 0) out.hedefYok.push(k + ' ' + p[1]); continue; }
        const holder = holderOf(el);
        if (holder) { const d = await destName(holder); if (d !== p[1]) { const key = k + ' ' + p[2] + ' > ' + d; if (!seen[key] && out.farkliHedef.length < 14) { seen[key] = true; out.farkliHedef.push(key + ' | ' + short(f.name)); } } continue; }
        if (dest.id === f.id) continue;
        try { await el.setReactionsAsync(keepHover(el).concat([nav(dest)])); o[p[2]] = (o[p[2]] || 0) + 1; }
        catch (e) { if (report.errors.length < 8) report.errors.push(k + ' ' + short(f.name) + ' ' + el.name + ': ' + e.message); }
      }
    }
  }
  report.info.header = out;
});

await step('Open on map', async () => {
  const out = {};
  for (const k of ['Web', 'Mobile']) {
    const dest = scr(k, 'Map / Events'); if (!dest) { report.errors.push(k + ': Map / Events yok'); continue; }
    out[k] = { baglanan: 0, zatenBagli: 0 };
    for (const f of screens[k]) {
      if (!/^Events \//.test(f.name) || SKIP.test(short(f.name))) continue;
      for (const t of f.findAll(n => n.type === 'TEXT' && n.characters === 'Open on map' && shown(n))) {
        let el = t; while (el.parent && el.parent.id !== f.id && el.type !== 'INSTANCE') el = el.parent;
        if (el.type !== 'INSTANCE') el = t;
        if (holderOf(el)) { out[k].zatenBagli++; continue; }
        try { await el.setReactionsAsync(keepHover(el).concat([nav(dest)])); out[k].baglanan++; }
        catch (e) { if (report.errors.length < 8) report.errors.push(k + ' Open on map ' + short(f.name) + ': ' + e.message); }
      }
    }
  }
  report.info.openOnMap = out;
});

await step('olcum: hesap menusu', async () => {
  const out = {};
  for (const k of ['Web', 'Mobile']) {
    const o = out[k] = { acik: [], kaynak: [] };
    for (const nm of ['Events / Account menu', 'Profiles / Player / Own profile / Account menu']) {
      const f = scr(k, nm); if (!f) { o.acik.push(nm + ': yok'); continue; }
      const m = f.findOne(n => n.type === 'INSTANCE' && /account menu/i.test(n.name) && shown(n));
      const rec = { ekran: nm, boyut: R(f.width) + 'x' + R(f.height), kayma: f.overflowDirection, duzen: f.layoutMode };
      if (m) { rec.menu = { ad: m.name, x: relX(m, f), y: relY(m, f), w: R(m.width), h: R(m.height), ustEkran: m.parent.id === f.id }; rec.satirlar = []; for (const x of m.findAll(n => hasNav(n))) rec.satirlar.push(cut(textsOf(x).join(' '), 24) + ' > ' + await destName(x)); }
      const others = f.findAll(n => hasNav(n) && !/Navigation|Footer/i.test(n.name)); if (hasNav(f)) others.unshift(f);
      rec.kapatma = []; for (const x of others) { if (m && (x.id === m.id || x.id.indexOf(m.id) >= 0)) continue; if (rec.kapatma.length >= 5) break; rec.kapatma.push(cut(x.name, 24) + ' > ' + await destName(x)); }
      o.acik.push(rec);
    }
    for (const nm of ['Search / All results', 'Profiles / Player', 'Notifications / Notifications', k === 'Web' ? 'Messenger / Default' : 'Messenger / Chat list', 'Profiles / Player / Own profile']) {
      const f = scr(k, nm); if (!f) { o.kaynak.push(nm + ': yok'); continue; }
      const h = headerOf(f); let btn = null;
      if (h) { if (k === 'Web') { const a = inHeader(h, 'Account actions')[0]; if (a && a.children.length) btn = a.children[a.children.length - 1]; } else btn = inHeader(h, 'Icon button · Menu')[0] || null; }
      o.kaynak.push(nm + ' | ' + R(f.width) + 'x' + R(f.height) + ' ' + f.overflowDirection + ' | dugme ' + (btn ? btn.name + ' > ' + await destName(holderOf(btn)) : 'yok') + ' | header ' + (h ? h.name : 'yok'));
    }
  }
  report.info.hesapMenusu = out;
});

await step('olcum: mobil menu', async () => {
  const f = scr('Mobile', 'Menu'), home = scr('Mobile', 'Home / Main'), out = {};
  const icons = s => s.findAll(n => /^(Icon button|Button) · /.test(n.name) && shown(n) && relY(n, s) < 150).map(n => n.name.replace(/^Icon button · /, ''));
  if (f) {
    out.boyut = R(f.width) + 'x' + R(f.height); out.kayma = f.overflowDirection;
    out.cocuklar = f.children.filter(c => c.visible).map(c => c.name + ' y' + relY(c, f) + ' h' + R(c.height));
    out.ustDugmeler = icons(f);
    out.girisSatirlari = [];
    for (const t of f.findAll(n => n.type === 'TEXT' && /^(Sign up|Log in|Log out|Sign out)$/.test(n.characters) && shown(n))) out.girisSatirlari.push(t.characters + ' y' + relY(t, f) + ' > ' + await destName(holderOf(t)));
  } else out.boyut = 'Menu ekrani yok';
  if (home) out.homeDugmeleri = icons(home);
  report.info.mobilMenu = out;
});

await step('olcum: ad uyumu', async () => {
  const out = { satirlar: [], hedefSayfalar: {}, jonas: [] };
  const targets = ['Profiles / Player', 'Clubs / Club card', 'Facilities / Stadium card', 'Map / Club card', 'Map / Stadium card'];
  const seen = {};
  for (const nm of ['Search / All results', 'Map / Club card', 'Map / Stadium card', 'Shortlists / Shortlists']) {
    const f = scr('Web', nm); if (!f) continue;
    for (const x of f.findAll(n => hasNav(n) && shown(n))) {
      const d = await destName(x); if (targets.indexOf(d) < 0) continue;
      let row = x; for (let i = 0; i < 3 && row.parent && row.parent.id !== f.id && textsOf(row).length < 3; i++) row = row.parent;
      const line = nm + ': ' + textsOf(row).slice(0, 5).join(' / ') + ' > ' + d; if (!seen[line] && out.satirlar.length < 14) { seen[line] = true; out.satirlar.push(line); }
    }
  }
  for (const nm of targets) {
    const f = scr('Web', nm); if (!f) continue;
    out.hedefSayfalar[nm] = f.findAll(n => n.type === 'TEXT' && shown(n) && relY(n, f) > 110 && relY(n, f) < 700).slice(0, 16).map(t => cut(t.characters, 36));
  }
  for (const k of ['Web', 'Mobile']) for (const f of screens[k]) { const c = f.findAll(n => n.type === 'TEXT' && /Jonas Weber/.test(n.characters) && shown(n)).length; if (c) out.jonas.push(short(f.name) + ' ' + dev[k].charAt(0) + ' x' + c); }
  report.info.adUyumu = out;
});

await step('olcum: View facility ve Add to shortlist', async () => {
  const out = { facility: [], shortlist: [] }, seen = {};
  for (const k of ['Web', 'Mobile']) for (const f of screens[k]) {
    for (const t of f.findAll(n => n.type === 'TEXT' && /^(View facility|Add to shortlist)$/.test(n.characters) && shown(n))) {
      let btn = t; while (btn.parent && btn.parent.id !== f.id && btn.type !== 'INSTANCE') btn = btn.parent;
      if (t.characters === 'View facility') {
        let row = btn.parent; for (let i = 0; i < 3 && row.parent && row.parent.id !== f.id && textsOf(row).length < 3; i++) row = row.parent;
        const line = textsOf(row).slice(0, 5).join(' / '); if (!seen[line] && out.facility.length < 8) { seen[line] = true; out.facility.push(short(f.name) + ' ' + dev[k].charAt(0) + ': ' + line + ' > ' + await destName(holderOf(btn))); }
      } else if (btn.type === 'INSTANCE') {
        const m = await btn.getMainComponentAsync(); const set = m && m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent : null;
        const key = (set ? set.name + ' [' + m.name + ']' : (m ? m.name : '?'));
        if (!seen[k + key] && out.shortlist.length < 6) { seen[k + key] = true; out.shortlist.push({ ekran: short(f.name) + ' ' + dev[k].charAt(0), dugme: btn.name + ' | ' + key, hedef: await destName(holderOf(btn)), varyantlar: set ? set.children.map(v => v.name) : [] }); }
      }
    }
  }
  report.info.dugmeler = out;
});

await step('akis baslangiclari', async () => {
  const now = p02.flowStartingPoints;
  if (now.length !== startsBefore.length || now.some(f => !startsBefore.find(s => s.nodeId === f.nodeId))) p02.flowStartingPoints = startsBefore;
  report.info.akisBaslangici = p02.flowStartingPoints.map(f => f.name);
});
return report;
