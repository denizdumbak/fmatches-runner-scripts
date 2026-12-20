// step 451 · Analytics componentleri (01 › 9 · Analytics: Band tag, Percentile bar, Indicator row) + kart bunlarla yeniden; bilgi ikonu, ScoutLab link rengi, mobilde Show all (7) + acik ekran
const report = { done: [], errors: [], info: { missing: [] } };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)); await p01.loadAsync();
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
const web = p02.children.find(n => n.type === 'SECTION' && n.name === 'Web');
const mob = p02.children.find(n => n.type === 'SECTION' && n.name === 'Mobile');
const allVars = await figma.variables.getLocalVariablesAsync();
const V = (...names) => { for (const nm of names) { const v = allVars.find(x => x.name === nm) || allVars.find(x => x.name.endsWith('/' + nm.replace(/^color\//, ''))); if (v) return v; } report.info.missing.push(names.join('|')); return null; };
const P = v => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: .5, g: .5, b: .5 } }, 'color', v);
const PAINT = (...names) => { const v = V(...names); return v ? [P(v)] : [{ type: 'SOLID', color: { r: .5, g: .5, b: .5 } }]; };
const D = key => V(key, 'spacing/' + key);
const PAD = (n, t, r, b, l) => { const m = { paddingTop: t, paddingRight: r, paddingBottom: b, paddingLeft: l }; for (const k in m) { if (m[k] === 0) { n[k] = 0; continue; } const v = D(m[k]); if (v) n.setBoundVariable(k, v); } };
const GAP = (n, key) => { const v = D(key); if (v) n.setBoundVariable('itemSpacing', v); };
const RAD = (n, key) => { const v = V(key); if (v) for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(k, v); };
const sz = n => Math.round(n.width) + 'x' + Math.round(n.height);
const styles = {}; for (const s of await figma.getLocalTextStylesAsync()) styles[s.name] = s;
const ST = (...names) => { for (const nm of names) if (styles[nm]) return styles[nm]; report.info.missing.push('style ' + names.join('|')); return null; };
async function loadFor(t) { const fs = t.getRangeAllFontNames(0, Math.max(1, t.characters.length)); for (const f of fs) await figma.loadFontAsync(f); }
async function T(text, styleNames, colorName) { const st = ST(...styleNames); const t = figma.createText(); if (st) { await figma.loadFontAsync(st.fontName); await t.setTextStyleIdAsync(st.id); } else { await figma.loadFontAsync({ family: 'Inter', style: 'Regular' }); } t.characters = text; t.fills = PAINT(colorName); return t; }
function F(name, dir) { const f = figma.createFrame(); f.name = name; f.layoutMode = dir; f.fills = []; f.clipsContent = false; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; return f; }
const fill = n => { n.layoutSizingHorizontal = 'FILL'; };
const wrapText = t => { t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; };

// ScoutLab mock (FMATCHES_API_EXAMPLE.json, kurgusal degerler)
const M = {
  position: 'Central / Attacking midfielder', role: 'Box crasher / Interior',
  context: 'Primeira Liga 2025/26 · 30 matches · 2,500 minutes',
  totals: [['30', 'Matches'], ['26 / 4', 'Starts / Sub'], ['5', 'Goals (1 pen.)'], ['4', 'Assists'], ['5 / 0', 'Yellow / Red'], ['32', 'Fouls']],
  summary: 'Midfielder with high dribble success and high distance covered compared with central midfielders in the Primeira Liga. Lower volume of ball recoveries in the final third than positional peers.',
  disclaimer: 'Automated summary generated from statistical data. Not a scouting report.',

  indicators: [['Key passes /90', '1.50', 70, 'strong'], ['xA /90', '0.15', 65, 'strong'], ['Big chances created /90', '0.20', 55, 'average'], ['xG /90', '0.10', 45, 'average'], ['Touches in opposition box /90', '2.00', 50, 'average'], ['Dribble success %', '60.0%', 85, 'elite'], ['Possession won in final third /90', '0.20', 18, 'below_average']],
  physical: [['Top speed', '33.0 km/h', 60, 'strong'], ['Distance per 90', '11.0 km', 82, 'elite'], ['Sprints per 90', null, null, null]],
  comparison: 'Compared with central / attacking midfielders, Primeira Liga 2025/26 (n = 25). Physical indicators compared only among players with sufficient tracking data.',
  date: 'Data as of 13 Dec 2026 · Powered by ScoutLab'
};

const BANDS = [['elite', 'Elite'], ['strong', 'Strong'], ['average', 'Average'], ['below_average', 'Below average']];
const BAND = {
  elite: { tag: ['color/bg/brand'], text: ['color/text/inverse'], bar: ['color/bg/brand'] },
  strong: { tag: ['color/bg/brand-subtle'], text: ['color/text/brand'], bar: ['green/400', 'color/bg/accent'] },
  average: { tag: ['color/bg/warning-subtle'], text: ['color/text/warning'], bar: ['color/map/event', 'color/text/warning'] },
  below_average: { tag: ['color/bg/danger-subtle'], text: ['color/text/danger'], bar: ['color/text/danger'] }
};
const LABEL = {}; for (const [c, l] of BANDS) LABEL[c] = l;
const sizeFix = (n, w) => { n.textAutoResize = 'HEIGHT'; n.resize(w, n.height); };

// ---------- 1. Componentler (sekme 01)
let secA, setBand, setBar, setRow, propIds = {};
function findSetIn(sec, nm) { return sec.children.find(n => n.type === 'COMPONENT_SET' && n.name === nm); }
await step('Section 9 · Analytics', async () => {
  await figma.setCurrentPageAsync(p01);
  secA = p01.children.find(n => n.type === 'SECTION' && n.name === '9 · Analytics');
  if (secA) { for (const c of secA.children.slice()) c.remove(); }
  else {
    const msg = p01.children.find(n => n.type === 'SECTION' && /^8 · /.test(n.name)); if (!msg) throw new Error('8 · Messenger yok');
    secA = figma.createSection(); secA.name = '9 · Analytics'; secA.x = msg.x + msg.width + 160; secA.y = msg.y; secA.resizeWithoutConstraints(1400, 1600);
    for (const n of p01.children) if (n !== secA && n.x > msg.x + msg.width) n.x += 1400 + 160;
  }
});
await step('Band tag', async () => {
  const comps = [];
  for (const dev of ['Desktop', 'Mobile']) for (const [code, lab] of BANDS) {
    const c = figma.createComponent(); c.name = 'Device=' + dev + ', Band=' + lab; c.layoutMode = 'HORIZONTAL'; c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    c.fills = PAINT(...BAND[code].tag); RAD(c, 'radius/full'); c.paddingTop = 2; c.paddingBottom = 2; c.paddingLeft = 8; c.paddingRight = 8;
    const t = await T(lab, ['Label/Small Strong', 'Label/Small'], BAND[code].text[0]); t.name = 'Label'; c.appendChild(t);
    c.counterAxisSizingMode = 'AUTO'; if (dev === 'Desktop') { c.primaryAxisSizingMode = 'FIXED'; c.resize(112, c.height); } else c.primaryAxisSizingMode = 'AUTO';
    comps.push(c);
  }
  setBand = figma.combineAsVariants(comps, secA); setBand.name = 'Band tag';
  setBand.description = 'ScoutLab performance band. Always show the label, never colour alone. Desktop has a fixed width so bands line up in a column; mobile hugs the text. API: band_code (elite, strong, average, below_average) maps to the variant; translate the label per language.';
  comps.forEach((c, i) => { c.x = (i % 4) * 136; c.y = Math.floor(i / 4) * 40; });
  setBand.layoutMode = 'NONE'; setBand.resizeWithoutConstraints(4 * 136, 80);
});
await step('Percentile bar', async () => {
  const comps = [];
  for (let v = 0; v <= 100; v += 10) {
    const c = figma.createComponent(); c.name = 'Value=' + v; c.resize(200, 8); c.fills = PAINT('color/bg/subtle'); c.clipsContent = true; RAD(c, 'radius/full');
    const f = figma.createRectangle(); f.name = 'Fill'; c.appendChild(f); f.resize(Math.max(0.01, 2 * v), 8); f.x = 0; f.y = 0; f.fills = PAINT('color/bg/brand'); f.cornerRadius = 999; f.constraints = { horizontal: 'SCALE', vertical: 'STRETCH' }; if (v === 0) f.visible = false;
    comps.push(c);
  }
  setBar = figma.combineAsVariants(comps, secA); setBar.name = 'Percentile bar';
  setBar.description = 'Percentile 0 to 100 against the comparison group. Fill width = percentile % of the track; variants step by 10 for design only, code uses the exact percentile. Fill colour follows the band (set in Indicator row). No data: the bar is not shown (never an empty bar).';
  comps.forEach((c, i) => { c.x = (i % 6) * 220; c.y = Math.floor(i / 6) * 28; });
  setBar.resizeWithoutConstraints(6 * 220, 56);
});
const barVar = v => setBar.children.find(c => c.name === 'Value=' + v);
await step('Indicator row', async () => {
  const comps = [];
  const combos = [];
  for (const dev of ['Desktop', 'Mobile']) { for (const [code, lab] of BANDS) combos.push([dev, code, lab, true]); combos.push([dev, null, 'None', false]); }
  for (const [dev, code, lab, has] of combos) {
    const mobile = dev === 'Mobile';
    const c = figma.createComponent(); c.name = 'Device=' + dev + ', Band=' + lab + ', Data=' + (has ? 'Available' : 'Not available');
    c.layoutMode = mobile ? 'VERTICAL' : 'HORIZONTAL'; c.fills = []; GAP(c, mobile ? 'spacing/xs' : 'spacing/md'); if (!mobile) c.counterAxisAlignItems = 'CENTER';
    c.primaryAxisSizingMode = mobile ? 'AUTO' : 'FIXED'; c.counterAxisSizingMode = mobile ? 'FIXED' : 'AUTO'; c.resize(mobile ? 326 : 776, 24); if (!mobile) c.counterAxisSizingMode = 'AUTO'; else c.primaryAxisSizingMode = 'AUTO';
    const lab1 = await T('Key passes /90', ['Label/Default'], 'color/text/primary'); lab1.name = 'Label';
    const val = await T(has ? '1.50' : 'Not available', has ? ['Label/Default Strong'] : ['Label/Small'], has ? 'color/text/primary' : 'color/text/secondary'); val.name = 'Value';
    let bar = null, pct = null, tag = null;
    if (has) {
      bar = barVar(50).createInstance(); bar.name = 'Percentile bar'; const fl = bar.findOne(n => n.name === 'Fill'); fl.fills = PAINT(...BAND[code].bar);
      pct = await T('50', ['Label/Small'], 'color/text/secondary'); pct.name = 'Percentile';
      tag = setBand.children.find(x => x.name === 'Device=' + dev + ', Band=' + lab).createInstance(); tag.name = 'Band tag';
    }
    if (mobile) {
      const l1 = F('Line', 'HORIZONTAL'); GAP(l1, 'spacing/sm'); l1.counterAxisAlignItems = 'CENTER'; c.appendChild(l1); fill(l1);
      l1.appendChild(lab1); wrapText(lab1); l1.appendChild(val);
      if (has) { const l2 = F('Bar line', 'HORIZONTAL'); GAP(l2, 'spacing/sm'); l2.counterAxisAlignItems = 'CENTER'; c.appendChild(l2); fill(l2); l2.appendChild(bar); fill(bar); l2.appendChild(pct); l2.appendChild(tag); }
    } else {
      c.appendChild(lab1); sizeFix(lab1, 264);
      c.appendChild(val); if (has) { sizeFix(val, 72); val.textAlignHorizontal = 'RIGHT'; } else wrapText(val);
      if (has) { c.appendChild(bar); fill(bar); c.appendChild(pct); sizeFix(pct, 28); pct.textAlignHorizontal = 'RIGHT'; c.appendChild(tag); }
    }
    comps.push(c);
  }
  setRow = figma.combineAsVariants(comps, secA); setRow.name = 'Indicator row';
  for (const [k, d] of [['Label', 'Key passes /90'], ['Value', '1.50'], ['Percentile', '50']]) propIds[k] = setRow.addComponentProperty(k, 'TEXT', d);
  for (const v of setRow.children) for (const k of ['Label', 'Value', 'Percentile']) { const t = v.findOne(n => n.type === 'TEXT' && n.name === k); if (t && (k === 'Label' || !/Not available/.test(v.name))) t.componentPropertyReferences = { characters: propIds[k] }; }
  setRow.description = 'One ScoutLab indicator: name, value, percentile bar, percentile and band. Keep the order returned by the API. Data=Not available replaces value and bar with "Not available" (never zero, never an empty bar). Mobile stacks name and value above the bar. Set the nested Percentile bar variant to the rounded percentile.';
  let y = 0; for (const v of setRow.children) { v.x = 0; v.y = y; y += v.height + 24; }
  let w = 0; for (const v of setRow.children) w = Math.max(w, v.width); setRow.resizeWithoutConstraints(w, y - 24);
});
await step('Section duzeni', async () => {
  const note = await T('Analytics (ScoutLab). Bar width = percentile; band label always visible; missing data reads "Not available".', ['Label/Small'], 'color/text/secondary'); note.name = 'Note · Analytics'; secA.appendChild(note);
  const items = [note, setBand, setBar, setRow]; let y = 80; for (const it of items) { it.x = 80; it.y = y; y += it.height + (it === note ? 40 : 120); }
  let r = 0; for (const it of items) r = Math.max(r, it.x + it.width); const oldW = secA.width; secA.resizeWithoutConstraints(Math.ceil(r + 80), Math.ceil(y - 120 + 80));
  const dw = secA.width - oldW; if (dw) for (const n of p01.children) if (n !== secA && n.x > secA.x + oldW - 1) n.x += dw;
  report.info.components = 'Band tag ' + setBand.children.length + ', Percentile bar ' + setBar.children.length + ', Indicator row ' + setRow.children.length + ' · section ' + sz(secA);
  await figma.setCurrentPageAsync(p02);
});

// ---------- 2. Kart (sayfa 02)
const nav = dest => ({ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 }, preserveScrollPosition: false, resetVideoPosition: false }] });
const rowVar = (dev, code, has) => setRow.children.find(c => c.name === 'Device=' + dev + ', Band=' + (has ? LABEL[code] : 'None') + ', Data=' + (has ? 'Available' : 'Not available'));
async function setProp(inst, k, str) { const key = Object.keys(inst.componentProperties).find(x => x.split('#')[0] === k); if (key) inst.setProperties({ [key]: str }); else { const t = inst.findOne(n => n.type === 'TEXT' && n.name === k); if (t) { await loadFor(t); t.characters = str; } } }
async function row(ind, mobile) {
  const [label, value, pct, code] = ind; const has = value !== null; const dev = mobile ? 'Mobile' : 'Desktop';
  const r = rowVar(dev, code, has).createInstance(); r.name = 'Indicator · ' + label;
  await setProp(r, 'Label', label); if (has) { await setProp(r, 'Value', value); await setProp(r, 'Percentile', String(pct));
    const b = r.findOne(n => n.type === 'INSTANCE' && n.name === 'Percentile bar'); const key = Object.keys(b.componentProperties).find(x => /^Value/.test(x)); b.setProperties({ [key]: String(Math.round(pct / 10) * 10) });
    const fl = b.findOne(n => n.name === 'Fill'); if (fl) fl.fills = PAINT(...BAND[code].bar); }
  return r;
}
async function group(title, side, list, mobile, limit) {
  const g = F(title, 'VERTICAL'); GAP(g, 'spacing/md');
  const h = F('Group header', mobile ? 'VERTICAL' : 'HORIZONTAL'); GAP(h, mobile ? 'spacing/2xs' : 'spacing/sm'); if (!mobile) { h.primaryAxisAlignItems = 'SPACE_BETWEEN'; h.counterAxisAlignItems = 'CENTER'; }
  g.appendChild(h); fill(h);
  h.appendChild(await T(title.toUpperCase(), ['Label/Overline'], 'color/text/secondary'));
  if (side) h.appendChild(await T(side, ['Label/Small'], 'color/text/secondary'));
  const rows = F('Rows', 'VERTICAL'); GAP(rows, mobile ? 'spacing/md' : 'spacing/sm'); g.appendChild(rows); fill(rows);
  for (let i = 0; i < list.length; i++) { const r = await row(list[i], mobile); rows.appendChild(r); fill(r); if (limit && i >= limit) r.visible = false; }
  if (limit && list.length > limit) { const b = subtle().createInstance(); b.name = 'Button · Show all'; g.appendChild(b); b.layoutSizingHorizontal = 'FILL'; await setLabel(b, 'Show all (' + list.length + ')'); }
  return g;
}
const btnSet = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Button');
const subtle = () => { const v = btnSet.children.find(c => c.name.indexOf('Style=Subtle') >= 0 && c.name.indexOf('State=Default') >= 0); if (!v) throw new Error('Subtle Button yok'); return v; };
async function setLabel(btn, str) { const key = Object.keys(btn.componentProperties).find(k => /^Label/.test(k)); if (key) btn.setProperties({ [key]: str }); const t = btn.findOne(n => n.type === 'TEXT'); if (t) { await figma.loadFontAsync(t.fontName); if (t.characters !== str) t.characters = str; } }
const INFO = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
async function buildCard(card, mobile, limit) {
  card.name = 'Analytics';
  for (const c of card.children.slice(1)) c.remove();
  const h = card.children[0];
  if (h.type === 'TEXT') { await loadFor(h); h.characters = 'Analytics'; const a = await T('Powered by ScoutLab', ['Label/Small Strong', 'Label/Small'], 'color/text/brand'); a.name = 'Attribution'; card.appendChild(a); }
  else { const ts = h.findAll(n => n.type === 'TEXT'); if (ts[0]) { await loadFor(ts[0]); ts[0].characters = 'Analytics'; } if (ts[1]) { await loadFor(ts[1]); ts[1].characters = 'Powered by ScoutLab'; ts[1].name = 'Attribution'; ts[1].fills = PAINT('color/text/brand'); } for (const e of h.findAll(n => n.type === 'INSTANCE')) e.visible = false; }
  GAP(card, 'spacing/lg');
  const id = F('Identity', 'VERTICAL'); GAP(id, 'spacing/2xs'); card.appendChild(id); fill(id);
  const pos = await T(M.position + ' · ' + M.role, ['Label/Default Strong'], 'color/text/primary'); id.appendChild(pos); wrapText(pos);
  const ctx = await T(M.context, ['Label/Small'], 'color/text/secondary'); ctx.name = 'Context'; id.appendChild(ctx); wrapText(ctx);
  const tot = F('Season totals', 'HORIZONTAL'); tot.fills = PAINT('color/bg/subtle'); RAD(tot, 'radius/md'); PAD(tot, 'spacing/md', 'spacing/md', 'spacing/md', 'spacing/md'); GAP(tot, mobile ? 'spacing/md' : 'spacing/xl');
  if (mobile) { tot.layoutWrap = 'WRAP'; const cv = D('spacing/md'); if (cv) tot.setBoundVariable('counterAxisSpacing', cv); }
  card.appendChild(tot); fill(tot);
  for (const [v, l] of M.totals) { const it = F('Total · ' + l, 'VERTICAL'); it.itemSpacing = 0; tot.appendChild(it);
    it.appendChild(await T(v, ['Heading/H4'], 'color/text/primary')); it.appendChild(await T(l, ['Label/Small'], 'color/text/secondary'));
    if (mobile) { it.counterAxisSizingMode = 'FIXED'; it.resize(84, it.height); it.primaryAxisSizingMode = 'AUTO'; } }
  const sm = F('Automated summary', 'VERTICAL'); GAP(sm, 'spacing/xs'); card.appendChild(sm); fill(sm);
  const st = await T(M.summary, ['Body/Default'], 'color/text/primary'); sm.appendChild(st); wrapText(st);
  const dr = F('Disclaimer', 'HORIZONTAL'); GAP(dr, 'spacing/xs'); dr.counterAxisAlignItems = 'MIN'; sm.appendChild(dr); fill(dr);
  const dc = await T(M.disclaimer, ['Label/Small'], 'color/text/secondary'); dc.name = 'Text';
  const ic = figma.createNodeFromSvg(INFO); ic.name = 'Icon · info'; ic.resize(16, 16); ic.fills = [];
  dr.appendChild(ic); dr.appendChild(dc); wrapText(dc);
  for (const v of ic.findAll(n => n.type === 'VECTOR' || n.type === 'ELLIPSE')) { v.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; v.strokes = dc.fills.slice(); }
  const g1 = await group('Position indicators', null, M.indicators, mobile, limit); card.appendChild(g1); fill(g1);
  const g2 = await group('Physical', 'Players with tracking data', M.physical, mobile, 0); card.appendChild(g2); fill(g2);
  const ft = F('Comparison and date', 'VERTICAL'); GAP(ft, 'spacing/2xs'); ft.strokes = PAINT('color/border/default'); ft.strokeTopWeight = 1; ft.strokeBottomWeight = 0; ft.strokeLeftWeight = 0; ft.strokeRightWeight = 0; PAD(ft, 'spacing/md', 0, 0, 0);
  card.appendChild(ft); fill(ft);
  const c1 = await T(M.comparison, ['Label/Small'], 'color/text/secondary'); ft.appendChild(c1); wrapText(c1);
  const c2 = await T(M.date, ['Label/Small Strong', 'Label/Small'], 'color/text/secondary'); ft.appendChild(c2); wrapText(c2);
}
const out = {};
async function rebuild(plat, dev, name, limit) {
  const sec = plat.children.find(n => n.type === 'SECTION' && n.name === 'Profiles · player');
  const f = sec.children.find(n => n.type === 'FRAME' && n.name === name); if (!f) throw new Error('sayfa yok: ' + name);
  const old = f.findOne(n => n.name === 'Analytics'); if (!old) throw new Error('Analytics karti yok: ' + name);
  const col = old.parent; const idx = col.children.indexOf(old); old.remove();
  const entries = f.findOne(n => n.name === 'Club entries'); let career = entries; while (career.parent && career.parent !== col) career = career.parent;
  const card = career.clone(); col.insertChild(idx, card); fill(card);
  await buildCard(card, dev === 'Mobile', limit);
  out[name] = { f, sec, card };
  report.info['order ' + dev] = col.children.map(c => c.name).join(' > ');
  return f;
}
await step('Masaustu kart', () => rebuild(web, 'Desktop', 'Profiles / Player / Analytics · Desktop', 0));
let mClosed, mOpen;
await step('Mobil kart (kapali)', async () => { mClosed = await rebuild(mob, 'Mobile', 'Profiles / Player / Analytics · Mobile', 4); });
await step('Mobil acik ekran', async () => {
  const OPEN = 'Profiles / Player / Analytics / Indicators expanded · Mobile';
  const sec = mClosed.parent; for (const o of sec.children.filter(n => n.name === OPEN)) o.remove();
  mOpen = mClosed.clone(); mOpen.name = OPEN; sec.appendChild(mOpen); mOpen.x = mClosed.x + mClosed.width + 80; mOpen.y = mClosed.y;
  const g = mOpen.findOne(n => n.name === 'Position indicators'); for (const r of g.findOne(n => n.name === 'Rows').children) r.visible = true;
  const b = g.findOne(n => n.name === 'Button · Show all'); await setLabel(b, 'Show fewer'); b.name = 'Button · Show fewer';
  const b1 = mClosed.findOne(n => n.name === 'Button · Show all');
  await b1.setReactionsAsync((b1.reactions || []).filter(r => !(r.actions || []).some(a => a && a.type === 'NODE' && a.navigation !== 'CHANGE_TO')).concat([nav(mOpen)]));
  await b.setReactionsAsync((b.reactions || []).filter(r => !(r.actions || []).some(a => a && a.type === 'NODE' && a.navigation !== 'CHANGE_TO')).concat([nav(mClosed)]));
  let r = 0, bt = 0; for (const c of sec.children) { r = Math.max(r, c.x + c.width); bt = Math.max(bt, c.y + c.height); }
  sec.resizeWithoutConstraints(Math.max(sec.width, Math.ceil(r + 80)), Math.max(sec.height, Math.ceil(bt + 80)));
  const pr0 = mob.x + mob.width; let pr = 0; for (const c of mob.children) pr = Math.max(pr, c.x + c.width);
  const dw = Math.max(0, pr + 120 - mob.width); if (dw) { mob.resizeWithoutConstraints(mob.width + dw, mob.height); for (const n of p02.children) if (n !== mob && n.x >= pr0 - 1) n.x += dw; }
  report.info.mobileOpen = 'x ' + mOpen.x + ' · ' + sz(mOpen);
});
await step('Kontrol', async () => {
  let unstyled = 0, inst = 0, rowsChecked = 0, badBar = [];
  for (const o of Object.values(out).concat(mOpen ? [{ card: mOpen.findOne(n => n.name === 'Analytics') }] : [])) {
    for (const n of o.card.findAll(() => true)) { if (n.type === 'TEXT' && !n.textStyleId) unstyled++; }
    for (const r of o.card.findAll(n => n.type === 'INSTANCE' && /^Indicator · /.test(n.name))) { inst++; const b = r.findOne(n => n.name === 'Percentile bar'); if (b) { rowsChecked++; const f = b.findOne(n => n.name === 'Fill'); const p = parseInt((r.findOne(n => n.name === 'Percentile') || {}).characters || '0'); const exp = b.width * Math.round(p / 10) / 10; if (f && f.visible && Math.abs(f.width - exp) > 2) badBar.push(r.name + ' ' + Math.round(f.width) + '/' + Math.round(exp)); } }
  }
  report.info.indicatorInstances = inst; report.info.barsChecked = rowsChecked; report.info.badBars = badBar.length ? badBar : 'none'; report.info.unstyledText = unstyled;
  for (const [k, o] of Object.entries(out)) report.info['card ' + k.replace('Profiles / Player / ', '')] = sz(o.card);
  const flows = p02.flowStartingPoints.length; const ids = new Set(); if (mOpen) { ids.add(mOpen.id); for (const n of mOpen.findAll(() => true)) ids.add(n.id); } p02.flowStartingPoints = p02.flowStartingPoints.filter(s => !ids.has(s.nodeId)); report.info.flowStarts = flows + ' -> ' + p02.flowStartingPoints.length;
  const secs = []; for (const pl of [web, mob]) for (const c of pl.children) if (c.type === 'SECTION') secs.push(c);
  const hits = []; for (let i = 0; i < secs.length; i++) for (let j = i + 1; j < secs.length; j++) { const a = secs[i].absoluteBoundingBox, b = secs[j].absoluteBoundingBox; if (secs[i].parent === secs[j].parent && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) hits.push(secs[i].name + ' / ' + secs[j].name); }
  report.info.sectionOverlaps = hits.length ? hits : 'none';
  const s01 = p01.children.filter(n => n.type === 'SECTION'); const h1 = []; for (let i = 0; i < s01.length; i++) for (let j = i + 1; j < s01.length; j++) { const a = s01[i].absoluteBoundingBox, b = s01[j].absoluteBoundingBox; if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) h1.push(s01[i].name + ' / ' + s01[j].name); }
  report.info.overlaps01 = h1.length ? h1 : 'none';
});
if (!report.info.missing.length) delete report.info.missing;
return Object.assign({ step: 451 }, report);
