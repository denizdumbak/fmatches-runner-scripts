// step 437 · duzeltme: ust menude aktif yazi kalinligi rengiyle esitlenir (431'de yalniz renk degismisti)
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = true;
const NAMES = ['Football database', 'Events calendar', 'Interactive map'];
const hex = t => { const f = t.fills && t.fills !== figma.mixed ? t.fills[0] : null; if (!f || !f.color) return '?'; return [f.color.r, f.color.g, f.color.b].map(v => ('0' + Math.round(v * 255).toString(16)).slice(-2)).join(''); };
const sig = t => (t.fontName === figma.mixed ? 'mixed' : t.fontName.style) + ' / ' + (t.textStyleId === figma.mixed ? 'mixed' : String(t.textStyleId));
const screens = p02.findAll(n => n.type === 'FRAME' && / · Desktop$/.test(n.name) && n.parent.type === 'SECTION');
const navOf = f => { const links = f.findOne(n => n.name === 'Navigation links' && n.visible); return links ? links.findAll(t => t.type === 'TEXT' && NAMES.indexOf(t.characters) >= 0) : []; };

await step('menu kalinligi', async () => {
  const ref = screens.find(f => f.name === 'Events / Event card · Desktop');
  const items = ref ? navOf(ref) : [];
  const on = items.find(t => hex(t) === '0a783a'), off = items.find(t => hex(t) !== '0a783a');
  if (!on || !off) throw new Error('referans menu bulunamadi: ' + items.map(t => t.characters + ' ' + hex(t)).join(', '));
  const out = { aktif: sig(on), pasif: sig(off), degisen: {}, kalan: 0, ekran: 0 };
  for (const f of screens) {
    const nav = navOf(f); if (!nav.length) continue; out.ekran++;
    for (const t of nav) {
      const want = hex(t) === '0a783a' ? on : off;
      if (sig(t) === sig(want)) continue;
      try {
        const key = t.characters + ' ' + (want.id === on.id ? 'aktif' : 'pasif') + ': ' + sig(t);
        if (t.fontName !== figma.mixed) await figma.loadFontAsync(t.fontName);
        await figma.loadFontAsync(want.fontName);
        if (want.textStyleId && want.textStyleId !== figma.mixed) await t.setTextStyleIdAsync(want.textStyleId); else t.fontName = want.fontName;
        out.degisen[key] = (out.degisen[key] || 0) + 1;
      } catch (e) { if (report.errors.length < 8) report.errors.push(f.name + ' ' + t.characters + ': ' + e.message); }
      if (sig(t) !== sig(want)) out.kalan++;
    }
  }
  report.info.menu = out;
});
return report;
