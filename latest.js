// step 442 · M8 (A): "Hero search" component (Default/Hover/Focus) + hero slaytlarina arama alani, "Browse the database" gizlenir, prototip -> Search / All results. Web + Mobile
const report = { step: 442, done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const startPage = figma.currentPage;
await figma.setCurrentPageAsync(p01);
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const allVars = await figma.variables.getLocalVariablesAsync();
const V = name => { const v = allVars.find(x => x.name === name || x.name === 'color/' + name); if (!v) throw new Error('variable missing: ' + name); return v; };
const paint = (name, node) => { const v = V(name); const c = v.resolveForConsumer(node).value; return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b } }, 'color', v); };
async function loadFonts(t) { if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName); else for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
const labelOf = n => { const t = n.findOne(x => x.type === 'TEXT'); return t ? t.characters : n.name; };
const isNav = a => a && !(a.type === 'NODE' && a.navigation === 'CHANGE_TO');
const actsOf = r => r.actions || (r.action ? [r.action] : []);

const hero = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero slide');
const header = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Header');
let set = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero search');
const startsBefore = p02.flowStartingPoints.length;

await step('Hero search component', async () => {
  if (set) { report.info.component = 'zaten var, yeniden kurulmadi'; return; }
  if (!hero || !header) throw new Error('Hero slide ya da Header seti yok');
  const sec = hero.parent;
  if (sec.type !== 'SECTION') throw new Error('Hero slide Section icinde degil: ' + sec.type);
  const hv = header.children.find(v => /Device=Desktop/.test(v.name) && /Logged out/.test(v.name));
  const src = hv ? hv.findOne(n => n.type === 'FRAME' && n.name === 'Search') : null;
  if (!src) throw new Error('Header icinde Search frame yok');
  const srcText = src.findOne(n => n.type === 'TEXT');
  await loadFonts(srcText);
  let bottom = 0, left = Infinity;
  for (const k of sec.children) { bottom = Math.max(bottom, k.y + k.height); left = Math.min(left, k.x); }

  const frame = src.clone();
  sec.appendChild(frame);
  const def = figma.createComponentFromNode(frame);
  sec.appendChild(def);
  def.name = 'State=Default';
  await def.setReactionsAsync([]);
  if (def.layoutMode === 'NONE') def.layoutMode = 'HORIZONTAL';
  def.resize(360, 48);
  def.primaryAxisSizingMode = 'FIXED'; def.counterAxisSizingMode = 'FIXED';
  def.counterAxisAlignItems = 'CENTER';
  def.clipsContent = false;
  def.fills = [paint('bg/surface', def)];
  def.strokes = [];
  const full = V('radius/full');
  for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) def.setBoundVariable(k, full);
  const t = def.findOne(n => n.type === 'TEXT');
  await loadFonts(t);
  t.name = 'Label';
  t.textAutoResize = 'HEIGHT';
  t.layoutSizingHorizontal = 'FILL';
  t.textTruncation = 'ENDING'; t.maxLines = 1;
  t.fills = [paint('text/secondary', t)];

  const hov = def.clone(); sec.appendChild(hov); hov.name = 'State=Hover'; hov.fills = [paint('bg/subtle', hov)];
  const foc = def.clone(); sec.appendChild(foc); foc.name = 'State=Focus';
  const ring = figma.createRectangle(); ring.name = 'Focus ring'; foc.appendChild(ring);
  ring.layoutPositioning = 'ABSOLUTE';
  ring.resize(368, 56); ring.x = -4; ring.y = -4;
  ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
  ring.fills = []; ring.strokes = [paint('border/focus-inverse', ring)]; ring.strokeWeight = 2; ring.strokeAlign = 'INSIDE';
  for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) ring.setBoundVariable(k, full);

  [def, hov, foc].forEach((c, i) => { c.x = left + i * 440; c.y = bottom + 120; });
  set = figma.combineAsVariants([def, hov, foc], sec);
  set.name = 'Hero search';
  set.x = left; set.y = bottom + 120;
  def.x = 24; def.y = 24; hov.x = 424; hov.y = 24; foc.x = 824; foc.y = 24;
  set.resizeWithoutConstraints(1208, 96);
  set.fills = [paint('bg/inverse', set)];
  set.description = 'Search entry in the home hero. Looks like a field and opens the global search results (/site/search?query=). 48 px high, 360 px on desktop, full width on mobile. States: default, hover, focus.';
  await def.setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [{ type: 'NODE', destinationId: hov.id, navigation: 'CHANGE_TO', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.15 }, preserveScrollPosition: false, resetVideoPosition: false }] }]);

  const oldW = sec.width;
  let r = 0, b = 0; for (const k of sec.children) { r = Math.max(r, k.x + k.width); b = Math.max(b, k.y + k.height); }
  sec.resizeWithoutConstraints(Math.max(R(sec.width), R(r + 80)), Math.max(R(sec.height), R(b + 80)));
  const grow = sec.width - oldW;
  if (grow > 0) for (const s of p01.children) if (s !== sec && s.type === 'SECTION' && s.x > sec.x) s.x += grow;
  const secs = p01.children.filter(s => s.type === 'SECTION');
  const hit = secs.filter(s => s !== sec && s.x < sec.x + sec.width && s.x + s.width > sec.x && s.y < sec.y + sec.height && s.y + s.height > sec.y).map(s => s.name);
  report.info.component = { section: sec.name, sectionBuyume: R(grow), sectionCakisma: hit.length ? hit : 'none', varyant: set.children.map(v => v.name + ' ' + R(v.width) + 'x' + R(v.height)) };
});

await step('hero slaytlari', async () => {
  if (!set) throw new Error('Hero search seti yok');
  const def = set.children.find(v => /State=Default/.test(v.name));
  const rows = [];
  for (const v of hero.children) {
    const acts = v.findOne(n => n.type === 'FRAME' && n.name === 'Actions');
    if (!acts) { report.errors.push(v.name + ': Actions yok'); continue; }
    const mobile = /Device=Mobile/.test(v.name);
    for (const k of acts.children.slice()) if (k.name === 'Hero search') k.remove();
    const once = acts.children.filter(k => k.visible).map(k => labelOf(k));
    for (const k of acts.children) if (/browse the database/i.test(labelOf(k))) k.visible = false;
    const inst = def.createInstance();
    inst.name = 'Hero search';
    acts.appendChild(inst);
    if (mobile) { inst.layoutSizingHorizontal = 'FILL'; } else { inst.resize(360, 48); }
    const vis = acts.children.filter(k => k.visible);
    const copy = v.findOne(n => n.name === 'Copy'), tabs = v.findOne(n => n.name === 'Hero tabs');
    const aBox = BB(acts), vBox = BB(v), last = BB(inst);
    rows.push({
      slayt: v.name, once: once,
      sonra: vis.map(k => labelOf(k) + ' ' + R(k.width) + 'x' + R(k.height)),
      actions: R(acts.width) + 'x' + R(acts.height),
      altTasma: R(Math.max(0, last.y + last.height - (aBox.y + aBox.height))),
      sagTasma: R(Math.max(0, last.x + last.width - (aBox.x + aBox.width))),
      tabArasi: tabs ? R(BB(tabs).y - (last.y + last.height)) : '-',
      copyAlt: copy ? R(BB(copy).y + BB(copy).height - vBox.y) + ' / ' + R(v.height) : '-',
      fazlaButon: vis.length > 2 ? 'EVET' : 'yok'
    });
  }
  report.info.slaytlar = rows;
  hero.description = 'Hero carousel. Slide 1: Create your profile goes to signup; the search field opens the global search (/site/search?query=). Slides 2 and 3 keep their own action next to the same search field.';
});

await figma.setCurrentPageAsync(p02);

await step('prototip', async () => {
  const dest = {};
  for (const d of ['Desktop', 'Mobile']) {
    dest[d] = p02.findOne(n => n.type === 'FRAME' && n.name === 'Search / All results · ' + d);
    if (!dest[d]) throw new Error('hedef ekran yok: ' + d);
  }
  const insts = p02.findAllWithCriteria({ types: ['INSTANCE'] }).filter(n => /^Hero (carousel|slide)/.test(n.name));
  const out = { hero: insts.length, baglanan: 0, alanYok: [], yerler: [] };
  for (const inst of insts) {
    let top = inst; while (top.parent && top.parent.type !== 'SECTION' && top.parent.type !== 'PAGE') top = top.parent;
    const field = inst.findOne(n => n.type === 'INSTANCE' && n.name === 'Hero search');
    if (!field) { out.alanYok.push(top.name); continue; }
    const d = inst.width > 600 ? 'Desktop' : 'Mobile';
    const keep = (field.reactions || []).filter(r => !actsOf(r).some(isNav)).map(r => ({ trigger: r.trigger, actions: actsOf(r) }));
    const nav = { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest[d].id, navigation: 'NAVIGATE', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 }, preserveScrollPosition: false, resetVideoPosition: false }] };
    await field.setReactionsAsync(keep.concat([nav]));
    out.baglanan++; out.yerler.push(top.name + ' ' + R(field.width) + 'x' + R(field.height));
  }
  report.info.prototip = out;
});

await step('kontrol', async () => {
  const bad = { gri: 0, baglanmamis: [], stilsiz: [] };
  if (set) for (const v of set.children) for (const n of [v].concat(v.findAll(() => true))) {
    for (const key of ['fills', 'strokes']) {
      if (!(key in n) || n[key] === figma.mixed) continue;
      for (const q of n[key]) {
        if (q.type !== 'SOLID' || q.visible === false) continue;
        const c = q.color;
        if (Math.abs(c.r - .5) < .01 && Math.abs(c.g - .5) < .01 && Math.abs(c.b - .5) < .01) bad.gri++;
        let p = n, inIcon = false; while (p && p !== v) { if (/^Icon/.test(p.name)) inIcon = true; p = p.parent; }
        if (!(q.boundVariables && q.boundVariables.color) && !inIcon) bad.baglanmamis.push(v.name + ' ' + n.name);
      }
    }
    if (n.type === 'TEXT' && !n.textStyleId) bad.stilsiz.push(v.name + ' ' + n.name);
  }
  report.info.kontrol = bad;
  report.info.akisBaslangici = startsBefore + ' -> ' + p02.flowStartingPoints.length;
});

await figma.setCurrentPageAsync(startPage);
return report;
