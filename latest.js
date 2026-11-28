// step 428 · 01: aciklamasi bos 30 component'e Ingilizce aciklama (yalniz bos olanlar doldurulur, ekranlar degismez)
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

await step('kontrol', async () => {
  const empty = comps.filter(c => !(c.description || '').trim());
  report.info.kontrol = { toplam: comps.length, aciklamasiz: empty.length, adlar: empty.map(c => c.name).slice(0, 30), uzunTire: comps.filter(c => (c.description || '').indexOf(String.fromCharCode(0x2014)) >= 0).map(c => c.name) };
});
return report;
