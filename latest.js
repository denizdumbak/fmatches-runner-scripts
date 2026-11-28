// step 426 · 425te yanlis tasinan 2 Log in notu eski yerine + SALT OKUNUR olcum: kalan tasma ve metin cakismalari, uyruk/Level tasmasi, aciklama metinleri
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const pageOf = re => figma.root.children.find(p => re.test(p.name));
const p01 = pageOf(/^01/), p02 = pageOf(/^02/);
await p01.loadAsync(); await p02.loadAsync();
const R = n => Math.round(n);
const BB = n => n.absoluteBoundingBox;
const short = s => String(s).replace(/ · (Desktop|Mobile)$/, '');
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const plats = {}; for (const k of ['Web', 'Mobile']) plats[k] = p02.children.find(n => n.type === 'SECTION' && n.name === k);
const hit = (a, b) => a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
const screens = [];
for (const k of ['Web', 'Mobile']) for (const sec of plats[k].children) if (sec.type === 'SECTION') for (const s of sec.children) if (s.type === 'FRAME' && !/^(Flow|Note) /.test(s.name)) screens.push({ k, s });

await step('Log in notlari geri', async () => {
  const out = [];
  for (const m of [['Web', 'Note · sent · Desktop', 3920, 1166, null], ['Mobile', 'Note · sent · Mobile', 1580, 1202, 4467]]) {
    const sec = plats[m[0]].children.find(n => n.type === 'SECTION' && n.name === 'Log in');
    const note = sec && sec.children.find(n => n.name === m[1]);
    if (!note) { report.errors.push(m[0] + ': not bulunamadi ' + m[1]); continue; }
    const from = R(note.x) + ',' + R(note.y);
    note.x = m[2]; note.y = m[3];
    if (m[4]) {
      const need = Math.max.apply(null, sec.children.map(c => c.y + c.height));
      if (need <= m[4]) sec.resizeWithoutConstraints(sec.width, m[4]); else report.errors.push(m[0] + ' Log in Section kucultulmedi, en alt oge ' + R(need));
    }
    out.push({ not: m[0] + ' ' + from + ' -> ' + R(note.x) + ',' + R(note.y), section: R(sec.width) + 'x' + R(sec.height), ekranaBinen: sec.children.filter(c => c !== note && c.type === 'FRAME' && hit(note, c)).map(c => short(c.name)) });
  }
  const pl = plats.Mobile;
  report.info.notlar = out;
  report.info.mobilPlatform = { boyut: R(pl.width) + 'x' + R(pl.height), enAltOge: R(Math.max.apply(null, pl.children.map(c => c.y + c.height))) };
});

const groups = (m, k) => [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, k).map(e => e[1].n + 'x ' + e[0] + ' @ ' + e[1].ex);
const add = (m, key, ex) => { const g = m.get(key) || { n: 0, ex }; g.n++; m.set(key, g); };
const OVERLAY = /(lightbox|menu|Block person|dialog|Book tournament|Request sent|Delete account|Delete message|Cookie|Offline|Date picker)/i;
const VEC = { VECTOR: 1, BOOLEAN_OPERATION: 1, STAR: 1, LINE: 1, POLYGON: 1 };
const GRAPH = /^(Flag|Club crest|Silhouette|Icon$|Glyph|Social icon|Social links|Logo|Map area|Map tint|Pitch|Hero visual|Photo$|Gallery photo|Player photo|Person photo|Stage|Scrim|Google|Lightbox|Map marker|Map cluster|Focus ring)/;

await step('kalan tasmalar', async () => {
  const m = new Map();
  for (const x of screens) {
    if (OVERLAY.test(x.s.name)) continue;
    const walk = n => {
      if (n.visible === false || VEC[n.type] || !('children' in n) || (n !== x.s && GRAPH.test(n.name))) return;
      const pb = BB(n);
      if (pb && n.type !== 'GROUP') for (const c of n.children) {
        if (c.visible === false || VEC[c.type] || GRAPH.test(c.name) || c.layoutPositioning === 'ABSOLUTE') continue;
        const b = BB(c); if (!b) continue;
        const pair = n.name + ' > ' + c.name;
        if (/Badge|^Ticker|^Tabs >|^Chats >|^Filter scroller|^Identity > Key facts/.test(pair)) continue;
        const dr = R(b.x + b.width - pb.x - pb.width), dl = R(pb.x - b.x), db = R(b.y + b.height - pb.y - pb.height);
        const msg = []; if (dr > 1) msg.push('sag +' + dr); if (dl > 1) msg.push('sol +' + dl); if (db > 1) msg.push('alt +' + db);
        if (msg.length) add(m, x.k + ' :: ' + cut(n.name, 28) + ' > ' + cut(c.name, 28) + ' ' + msg.join(' ') + (n.clipsContent ? ' (kirpik)' : ''), short(x.s.name));
      }
      for (const c of n.children) walk(c);
    };
    walk(x.s);
  }
  report.info.tasmaGrup = m.size;
  report.info.tasma = groups(m, 45);
});

await step('kalan metin cakismalari', async () => {
  const SKIPSUB = /^(Ticker|Scrim|Lightbox|Badge|Profile menu|Message menu|Thread menu|Account menu|Confirm dialog|Book dialog|Option list|Date picker|Map card|Bottom sheet|Map marker|Map cluster|Map controls|Map panel|Silhouette|Club crest|Hero visual|Preview ·|Stage|Flow ·|Note ·|Cookie|Filter panel)/;
  const inter = (a, b) => { const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.width, b.x + b.width), y2 = Math.min(a.y + a.height, b.y + b.height); return x2 > x1 && y2 > y1 ? { x: x1, y: y1, width: x2 - x1, height: y2 - y1 } : null; };
  const m = new Map();
  for (const x of screens) {
    if (OVERLAY.test(x.s.name) || /(Team list open|Catalogue match|Filters open)/.test(x.s.name)) continue;
    const texts = [];
    const go = (n, clip) => {
      if (n.visible === false || !BB(n) || SKIPSUB.test(n.name)) return;
      let c = clip; if (n !== x.s && n.clipsContent) { c = inter(c, BB(n)); if (!c) return; }
      if (n.type === 'TEXT') { const b = inter(BB(n), c); if (b) texts.push({ b, t: cut(n.characters, 18) }); return; }
      if ('children' in n) for (const k of n.children) go(k, c);
    };
    go(x.s, BB(x.s));
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j], o = inter(a.b, b.b); if (!o || o.width <= 4 || o.height <= 4) continue;
      if ((o.width * o.height) / Math.min(a.b.width * a.b.height, b.b.width * b.b.height) < 0.2) continue;
      add(m, x.k + ' ' + short(x.s.name) + ' :: "' + a.t + '" x "' + b.t + '"', R(o.width) + 'x' + R(o.height));
    }
  }
  report.info.metinCakismaGrup = m.size;
  report.info.metinCakisma = groups(m, 30);
});

await step('uyruk ve Level olcumu', async () => {
  const out = [];
  for (const q of [['Clubs / Club card', 'Nation', 'Value'], ['Profiles / Referee', 'Level', 'Club details']]) {
    const sc = screens.find(x => x.k === 'Mobile' && short(x.s.name) === q[0]);
    if (!sc) { out.push(q[0] + ': ekran yok'); continue; }
    const found = sc.s.findAll(n => n.name === q[1] && n.parent.name === q[2] && n.visible).filter(n => BB(n).x + BB(n).width - BB(n.parent).x - BB(n.parent).width > 1).slice(0, 2);
    for (const n of found) {
      const chain = []; let c = n; while (c && c !== sc.s && chain.length < 5) { chain.push(cut(c.name, 24) + ' ' + c.type + ' x' + R(BB(c).x - BB(sc.s).x) + ' w' + R(BB(c).width) + (c.layoutSizingHorizontal ? ' ' + c.layoutSizingHorizontal : '') + (c.clipsContent ? ' kirpar' : '')); c = c.parent; }
      out.push({ ekran: q[0], metin: n.type === 'TEXT' ? n.characters : n.findAll(t => t.type === 'TEXT').map(t => t.characters).join(' '), zincir: chain });
    }
  }
  report.info.olcum = out;
});

await step('aciklama metinleri', async () => {
  const out = [];
  for (const c of p01.findAll(n => (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && /^(Club crest|Form field)$/.test(n.name))) out.push(c.name + ': ' + c.description);
  for (const t of p01.findAll(n => n.type === 'TEXT' && /Form fields for profile edit/.test(n.characters))) out.push('Forms grup metni: ' + t.characters);
  report.info.aciklamalar = out;
});
return report;
