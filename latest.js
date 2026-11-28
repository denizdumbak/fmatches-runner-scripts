// step 444 · SALT OKUNUR: 6 hero slaytinin yapisi ve buton hizasi (Web + Mobile). Hicbir sey degistirmez.
const report = { step: 444, done: [], errors: [], ozet: [], agac: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)); await p01.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const hero = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Hero slide');

function info(n, root) {
  const b = BB(n), r = BB(root);
  let s = n.type.slice(0, 4) + ' ' + cut(n.name, 28) + ' ' + (b ? R(b.width) + 'x' + R(b.height) + ' @' + R(b.x - r.x) + ',' + R(b.y - r.y) : '-');
  if (n.visible === false) s += ' GIZLI';
  if ('layoutPositioning' in n && n.layoutPositioning === 'ABSOLUTE') s += ' ABS';
  if ('layoutMode' in n && n.layoutMode !== 'NONE') s += ' ' + n.layoutMode.slice(0, 1) + (n.layoutWrap === 'WRAP' ? 'W' : '') + ' gap' + R(n.itemSpacing) + ' pad' + [n.paddingTop, n.paddingBottom].map(R).join('/') + ' al:' + n.primaryAxisAlignItems + '/' + n.counterAxisAlignItems;
  if ('layoutSizingVertical' in n) { try { s += ' sz:' + n.layoutSizingHorizontal.slice(0, 3) + '/' + n.layoutSizingVertical.slice(0, 3); } catch (e) {} }
  if ('constraints' in n && n.constraints) s += ' c:' + n.constraints.vertical;
  if (n.type === 'TEXT') s += ' "' + cut(n.characters, 44) + '"';
  return s;
}
function tree(n, root, depth, out) {
  if (out.length >= 34) return;
  out.push('  '.repeat(depth) + info(n, root));
  if (depth >= 3 || !('children' in n) || n.type === 'INSTANCE' || /^(Hero visual|Hero tabs|Background)/.test(n.name)) return;
  for (const c of n.children) tree(c, root, depth + 1, out);
}

await step('slayt agaci', async () => {
  if (!hero) throw new Error('Hero slide seti yok');
  for (const v of hero.children) {
    const out = [];
    tree(v, v, 0, out);
    report.agac[v.name] = out;
    const top = n => n ? R(BB(n).y - BB(v).y) : '-';
    const copy = v.findOne(n => n.name === 'Copy'), acts = v.findOne(n => n.name === 'Actions'), tabs = v.findOne(n => n.name === 'Hero tabs');
    const title = v.findOne(n => n.type === 'TEXT' && n.name === 'Title');
    report.ozet.push(v.name + ' | copy y' + top(copy) + ' | baslik h' + (title ? R(title.height) : '-') + ' | actions y' + top(acts) + ' h' + (acts ? R(acts.height) : '-') + ' | tabs y' + top(tabs));
  }
});

return report;
