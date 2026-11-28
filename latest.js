// step 429 · 428 aciklamalari (yalniz bos olanlar) + salt okunur olcum: tarihler, takvim, header baglantilari, mobil menu, serit, adlar, metin hatalari
const report = { done: [], errors: [], info: {} };
async function step(name, fn) { try { await fn(); report.done.push(name); } catch (e) { report.errors.push(name + ': ' + (e && e.message ? e.message : e)); } }
const p01 = figma.root.children.find(p => /^01/.test(p.name)); await p01.loadAsync();
const D = {
  'Filters button': `Subtle button with a filter icon. Opens the filters on Shortlists and on mobile search. The label shows how many filters are active, e.g. "Filters · 2".`,
  'Profile menu': `Menu behind the more button on another person's profile. Rows: Block and Report. Block opens a confirm dialog. The report flow is not designed.`,
  'Team select': `Team dropdown on the club card: team name, Women's tag where it applies, league and tier (tier only when known). On mobile the league sits under the field. Hide it when the club has no other teams. The open state marks the selected team in green.`,
  'Chat list item': `Conversation row in Messenger: photo or silhouette, name, role and club, last message preview, time and unread badge. Chats are one to one.`,
  'Message bubble': `Desktop chat message: text, photo or file. A photo opens full screen; a file row shows name, size and download. A message that failed to send offers a retry.`,
  'Message bubble · Mobile': `Mobile version of Message bubble with a narrower bubble (280 px at most). Use it on 390 px screens.`,
  'Date divider': `Separates messages by day inside a chat thread.`,
  'Composer': `Message input fixed to the bottom of a thread: one send button and one attach button for files and photos. Enter sends, Shift+Enter adds a new line. Variants also cover the states where the user cannot send a message.`,
  'Thread header': `Top bar of a chat thread: the other person and the more menu. On mobile it also has a back arrow.`,
  'Thread menu': `Menu opened from the thread header, with Block and Report. The report flow is not designed.`,
  'Confirm dialog': `Confirmation before deleting a message or blocking a person. Deleting removes the message from the current user's view only.`,
  'Thread empty state': `Shown in the thread area when no chat is selected or when there are no chats yet.`,
  'Person row': `Compact person row with photo or silhouette and name, used when starting a new message and in people lists such as club management and staff.`,
  'Message menu': `Actions for one message. Own messages: Copy text, Edit message, Forward, Delete message. Received messages cannot be edited. Opens 8 px below the bubble, or above it when it would cover the input.`,
  'Poster upload': `Poster upload area on the event form, with empty, hover, filled and error states.`,
  'Event type option': `Selectable event type on the event form: match, tournament, seminar, workshop, camp or other. One type can be selected.`,
  'Organizer row': `Shows who published the event, on the event card.`,
  'Event status': `Time status of an event, worked out from its dates. A finished event has no booking button.`,
  'Application status': `Status of an event application: accepted, pending, declined or cancelled.`,
  'Event location card': `Location card with a small map and a marker. Coordinates come from the facility, or from the city when the facility has none.`,
  'Book dialog': `Dialog for joining an event. Request: event summary, optional comment, Cancel and Send request. Sent: confirmation and Done. The title follows the event type.`,
  'Switch': `On and off control for notification settings. The whole setting row is the tap area.`,
  'Contact row': `Person row for contacts: connected, request received, request sent or blocked, each with its own actions. Unblock needs no confirmation.`,
  'Notification row': `Row on the Notifications page for requests and updates, in read and unread states.`,
  'Shortlist row': `Saved player with age, nationality and contract end. Desktop uses a table header and fixed columns; mobile keeps the labels in the row. A second nationality can be shown. Shortlists are only for managers or officials with shortlist access and for intermediaries.`,
  'Setting row': `Row on My settings: a label and its control. Turn the divider off on the last row.`,
  'Player result': `Player row in search results and club teams: age, nationality, contract end and one action. Message for connections or public profiles, Add to contacts otherwise, Log in to message for visitors. Show the shortlist star only to users with shortlist access.`,
  'Club result': `Club row in search results with one action, View club.`,
  'Facility result': `Facility row in search results with one action, View stadium.`,
  'Person result': `Manager, official, referee or intermediary row in search results, with a qualification column. Actions: Message, Add to contacts or Log in to message. No shortlist star.`
};
const inArchive = n => { let x = n; while (x && x.type !== 'PAGE') { if (/Archive/i.test(x.name)) return true; x = x.parent; } return false; };
const comps = p01.findAll(n => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'))).filter(c => !inArchive(c));
const variants = c => {
  const parts = [], flags = [];
  const defs = c.componentPropertyDefinitions;
  for (const key of Object.keys(defs)) {
    const d = defs[key], name = key.split('#')[0];
    if (d.type === 'VARIANT') parts.push(name + ' (' + d.variantOptions.join(', ') + ')');
    else if (d.type === 'BOOLEAN') flags.push(name);
  }
  return (parts.length ? '\nVariants: ' + parts.join(' · ') + '.' : '') + (flags.length ? '\nToggles: ' + flags.join(', ') + '.' : '');
};

await step('aciklamalar', async () => {
  const out = { yazilan: [], zatenDolu: [], bulunamayan: [], ayniAd: [], ornek: [] };
  for (const name of Object.keys(D)) {
    const list = comps.filter(c => c.name === name);
    if (!list.length) { out.bulunamayan.push(name); continue; }
    if (list.length > 1) out.ayniAd.push(name + ' x' + list.length);
    for (const c of list) {
      if ((c.description || '').trim()) { out.zatenDolu.push(name); continue; }
      let extra = ''; try { extra = variants(c); } catch (e) { report.errors.push(name + ' varyant listesi: ' + e.message); }
      c.description = D[name] + extra;
      out.yazilan.push(name);
      if (/^(Composer|Message bubble|Team select|Confirm dialog)$/.test(name)) out.ornek.push(name + ': ' + c.description);
    }
  }
  out.yazilanSayisi = out.yazilan.length;
  report.info.sonuc = out;
});


const p02 = figma.root.children.find(p => /^02/.test(p.name)); await p02.loadAsync();
figma.skipInvisibleInstanceChildren = true;
const R = n => Math.round(n);
const cut = (s, k) => { s = String(s).replace(/\s+/g, ' '); return s.length > k ? s.slice(0, k) + '..' : s; };
const sn = n => String(n).replace(/ · Desktop$/, ' ·D').replace(/ · Mobile$/, ' ·M');
const shown = n => { let c = n; while (c && c.type !== 'PAGE' && c.type !== 'SECTION') { if (c.visible === false) return false; c = c.parent; } return true; };
const screens = [];
for (const plat of p02.children) if (plat.type === 'SECTION' && (plat.name === 'Web' || plat.name === 'Mobile')) for (const sec of plat.children) if (sec.type === 'SECTION') for (const f of sec.children) if (f.type === 'FRAME' && !/^(Flow|Note) /.test(f.name)) screens.push(f);
const isScreen = {}; for (const f of screens) isScreen[f.id] = f;
const screenOf = n => { let c = n; while (c) { if (isScreen[c.id]) return c; c = c.parent; } return null; };
const textsOf = n => n.findAll(t => t.type === 'TEXT' && shown(t));
const joined = (n, k) => cut(textsOf(n).map(t => t.characters).join(' | '), k || 140);
const add = (map, key, where) => { const o = map[key] || (map[key] = { n: 0, e: [] }); o.n++; if (o.e.length < 4 && o.e.indexOf(where) < 0) o.e.push(where); };
const flat = (map, max) => Object.keys(map).slice(0, max).map(k => k + '  [' + map[k].n + ': ' + map[k].e.join(', ') + ']');
const allTexts = p02.findAllWithCriteria({ types: ['TEXT'] }).filter(t => shown(t) && screenOf(t));
const actsOf = r => (r.actions || (r.action ? [r.action] : [])).filter(a => a && !(a.type === 'NODE' && a.navigation === 'CHANGE_TO'));
const destName = async n => { const out = []; for (const r of (n.reactions || [])) for (const a of actsOf(r)) { if (a.type === 'NODE' && a.destinationId) { const d = isScreen[a.destinationId] || await figma.getNodeByIdAsync(a.destinationId); out.push(d ? sn(d.name) : 'KIRIK') } else out.push(a.type); } return out.join('+'); };
const linkUp = async (n, stop) => { let c = n; while (c && c !== stop) { const d = await destName(c); if (d) return d; c = c.parent; } return ''; };

await step('tarihler', async () => {
  const badge = {}, text = {}, comp = {};
  const past = /\b(Oct|Nov|October|November)\b|months? left|\d{1,2}\.1[01]\.2026/i;
  for (const t of allTexts) {
    const s = t.characters, w = sn(screenOf(t).name);
    if (/^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$/.test(s.trim())) { let row = t.parent; let hop = 0; while (row.parent && hop < 3 && textsOf(row).length < 4 && !isScreen[row.id]) { row = row.parent; hop++; } add(badge, joined(row, 150), w); continue; }
    if (past.test(s) || /\b\d{1,2} Dec\b|\bDec 2026\b|Autumn/.test(s)) add(text, cut(s, 110), w);
  }
  for (const t of p01.findAllWithCriteria({ types: ['TEXT'] })) { if (!past.test(t.characters)) continue; let c = t; while (c.parent && c.parent.type !== 'PAGE' && c.type !== 'COMPONENT' && c.type !== 'COMPONENT_SET') c = c.parent; if (c.type === 'COMPONENT' && c.parent.type === 'COMPONENT_SET') c = c.parent; add(comp, cut(t.characters, 80), c.name); }
  report.info.tarihSatirlari = flat(badge, 60);
  report.info.tarihMetinleri = flat(text, 110);
  report.info.tarih01 = flat(comp, 40);
});

await step('takvim', async () => {
  const out = { ekranlar: [], yapi: [] };
  const cal = screens.filter(f => /calendar|date/i.test(f.name));
  out.ekranlar = cal.map(f => sn(f.name)).slice(0, 20);
  const dump = (n, d, lines) => { if (lines.length > 45 || d > 5) return; let l = '  '.repeat(d) + n.type.slice(0, 4) + ' ' + cut(n.name, 28) + ' ' + R(n.width) + 'x' + R(n.height); if (n.type === 'TEXT') l += ' "' + cut(n.characters, 24) + '"'; if (n.variantProperties) l += ' ' + JSON.stringify(n.variantProperties); if (n.children) l += ' (' + n.children.length + ')'; lines.push(l); if (n.children) { const kids = n.children.filter(k => k.visible !== false); for (let i = 0; i < kids.length; i++) { if (i < 3 || kids.length <= 8) dump(kids[i], d + 1, lines); } } };
  const seen = {};
  for (const f of screens) {
    if (!/calendar view|Home.*calendar/i.test(f.name + ' ' + f.parent.name)) continue;
    const dev = / Mobile$/.test(f.name) ? 'M' : 'D'; if (seen[dev]) continue;
    const month = f.findOne(t => t.type === 'TEXT' && shown(t) && /^(October|November|December)( 2026)?$/.test(t.characters.trim())); if (!month) continue;
    let box = month.parent; while (box.parent && box !== f && textsOf(box).length < 28) box = box.parent;
    const lines = []; dump(box, 0, lines); seen[dev] = true;
    out.yapi.push({ ekran: sn(f.name), kutu: box.name, metinler: cut(textsOf(box).map(t => t.characters).join(' '), 700), agac: lines });
  }
  report.info.takvim = out;
});

await step('header baglantilari', async () => {
  const els = { D: {}, M: {} };
  for (const f of screens) {
    const dev = / Mobile$/.test(f.name) ? 'M' : 'D';
    const nav = f.findOne(n => n.type === 'INSTANCE' && /^(Navigation|Header)/i.test(n.name) && shown(n)); if (!nav) continue;
    const ini = nav.findOne(t => t.type === 'TEXT' && /^[A-Z]{2}$/.test(t.characters) && t.characters !== 'EN' && shown(t));
    const who = ini ? ini.characters : (nav.findOne(t => t.type === 'TEXT' && t.characters === 'Sign up' && shown(t)) ? 'cikisli' : 'girisli');
    const seen = {};
    const walk = async (n, path, depth) => {
      for (const c of (n.children || [])) {
        if (c.visible === false) continue;
        const p = path ? path + '/' + c.name : c.name;
        const d = await destName(c);
        const wanted = d || /message|chat|notif|bell|account|avatar|burger|^menu|search|log ?in|sign ?up|logo|wordmark|events|database|map/i.test(c.name);
        if (wanted && c.type !== 'TEXT' && c.type !== 'VECTOR') {
          const key = cut(c.name, 30);
          if (!seen[key]) { seen[key] = true; const o = els[dev][key] || (els[dev][key] = { hedef: {}, yok: [] }); if (d) { const k2 = who + ' > ' + d; o.hedef[k2] = (o.hedef[k2] || 0) + 1; } else o.yok.push(sn(f.name) + ' [' + who + ']'); }
        }
        if (!d && depth < 3) await walk(c, p, depth + 1);
      }
    };
    await walk(nav, '', 0);
  }
  for (const dev of ['D', 'M']) for (const k of Object.keys(els[dev])) { const o = els[dev][k]; o.yokSayisi = o.yok.length; o.yok = o.yok.slice(0, Object.keys(o.hedef).length ? 90 : 4); }
  report.info.header = els;
});

await step('menuler', async () => {
  const out = [];
  for (const f of screens) {
    if (!/menu/i.test(f.name) || !/ Mobile$/.test(f.name)) continue;
    out.push({ ekran: sn(f.name), id: f.id, metin: joined(f, 160), gelen: [] });
  }
  const byId = {}; for (const o of out) byId[o.id] = o;
  for (const f of screens) for (const n of f.findAll(x => x.reactions && x.reactions.length)) for (const r of n.reactions) for (const a of actsOf(r)) { const o = a.destinationId && byId[a.destinationId]; if (o) { const k = sn(f.name) + ' / ' + cut(n.name, 20); if (o.gelen.length < 6 && o.gelen.indexOf(k) < 0) o.gelen.push(k); } }
  report.info.mobilMenuler = out;
  report.info.logInEkranlari = screens.filter(f => /^Log ?in|^Sign ?up/i.test(f.name)).map(f => sn(f.name) + ' ' + f.id).slice(0, 20);
});

await step('serit', async () => {
  const out = [];
  for (const f of screens) {
    if (!/^Home \/ Main/.test(f.name) && !/^Search/.test(f.name)) continue;
    if (out.length > 5) break;
    const t = f.findOne(x => x.type === 'TEXT' && shown(x) && /global football platform|TOURNAMENTS/.test(x.characters)); if (!t) continue;
    const chain = []; let c = t; while (c && c !== f) { chain.push(c.type.slice(0, 4) + ' ' + cut(c.name, 24) + ' ' + R(c.width) + 'x' + R(c.height) + (c.layoutSizingVertical ? ' V:' + c.layoutSizingVertical : '') + (c.clipsContent ? ' clip' : '') + (c.type === 'TEXT' ? ' ' + c.textAutoResize + ' fs' + String(c.fontSize) + ' maxLines:' + c.maxLines : '') + (c.variantProperties ? ' ' + JSON.stringify(c.variantProperties) : '')); c = c.parent; }
    out.push({ ekran: sn(f.name), metin: cut(t.characters, 60), zincir: chain });
  }
  report.info.serit = out;
});

await step('satir ve dugme baglantilari', async () => {
  const rows = {}, btn = {};
  for (const f of screens) {
    if (/search|results/i.test(f.name + ' ' + f.parent.name)) {
      for (const n of f.findAll(x => x.reactions && x.reactions.length && shown(x))) {
        let inNav = false, c = n; while (c && c !== f) { if (/^(Navigation|Header|Footer)/i.test(c.name)) inNav = true; c = c.parent; } if (inNav) continue;
        const d = await destName(n); if (!d) continue;
        add(rows, cut(n.name, 22) + ' {' + joined(n.type === 'TEXT' ? n.parent : n, 50) + '} > ' + d, sn(f.name));
      }
    }
  }
  for (const t of allTexts) {
    if (!/^(View facility|Add to shortlist|Open on map|View on map|View club|View stadium)$/.test(t.characters)) continue;
    const f = screenOf(t); const d = await linkUp(t, f);
    add(btn, t.characters + ' > ' + (d || 'YOK'), sn(f.name));
  }
  report.info.aramaBaglantilari = flat(rows, 40);
  report.info.dugmeler = flat(btn, 60);
  report.info.hedefAdaylari = screens.filter(f => /stadium|facilit|shortlist|^Clubs|search/i.test(f.name)).map(f => sn(f.name) + ' ' + f.id).slice(0, 60);
});

await step('metin hatalari', async () => {
  const out = { marc: [], tenants: [], qualification: [], unread: [], roller: {}, menuSecili: [], statKart: [] };
  const rowOf = (t, min) => { let r = t.parent; while (r.parent && !isScreen[r.id] && textsOf(r).length < min) r = r.parent; return r; };
  for (const t of allTexts) {
    const s = t.characters, f = screenOf(t), w = sn(f.name);
    if (s === 'Marc Dubois' && out.marc.length < 6) { const r = rowOf(t, 6); out.marc.push({ ekran: w, satir: r.name, metinler: textsOf(r).map(x => x.characters + ' <' + x.parent.name + '>') }); }
    if (/since 2021/.test(s) && /clubs/.test(s) && out.tenants.length < 14) { const r = rowOf(t, 3); out.tenants.push(w + ' | ' + t.name + ' | ' + joined(r, 70)); }
    if (/^\d+ clients$/.test(s)) { const r = rowOf(t, 6); const q = textsOf(r).find(x => x.characters === 'Qualification'); if (q && out.qualification.length < 12) out.qualification.push(w + ' | ' + r.name + ' | ' + q.name + ' < ' + q.parent.name); }
    if (/\bunread\b/i.test(s) && out.unread.length < 8) { const nav = f.findOne(n => n.type === 'INSTANCE' && /^(Navigation|Header)/i.test(n.name)); out.unread.push({ ekran: w, hap: s, okunmamisSatir: f.findAll(n => n.type === 'INSTANCE' && n.variantProperties && n.variantProperties.Unread === 'On' && shown(n) && /Notification/i.test(n.name)).length, headerSayilari: nav ? textsOf(nav).filter(x => /^\d+$/.test(x.characters)).map(x => x.characters + ' <' + x.parent.name + '<' + x.parent.parent.name + '>') : [] }); }
    if (/Tom Reilly|Sofia Lindqvist|Ana Ferreira/.test(s)) { const r = rowOf(t, 2); add(out.roller, joined(r, 90), w); }
    else if (/(Head coach|Manager) · Riverside|Lindqvist Sports|Northline Sports/.test(s)) add(out.roller, 'tek: ' + s, w);
    if (s === '43,250' && / Mobile$/.test(f.name)) { let c = t.parent; const row = c.parent; out.statKart.push({ ekran: w, satir: row.name + ' ' + row.layoutMode + ' ' + row.layoutWrap, kartlar: row.children.map(k => k.name + ' ' + R(k.width) + 'x' + R(k.height) + ' V:' + k.layoutSizingVertical) }); }
  }
  const navSeen = {};
  for (const f of screens) {
    if (!/ Desktop$/.test(f.name)) continue;
    const nav = f.findOne(n => n.type === 'INSTANCE' && /^(Navigation|Header)/i.test(n.name) && shown(n)); if (!nav) continue;
    const items = textsOf(nav).filter(x => /^(Football database|Events calendar|Interactive map)$/.test(x.characters));
    const sig = items.map(x => { const p = x.fills && x.fills[0] && x.fills[0].color; const hex = p ? [p.r, p.g, p.b].map(v => ('0' + R(v * 255).toString(16)).slice(-2)).join('') : '?'; return x.characters.split(' ')[0] + ':' + hex; }).join(' ') + (nav.variantProperties ? ' ' + JSON.stringify(nav.variantProperties) : '');
    add(navSeen, sig, sn(f.name));
  }
  out.menuSecili = Object.keys(navSeen).map(k => ({ durum: k, n: navSeen[k].n, ornek: navSeen[k].e }));
  const activeList = [];
  for (const f of screens) if (/search|notification|messenger/i.test(f.name) && / Desktop$/.test(f.name) && activeList.length < 8) { const nav = f.findOne(n => n.type === 'INSTANCE' && /^(Navigation|Header)/i.test(n.name) && shown(n)); if (!nav) continue; const x = nav.findOne(t => t.type === 'TEXT' && t.characters === 'Events calendar'); if (!x) continue; const chain = []; let c = x; while (c && c !== nav) { chain.push(c.name + (c.variantProperties ? ' ' + JSON.stringify(c.variantProperties) : '')); c = c.parent; } activeList.push(sn(f.name) + ': ' + chain.join(' < ')); }
  out.menuZinciri = activeList;
  out.roller = flat(out.roller, 30);
  report.info.metin = out;
});
return report;
