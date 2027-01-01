/* 進行：場面の描画，入力，保存，メニュー */
(function (root) {
  const A = root.AIDays, { h } = A, M = A.materials, R = A.rules, S = A.script, P = A.parts, D = A.dom, X = A.screens, G = A.guide;
  const $app = document.getElementById('app');
  const storageOf = (k) => { try { const s = root[k]; s.setItem('aidays.test', '1'); s.removeItem('aidays.test'); return s; } catch (e) { return null; } };
  const store = (A.store = A.storage.open(storageOf('localStorage'), storageOf('sessionStorage')));
  let settings = Object.assign({ size: 'm', calm: false }, store.settings());
  const read = store.readLines();
  let warned = false, shownAt = 0, lastView = '';
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function applySettings() { document.documentElement.dataset.size = settings.size; document.documentElement.dataset.calm = settings.calm ? '1' : ''; }
  function save() {
    const ok = store.save(A.state);
    if (!ok && !warned) { warned = true; D.toast('この端末では保存できません．この画面を閉じるまでは，最後まで遊べます．'); }
  }
  /* すべての操作はここを通る．確定と保存は一回ずつ */
  A.dispatch = (type, extra, o) => {
    const prev = A.state, next = R.apply(prev, Object.assign({ type, rev: prev.rev }, extra || {}));
    if (next === prev) return false;
    A.state = next; collect(); save(); if (!o || !o.quiet) A.render(); return true;
  };
  function collect() {
    const s = A.state, add = (id) => store.addPhoto(s.mode, id);
    if (s.scene === 's01b') add('senpai'); if (s.photo) add(s.photo);
    if (s.visits.some((v) => v.id === 'library')) add('shiori'); if (s.visits.some((v) => v.id === 'gym')) add('gym');
  }
  A.copy = async (t) => { try { if (!navigator.clipboard) throw 0; await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };

  /* ---------- 場面 ---------- */
  const nodeOf = () => S.nodes[A.state.scene];
  function current() {
    const s = A.state, n = nodeOf(), f = R.facts(s); let i = s.line;
    while (i < n.lines.length && !R.holds(n.lines[i].when, f)) i++;
    return { n, f, i, line: n.lines[i] || null };
  }
  const nextIndex = (n, f, i) => { let k = i + 1; while (k < n.lines.length && !R.holds(n.lines[k].when, f)) k++; return k; };
  const lineId = (i) => A.state.scene + ':' + i;
  const lineLog = (l) => (l.w ? S.NAMES[l.w] : '') + '|' + l.t;
  function advance() {
    const c = current(); if (!c.line) return;
    if (!read.has(lineId(c.i))) { read.add(lineId(c.i)); store.saveReadLines(read); }
    const to = nextIndex(c.n, c.f, c.i), log = [lineLog(c.line)];
    if (to >= c.n.lines.length && c.n.then.go) A.dispatch('go', { scene: c.n.then.go, log }); else A.dispatch('line', { to, log });
  }
  /* 既読だけをまとめて送る．未読の台詞か選択肢で止まる */
  function skipRead() { let guard = 0; while (guard++ < 200) { const c = current(); if (!c.line || !read.has(lineId(c.i))) break; advance(); } }

  const choiceSets = {
    invite: () => S.choices.invite.map(([id, t]) => [id, t, () => { if (A.dispatch('invite', { id, log: ['>' + t] }, { quiet: true })) A.dispatch('go', { scene: 's01b' }); }]),
    photo: () => S.choices.photo.map(([id, t]) => [id, t, () => A.dispatch('photo', { id, log: ['>' + t] })]),
    renReply: () => S.choices.renReply.map(([id, t]) => [id, t, () => { if (A.dispatch('renReply', { id, log: ['>' + t] }, { quiet: true })) A.dispatch('go', { scene: 's10a' }); }]),
    reason1: () => Object.entries(M.reasons).map(([id, t]) => [id, t, () => { if (A.dispatch('reason', { id, log: ['>' + t] }, { quiet: true })) A.dispatch('go', { scene: 's10b' }); }]),
    reason2: () => [['keep', '説明はそのままにする', () => A.dispatch('go', { scene: 's10c' })]].concat(Object.entries(M.reasons).filter(([id]) => id !== A.state.morning.reason1).map(([id, t]) => [id, t, () => { if (A.dispatch('reason', { id, log: ['>' + t] }, { quiet: true })) A.dispatch('go', { scene: 's10c' }); }])),
  };

  A.render = () => {
    if (!A.state) return renderTitle();
    const s = A.state; let c = current();
    /* 表示する台詞がない場面は，そのまま次へ */
    if (!c.line && c.n.then.go) return void A.dispatch('go', { scene: c.n.then.go });
    if (!c.line && c.n.then.when && !c.f[c.n.then.when]) return void A.dispatch('go', { scene: c.n.then.go || 's10a' });
    /* 途中で変わった背景と立ち絵を，いまの行まで追いかける */
    let bg = c.n.bg, cast = c.n.cast, clock = null; const upto = Math.min(c.i, c.n.lines.length - 1);
    for (let k = 0; k <= upto; k++) { const l = c.n.lines[k]; if (!R.holds(l.when, c.f)) continue; if (l.bg) bg = l.bg; if (l.cast) cast = l.cast; if (l.clock) clock = l.clock; }
    const shown = c.n.lines.filter((l, k) => k <= upto && R.holds(l.when, c.f));
    const line = c.line, lastLine = line || shown[shown.length - 1];
    let held = null;
    if (lastLine && lastLine.msg && (line || c.n.then.choices)) held = P.phoneStage(shown.filter((l) => l.msg)); else if (lastLine && lastLine.card) held = P.card(lastLine.card);

    let panel, view = s.scene + (line ? ':l' : ':t'), scr = null;
    if (line) {
      panel = h('div.talk' + (line.msg ? '.ismsg' : ''), {}, h('button.say', { 'data-k': 'say', onclick: advance }, h('span.who', {}, line.w ? S.NAMES[line.w] + (line.msg ? '　メッセージ' : '') : ''), h('span.text', { 'aria-live': 'polite' }, line.t), h('span.more', { 'aria-hidden': 'true' }, 'つぎへ ▶')),
        read.has(lineId(c.i)) ? h('button.skip', { 'data-k': 'skip', onclick: skipRead }, '既読を送る') : null);
    } else if (c.n.then.choices) {
      const list = choiceSets[c.n.then.choices]();
      panel = h('div.choices', { role: 'group', 'aria-label': c.n.then.prompt }, h('p.prompt', {}, c.n.then.prompt), list.map(([id, t, fn]) => X.opt(id, t, '', () => guard(fn))));
    } else {
      scr = X.screens[c.n.then.screen]();
      panel = scr.kind === 'hub' ? h('div.hub', {}, h('p.prompt', {}, scr.caption), scr.el) : null;
    }
    const sheet = scr && scr.kind === 'sheet';
    const [date, time] = clock ? ['4/12', clock] : P.clockText(s, c.n);
    /* 写真を大きく見せるあいだは，立ち絵を下げる */
    if (lastLine && /^photo:(group|shooter|gym)/.test(lastLine.card || '')) cast = [];
    const node = h('div.game' + (G.showTime(s, !line) ? '.timed' : '') + (sheet ? '.sheetmode' : '') + (!line && !scr ? '.choosing' : ''), {}, P.stage(bg, sheet ? [] : cast, line && line.w, line && line.ex, held, sheet),
      h('div.top', {}, h('button.menu', { 'data-k': 'menu', 'aria-label': 'メニュー', onclick: menuLayer }, 'メニュー'), s.mode === 'lesson' ? h('span.lesson', {}, '授業') : null, date || time ? h('p.clock', { 'aria-label': '作中の時刻' }, h('span', {}, date), h('span', {}, time)) : null, G.goalBar(s, !line), G.showTime(s, !line) ? G.timeline(s) : null),
      sheet ? h('main.sheet', { 'data-scroll': 'sheet' }, scr.el) : h('main.panel', {}, panel));
    /* 絵のどこを押しても，台詞が進む */
    if (line) node.querySelector('.stage').addEventListener('click', advance);
    const same = view === lastView; if (!same) { shownAt = performance.now(); lastView = view; }
    const kept = D.replace($app, node);
    if (!kept || !same) A.focusMain();
  };
  /* 台詞送りの連打が，そのまま選択にならないように少しだけ待つ */
  const guard = (fn) => { if (performance.now() - shownAt > 350) fn(); };
  A.focusMain = () => {
    const e = $app.querySelector('.say') || $app.querySelector('.choices .prompt') || $app.querySelector('.sheet h2') || $app.querySelector('.hub .prompt') || $app.querySelector('.titlemenu button');
    if (e) { if (!e.matches('button')) e.tabIndex = -1; e.focus({ preventScroll: true }); }
  };

  /* ---------- タイトル ---------- */
  function renderTitle() {
    const has = store.load('main');
    const item = (k, t, fn) => h('button.titleitem', { 'data-k': k, onclick: fn }, t);
    lastView = 'title';
    const node = h('div.game.title' + (A.art.title ? '.onepic' : ''), {}, P.stage('slope', [], null, null, null), A.art.title ? h('img.titleart', { src: P.asset('bg/title'), alt: '' }) : null, h('div.trio', { 'aria-hidden': 'true' }, ['ren_normal', 'hina_normal', 'mio_smile'].map((n) => h('img.' + n.split('_')[0], { src: P.asset('chara/' + n), alt: '' }))),
      h('main.titlebox', {}, h('h1', {}, 'AI DAYS'), h('p.sub', {}, '4月　春の一枚'), h('nav.titlemenu', { 'aria-label': 'タイトル' },
        item('new', 'はじめから', startNew), has.state ? item('cont', 'つづきから', () => resume(has)) : null, item('about', 'このゲームについて', () => A.intro()), item('lesson', '授業で使う', lessonLayer), item('set', '設定', settingsLayer)),
      has.status === 'broken' ? h('p.note', {}, '前の記録を読み込めませんでした．「はじめから」で遊べます．写真は残っています．') : null,
      store.failing ? h('p.note', {}, 'この端末では保存できません．画面を閉じるまでは遊べます．') : null));
    if (!D.replace($app, node)) A.focusMain();
  }
  function resume(r) { A.state = r.state; collect(); if (r.status === 'recovered') { save(); D.toast('最新の記録が読めなかったため，ひとつ前の記録から再開します．'); } resetKeep(); A.render(); }
  function resetKeep() { Object.assign(A.keep, { aiSet: {}, aiReply: null, tab: 'msg', soloSet: {}, soloNote: '', hint: false, drafts: {}, lastText: null, decision: null, copied: null, step: null, redo: false, redoX: false }); }
  function begin(opts) { D.closeAll(); resetKeep(); store.clear(opts.mode || 'main'); A.state = R.create(Object.assign({ playId: newId() }, opts)); save(); lastView = ''; A.render(); }
  async function startNew() {
    const r = store.load('main');
    if (r.state && !r.state.done && !(await D.confirmBox(['途中の記録があります．', '「はじめから」にすると，途中の記録は消えます．見た写真は残ります．'], 'はじめから', '戻る'))) return;
    withIntro(() => begin({ mode: 'main' }));
  }
  /* 説明は，この端末で最初の一回だけ自動で出す */
  function withIntro(go) {
    if (settings.intro) return go();
    A.intro(() => { settings = Object.assign({}, settings, { intro: true }); store.saveSettings(settings); go(); });
  }
  A.toTitle = () => { D.closeAll(); A.state = null; A.render(); };
  A.restart = (which) => {
    const s = A.state, n = R.restore(s, which, newId()); D.closeAll(); resetKeep(); lastView = '';
    if (n) { A.state = n; save(); A.render(); } else begin({ mode: s.mode, scene: 's03', practice: s.practice });
  };

  /* ---------- メニュー類 ---------- */
  const layer = (label, make) => D.openLayer((l) => h('div.confirm.wide', {}, h('h3', {}, label), make(l), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '閉じる'))), { cls: 'center', label });
  function menuLayer() {
    const s = A.state, b = (k, t, fn) => h('button.btn', { 'data-k': k, onclick: fn }, t);
    layer('メニュー', (l) => h('div.menulist', {}, b('about', 'このゲームについて', () => A.intro()), b('log', 'これまでの会話', logLayer), b('alb', '写真', X.albumLayer), b('rec', '記録を見る・書き出す', A.recordLayer), b('set', '設定', settingsLayer),
      s.checkpoints.start ? b('re', '放課後のはじめに戻る', () => back('start', '放課後のはじめに戻ります．')) : null, s.checkpoints.beforeSend ? b('bs', '最初の送信の直前に戻る', () => back('beforeSend', '最初の送信の直前に戻ります．')) : null, b('ti', 'タイトルへ（続きは残ります）', A.toTitle)));
    async function back(w, t) { if (await D.confirmBox([t, 'そのあとの行動は取り消されます．見た写真は残ります．'], '戻る', 'やめる')) A.restart(w); }
  }
  function logLayer() {
    layer('これまでの会話', () => h('div.log', { tabindex: '0' }, (A.state.log || []).length ? A.state.log.map((x) => { if (x[0] === '>') return h('p.mine', {}, x.slice(1)); const i = x.indexOf('|'); return h('p', {}, x.slice(0, i) ? h('b', {}, x.slice(0, i)) : null, x.slice(i + 1)); }) : h('p', {}, 'まだ会話はありません．')));
    const e = document.querySelector('.log'); if (e) e.scrollTop = e.scrollHeight;
  }
  function settingsLayer() {
    D.openLayer((l) => h('div.confirm.wide', {}, h('h3', {}, '設定'),
      h('div.field', {}, h('b', {}, '文字の大きさ'), X.radio('文字の大きさ', ['m', 'l', 'xl'], settings.size, (v) => { set({ size: v }); l.refresh(); }, { m: '標準', l: '大きい', xl: 'とても大きい' })),
      h('div.field', {}, h('b', {}, '動き'), X.check('calm', '画面の切り替えの動きを減らす', settings.calm, (v) => { set({ calm: v }); l.refresh(); })),
      h('div.field', {}, h('b', {}, '記録'), h('button.btn', { 'data-k': 'wipe', onclick: wipe }, 'この端末の記録を消す')),
      h('p.small', {}, '音声はありません．作中の時刻は，読んだり考えたりしているあいだは進みません．絵は開発用の仮素材です．'),
      h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '閉じる'))), { cls: 'center', label: '設定' });
    const set = (x) => { settings = Object.assign({}, settings, x); store.saveSettings(settings); applySettings(); };
    async function wipe() {
      if (!(await D.confirmBox(['本編と授業の記録，日記，写真，既読をすべて消します．', '消した記録は元に戻せません．必要なら，先に書き出してください．'], '消す', 'やめる'))) return;
      ['main', 'lesson'].forEach((m) => { store.clear(m); store.clearAlbum(m); }); store.clearReadLines(); read.clear(); A.toTitle(); D.toast('記録を消しました．');
    }
  }
  function lessonLayer() {
    const got = store.load('lesson'); let mode = 'fixed', thought = '';
    const go = (scene) => { const t = thought; begin({ mode: 'lesson', practice: mode, scene }); if (t) A.dispatch('firstThought', { text: t }, { quiet: true }); };
    D.openLayer((l) => h('div.confirm.wide', {}, h('h3', {}, '授業で使う'),
      h('div.field', {}, h('b', {}, 'AIの実践方式'), h('div', {}, X.radio('AIの実践方式', ['fixed', 'demo', 'solo'], mode, (v) => { mode = v; l.refresh(); }, A.record.PRACTICE),
        h('p.small', {}, { fixed: '外部のAIを使わず，用意した応答例で進めます．全員が同じ課題と結末にたどり着けます．', demo: '班で決めた資料と質問を，先生が代表して外部のAIに入れて見せます．', solo: '学校の方針，サービスの年齢条件と利用規約，保護者への対応を先生が確認できた場合だけ選んでください．入れるのは架空の資料だけです．' }[mode]))),
      h('div.field', {}, h('b', {}, '最初の考え'), h('div', {}, X.area('first', thought, (v) => { thought = v; }, '「案内を送る」「資料の選び方を練習する」．どちらを，どこまでAIに任せる？', '最初の考え'), h('p.small', {}, '書かなくても始められます．本名は書かないでください．'))),
      h('div.field', {}, h('b', {}, '保存'), X.check('keep', 'この端末に残す（選ばなければ，タブを閉じると消えます）', store.keepLesson(), (v) => { store.setKeepLesson(v); l.refresh(); })),
      h('div.menulist', {}, h('button.btn.primary', { 'data-k': 'l1', onclick: () => withIntro(() => go('s01')) }, '物語のはじめから'), h('button.btn', { 'data-k': 'l2', onclick: () => go('s03') }, '案内づくりから'), h('button.btn', { 'data-k': 'l3', onclick: () => go('lessonExit') }, '退出課題だけ'), got.state ? h('button.btn', { 'data-k': 'l4', onclick: () => { D.closeAll(); resume(got); } }, '授業のつづきから') : null),
      h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '閉じる'))), { cls: 'center', label: '授業で使う' });
  }
  A.recordLayer = () => {
    let free = false;
    const dl = (name, type, text) => { const u = URL.createObjectURL(new Blob([text], { type })); const a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
    D.openLayer((l) => {
      const r = A.record.build(A.state, { includeFree: free }), t = A.record.toText(r);
      return h('div.confirm.wide', {}, h('h3', {}, '記録'), h('p.small', {}, '書き出されるのは，下に見えている内容だけです．自動ではどこにも送られません．'),
        X.check('free', '日記など，自由に書いた文章も含める', free, (v) => { free = v; l.refresh(); }), h('pre.record', { tabindex: '0', 'data-scroll': 'rec' }, t),
        h('div.row.wrap', {}, h('button.btn', { 'data-k': 'txt', onclick: () => dl('aidays-april-record.txt', 'text/plain;charset=utf-8', '\ufeff' + t) }, 'テキストで保存'), h('button.btn', { 'data-k': 'json', onclick: () => dl('aidays-april-record.json', 'application/json', JSON.stringify(r, null, 2)) }, 'JSONで保存'), h('button.btn.primary', { 'data-k': 'x', onclick: () => l.close() }, '閉じる')));
    }, { cls: 'center', label: '記録' });
  };

  /* ---------- キーボード，戻る操作，別タブ ---------- */
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { ev.preventDefault(); if (!D.closeTop() && A.state) menuLayer(); return; }
    if (D.stack.length || !A.state) { if (D.stack.length) return; }
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    const box = $app.querySelector('.choices,.places,.titlemenu,.opts');
    if (d && box && !ev.target.matches('textarea,input,[role=radio]')) { const f = [...box.querySelectorAll('button')]; const i = f.indexOf(document.activeElement); ev.preventDefault(); f[i < 0 ? (d > 0 ? 0 : f.length - 1) : (i + d + f.length) % f.length].focus(); }
    /* 押しっぱなしで台詞が流れ続けないように */
    if (ev.repeat && (ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('button')) ev.preventDefault();
  });
  try { history.replaceState({ ad: 0 }, ''); history.pushState({ ad: 1 }, ''); } catch (e) { /* 履歴が使えない環境 */ }
  root.addEventListener('popstate', (ev) => {
    if (ev.state && ev.state.ad === 1) return;
    const inside = D.stack.length > 0 || A.state;
    if (D.stack.length) D.closeTop(); else if (A.state) menuLayer();
    if (inside) { try { history.pushState({ ad: 1 }, ''); } catch (e) { /* 何もしない */ } } else history.back();
  });
  root.addEventListener('storage', (ev) => { if (A.state && ev.key === store.slotKey(A.state.mode) && ev.newValue) D.toast('別のタブで同じ記録が進みました．続けるタブを一つにしてください．'); });
  applySettings(); P.preload(); A.render();
})(globalThis);
