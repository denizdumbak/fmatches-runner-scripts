// step 446 · Mobile hero 3. slayt: baslik "Schedule your next game.", yazi tekrar butonun ustunde, diger slaytlarla ayni yapi.
const report = { step: 446, done: [], errors: [], slaytlar: [], hizada: null };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)); await p01.loadAsync();
const R = n => Math.round(n);
const hero = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero slide');
if (!hero) { report.errors.push('Hero slide seti yok'); return report; }
const V = s => hero.children.find(c => c.name === 'Slide=' + s + ', Device=Mobile');
const relY = (n, v) => R(n.absoluteBoundingBox.y - v.absoluteBoundingBox.y);
async function fonts(t) { for (const f of t.getRangeAllFontNames(0, t.characters.length)) await figma.loadFontAsync(f); }
function parts(v) {
  const copy = v.children.find(c => c.name === 'Copy');
  const actions = copy.findOne(n => n.name === 'Actions');
  const title = copy.findOne(n => n.type === 'TEXT' && n.name === 'Title');
  const body = copy.findOne(n => n.type === 'TEXT' && n.name === 'Body');
  const tabs = v.findOne(n => n.name === 'Hero tabs');
  const btn = actions.children.find(c => c.visible && /^Button/.test(c.name));
  return { copy, actions, title, body, tabs, btn };
}

await step('slayt 3 yazi geri', async () => {
  const p = parts(V(3)), ref = parts(V(2));
  await fonts(p.title); await fonts(p.body);
  if (p.body.parent.id !== p.copy.id) p.copy.insertChild(p.copy.children.indexOf(p.actions), p.body);
  p.body.layoutSizingHorizontal = 'FILL';
  p.body.textAutoResize = 'HEIGHT';
  const w = ref.actions.width, h = ref.actions.height;
  p.actions.layoutMode = ref.actions.layoutMode;
  p.actions.itemSpacing = ref.actions.itemSpacing;
  p.actions.primaryAxisAlignItems = ref.actions.primaryAxisAlignItems;
  p.actions.counterAxisAlignItems = ref.actions.counterAxisAlignItems;
  p.actions.layoutSizingHorizontal = 'FILL';
  p.actions.layoutSizingVertical = 'FIXED';
  p.actions.resize(w, h);
  p.btn.layoutSizingHorizontal = 'FILL';
  p.btn.layoutSizingVertical = 'FIXED';
  p.btn.resize(w, 48);
});

await step('slayt 3 baslik', async () => {
  const p = parts(V(3));
  await fonts(p.title);
  p.title.characters = 'Schedule your next game.';
  p.title.textAutoResize = 'HEIGHT';
  p.title.layoutSizingHorizontal = 'FILL';
});

await step('kontrol', async () => {
  const rows = [1, 2, 3].map(s => {
    const v = V(s), p = parts(v);
    return { slayt: s, baslik: p.title.characters, baslikY: relY(p.title, v), baslikH: R(p.title.height), yaziY: relY(p.body, v), butonY: relY(p.btn, v), sekmeY: relY(p.tabs, v) };
  });
  report.slaytlar = rows.map(r => r.slayt + ' | ' + r.baslik + ' | baslik y' + r.baslikY + ' h' + r.baslikH + ' | yazi y' + r.yaziY + ' | buton y' + r.butonY + ' | sekmeler y' + r.sekmeY);
  report.hizada = ['baslikY', 'baslikH', 'yaziY', 'butonY', 'sekmeY'].every(k => rows.every(r => r[k] === rows[0][k]));
});

return report;
