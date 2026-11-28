// step 443 · slayt 2 ve 3'ten arama alani kaldirilir (eski hal), slayt 1'de kalir; kontrol olcumu
const report = { step: 443, done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const labelOf = n => { const t = n.findOne(x => x.type === 'TEXT'); return t ? t.characters : n.name; };
const hero = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero slide');

await step('slayt 2 ve 3 geri alma', async () => {
  if (!hero) throw new Error('Hero slide seti yok');
  const rows = [];
  let removed = 0;
  for (const v of hero.children) {
    const acts = v.findOne(n => n.type === 'FRAME' && n.name === 'Actions');
    if (!acts) { report.errors.push(v.name + ': Actions yok'); continue; }
    if (!/Slide=1/.test(v.name)) for (const k of acts.children.slice()) if (k.name === 'Hero search') { k.remove(); removed++; }
    const copy = v.findOne(n => n.name === 'Copy'), tabs = v.findOne(n => n.name === 'Hero tabs');
    const vis = acts.children.filter(k => k.visible);
    const right = vis.reduce((m, k) => Math.max(m, BB(k).x + BB(k).width), 0);
    const bottom = vis.reduce((m, k) => Math.max(m, BB(k).y + BB(k).height), 0);
    rows.push({
      slayt: v.name,
      butonlar: vis.map(k => labelOf(k) + ' ' + R(k.width) + 'x' + R(k.height)),
      actions: R(acts.width) + 'x' + R(acts.height) + ' ' + acts.layoutMode,
      sagTasma: copy ? R(Math.max(0, right - (BB(copy).x + BB(copy).width))) : '-',
      tabArasi: tabs ? R(BB(tabs).y - bottom) : '-'
    });
  }
  hero.description = 'Hero carousel. Slide 1: Create your profile goes to signup; the search field opens the global search (/site/search?query=). Slide 2: Find a player goes to the player search, Browse clubs to the club search. Slide 3: Browse events and View calendar.';
  report.info.silinen = removed;
  report.info.slaytlar = rows;
});

await step('prototip kontrolu', async () => {
  const insts = p02.findAllWithCriteria({ types: ['INSTANCE'] }).filter(n => /^Hero (carousel|slide)/.test(n.name));
  const out = { hero: insts.length, alanli: 0, bagli: 0, alansiz: [], sorun: [] };
  for (const inst of insts) {
    let top = inst; while (top.parent && top.parent.type !== 'SECTION' && top.parent.type !== 'PAGE') top = top.parent;
    const field = inst.findOne(n => n.type === 'INSTANCE' && n.name === 'Hero search' && n.visible);
    if (!field) { out.alansiz.push(top.name); continue; }
    out.alanli++;
    let ok = false;
    for (const r of (field.reactions || [])) for (const a of (r.actions || [])) {
      if (a && a.type === 'NODE' && a.navigation === 'NAVIGATE' && a.destinationId) { const d = await figma.getNodeByIdAsync(a.destinationId); if (d && /^Search \/ All results/.test(d.name)) ok = true; }
    }
    if (ok) out.bagli++; else out.sorun.push(top.name);
  }
  report.info.prototip = out;
  report.info.akisBaslangici = p02.flowStartingPoints.length;
});

return report;
