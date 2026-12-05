// step 449 · Own profile edit ekranlari: View as others tiklamasi baglanir
var page = figma.root.children.find(function (p) { return /^02/.test(p.name); });
await page.loadAsync();

var screens = page.findAll(function (n) { return n.type === 'FRAME' && n.parent && n.parent.type === 'SECTION'; });
function byName(nm) { return screens.find(function (s) { return s.name === nm; }); }
function button(sc) {
  return sc.findOne(function (n) { return n.type === 'INSTANCE' && n.name === 'Button · View as others' && n.visible; });
}

var done = [], failed = [];
var platforms = ['Desktop', 'Mobile'];
var forms = ['career', 'positions', 'about', 'links', 'gallery'];

for (var p = 0; p < platforms.length; p++) {
  var pf = platforms[p];
  var dest = byName('Profiles / Player · ' + pf);
  for (var f = 0; f < forms.length; f++) {
    var name = 'Profiles / Player / Own profile / Edit ' + forms[f] + ' · ' + pf;
    try {
      var sc = byName(name);
      if (!sc) throw new Error('ekran yok');
      if (!dest) throw new Error('hedef yok');
      var btn = button(sc);
      if (!btn) throw new Error('dugme yok');
      var hover = btn.reactions
        .filter(function (r) { return r.trigger && r.trigger.type === 'ON_HOVER'; })
        .map(function (r) { return { trigger: r.trigger, actions: r.actions }; });
      var click = { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 }, preserveScrollPosition: false, resetVideoPosition: false }] };
      await btn.setReactionsAsync(hover.concat([click]));
      done.push(name + ' -> ' + dest.name);
    } catch (e) { failed.push(name + ' : ' + e.message); }
  }
}
return { step: 449, doneCount: done.length, done: done, failed: failed, flowStarts: page.flowStartingPoints.map(function (s) { return s.name; }) };
