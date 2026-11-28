// step 427 · iki kucuk tasma: mobil kulup karti uyruk sutunu (diger sutunlar HUG), mobil Referee Level satiri (aralik 4)
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const mob = p02.children.find(n => n.type === 'SECTION' && n.name === 'Mobile');
const screens = [];
for (const sec of mob.children) if (sec.type === 'SECTION') for (const s of sec.children) if (s.type === 'FRAME') screens.push(s);
const over = n => R(BB(n).x + BB(n).width - BB(n.parent).x - BB(n.parent).width);
const vis = (n, stop) => { let c = n; while (c && c !== stop) { if (!c.visible) return false; c = c.parent; } return true; };

await step('kulup karti uyruk sutunu', async () => {
  const out = [];
  for (const s of screens.filter(f => /^Clubs \/ Club card/.test(f.name))) {
    const rows = s.findAll(n => n.name === 'Key facts' && vis(n, s) && n.findOne(c => c.name === 'Nation'));
    if (!rows.length) continue;
    const worst = () => { let w = -999; for (const r of rows) for (const n of r.findAll(c => c.name === 'Nation' && vis(c, s))) w = Math.max(w, over(n)); return w; };
    const before = worst();
    if (before <= 1) { out.push(short(s.name) + ': tasma yok (' + before + ')'); continue; }
    for (const r of rows) {
      for (const f of r.children) {
        if (!f.visible) continue;
        try {
          if (f.findOne(c => c.name === 'Nation')) { f.layoutSizingHorizontal = 'FILL'; continue; }
          for (const t of f.findAll(c => c.type === 'TEXT' && c.visible)) {
            if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName);
            t.textAutoResize = 'WIDTH_AND_HEIGHT'; t.layoutSizingHorizontal = 'HUG';
          }
          for (const c of f.children) if (c.type === 'FRAME' && c.layoutMode !== 'NONE') c.layoutSizingHorizontal = 'HUG';
          f.layoutSizingHorizontal = 'HUG';
        } catch (e) { report.errors.push(short(s.name) + ' ' + f.name + ': ' + e.message); }
      }
    }
    const cols = rows.slice(0, 2).map(r => r.children.filter(f => f.visible).map(f => f.name + ' ' + R(f.width)).join(' / '));
    out.push(short(s.name) + ': uyruk tasmasi ' + before + ' -> ' + worst() + ' (<=1 olmali) · ' + rows.length + ' satir · ' + cols.join(' ; '));
  }
  report.info.kulupKarti = out;
});

await step('Referee Level satiri', async () => {
  const vars = await figma.variables.getLocalVariablesAsync();
  const gap = vars.find(v => /(^|\/)spacing\/2xs$/.test(v.name)) || vars.find(v => /(^|\/)2xs$/.test(v.name) && v.resolvedType === 'FLOAT');
  if (!gap) throw new Error('degisken yok: spacing/2xs');
  const out = [];
  for (const s of screens.filter(f => /^Profiles \/ Referee/.test(f.name))) {
    for (const n of s.findAll(c => c.name === 'Level' && c.parent.name === 'Club details' && vis(c, s))) {
      const before = over(n); if (before <= 1) continue;
      const g = n.itemSpacing; n.setBoundVariable('itemSpacing', gap);
      out.push(short(s.name) + ': tasma ' + before + ' -> ' + over(n) + ' (<=1 olmali) · aralik ' + g + ' -> ' + n.itemSpacing + ' · yukseklik ' + R(n.height));
    }
  }
  report.info.referee = out.length ? out : 'tasan Level satiri yok';
});
return report;
