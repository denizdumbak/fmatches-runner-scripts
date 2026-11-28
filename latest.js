// step 441 · SALT OKUNUR: Ana sayfa M8 olcumu (hero gorunurlugu + arama alani), Web ve Mobile. Hicbir sey degistirmez.
const report = { step: 441, done: [], errors: [], ekranlar: {}, hero: {}, arama: {}, set01: [] };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const rel = (n, root) => { const b = BB(n), r = BB(root); return b ? R(b.width) + 'x' + R(b.height) + ' @' + R(b.x - r.x) + ',' + R(b.y - r.y) : '-'; };
const visibleIn = (n, root) => { let c = n; while (c && c !== root) { if (c.visible === false) return false; c = c.parent; } return true; };

const screens = [];
for (const pl of p02.children.filter(n => n.type === 'SECTION' && (n.name === 'Web' || n.name === 'Mobile'))) {
  for (const sec of pl.children) {
    if (sec.type !== 'SECTION' || !/^Home page/.test(sec.name)) continue;
    for (const f of sec.children) if (f.type === 'FRAME' && /^Home /.test(f.name)) screens.push({ plat: pl.name, sec: sec.name, f });
  }
}

async function paint(n) {
  const out = [];
  if (!('fills' in n) || n.fills === figma.mixed) return out;
  for (const p of n.fills) {
    if (p.visible === false) continue;
    const op = p.opacity === undefined ? 1 : Math.round(p.opacity * 100) / 100;
    if (p.type === 'SOLID') out.push(hex(p.color) + (op < 1 ? ' a' + op : ''));
    else if (/GRADIENT/.test(p.type)) out.push('grad a' + op + ' [' + p.gradientStops.map(s => Math.round(s.position * 100) + '%:' + Math.round(s.color.a * 100) / 100).join(' ') + ']');
    else out.push(p.type + ' ' + (p.scaleMode || '') + (op < 1 ? ' a' + op : ''));
  }
  return out;
}

async function line(n, root) {
  let s = n.type.slice(0, 4) + ' ' + cut(n.name, 32) + ' ' + rel(n, root);
  if ('layoutMode' in n && n.layoutMode !== 'NONE') s += ' ' + n.layoutMode.slice(0, 1) + ' gap' + R(n.itemSpacing) + ' pad' + [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(R).join('/');
  if (n.opacity !== undefined && n.opacity < 1) s += ' op' + Math.round(n.opacity * 100) / 100;
  if (n.type === 'TEXT') {
    let style = '?';
    if (n.textStyleId && n.textStyleId !== figma.mixed) { const st = await figma.getStyleByIdAsync(n.textStyleId); if (st) style = st.name; }
    s += ' "' + cut(n.characters, 50) + '" [' + style + ']';
  }
  if (n.type === 'INSTANCE') {
    const m = await n.getMainComponentAsync();
    if (m) s += ' <' + cut(m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent.name + ': ' + m.name : m.name, 60) + '>';
  }
  const f = await paint(n);
  if (f.length && n.type !== 'TEXT') s += ' ' + f.join(' + ');
  return s;
}

async function tree(n, root, depth, out, max) {
  if (out.length >= max || n.visible === false) return;
  out.push('  '.repeat(depth) + await line(n, root));
  if (depth >= 4 || !('children' in n)) return;
  if (/^(Flag|Club crest|Icon|Logo|Pitch|Silhouette|Social)/.test(n.name)) return;
  for (const c of n.children) await tree(c, root, depth + 1, out, max);
}

await step('ekran bloklari', async () => {
  for (const x of screens) {
    const fold = x.plat === 'Web' ? 900 : 844;
    report.ekranlar[x.plat + ' · ' + x.f.name] = {
      boyut: R(x.f.width) + 'x' + R(x.f.height),
      katSiniri: fold,
      bloklar: x.f.children.filter(c => c.visible !== false).map(c => {
        const y = R(BB(c).y - BB(x.f).y), h = R(BB(c).height);
        return cut(c.name, 32) + ' y' + y + ' h' + h + (y >= fold ? ' (ilk ekranda yok)' : y + h > fold ? ' (ilk ekranda ' + (fold - y) + ' px)' : '');
      })
    };
  }
});

await step('hero agaci', async () => {
  for (const x of screens.filter(s => /^Home \/ Main · /.test(s.f.name))) {
    const hero = x.f.children.find(c => /hero/i.test(c.name));
    if (!hero) { report.hero[x.plat] = 'hero bulunamadi'; continue; }
    const out = [];
    await tree(hero, x.f, 0, out, x.plat === 'Web' ? 55 : 40);
    report.hero[x.plat] = out;
  }
});

await step('arama katmanlari', async () => {
  for (const x of screens.filter(s => /^Home \/ Main · /.test(s.f.name))) {
    const hits = x.f.findAll(n => (/search/i.test(n.name) || (n.type === 'TEXT' && /search/i.test(n.characters))) && visibleIn(n, x.f));
    const out = [];
    for (const n of hits.slice(0, 16)) {
      const chain = [];
      let c = n.parent;
      while (c && c !== x.f) { chain.unshift(cut(c.name, 20)); c = c.parent; }
      let go = '';
      for (const r of (n.reactions || [])) for (const a of (r.actions || [])) {
        if (a && a.type === 'NODE' && a.navigation !== 'CHANGE_TO' && a.destinationId) { const d = await figma.getNodeByIdAsync(a.destinationId); go = ' -> ' + (d ? d.name : 'KIRIK'); }
      }
      out.push((await line(n, x.f)) + go + ' | ' + chain.join(' > '));
    }
    report.arama[x.plat] = { toplam: hits.length, liste: out };
  }
});

await step('01 header ve hero setleri', async () => {
  const sets = p01.findAll(n => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && /^(Header|Navigation|Hero slide|Search)/i.test(n.name));
  for (const s of sets) {
    const v = s.type === 'COMPONENT_SET' ? s.children : [s];
    report.set01.push(s.name + ' (' + v.length + '): ' + v.slice(0, 8).map(c => {
      const q = c.findOne(n => /search/i.test(n.name));
      return c.name + ' ' + R(c.width) + 'x' + R(c.height) + (q ? ' [' + cut(q.name, 18) + ' ' + R(q.width) + 'x' + R(q.height) + ']' : '');
    }).join(' ; '));
  }
});

report.taranan = screens.map(s => s.plat + ' · ' + s.f.name);
return report;
