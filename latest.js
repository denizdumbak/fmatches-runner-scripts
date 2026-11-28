// step 445 · Hero butonlari 3 slaytta ayni hizaya (Web + Mobile); Mobile 3. slaytta booking yazisi butonun altina.
const report = { step: 445, done: [], errors: [], once: [], sonra: [], kontrol: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)); await p01.loadAsync();
const R = n => Math.round(n);
const hero = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero slide');
if (!hero) { report.errors.push('Hero slide seti yok'); return report; }
const V = (s, d) => hero.children.find(c => c.name === 'Slide=' + s + ', Device=' + d);
const child = (n, name) => n.children.find(c => c.name === name);
const relY = (n, v) => R(n.absoluteBoundingBox.y - v.absoluteBoundingBox.y);
async function fonts(t) { for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
function parts(v) {
  const copy = child(v, 'Copy');
  const actions = copy.findOne(n => n.name === 'Actions');
  const title = copy.findOne(n => n.type === 'TEXT' && n.name === 'Title');
  const body = copy.findOne(n => n.type === 'TEXT' && n.name === 'Body');
  const tabs = v.findOne(n => n.name === 'Hero tabs');
  const btn = actions.children.find(c => c.visible && /^Button/.test(c.name));
  return { copy, actions, title, body, tabs, btn };
}
function olc(out) {
  for (const d of ['Desktop', 'Mobile']) for (const s of [1, 2, 3]) {
    const v = V(s, d), p = parts(v);
    out.push(d + ' ' + s + ' | baslik y' + relY(p.title, v) + ' | yazi y' + relY(p.body, v) + ' | buton y' + relY(p.btn, v) + ' | sekmeler y' + relY(p.tabs, v));
  }
}

await step('olcum once', async () => olc(report.once));

await step('web hiza', async () => {
  const set = [1, 2, 3].map(s => V(s, 'Desktop'));
  const ref = parts(set[0]);
  const hedefAlt = relY(ref.actions, set[0]) + R(ref.actions.height);
  const H = Math.max.apply(null, set.map(v => {
    const c = parts(v).copy, k = c.children.filter(x => x.visible);
    return R(k.reduce((t, x) => t + x.height, 0) + c.itemSpacing * (k.length - 1));
  }));
  const pb = R(set[0].height + H - 2 * hedefAlt);
  if (pb < 0 || H > hedefAlt) throw new Error('hesap sigmiyor: H ' + H + ' alt ' + hedefAlt);
  for (const v of set) {
    const c = parts(v).copy, w = c.width;
    v.paddingTop = 0; v.paddingBottom = pb;
    c.layoutSizingVertical = 'FIXED';
    c.resize(w, H);
    c.primaryAxisAlignItems = 'MAX';
  }
});

await step('mobil slayt 3', async () => {
  const v1 = V(1, 'Mobile'), v3 = V(3, 'Mobile');
  const a = parts(v1), p = parts(v3);
  const hedefY = relY(a.actions, v1), hedefH = R(a.actions.height);
  const th = R(hedefY - relY(p.copy, v3) - p.copy.itemSpacing);
  await fonts(p.title); await fonts(p.body);
  if (th < p.title.height - 24 && p.title.textAutoResize !== 'NONE') throw new Error('baslik sigmiyor: ' + th);
  p.title.textAutoResize = 'NONE';
  p.title.resize(p.title.width, th);
  p.title.layoutSizingHorizontal = 'FILL';
  const w = p.actions.width;
  if (p.body.parent.id !== p.actions.id) p.actions.appendChild(p.body);
  p.actions.layoutMode = 'VERTICAL';
  p.actions.itemSpacing = a.actions.itemSpacing;
  p.actions.primaryAxisAlignItems = 'MIN';
  p.actions.counterAxisAlignItems = 'MIN';
  p.actions.layoutSizingHorizontal = 'FILL';
  p.actions.layoutSizingVertical = 'FIXED';
  p.actions.resize(w, hedefH);
  p.btn.layoutGrow = 0;
  p.btn.layoutSizingHorizontal = 'FILL';
  p.btn.layoutSizingVertical = 'FIXED';
  p.btn.resize(w, 48);
  p.body.layoutGrow = 0;
  p.body.textAutoResize = 'HEIGHT';
  p.body.layoutSizingHorizontal = 'FILL';
});

await step('kontrol', async () => {
  olc(report.sonra);
  for (const d of ['Desktop', 'Mobile']) {
    const ys = [1, 2, 3].map(s => relY(parts(V(s, d)).btn, V(s, d)));
    const tas = [1, 2, 3].filter(s => {
      const v = V(s, d), p = parts(v);
      const alt = Math.max.apply(null, [p.title, p.body, p.actions].concat(p.actions.children.filter(c => c.visible)).map(n => relY(n, v) + R(n.height)));
      return alt > relY(p.tabs, v) || relY(p.title, v) < 0;
    });
    report.kontrol[d] = { butonY: ys.join(' / '), hizada: ys.every(y => y === ys[0]), tasanSlayt: tas.length ? tas.join(',') : 'yok' };
  }
});

return report;
