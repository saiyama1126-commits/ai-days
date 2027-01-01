/* ゲームの規則：時刻，分岐，判定．画面や保存には触れない純粋な関数だけを置く */
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const api = factory(isNode ? require('../data/materials.js') : root.AIDays.materials);
  if (isNode) module.exports = api;
  (root.AIDays = root.AIDays || {}).rules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  const VERSION = 1;
  /* 時刻はすべて，その日の0:00からの分数 */
  const START = 16 * 60 + 10;
  const DEADLINE = 16 * 60 + 55;
  const SUNSET = 17 * 60;
  const COST = {
    route: { gen: 5, frame: 10, self: 15 },
    visit: { hallway: 10, library: 15, gym: 15 },
    send: 5, fix: 5, travel: 10,
  };
  const ROUTE_LABEL = { gen: '生成案を使う', frame: '骨組みを相談する', self: '自分で書く' };
  const PLACE_LABEL = { hallway: '廊下の掲示', library: '図書室', gym: '体育館' };
  const INVITE_LABEL = { promise: '行く，待ってて', maybe: '間に合ったら行く', ahead: '今日は先に行ってて' };
  const CONF = [0, 25, 50, 75, 100, 'hold'];
  const FIELD_KEYS = Object.keys(M.fields);

  const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const emptyDraft = () => ({ date: '', time: '', place: '', item: '' });
  const noEvidence = () => ({ A: false, B: false, C: false });

  function create(opts) {
    opts = opts || {};
    return {
      v: VERSION, mode: opts.mode || 'main', playId: opts.playId || 'p0', rev: 0,
      scene: opts.scene || 's01', line: 0, t: START,
      invite: null, route: null, visits: [], opened: { A: false, B: false, C: false },
      draft: emptyDraft(), evidence: noEvidence(), cCheck: null, asks: [],
      first: null, fix: null, roomReply: null, arrivedAt: null, photo: null,
      night: { confidence: null, memo: '', quiz: {} },
      morning: { renReply: null, reason1: null, reason2: null, new1: null, new2: null, aiUse: null },
      last: { text: '', held: false }, done: false,
      practice: opts.practice || 'fixed', practiceLog: [], firstThought: '',
      exit: { first: null, second: null, check: '' }, log: [],
      checkpoints: { start: null, beforeSend: null },
    };
  }

  /* 案内文 */
  const complete = (d) => FIELD_KEYS.every((k) => M.fields[k].options.includes(d[k]));
  const timeWords = (t) => { const [h, m] = t.split(':').map(Number); return m ? h + '時' + m + '分' : h + '時'; };
  function sentence(d) {
    if (!complete(d)) return '';
    return d.date + 'の' + timeWords(d.time) + 'に' + d.place + '集合．' + d.item + 'を持ってきてね';
  }
  /* 文面の採点は選択欄だけを見る */
  function checkText(d) {
    const fields = {};
    FIELD_KEYS.forEach((k) => { fields[k] = d[k] === M.correct[k]; });
    return { ok: FIELD_KEYS.every((k) => fields[k]), fields };
  }
  /* 根拠の判定は文面と独立 */
  function checkEvidence(e) {
    const key = M.askKey(e);
    return { key, enough: key === 'AB' || key === 'ABC', usesC: key.includes('C') };
  }

  /* 行動を選ぶ前の見積り．締切か日没をまたぐときだけ confirm に理由が入る */
  function estimate(s, kind, id) {
    const min = kind === 'send' || kind === 'fix' || kind === 'travel' ? COST[kind] : COST[kind][id];
    const from = s.t, to = s.t + min, confirm = [];
    if (kind !== 'travel' && from <= DEADLINE && to > DEADLINE) confirm.push('deadline');
    if (from <= SUNSET && to > SUNSET) confirm.push('sunset');
    return { min, from, to, confirm };
  }

  const snapshot = (s) => { const c = clone(s); delete c.checkpoints; c.log = []; return c; };
  const canVisit = (s, id) => s.scene === 's05' && !!s.route && !s.first && !s.visits.some((v) => v.id === id);
  const sameText = (a, b) => FIELD_KEYS.every((k) => a[k] === b[k]);

  /* 唯一の状態更新口．rev が古い操作（連打や二重送信）は状態をそのまま返す */
  function apply(s, a) {
    if (!a || a.rev !== s.rev) return s;
    const fn = handlers[a.type];
    if (!fn) return s;
    const n = clone(s);
    if (fn(n, a) === false) return s;
    if (a.log) n.log = (n.log || []).concat(a.log).slice(-240);
    n.rev = s.rev + 1;
    return n;
  }

  const handlers = {
    line(n, a) { if (!(a.to > n.line)) return false; n.line = a.to; },
    go(n, a) { n.scene = a.scene; n.line = 0; },
    invite(n, a) {
      if (n.invite || !INVITE_LABEL[a.id]) return false;
      n.checkpoints.start = n.checkpoints.start || snapshot(Object.assign(clone(n), { line: 0 }));
      n.invite = a.id;
    },
    open(n, a) { if (!(a.id in n.opened) || n.opened[a.id]) return false; n.opened[a.id] = true; },
    route(n, a) {
      if (n.route || !(a.id in COST.route)) return false;
      n.route = a.id; n.t += COST.route[a.id];
      if (a.id === 'gen') n.draft = Object.assign(emptyDraft(), M.fixed.A.fill);
      if (a.id === 'frame') n.draft = Object.assign(emptyDraft(), { date: '4/13', time: '16:00', item: '筆記用具' });
      n.scene = 's04b'; n.line = 0;
    },
    draft(n, a) {
      if (n.fix || !n.route) return false;
      if (!(a.key in M.fields) || !(a.value === '' || M.fields[a.key].options.includes(a.value)) || n.draft[a.key] === a.value) return false;
      n.draft[a.key] = a.value;
    },
    fill(n, a) { if (!n.route || n.fix || !a.fill) return false; Object.assign(n.draft, a.fill); },
    evidence(n, a) { if (n.fix || !(a.id in n.evidence)) return false; n.evidence[a.id] = !!a.on; if (a.id === 'C' && !a.on) n.cCheck = null; },
    cCheck(n, a) { if (n.fix || !n.evidence.C) return false; n.cCheck = a.id; },
    ask(n, a) { n.asks.push({ key: M.askKey(a.set), at: n.t }); if (n.asks.length > 60) n.asks.shift(); },
    visit(n, a) {
      if (!canVisit(n, a.id)) return false;
      const from = n.t; n.t += COST.visit[a.id];
      n.visits.push({ id: a.id, from, to: n.t });
      n.scene = 'v_' + a.id; n.line = 0;
    },
    send(n) {
      if (n.first || !n.route || !complete(n.draft)) return false;
      n.checkpoints.beforeSend = snapshot(n);
      n.t += COST.send;
      n.first = { fields: clone(n.draft), text: sentence(n.draft), evidence: clone(n.evidence), cCheck: n.cCheck, sentAt: n.t };
      n.scene = 's07'; n.line = 0;
    },
    roomReply(n, a) { if (n.roomReply || !n.first) return false; n.roomReply = a.id; },
    fix(n) {
      if (!n.first || n.fix || n.arrivedAt !== null || !complete(n.draft) || sameText(n.draft, n.first.fields)) return false;
      n.t += COST.fix;
      n.fix = { fields: clone(n.draft), text: sentence(n.draft), evidence: clone(n.evidence), cCheck: n.cCheck, sentAt: n.t };
      n.scene = 's07c'; n.line = 0;
    },
    travel(n) {
      if (!n.first || n.arrivedAt !== null) return false;
      if (!n.fix) { n.draft = clone(n.first.fields); n.evidence = clone(n.first.evidence); n.cCheck = n.first.cCheck; }
      n.t += COST.travel; n.arrivedAt = n.t;
      if (n.arrivedAt <= SUNSET) { n.scene = 's08'; } else { n.scene = 's08late'; n.photo = 'window'; }
      n.line = 0;
    },
    photo(n, a) {
      if (n.photo || n.arrivedAt === null || n.arrivedAt > SUNSET || !['group', 'shooter'].includes(a.id)) return false;
      n.photo = a.id; n.t = Math.max(n.t, SUNSET); n.scene = 's08b'; n.line = 0;
    },
    confidence(n, a) { if (!CONF.includes(a.value)) return false; n.night.confidence = a.value; },
    memo(n, a) { n.night.memo = String(a.text || '').slice(0, 400); },
    quiz(n, a) { n.night.quiz[a.id] = { text: String(a.text || '').slice(0, 400), shown: true }; },
    renReply(n, a) { if (n.morning.renReply) return false; n.morning.renReply = a.id; },
    reason(n, a) {
      if (!M.reasons[a.id]) return false;
      if (!n.morning.reason1) n.morning.reason1 = a.id;
      else if (!n.morning.reason2) n.morning.reason2 = a.id;
      else return false;
    },
    newTask(n, a) {
      if (!validAnswers(M.newTask, a.answers)) return false;
      const which = !n.morning.new1 ? 'new1' : !n.morning.new2 ? 'new2' : null;
      if (!which) return false;
      n.morning[which] = clone(a.answers);
    },
    aiUse(n, a) { n.morning.aiUse = a.id; },
    last(n, a) { n.last = { text: String(a.text || '').slice(0, 800), held: !!a.held }; },
    done(n) { n.done = true; },
    practiceMode(n, a) { if (n.mode !== 'lesson') return false; n.practice = a.id; },
    practiceLog(n, a) { n.practiceLog.push({ mode: a.mode, docs: a.docs, decision: a.decision, at: n.t }); if (n.practiceLog.length > 60) n.practiceLog.shift(); },
    firstThought(n, a) { n.firstThought = String(a.text || '').slice(0, 400); },
    exit(n, a) {
      if (!validAnswers(M.exitTask, a.answers)) return false;
      const which = !n.exit.first ? 'first' : !n.exit.second ? 'second' : null;
      if (!which) return false;
      n.exit[which] = clone(a.answers);
    },
    exitCheck(n, a) { n.exit.check = String(a.text || '').slice(0, 400); },
  };
  function validAnswers(task, ans) {
    return !!ans && Object.keys(task.items).every((k) => task.items[k].options.includes(ans[k]));
  }
  function grade(task, ans) {
    const r = {};
    Object.keys(task.items).forEach((k) => {
      const it = task.items[k];
      r[k] = { label: it.label, chosen: ans[k], answer: it.answer, ok: ans[k] === it.answer, quote: it.quote, from: it.from, note: it.note || '' };
    });
    return r;
  }

  /* 分岐は五つを別々に判定する．総合点は作らない */
  function outcome(s) {
    if (!s.first) return null;
    const last = s.fix || s.first;
    const firstOk = checkText(s.first.fields).ok, finalOk = checkText(last.fields).ok;
    return {
      firstOk, finalOk, fixed: !!s.fix,
      firstOnTime: s.first.sentAt <= DEADLINE,
      finalOnTime: last.sentAt <= DEADLINE,
      firstSentAt: s.first.sentAt, finalSentAt: last.sentAt,
      promised: s.invite === 'promise',
      onTimePhoto: s.arrivedAt !== null && s.arrivedAt <= SUNSET,
      evidence: checkEvidence(last.evidence), firstEvidence: checkEvidence(s.first.evidence),
      finalFields: last.fields, finalText: last.text,
    };
  }

  /* 台本の when で使う事実の一覧 */
  function facts(s) {
    const o = outcome(s), seen = (id) => s.visits.some((v) => v.id === id);
    const ev = o ? o.evidence.key : '';
    const f = {
      promise: s.invite === 'promise', maybe: s.invite === 'maybe', ahead: s.invite === 'ahead',
      routeGen: s.route === 'gen', routeFrame: s.route === 'frame', routeSelf: s.route === 'self',
      hallway: seen('hallway'), library: seen('library'), gym: seen('gym'), noVisit: s.visits.length === 0,
      early: s.arrivedAt !== null && s.arrivedAt < SUNSET, late: s.arrivedAt !== null && s.arrivedAt > SUNSET,
      photoGroup: s.photo === 'group', photoShooter: s.photo === 'shooter',
      roomSame: s.roomReply === 'same', roomUnknown: s.roomReply === 'unknown',
      lesson: s.mode === 'lesson',
      reasonAdvisor: s.morning.reason1 === 'advisor', reasonNewest: s.morning.reason1 === 'newest', reasonFriend: s.morning.reason1 === 'friend',
      promisedLate: s.invite === 'promise' && s.arrivedAt !== null && s.arrivedAt > SUNSET,
      renSorry: s.morning.renReply === 'sorry', renThanks: s.morning.renReply === 'thanks',
    };
    Object.assign(f, {
      keptCorrect: !!o && o.firstOk && o.finalOk, repaired: !!o && !o.firstOk && o.finalOk,
      wrong: !!o && !o.finalOk, unfixed: !!o && o.firstOk && !o.finalOk,
      overdue: !!o && !o.firstOnTime, fixOverdue: !!o && o.fixed && o.firstOnTime && !o.finalOnTime,
      fixed: !!o && o.fixed, cFromB: !!o && (s.fix || s.first).cCheck === 'B',
      saidLibrary: !!o && o.finalFields.place === '図書室前', saidAV: !!o && o.finalFields.place === '視聴覚室', saidGym: !!o && o.finalFields.place === '体育館',
      evAB: ev === 'AB', evABC: ev === 'ABC', evA: ev === 'A', evB: ev === 'B', evC: ev === 'C', evNone: ev === '', evAC: ev === 'AC', evBC: ev === 'BC',
    });
    return f;
  }
  const holds = (when, f) => !when || [].concat(when).every((w) => (w[0] === '!' ? !f[w.slice(1)] : f[w]));

  /* 前の時点へ戻る．戻した状態は新しいプレイとして扱い，アルバムは別に残る */
  function restore(s, which, playId) {
    const c = s.checkpoints[which];
    if (!c) return null;
    const n = clone(c);
    n.checkpoints = { start: clone(s.checkpoints.start), beforeSend: which === 'beforeSend' ? clone(c) : null };
    n.playId = playId; n.rev = s.rev + 1; n.practice = s.practice;
    return n;
  }

  /* 壊れた記録を見分けるための検査 */
  function isValid(s) {
    try {
      if (!s || s.v !== VERSION || typeof s.rev !== 'number' || typeof s.scene !== 'string' || !Number.isInteger(s.line) || s.line < 0) return false;
      if (!Number.isInteger(s.t) || s.t < START || s.t > 24 * 60) return false;
      if (!Array.isArray(s.visits) || !Array.isArray(s.asks) || !Array.isArray(s.practiceLog)) return false;
      if (s.route !== null && !(s.route in COST.route)) return false;
      if (!s.draft || !FIELD_KEYS.every((k) => s.draft[k] === '' || M.fields[k].options.includes(s.draft[k]))) return false;
      if (!s.night || !s.night.quiz || !s.morning || !s.last || !s.exit || !s.opened || !s.evidence || !s.checkpoints) return false;
      /* 時刻は行動の合計と必ず一致する */
      let t = START;
      if (s.route) t += COST.route[s.route];
      for (const v of s.visits) { if (!(v.id in COST.visit)) return false; t += COST.visit[v.id]; }
      if (new Set(s.visits.map((v) => v.id)).size !== s.visits.length) return false;
      if (s.first) t += COST.send;
      if (s.fix) t += COST.fix;
      if (s.arrivedAt !== null) { t += COST.travel; if (s.arrivedAt !== t) return false; }
      if (s.photo === 'group' || s.photo === 'shooter') t = Math.max(t, SUNSET);
      return s.t === t;
    } catch (e) { return false; }
  }

  return { VERSION, START, DEADLINE, SUNSET, COST, ROUTE_LABEL, PLACE_LABEL, INVITE_LABEL, CONF, FIELD_KEYS, clock, create, complete, sentence, checkText, checkEvidence, estimate, canVisit, sameText, apply, grade, outcome, facts, holds, restore, isValid };
});
