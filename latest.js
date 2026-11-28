// step 421 · inspect: mobile header (salt okunur, kalıcı değişiklik yok)
const out = [];
const p01 = figma.root.children.find(p => /^01/.test(p.name));
const p02 = figma.root.children.find(p => /^02/.test(p.name));
await p01.loadAsync(); await p02.loadAsync();
const r = n => Math.round(n);
async function line(n, d) {
  let s = '  '.repeat(d) + n.name + ' [' + n.type + '] ' + r(n.width) + 'x' + r(n.height) + ' @' + r(n.x) + ',' + r(n.y);
  if (n.visible === false) s += ' HIDDEN';
  if (n.layoutMode && n.layoutMode !== 'NONE') s += ' ' + n.layoutMode + ' gap=' + n.itemSpacing + ' pad=' + [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].join('/') + ' main=' + n.primaryAxisAlignItems;
  if (n.layoutPositioning === 'ABSOLUTE') s += ' ABS';
  if (n.type === 'TEXT') {
    const st = typeof n.textStyleId === 'string' && n.textStyleId ? await figma.getStyleByIdAsync(n.textStyleId) : null;
    s += ' "' + n.characters + '" style=' + (st ? st.name : '-');
  }
  if (n.type === 'INSTANCE') { const m = await n.getMainComponentAsync(); if (m) s += ' <' + (m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent.name + ' / ' : '') + m.name + '>'; }
  return s;
}
async function dump(n, d, max) {
  out.push(await line(n, d));
  if (d < max && 'children' in n && !/^(Logo|Icon|Flag)/.test(n.name)) for (const c of n.children) await dump(c, d + 1, max);
}

out.push('## 01 componentleri');
const comps = p01.findAll(n => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET')) && /^(header|navigation|logo)/i.test(n.name));
for (const c of comps) {
  if (/^logo/i.test(c.name)) {
    out.push(c.name + ' [' + c.type + '] ' + (c.type === 'COMPONENT_SET' ? c.children.map(v => v.name + ' ' + r(v.width) + 'x' + r(v.height)).join(' | ') : r(c.width) + 'x' + r(c.height)));
  } else await dump(c, 0, 3);
}

out.push('## 02 mobil header kullanımı');
const mobile = p02.children.find(n => n.name === 'Mobile');
const screens = [];
(function walk(n) { for (const c of n.children) { if (c.type === 'SECTION') walk(c); else if (c.type === 'FRAME' && r(c.width) === 390) screens.push(c); } })(mobile);
const kinds = {}; const none = [];
for (const s of screens) {
  const h = s.findOne(n => n.type === 'INSTANCE' && /^(header|navigation)/i.test(n.name));
  if (!h) { none.push(s.name); continue; }
  const m = await h.getMainComponentAsync();
  const logo = h.findOne(n => /^logo/i.test(n.name) && n.visible);
  let key = h.name + ' <' + (m ? (m.parent && m.parent.type === 'COMPONENT_SET' ? m.parent.name + ' / ' : '') + m.name : '?') + '>';
  if (logo && logo.absoluteBoundingBox) {
    const lb = logo.absoluteBoundingBox, hb = h.absoluteBoundingBox;
    const right = h.findAll(n => n.visible && /^(Icon button|Avatar|Button|Language)/i.test(n.name) && n.absoluteBoundingBox && n.absoluteBoundingBox.x >= lb.x + lb.width);
    const first = right.length ? Math.min.apply(null, right.map(n => n.absoluteBoundingBox.x)) : hb.x + hb.width;
    key += ' logo=' + r(lb.width) + 'x' + r(lb.height) + ' x=' + r(lb.x - hb.x) + ' boşluk=' + r(first - lb.x - lb.width);
  } else key += ' logo yok';
  if (!kinds[key]) kinds[key] = { n: 0, ex: s.name };
  kinds[key].n++;
}
out.push('ekran: ' + screens.length + ' · headersız: ' + none.length + (none.length ? ' (' + none.slice(0, 8).join('; ') + ')' : ''));
for (const k in kinds) out.push(kinds[k].n + 'x ' + k + ' · ör. ' + kinds[k].ex);

out.push('## "FriendlyMatches" genişliği');
const styles = (await figma.getLocalTextStylesAsync()).filter(s => /^(Heading\/H[34]|Label\/(XLarge|Large))/.test(s.name));
for (const st of styles) {
  const t = figma.createText();
  try {
    await figma.loadFontAsync(t.fontName); await figma.loadFontAsync(st.fontName);
    await t.setTextStyleIdAsync(st.id);
    t.textAutoResize = 'WIDTH_AND_HEIGHT'; t.characters = 'FriendlyMatches';
    out.push(st.name + ' (' + st.fontName.family + ' ' + st.fontName.style + ' ' + st.fontSize + '): ' + r(t.width) + 'x' + r(t.height));
  } catch (e) { out.push(st.name + ': ' + e.message); } finally { t.remove(); }
}
return out.join('\n');
