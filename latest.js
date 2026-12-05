// step 448 · Inspect (salt okunur): Edit details baglantisi, Cancel/Save donusu, Edit career yuksekligi
var page = figma.root.children.find(function (p) { return /^02/.test(p.name); });
await page.loadAsync();

function screenOf(n) {
  var p = n;
  while (p.parent && p.parent.type !== 'PAGE' && p.parent.type !== 'SECTION') p = p.parent;
  return p;
}
function shown(n) {
  var p = n;
  while (p && p.type !== 'PAGE') { if (p.visible === false) return false; p = p.parent; }
  return true;
}
async function targetsOf(n) {
  var out = [];
  var list = ('reactions' in n) ? n.reactions : [];
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (!r.trigger || r.trigger.type === 'ON_HOVER') continue;
    var acts = r.actions || (r.action ? [r.action] : []);
    for (var j = 0; j < acts.length; j++) {
      var a = acts[j];
      if (!a) continue;
      if (a.type === 'BACK') out.push('BACK');
      else if (a.destinationId) {
        var d = await figma.getNodeByIdAsync(a.destinationId);
        out.push(d ? d.name : 'KIRIK');
      } else out.push(a.type);
    }
  }
  return out;
}

var screens = page.findAll(function (n) {
  if (n.type !== 'FRAME') return false;
  var par = n.parent;
  if (!par || par.type !== 'SECTION') return false;
  return /own profile/i.test(n.name) || /own profile/i.test(par.name) || /\bedit\b/i.test(n.name);
});

var rows = [], missing = [], career = [];
for (var s = 0; s < screens.length; s++) {
  var sc = screens[s];
  var hits = sc.findAll(function (n) {
    return (n.type === 'INSTANCE' || n.type === 'FRAME') && /(edit details|^edit$|^button · (edit|cancel|save|done)|view as others|change photo|add club)/i.test(n.name);
  });
  var found = [];
  for (var h = 0; h < hits.length; h++) {
    var n = hits[h];
    if (!shown(n)) continue;
    var t = await targetsOf(n);
    if (!t.length) {
      var inner = n.findAll ? n.findAll(function (c) { return 'reactions' in c && c.reactions.length > 0; }) : [];
      for (var q = 0; q < inner.length; q++) t = t.concat(await targetsOf(inner[q]));
    }
    var label = n.name + (n.parent ? ' (' + n.parent.name + ')' : '');
    found.push(label + ' -> ' + (t.length ? t.join(' + ') : 'YOK'));
    if (!t.length) missing.push(sc.name + ' : ' + label);
  }
  rows.push({ section: sc.parent.name, screen: sc.name, items: found });

  if (/career/i.test(sc.name)) {
    var maxBottom = 0;
    for (var c = 0; c < sc.children.length; c++) {
      var k = sc.children[c];
      if (k.visible) maxBottom = Math.max(maxBottom, k.y + k.height);
    }
    career.push({ screen: sc.name, height: Math.round(sc.height), contentBottom: Math.round(maxBottom), layout: sc.layoutMode, vertical: sc.layoutMode === 'VERTICAL' ? sc.primaryAxisSizingMode : '-', clipped: Math.round(maxBottom - sc.height) > 1 });
  }
}

var starts = page.flowStartingPoints.map(function (f) { return f.name; });
return { step: 448, readOnly: true, screenCount: screens.length, flowStarts: starts, career: career, missingCount: missing.length, missing: missing, screens: rows };
