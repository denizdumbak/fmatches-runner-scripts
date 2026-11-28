// step 434 · prototip: acilmayan hesap menuleri (6 ekran x 2), mobil cikisli menu header'i, View facility, Add to shortlist + ad uyumu olcumu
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

await step('hesap menusu sayfalari', async () => {
  const out = {};
  for (const k of ['Web', 'Mobile']) {
    const o = out[k] = { olusan: [], baglanan: 0, zatenBagli: [], kapatmaEklenen: 0, eksik: [] };
    const base = scr(k, 'Events / Account menu'), home = scr(k, 'Home / Main');
    const panel = base ? base.children.find(c => c.type === 'INSTANCE' && c.name === 'Account menu') : null;
    if (!panel || !home) { report.errors.push(k + ': menu paneli ya da Home yok'); continue; }
    const plat = p02.children.find(n => n.type === 'SECTION' && n.name === k), subName = 'Account menu states';
    let sub = plat.children.find(c => c.type === 'SECTION' && c.name === subName);
    const others = plat.children.filter(c => c.type === 'SECTION' && c.name !== subName);
    if (!sub) { sub = figma.createSection(); sub.name = subName; plat.appendChild(sub); if (others.length) sub.fills = others[0].fills; }
    const names = ['Search / All results', 'Profiles / Player', 'Clubs / Club card', 'Facilities / Stadium card', 'Notifications / Notifications', k === 'Web' ? 'Messenger / Default' : 'Messenger / Chat list'];
    const W = base.width, widest = Math.max.apply(null, others.map(s => s.width).concat([W + 200]));
    const cols = Math.max(1, Math.min(names.length, Math.floor((widest - 100) / (W + 100))));
    let col = 0, y = 100, rowH = 0, maxX = 0;
    for (const nm of names) {
      const src = scr(k, nm); if (!src) { o.eksik.push(nm); continue; }
      const copyName = nm + ' / Account menu · ' + dev[k];
      for (const dead of sub.children.filter(c => c.name === copyName)) { const gone = dead.id; screens[k] = screens[k].filter(s => s.id !== gone); dead.remove(); }
      const c = src.clone(); sub.appendChild(c); c.name = copyName;
      if (col >= cols) { col = 0; y += rowH + 100; rowH = 0; }
      c.x = 100 + col * (W + 100); c.y = y; col++; rowH = Math.max(rowH, c.height); maxX = Math.max(maxX, c.x + c.width);
      for (const n of [c].concat(c.findAll(x => hasNav(x)))) if (hasNav(n)) await n.setReactionsAsync(keepHover(n));
      const menu = panel.clone(); c.appendChild(menu); if (c.layoutMode !== 'NONE') menu.layoutPositioning = 'ABSOLUTE'; menu.x = panel.x; menu.y = panel.y;
      const rows = menu.findAll(x => hasNav(x)).length;
      await link(c, back);
      const cb = accountButton(c, k); if (cb) await link(cb, back);
      const h = headerOf(c); const logo = h ? inHeader(h, 'Logo')[0] : null; if (logo) await link(logo, nav(home));
      o.olusan.push(nm + ' (menu satiri ' + rows + ')');
      const sb = accountButton(src, k);
      if (!sb) { o.eksik.push(nm + ': dugme yok'); continue; }
      const holder = holderOf(sb); const d = holder ? await destName(holder) : null;
      if (holder && d !== 'kirik' && d !== 'bos') { o.zatenBagli.push(nm + ' > ' + d); continue; }
      await link(sb, nav(c)); o.baglanan++;
    }
    for (const nm of ['Events / Account menu', 'Profiles / Player / Own profile / Account menu']) {
      const f = scr(k, nm); if (!f) continue; const b = accountButton(f, k);
      for (const el of [f, b]) if (el && !hasNav(el)) { await link(el, back); o.kapatmaEklenen++; }
    }
    sub.x = others.length ? Math.min.apply(null, others.map(s => s.x)) : 100;
    sub.y = others.length ? Math.max.apply(null, others.map(s => s.y + s.height)) + 200 : 100;
    sub.resizeWithoutConstraints(maxX + 100, y + rowH + 100);
    plat.resizeWithoutConstraints(Math.max(plat.width, sub.x + sub.width + 100), Math.max(plat.height, sub.y + sub.height + 100));
  }
  const w = p02.children.find(n => n.type === 'SECTION' && n.name === 'Web'), m = p02.children.find(n => n.type === 'SECTION' && n.name === 'Mobile');
  const hit = () => w.x < m.x + m.width && m.x < w.x + w.width && w.y < m.y + m.height && m.y < w.y + w.height;
  out.cakismaOnce = hit();
  if (hit()) { if (m.y >= w.y) m.y = w.y + w.height + 200; else w.y = m.y + m.height + 200; }
  out.cakismaSonra = hit();
  report.info.hesapMenusu = out;
});

await step('mobil menu header', async () => {
  const f = scr('Mobile', 'Menu'), home = scr('Mobile', 'Home / Main'), out = {};
  const bar = f ? f.children.find(c => c.name === 'Navigation') : null, ref = home ? headerOf(home) : null;
  if (!bar || !ref) { report.errors.push('mobil menu: header yok'); return; }
  const NAMES = ['Logo', 'Wordmark', 'Icon button · Search', 'Icon button · Menu'];
  const saved = {};
  for (const n of NAMES) { const el = bar.findOne(x => x.name === n && shown(x)); if (el && hasNav(el)) saved[n] = full(el); }
  const refNode = ref.type === 'INSTANCE' ? ref : null;
  if (bar.type === 'INSTANCE' && refNode) {
    const a = await bar.getMainComponentAsync(), b = await refNode.getMainComponentAsync();
    out.varyant = (a ? a.name : '?') + ' > ' + (b ? b.name : '?');
    if (a && b && a.id !== b.id) bar.swapComponent(b);
  } else out.varyant = 'instance degil: ' + bar.type + ' / ' + ref.type;
  for (const x of bar.findAll(n => /^Icon button · (Messages|Notifications)$/.test(n.name) && shown(n))) x.visible = false;
  for (const n of NAMES) { const el = bar.findOne(x => x.name === n && shown(x)); if (el && saved[n] && !hasNav(el)) await el.setReactionsAsync(saved[n]); }
  out.dugmeler = [];
  for (const n of NAMES) { const el = bar.findOne(x => x.name === n && shown(x)); out.dugmeler.push(n.replace('Icon button · ', '') + (el ? ' > ' + await destName(holderOf(el)) : ' yok')); }
  out.yukseklik = R(bar.height);
  out.kalanIkon = bar.findAll(n => /^Icon button · /.test(n.name) && shown(n)).map(n => n.name.replace('Icon button · ', ''));
  report.info.mobilMenu = out;
});

const buttonOf = (t, f) => { let b = t; while (b.parent && b.parent.id !== f.id && b.type !== 'INSTANCE') b = b.parent; return b.type === 'INSTANCE' ? b : t; };
await step('View facility', async () => {
  const out = { baglanan: 0, zatenBagli: 0, baskaTesis: [] };
  for (const k of ['Web', 'Mobile']) {
    const dest = scr(k, 'Facilities / Stadium card');
    for (const f of screens[k]) {
      if (!/^Clubs \//.test(f.name) || SKIP.test(short(f.name))) continue;
      for (const t of f.findAll(n => n.type === 'TEXT' && n.characters === 'View facility' && shown(n))) {
        let g = t.parent; while (g && g.id !== f.id && !/^Facility group/.test(g.name)) g = g.parent;
        if (g && g.id !== f.id && !/Spreeufer Stadium/i.test(g.name)) { const l = short(f.name) + ': ' + g.name; if (out.baskaTesis.indexOf(l) < 0 && out.baskaTesis.length < 8) out.baskaTesis.push(l); continue; }
        const b = buttonOf(t, f); if (holderOf(b)) { out.zatenBagli++; continue; }
        await link(b, nav(dest)); out.baglanan++;
      }
    }
  }
  report.info.viewFacility = out;
});

await step('Add to shortlist', async () => {
  const out = { baglanan: 0, zatenBagli: 0 };
  for (const k of ['Web', 'Mobile']) {
    const dest = scr(k, 'Shortlists / Shortlists');
    for (const f of screens[k]) {
      if (!/^Profiles \/ Player/.test(f.name) || /Own profile/.test(f.name) || SKIP.test(short(f.name))) continue;
      for (const t of f.findAll(n => n.type === 'TEXT' && n.characters === 'Add to shortlist' && shown(n))) {
        const b = buttonOf(t, f); if (holderOf(b)) { out.zatenBagli++; continue; }
        await link(b, nav(dest)); out.baglanan++;
      }
    }
  }
  report.info.addToShortlist = out;
});

await step('olcum: ad uyumu 2', async () => {
  const out = {};
  const image = n => !!n.findOne(x => x.fills && x.fills !== figma.mixed && x.fills.some && x.fills.some(p => p.type === 'IMAGE' && p.visible !== false));
  for (const nm of ['Search / All results', 'Search / Players', 'Shortlists / Shortlists', 'Clubs / Club card']) {
    const f = scr('Web', nm); if (!f) continue;
    const rows = f.findAll(n => n.type === 'INSTANCE' && /(row|^(Player|Person|Club|Facility|Stadium) ·)/i.test(n.name) && shown(n) && !/Event/i.test(n.name));
    const list = rows.map(r => r.name + ' | ' + cut(textsOf(r).join(' / '), 80) + (image(r) ? ' | foto' : ''));
    const rec = out[nm] = { satir: rows.length, ilk: nm === 'Clubs / Club card' ? list.filter(l => /Weber|Marsh/.test(l)).slice(0, 4) : list.slice(0, 9), leo: f.findAll(n => n.type === 'TEXT' && /Leo|Marsh/.test(n.characters) && shown(n)).length };
    if (nm === 'Search / All results') rec.ustMetin = f.findAll(n => n.type === 'TEXT' && shown(n) && relY(n, f) < 330).map(t => cut(t.characters, 40)).slice(0, 22);
  }
  const p = scr('Web', 'Profiles / Player');
  if (p) out.leoSayfasi = p.findAll(n => n.type === 'TEXT' && shown(n) && /(FC|SC|Contract|club|Jun|20\d\d)/i.test(n.characters)).map(t => cut(t.characters, 40)).slice(0, 14);
  report.info.adUyumu = out;
});

await step('kontrol', async () => {
  const now = p02.flowStartingPoints;
  if (now.length !== startsBefore.length || now.some(f => !startsBefore.find(s => s.nodeId === f.nodeId))) p02.flowStartingPoints = startsBefore;
  let broken = 0; const bad = [];
  for (const k of ['Web', 'Mobile']) { const sub = p02.children.find(n => n.type === 'SECTION' && n.name === k).children.find(c => c.name === 'Account menu states'); if (!sub) continue; for (const f of sub.children) for (const n of [f].concat(f.findAll(x => hasNav(x)))) if (hasNav(n)) { const d = await destName(n); if (d === 'kirik' || d === 'bos') { broken++; if (bad.length < 6) bad.push(short(f.name) + ' ' + n.name); } } }
  report.info.kontrol = { kirik: broken, ornek: bad, akisBaslangici: p02.flowStartingPoints.map(f => f.name) };
});
return report;
