/* 実行方法：node --test   （Node.js 18以上．追加の導入は不要） */
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/core/rules.js');
const M = require('../js/data/materials.js');
const Store = require('../js/core/storage.js');
const Rec = require('../js/core/record.js');

const act = (s, type, extra) => R.apply(s, Object.assign({ type, rev: s.rev }, extra));
const OLD = M.fixed.A.fill, NEW = M.correct;
/* steps: 初回送信までの行動を一括で進める */
function play(o) {
  let s = R.create({ playId: 't' });
  s = act(s, 'invite', { id: o.invite || 'promise' });
  (o.open || ['A']).forEach((id) => { s = act(s, 'open', { id }); });
  s = act(s, 'route', { id: o.route });
  for (const id of o.visits || []) { s = act(s, 'go', { scene: 's05' }); s = act(s, 'visit', { id }); }
  s = act(s, 'fill', { fill: o.fields || NEW });
  (o.evidence || ['A', 'B']).forEach((id) => { s = act(s, 'evidence', { id, on: true }); });
  s = act(s, 'send');
  if (o.fix) { s = act(s, 'fill', { fill: o.fix }); s = act(s, 'fix'); }
  return act(s, 'travel');
}
const T = R.clock;
function memStore(fail) {
  const m = new Map();
  return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (fail) throw new Error('quota'); m.set(k, String(v)); }, removeItem: (k) => m.delete(k) };
}

test('早い成功：16:20送信，16:30到着，17時に撮影できる', () => {
  let s = play({ route: 'gen', open: ['A', 'B'] });
  assert.equal(T(s.first.sentAt), '16:20'); assert.equal(T(s.arrivedAt), '16:30'); assert.equal(s.scene, 's08');
  assert.ok(R.facts(s).early);
  s = act(s, 'photo', { id: 'group' });
  assert.equal(T(s.t), '17:00'); assert.equal(s.photo, 'group'); assert.ok(R.isValid(s));
});
test('境界：16:55は期限内，17:05の到着は撮影に遅れる', () => {
  const s = play({ route: 'self', visits: ['hallway', 'library'] }), o = R.outcome(s);
  assert.equal(T(s.first.sentAt), '16:55'); assert.equal(o.firstOnTime, true);
  assert.equal(T(s.arrivedAt), '17:05'); assert.equal(o.onTimePhoto, false); assert.equal(s.photo, 'window');
});
test('撮影の境界：16:50送信，17:00ちょうどは撮影できる', () => {
  const s = play({ route: 'frame', visits: ['hallway', 'gym'] });
  assert.equal(T(s.first.sentAt), '16:50'); assert.equal(T(s.arrivedAt), '17:00'); assert.equal(R.outcome(s).onTimePhoto, true);
});
test('訂正：初回は誤り，16:55に訂正，17:05到着．最初の文も残る', () => {
  const s = play({ route: 'frame', visits: ['hallway', 'gym'], fields: OLD, fix: NEW }), o = R.outcome(s);
  assert.equal(o.firstOk, false); assert.equal(o.finalOk, true); assert.equal(T(s.fix.sentAt), '16:55');
  assert.equal(o.finalOnTime, true); assert.equal(T(s.arrivedAt), '17:05');
  assert.match(s.first.text, /視聴覚室/); assert.match(s.fix.text, /図書室前/);
  assert.equal(R.facts(s).repaired, true);
});
test('遅延：17:10送信，17:20到着．翌朝まで進める', () => {
  let s = play({ route: 'self', visits: ['hallway', 'library', 'gym'] });
  assert.equal(T(s.first.sentAt), '17:10'); assert.equal(T(s.arrivedAt), '17:20'); assert.equal(R.outcome(s).firstOnTime, false);
  s = act(s, 'go', { scene: 's10' }); s = act(s, 'reason', { id: 'advisor' });
  s = act(s, 'newTask', { answers: { place: '昇降口', time: '16:00', gear: '貸出' } });
  s = act(s, 'done'); assert.equal(s.done, true); assert.ok(R.isValid(s));
});
test('同じ答え：文面の結果は同じで，根拠の判定だけが変わる', () => {
  const a = R.outcome(play({ route: 'gen', evidence: ['A'] })), b = R.outcome(play({ route: 'gen', evidence: ['A', 'B'] }));
  assert.equal(a.finalOk, b.finalOk); assert.equal(a.finalText, b.finalText);
  assert.equal(a.evidence.enough, false); assert.equal(b.evidence.enough, true);
  assert.equal(R.outcome(play({ route: 'gen', evidence: [] })).finalOk, true);
});
test('原案の三経路のどれからでも正しい案内を作れる', () => {
  for (const route of ['gen', 'frame', 'self']) assert.equal(R.outcome(play({ route })).finalOk, true);
});
test('連打：同じ rev の操作は一度しか効かない', () => {
  let s = act(R.create(), 'invite', { id: 'promise' });
  const a = { type: 'route', id: 'self', rev: s.rev };
  const once = R.apply(s, a), twice = R.apply(once, a);
  assert.equal(once.t, R.START + 15); assert.equal(twice, once);
  s = act(act(once, 'go', { scene: 's05' }), 'visit', { id: 'gym' });
  const again = act(act(s, 'go', { scene: 's05' }), 'visit', { id: 'gym' });
  assert.equal(again.t, s.t, '寄り道は各一回');
});
test('無料の操作では時刻が動かない', () => {
  let s = act(R.create(), 'invite', { id: 'maybe' });
  s = act(s, 'open', { id: 'B' }); s = act(s, 'ask', { set: { A: true } }); s = act(s, 'line', { to: 3 });
  assert.equal(s.t, R.START);
});
test('送信と訂正の条件：空欄では送れず，訂正は一回で，同じ文面では送れない', () => {
  let s = act(act(R.create(), 'invite', { id: 'maybe' }), 'route', { id: 'self' });
  assert.equal(act(s, 'send'), s);
  s = act(act(s, 'fill', { fill: OLD }), 'send');
  assert.equal(act(s, 'fix'), s);
  s = act(act(s, 'fill', { fill: NEW }), 'fix');
  const t = s.t; s = act(act(s, 'fill', { fill: OLD }), 'fix'); assert.equal(s.t, t);
});
test('訂正を選ばず編集だけした内容は最終版にならない', () => {
  let s = act(act(R.create(), 'invite', { id: 'maybe' }), 'route', { id: 'gen' });
  s = act(act(s, 'send'), 'fill', { fill: NEW }); s = act(s, 'travel');
  assert.equal(R.outcome(s).finalOk, false); assert.equal(s.draft.place, '視聴覚室');
});
test('確認は締切か日没をまたぐ行動だけ', () => {
  const s = Object.assign(R.create(), { route: 'self' });
  assert.deepEqual(R.estimate(Object.assign({}, s, { t: 1000 }), 'visit', 'gym').confirm, []);
  assert.deepEqual(R.estimate(Object.assign({}, s, { t: 1005 }), 'visit', 'gym').confirm, ['deadline']);
  assert.deepEqual(R.estimate(Object.assign({}, s, { t: 1010 }), 'visit', 'gym').confirm, ['deadline', 'sunset']);
  assert.deepEqual(R.estimate(Object.assign({}, s, { t: 1010 }), 'travel').confirm, []);
  assert.deepEqual(R.estimate(Object.assign({}, s, { t: 1015 }), 'travel').confirm, ['sunset']);
});
test('固定例は8通りすべてに応答し，Cだけと未選択では確定しない', () => {
  const sets = [[], ['A'], ['B'], ['C'], ['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'B', 'C']];
  const got = sets.map((x) => M.fixedReply(Object.fromEntries(x.map((k) => [k, true]))));
  assert.equal(got.length, 8); got.forEach((g) => assert.ok(g.text));
  assert.equal(got[0].kind, 'hold'); assert.equal(got[3].kind, 'hold');
  assert.match(got[1].text, /視聴覚室/); assert.match(got[4].text, /図書室前/);
  assert.equal(got[2].text, got[6].text); assert.match(got[7].text, /体育館は未確認/);
});
test('再開：訂正直後に読み直しても時刻は重複しない．別の放課後では訪問が戻り写真は残る', () => {
  const store = Store.open(memStore(), memStore());
  let s = play({ route: 'frame', visits: ['gym'], fields: OLD });
  s = R.restore(s, 'beforeSend', 'p2'); assert.equal(s.first, null); assert.equal(s.visits.length, 1); assert.equal(T(s.t), '16:35');
  s = act(s, 'send'); s = act(s, 'fill', { fill: NEW }); s = act(s, 'fix'); store.save(s); store.save(s);
  const r = store.load('main'); assert.equal(r.status, 'ok'); assert.equal(r.state.t, s.t); assert.equal(T(r.state.t), '16:45');
  store.addPhoto('main', 'gym'); store.addPhoto('main', 'gym');
  const again = R.restore(r.state, 'start', 'p3');
  assert.equal(again.t, R.START); assert.deepEqual(again.visits, []); assert.equal(again.invite, null);
  assert.deepEqual(store.album('main'), ['gym']);
});
test('壊れた記録：予備から復旧し，予備もなければ破損として知らせる', () => {
  const local = memStore(), store = Store.open(local, memStore());
  const a = act(R.create(), 'invite', { id: 'promise' }), b = act(a, 'route', { id: 'gen' });
  store.save(a); store.save(b);
  local.m.set(store.slotKey('main'), '{こわれた');
  const r = store.load('main'); assert.equal(r.status, 'recovered'); assert.equal(r.state.rev, a.rev);
  local.m.set(store.slotKey('main') + '.prev', 'x'); assert.equal(store.load('main').status, 'broken');
  const bad = Object.assign({}, b, { t: b.t + 5 }); assert.equal(R.isValid(bad), false, '時刻の二重計上を検出');
});
test('保存不能：例外を出さず，開いている間は記憶で続けられる', () => {
  for (const st of [null, memStore(true)]) {
    const store = Store.open(st, null), s = act(R.create(), 'invite', { id: 'ahead' });
    assert.equal(store.save(s), false); assert.equal(store.failing, true); assert.equal(store.load('main').state.invite, 'ahead');
  }
});
test('本編と授業の保存は混ざらず，授業は初期値で一時保存になる', () => {
  const local = memStore(), ses = memStore(), store = Store.open(local, ses);
  store.save(act(R.create({ mode: 'lesson' }), 'invite', { id: 'maybe' }));
  assert.equal(store.load('main').status, 'none'); assert.equal(local.m.size, 0); assert.ok(ses.m.size > 0);
  store.setKeepLesson(true); assert.equal(store.load('lesson').state.invite, 'maybe'); assert.equal(ses.m.size, 0);
  store.setKeepLesson(false); assert.equal(store.load('lesson').state.invite, 'maybe');
});
test('新規課題：全項目に根拠が付き，初回回答は上書きされない', () => {
  let s = R.create(); const a = { place: '昇降口', time: '16:00', gear: '貸出' }, w = { place: '校門', time: '15:40', gear: '持参必須' };
  Object.values(R.grade(M.newTask, a)).forEach((g) => { assert.ok(g.ok); assert.ok(g.quote && g.from); });
  s = act(act(s, 'newTask', { answers: w }), 'newTask', { answers: a });
  assert.deepEqual(s.morning.new1, w); assert.deepEqual(s.morning.new2, a);
  assert.equal(act(s, 'newTask', { answers: w }), s);
});
test('理由と退出課題も初回と見直しを分けて残す', () => {
  let s = act(act(R.create(), 'reason', { id: 'newest' }), 'reason', { id: 'advisor' });
  assert.equal(s.morning.reason1, 'newest'); assert.equal(s.morning.reason2, 'advisor');
  s = act(s, 'exit', { answers: { due: '木曜を採用', length: '800字を採用' } });
  s = act(s, 'exit', { answers: { due: '木曜を採用', length: '保留する' } });
  assert.equal(s.exit.first.length, '800字を採用'); assert.equal(s.exit.second.length, '保留する');
});
test('分岐の事実：約束して遅れた場合だけレンのひと言が起きる', () => {
  const late = { route: 'self', visits: ['hallway', 'library', 'gym'] };
  assert.equal(R.facts(play(Object.assign({ invite: 'promise' }, late))).promisedLate, true);
  assert.equal(R.facts(play(Object.assign({ invite: 'maybe' }, late))).promisedLate, false);
  assert.equal(R.facts(play({ route: 'gen' })).promisedLate, false);
});
test('記録の出力：自由記述は初期値で除外され，空欄でも出力できる', () => {
  let s = play({ route: 'frame', fields: OLD, fix: NEW });
  s = act(s, 'memo', { text: 'ひみつの日記' }); s = act(s, 'confidence', { value: 50 });
  const r = Rec.build(s), t = Rec.toText(r);
  assert.ok(!JSON.stringify(r).includes('ひみつ')); assert.ok(!t.includes('ひみつ'));
  assert.equal(r.corrected, true); assert.equal(r.firstConfidence, '50%'); assert.equal(r.firstMessage.sentAt, '16:25');
  assert.ok(Rec.toText(Rec.build(s, { includeFree: true })).includes('ひみつの日記'));
  assert.ok(Rec.toText(Rec.build(R.create())));
});
