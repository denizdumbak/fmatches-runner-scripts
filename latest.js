// step 450 · ScoutLab Analytics karti: Leo profilinin kopyasinda (masaustu + mobil), mock veri; kopya "Profiles · player" Section'inda diger profil sayfalarinin yaninda
const report = { done: [], errors: [], info: { missing: [] } };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync(); await figma.setCurrentPageAsync(p02);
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
const BAND = {
  elite: { label: 'Elite', tag: ['color/bg/brand'], text: ['color/text/inverse'], bar: ['color/bg/brand'] },
  strong: { label: 'Strong', tag: ['color/bg/brand-subtle'], text: ['color/text/brand'], bar: ['green/400', 'color/bg/accent'] },
  average: { label: 'Average', tag: ['color/bg/warning-subtle'], text: ['color/text/warning'], bar: ['color/map/event', 'color/text/warning'] },
  below_average: { label: 'Below average', tag: ['color/bg/danger-subtle'], text: ['color/text/danger'], bar: ['color/text/danger'] }
};
const bars = [];

async function bandTag(code, mobile) {
  const b = BAND[code]; const tag = F('Band · ' + b.label, 'HORIZONTAL'); tag.fills = PAINT(...b.tag); RAD(tag, 'radius/full');
  tag.primaryAxisAlignItems = 'CENTER'; tag.paddingTop = 2; tag.paddingBottom = 2; tag.paddingLeft = 8; tag.paddingRight = 8;
  tag.appendChild(await T(b.label, ['Label/Small Strong', 'Label/Small'], b.text[0]));
  if (!mobile) { tag.primaryAxisSizingMode = 'FIXED'; tag.resize(112, tag.height); tag.counterAxisSizingMode = 'AUTO'; }
  return tag;
}
function track(pct, code) {
  const tr = F('Percentile bar', 'HORIZONTAL'); tr.fills = PAINT('color/bg/subtle'); RAD(tr, 'radius/full'); tr.clipsContent = true;
  tr.counterAxisSizingMode = 'FIXED'; tr.resize(100, 8);
  const f = figma.createRectangle(); f.name = 'Value · ' + pct; f.resize(10, 8); f.fills = PAINT(...BAND[code].bar); f.topLeftRadius = f.bottomLeftRadius = f.topRightRadius = f.bottomRightRadius = 999;
  tr.appendChild(f); bars.push([tr, f, pct]); return tr;
}
async function row(ind, mobile) {
  const [label, value, pct, code] = ind; const na = value === null;
  const r = F('Indicator · ' + label, mobile ? 'VERTICAL' : 'HORIZONTAL'); GAP(r, mobile ? 'spacing/xs' : 'spacing/md'); if (!mobile) r.counterAxisAlignItems = 'CENTER';
  const lab = await T(label, ['Label/Default'], 'color/text/primary'); lab.name = 'Label';
  const val = await T(na ? 'Not available' : value, na ? ['Label/Small'] : ['Label/Default Strong'], na ? 'color/text/secondary' : 'color/text/primary'); val.name = 'Value';
  if (mobile) {
    const l1 = F('Line', 'HORIZONTAL'); GAP(l1, 'spacing/sm'); l1.counterAxisAlignItems = 'CENTER'; r.appendChild(l1); fill(l1);
    l1.appendChild(lab); wrapText(lab); l1.appendChild(val);
    if (!na) { const l2 = F('Bar line', 'HORIZONTAL'); GAP(l2, 'spacing/sm'); l2.counterAxisAlignItems = 'CENTER'; r.appendChild(l2); fill(l2);
      const tr = track(pct, code); l2.appendChild(tr); fill(tr); const p = await T(String(pct), ['Label/Small'], 'color/text/secondary'); p.name = 'Percentile'; l2.appendChild(p); l2.appendChild(await bandTag(code, true)); }
  } else {
    r.appendChild(lab); lab.textAutoResize = 'HEIGHT'; lab.resize(264, lab.height);
    r.appendChild(val); val.textAutoResize = 'HEIGHT'; val.resize(na ? 112 : 72, val.height); val.textAlignHorizontal = na ? 'LEFT' : 'RIGHT';
    if (!na) { const tr = track(pct, code); r.appendChild(tr); fill(tr); const p = await T(String(pct), ['Label/Small'], 'color/text/secondary'); p.name = 'Percentile'; r.appendChild(p); p.textAutoResize = 'HEIGHT'; p.resize(28, p.height); p.textAlignHorizontal = 'RIGHT'; r.appendChild(await bandTag(code, false)); }
  }
  return r;
}
async function group(title, side, list, mobile) {
  const g = F(title, 'VERTICAL'); GAP(g, 'spacing/md');
  const h = F('Group header', mobile ? 'VERTICAL' : 'HORIZONTAL'); GAP(h, mobile ? 'spacing/2xs' : 'spacing/sm'); if (!mobile) { h.primaryAxisAlignItems = 'SPACE_BETWEEN'; h.counterAxisAlignItems = 'CENTER'; }
  g.appendChild(h); fill(h);
  h.appendChild(await T(title.toUpperCase(), ['Label/Overline'], 'color/text/secondary'));
  if (side) h.appendChild(await T(side, ['Label/Small'], 'color/text/secondary'));
  const rows = F('Rows', 'VERTICAL'); GAP(rows, mobile ? 'spacing/md' : 'spacing/sm'); g.appendChild(rows); fill(rows);
  for (const ind of list) { const r = await row(ind, mobile); rows.appendChild(r); fill(r); }
  return g;
}
async function buildCard(card, mobile) {
  card.name = 'Analytics';
  for (const c of card.children.slice(1)) c.remove();
  const h = card.children[0];
  if (h.type === 'TEXT') { await loadFor(h); h.characters = 'Analytics'; const a = await T('Powered by ScoutLab', ['Label/Small'], 'color/text/secondary'); a.name = 'Attribution'; card.appendChild(a); }
  else { const ts = h.findAll(n => n.type === 'TEXT'); if (ts[0]) { await loadFor(ts[0]); ts[0].characters = 'Analytics'; } if (ts[1]) { await loadFor(ts[1]); ts[1].characters = 'Powered by ScoutLab'; ts[1].name = 'Attribution'; } for (const e of h.findAll(n => n.type === 'INSTANCE')) e.visible = false; report.info['header' + (mobile ? 'M' : 'D')] = h.name + ' [' + ts.map(t => t.name).join(', ') + ']'; }
  GAP(card, 'spacing/lg');
  const id = F('Identity', 'VERTICAL'); GAP(id, 'spacing/2xs'); card.appendChild(id); fill(id);
  const pos = await T(M.position + ' · ' + M.role, ['Label/Default Strong'], 'color/text/primary'); id.appendChild(pos); wrapText(pos);
  const ctx = await T(M.context, ['Label/Small'], 'color/text/secondary'); id.appendChild(ctx); wrapText(ctx);
  const tot = F('Season totals', 'HORIZONTAL'); tot.fills = PAINT('color/bg/subtle'); RAD(tot, 'radius/md'); PAD(tot, 'spacing/md', 'spacing/md', 'spacing/md', 'spacing/md'); GAP(tot, mobile ? 'spacing/md' : 'spacing/xl');
  if (mobile) { tot.layoutWrap = 'WRAP'; const cv = D('spacing/md'); if (cv) tot.setBoundVariable('counterAxisSpacing', cv); }
  card.appendChild(tot); fill(tot);
  for (const [v, l] of M.totals) { const it = F('Total · ' + l, 'VERTICAL'); it.itemSpacing = 0; tot.appendChild(it);
    it.appendChild(await T(v, ['Heading/H4'], 'color/text/primary')); it.appendChild(await T(l, ['Label/Small'], 'color/text/secondary'));
    if (mobile) { it.counterAxisSizingMode = 'FIXED'; it.resize(84, it.height); it.primaryAxisSizingMode = 'AUTO'; } }
  const sm = F('Automated summary', 'VERTICAL'); GAP(sm, 'spacing/xs'); card.appendChild(sm); fill(sm);
  const st = await T(M.summary, ['Body/Default'], 'color/text/primary'); sm.appendChild(st); wrapText(st);
  const dc = await T(M.disclaimer, ['Label/Small'], 'color/text/secondary'); dc.name = 'Disclaimer'; sm.appendChild(dc); wrapText(dc);
  const g1 = await group('Position indicators', null, M.indicators, mobile); card.appendChild(g1); fill(g1);
  const g2 = await group('Physical', 'Players with tracking data', M.physical, mobile); card.appendChild(g2); fill(g2);
  const ft = F('Comparison and date', 'VERTICAL'); GAP(ft, 'spacing/2xs'); ft.strokes = PAINT('color/border/default'); ft.strokeTopWeight = 1; ft.strokeBottomWeight = 0; ft.strokeLeftWeight = 0; ft.strokeRightWeight = 0; PAD(ft, 'spacing/md', 0, 0, 0);
  card.appendChild(ft); fill(ft);
  const c1 = await T(M.comparison, ['Label/Small'], 'color/text/secondary'); ft.appendChild(c1); wrapText(c1);
  const c2 = await T(M.date, ['Label/Small Strong', 'Label/Small'], 'color/text/secondary'); ft.appendChild(c2); wrapText(c2);
}
async function stripNav(root) { let n = 0; for (const x of [root].concat(root.findAll(() => true))) { if (!('reactions' in x) || !x.reactions || !x.reactions.length) continue; const keep = x.reactions.filter(r => !(r.actions || []).some(a => a && a.type === 'NODE' && a.navigation !== 'CHANGE_TO')); if (keep.length !== x.reactions.length) { try { await x.setReactionsAsync(keep.map(r => ({ trigger: r.trigger, actions: r.actions }))); n++; } catch (e) {} } } return n; }

const SECNAME = 'Profiles · player analytics';
const out = {};
async function build(plat, dev) {
  for (const old of plat.children.filter(n => n.type === 'SECTION' && n.name === SECNAME)) old.remove();
  const srcSec = plat.children.find(n => n.type === 'SECTION' && n.name === 'Profiles · player'); if (!srcSec) throw new Error('Profiles · player yok (' + plat.name + ')');
  const NAME = 'Profiles / Player / Analytics · ' + dev;
  for (const old of srcSec.children.filter(n => n.name === NAME)) old.remove();
  const src = srcSec.children.find(n => n.type === 'FRAME' && n.name === 'Profiles / Player · ' + dev); if (!src) throw new Error('kaynak yok: Profiles / Player · ' + dev + ' (var: ' + srcSec.children.map(n => n.name).slice(0, 10).join(', ') + ')');
  let right = 0; for (const c of srcSec.children) right = Math.max(right, c.x + c.width);
  const f = src.clone(); f.name = NAME; srcSec.appendChild(f); f.x = Math.round(right + 160); f.y = src.y;
  report.info['navRemoved' + dev] = await stripNav(f);
  const entries = f.findOne(n => n.name === 'Club entries'); if (!entries) throw new Error('Club entries yok');
  let career = entries; while (career.parent && career.parent.name !== 'Right column' && career.parent.name !== 'Profile body') career = career.parent;
  const col = career.parent; const idx = col.children.indexOf(career);
  const card = career.clone(); col.insertChild(idx, card); fill(card);
  await buildCard(card, dev === 'Mobile');
  out[dev] = { f, sec: srcSec, col, card, plat };
  report.info['order' + dev] = col.children.map(c => c.name).join(' > ');
  report.info['placed' + dev] = 'x ' + f.x + ', y ' + f.y + ' (kaynak x ' + src.x + ')';
}
await step('Masaustu kopya + kart', () => build(web, 'Desktop'));
await step('Mobil kopya + kart', () => build(mob, 'Mobile'));
await step('Bar genislikleri', async () => { for (const [tr, f, pct] of bars) { f.resize(Math.max(4, Math.round(tr.width * pct / 100)), 8); } report.info.bars = bars.length + ' (' + bars.slice(0, 2).map(b => Math.round(b[0].width)).join(', ') + ' px track)'; });
await step('Section ve platform', async () => {
  for (const dev of ['Desktop', 'Mobile']) { const o = out[dev]; if (!o) continue;
    let r = 0, b = 0; for (const c of o.sec.children) { r = Math.max(r, c.x + c.width); b = Math.max(b, c.y + c.height); }
    const sw0 = o.sec.width; o.sec.resizeWithoutConstraints(Math.max(o.sec.width, Math.ceil(r + 80)), Math.max(o.sec.height, Math.ceil(b + 80)));
    const plat = o.plat; const pr0 = plat.x + plat.width; let pr = 0, pb = 0; for (const c of plat.children) { pr = Math.max(pr, c.x + c.width); pb = Math.max(pb, c.y + c.height); }
    const newW = Math.max(plat.width, pr + 120), delta = newW - plat.width;
    plat.resizeWithoutConstraints(newW, Math.max(pb + 120, 100));
    if (delta > 0) for (const n of p02.children) if (n !== plat && n.x >= pr0 - 1) n.x += delta;
    report.info['section' + dev] = sw0 + ' -> ' + Math.round(o.sec.width) + ' wide; platform +' + Math.round(delta);
    report.info['card' + dev] = sz(o.card); report.info['page' + dev] = sz(o.f); }
  const ids = new Set(); for (const o of Object.values(out)) { ids.add(o.f.id); for (const n of o.f.findAll(() => true)) ids.add(n.id); }
  const before = p02.flowStartingPoints.length; p02.flowStartingPoints = p02.flowStartingPoints.filter(s => !ids.has(s.nodeId)); report.info.flowStarts = before + ' -> ' + p02.flowStartingPoints.length;
});
await step('Kontrol', async () => {
  let unstyled = 0, gray = 0;
  for (const o of Object.values(out)) for (const n of o.card.findAll(() => true)) { if (n.type === 'TEXT' && !n.textStyleId) unstyled++; if ('fills' in n && Array.isArray(n.fills)) for (const p of n.fills) if (p.type === 'SOLID' && !p.boundVariables && Math.abs(p.color.r - .5) < .01 && Math.abs(p.color.g - .5) < .01) gray++; }
  report.info.unstyledText = unstyled; report.info.grayFills = gray;
  const secs = []; for (const pl of [web, mob]) for (const c of pl.children) if (c.type === 'SECTION') secs.push(c);
  const pg = []; for (const o of Object.values(out)) for (const c of o.sec.children) { if (c === o.f || !('absoluteBoundingBox' in c) || !c.absoluteBoundingBox) continue; const a = c.absoluteBoundingBox, b = o.f.absoluteBoundingBox; if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) pg.push(o.f.name + ' / ' + c.name); }
  report.info.pageOverlaps = pg.length ? pg : 'none';
  const pl = web.absoluteBoundingBox, ml = mob.absoluteBoundingBox; report.info.webMobileGap = Math.round(ml.x - (pl.x + pl.width));
  const hits = []; for (let i = 0; i < secs.length; i++) for (let j = i + 1; j < secs.length; j++) { const a = secs[i].absoluteBoundingBox, b = secs[j].absoluteBoundingBox; if (secs[i].parent === secs[j].parent && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height) hits.push(secs[i].name + ' / ' + secs[j].name); }
  report.info.sectionOverlaps = hits.length ? hits : 'none';
  if (out.Desktop) figma.viewport.scrollAndZoomIntoView([out.Desktop.card]);
});
if (!report.info.missing.length) delete report.info.missing;
return Object.assign({ step: 450 }, report);
