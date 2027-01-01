const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/data/script.js');
const R = require('../js/core/rules.js');
const M = require('../js/data/materials.js');
const root = path.join(__dirname, '..');

test('台本：行き先，事実名，素材がすべて実在し，全場面に到達できる', () => {
  const f = R.facts(R.create()), seen = new Set(['s01', 'lessonExit']);
  const jump = { s01: ['s01b'], s03: ['s04'], s05: ['v_hallway', 'v_library', 'v_gym', 's06'], s06: ['s07'], s04: ['s04b'], s07: ['s07f', 's08', 's08late'], s07f: ['s07c', 's07r'], s08: ['s08b'], s09: ['s09n'], s09n: ['s10'], s10: ['s10a'], s10a: ['s10b'], s10b: ['s10c'], s10c: ['s11'], s11: ['s12'] };
  const q = [...seen];
  while (q.length) { const id = q.pop(), n = S.nodes[id]; assert.ok(n, id); [n.then.go, ...(jump[id] || [])].filter(Boolean).forEach((x) => { if (!seen.has(x)) { seen.add(x); q.push(x); } }); }
  assert.deepEqual(Object.keys(S.nodes).filter((k) => !seen.has(k)), []);
  for (const [id, n] of Object.entries(S.nodes)) for (const l of n.lines) {
    [].concat(l.when || []).forEach((w) => assert.ok(w.replace('!', '') in f, id + ' ' + w));
    if (l.w) assert.ok(S.NAMES[l.w], l.w);
    assert.ok(l.t.length <= 64, '字幕が長い：' + l.t);
    if (l.card && l.card.startsWith('photo:')) assert.ok(fs.existsSync(path.join(root, 'assets/photo', l.card.slice(6) + '.webp')));
    for (const c of l.cast || n.cast) assert.ok(fs.existsSync(path.join(root, 'assets/chara', c.id + '_' + c.ex + '.webp')));
    assert.ok(fs.existsSync(path.join(root, 'assets/bg', (l.bg || n.bg) + '.webp')));
  }
});
test('台本：どの根拠の組み合わせでも，翌朝の問い返しが一つだけ出る', () => {
  for (let i = 0; i < 8; i++) {
    const s = R.create(); const e = { A: !!(i & 1), B: !!(i & 2), C: !!(i & 4) };
    s.first = { fields: M.correct, text: '', evidence: e, cCheck: null, sentAt: 1000 }; s.morning.reason1 = 'advisor';
    const shown = S.nodes.s10b.lines.filter((l) => R.holds(l.when, R.facts(s)));
    assert.equal(shown.length, 2, JSON.stringify(e));
  }
});
test('表記：画面に出る文章の句読点は「，」「．」で統一されている', () => {
  for (const dir of ['js/data', 'js/ui', 'js/core']) for (const file of fs.readdirSync(path.join(root, dir))) assert.ok(!/[、。]/.test(fs.readFileSync(path.join(root, dir, file), 'utf8')), file);
});
