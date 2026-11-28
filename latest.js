// step 422 · mobil header (giris yapilmamis): logo isaretinin yanina FriendlyMatches yazisi, H4, 8 px
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const r = n => Math.round(n);
const set = p01.findOne(n => n.type === 'COMPONENT_SET' && n.name === 'Header');
if (!set) throw new Error('Header seti bulunamadi');
const main = set.children.find(v => v.name === 'Device=Mobile, State=Logged out');
if (!main) throw new Error('varyant yok: ' + set.children.map(v => v.name).join(' | '));
const logoOf = n => n.findOne(c => c.type === 'INSTANCE' && c.name === 'Logo');
const navOf = n => (n.reactions || []).filter(x => (x.actions || []).some(a => a && !(a.type === 'NODE' && a.navigation === 'CHANGE_TO'))).map(x => ({ trigger: x.trigger, actions: x.actions }));
let word;

await step('wordmark', async () => {
  const styles = await figma.getLocalTextStylesAsync();
  const st = styles.find(s => s.name === 'Heading/H4');
  if (!st) throw new Error('stil yok: Heading/H4');
  const vars = await figma.variables.getLocalVariablesAsync();
  const color = vars.find(v => v.name === 'color/text/primary');
  const logo = logoOf(main);
  if (!logo) throw new Error('Logo instance yok');
  word = main.children.find(c => c.name === 'Wordmark');
  if (!color) throw new Error('degisken yok: color/text/primary');
  await figma.loadFontAsync(st.fontName);
  if (!word) {
    word = figma.createText();
    await figma.loadFontAsync(word.fontName);
    word.name = 'Wordmark';
    main.appendChild(word);
    word.layoutPositioning = 'ABSOLUTE';
  }
  await word.setTextStyleIdAsync(st.id);
  word.textAutoResize = 'WIDTH_AND_HEIGHT';
  word.characters = 'FriendlyMatches';
  const c = color.resolveForConsumer(main).value;
  word.fills = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b } }, 'color', color)];
  word.x = logo.x + logo.width + 8;
  word.y = Math.round(logo.y + logo.height / 2 - word.height / 2);
  word.constraints = { horizontal: 'MIN', vertical: 'CENTER' };
  const f = word.fills[0].color;
  report.info.wordmark = { size: r(word.width) + 'x' + r(word.height), at: r(word.x) + ',' + r(word.y), logo: r(logo.x) + ',' + r(logo.y) + ' ' + r(logo.width) + 'x' + r(logo.height), color: '#' + [f.r, f.g, f.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('') };
});

await step('instances', async () => {
  if (!word) throw new Error('wordmark yok');
  const list = await main.getInstancesAsync();
  const out = { total: list.length, ok: 0, linked: 0, logoWithoutLink: 0, bad: [], gaps: {} };
  for (const i of list) {
    let top = i; while (top.parent && top.parent.type !== 'SECTION' && top.parent.type !== 'PAGE') top = top.parent;
    const w = i.findOne(c => c.name === 'Wordmark');
    const logo = logoOf(i);
    const actions = i.findOne(c => c.name === 'Header actions');
    if (!w || !logo || !actions) { out.bad.push(top.name + ': katman eksik'); continue; }
    const links = navOf(logo);
    if (links.length) { try { await w.setReactionsAsync(links); out.linked++; } catch (e) { out.bad.push(top.name + ': link ' + e.message); } }
    else out.logoWithoutLink++;
    const wb = w.absoluteBoundingBox, ab = actions.absoluteBoundingBox;
    if (!wb || !ab) continue;
    const gap = r(ab.x - wb.x - wb.width);
    out.gaps[gap] = (out.gaps[gap] || 0) + 1;
    if (gap < 8 || w.characters !== 'FriendlyMatches' || !w.visible) out.bad.push(top.name + ': gap=' + gap + ' "' + w.characters + '"');
    else out.ok++;
  }
  report.info.instances = out;
});

await step('check', async () => {
  report.info.otherVariantsWithWordmark = set.children.filter(v => v !== main && v.findOne(c => c.name === 'Wordmark')).map(v => v.name);
});
return report;
