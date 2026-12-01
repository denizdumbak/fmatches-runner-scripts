// step 447 · Messenger: atac dugmesinin prototip tiklamasi kaldirilir
var page = figma.root.children.find(function (p) { return /^02/.test(p.name); });
await page.loadAsync();

function screenOf(n) {
  var p = n;
  while (p.parent && p.parent.type !== 'PAGE' && p.parent.type !== 'SECTION') p = p.parent;
  return p.name;
}
async function isAttach(n) {
  if (n.type !== 'INSTANCE') return false;
  var m = await n.getMainComponentAsync();
  return /attach/i.test(n.name) || (!!m && /Icon=Attach/i.test(m.name));
}

var linked = page.findAll(function (n) { return 'reactions' in n && n.reactions.length > 0; });
var removed = [], other = [], failed = [];

for (var i = 0; i < linked.length; i++) {
  var n = linked[i];
  var clicks = n.reactions.filter(function (r) { return r.trigger && r.trigger.type !== 'ON_HOVER'; });
  if (!clicks.length) continue;
  var targets = [];
  for (var j = 0; j < clicks.length; j++) {
    var acts = clicks[j].actions || (clicks[j].action ? [clicks[j].action] : []);
    for (var k = 0; k < acts.length; k++) {
      if (acts[k] && acts[k].destinationId) {
        var d = await figma.getNodeByIdAsync(acts[k].destinationId);
        if (d) targets.push(d.name);
      }
    }
  }
  var line = screenOf(n) + ' > ' + n.name + ' > ' + targets.join(', ');
  if (await isAttach(n)) {
    try {
      var keep = n.reactions
        .filter(function (r) { return r.trigger && r.trigger.type === 'ON_HOVER'; })
        .map(function (r) { return { trigger: r.trigger, actions: r.actions }; });
      await n.setReactionsAsync(keep);
      removed.push(line);
    } catch (e) { failed.push(line + ' : ' + e.message); }
  } else if (/attachments/i.test(targets.join(' '))) {
    other.push(line);
  }
}
return { step: 447, removedCount: removed.length, removed: removed, otherLinksToAttachments: other, failed: failed };
