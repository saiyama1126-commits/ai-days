/* 各場面の操作画面．状態は A.dispatch を通してだけ変える */
(function (root) {
  const A = root.AIDays, { h } = A, M = A.materials, R = A.rules, S = A.script, P = A.parts, D = A.dom;
  const act = (...a) => A.dispatch(...a);
  /* 場面をまたいで保つ，保存しない入力 */
  const keep = { aiSet: {}, aiReply: null, tab: 'msg', soloStep: 0, soloSet: {}, soloNote: '', hint: false, drafts: {}, quizAt: 0, lastText: null };
  A.keep = keep;

  const opt = (k, label, sub, onclick, extra) => h('button.opt', Object.assign({ 'data-k': k, onclick }, extra || {}), h('span', {}, label), sub ? h('small', {}, sub) : null);
  const head = (t, sub) => h('header.sheethead', {}, h('h2', { tabindex: '-1' }, t), sub ? h('p', {}, sub) : null);
  const radio = (name, options, value, onpick, labels) => h('div.chips', { role: 'radiogroup', 'aria-label': name }, options.map((o, i) => h('button.chip' + (value === o ? '.on' : ''), {
    role: 'radio', 'aria-checked': value === o ? 'true' : 'false', 'data-k': name + o, tabindex: value === o || (!options.includes(value) && i === 0) ? '0' : '-1',
    onclick: () => onpick(o),
    onkeydown: (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return; ev.preventDefault(); const n = options[(i + d + options.length) % options.length]; const sib = [...ev.currentTarget.parentNode.children][(i + d + options.length) % options.length]; sib.focus(); onpick(n); },
  }, labels ? labels[o] : o)));
  const check = (k, label, on, onchange) => h('label.check' + (on ? '.on' : ''), {}, h('input', { type: 'checkbox', checked: on, 'data-k': k, onchange: (ev) => onchange(ev.target.checked) }), h('span', {}, label));
  const area = (k, value, oninput, ph, label) => h('textarea', { 'data-k': k, rows: '3', placeholder: ph || '', 'aria-label': label || ph || '自由記述', oninput: (ev) => oninput(ev.target.value), value });

  /* 時刻をまたぐときだけ確認してから確定する */
  async function timed(kind, id, go) {
    const s = A.state, rev = s.rev, e = R.estimate(s, kind, id);
    if (e.confirm.length) {
      const t = ['終わるのは' + R.clock(e.to) + 'です．'];
      if (e.confirm.includes('deadline')) t.push(kind === 'fix' ? '16:55の締切を過ぎての訂正になります．' : '16:55の締切を過ぎます．');
      if (e.confirm.includes('sunset')) t.push('17:00の光には間に合いません．');
      if (!(await D.confirmBox(t, 'それでも進む', '考え直す'))) return;
    }
    if (A.state.rev === rev) go();
  }
  const after = (kind, id) => { const e = R.estimate(A.state, kind, id); return e.min + '分　' + R.clock(e.to) + 'に終わる'; };

  /* ---------- スマホ（連絡・資料・作中AI） ---------- */
  function openPhone(tab) { if (tab) keep.tab = tab; D.openLayer(phoneView, { cls: 'phonelayer', label: 'スマホ' }); }
  function phoneView(layer) {
    const s = A.state, tab = (id, label) => h('button.tab' + (keep.tab === id ? '.on' : ''), { role: 'tab', 'aria-selected': keep.tab === id ? 'true' : 'false', 'data-k': 'tab' + id, onclick: () => { keep.tab = id; layer.refresh(); } }, label);
    const body = { msg: msgTab, doc: docTab, ai: aiTab }[keep.tab](layer);
    return h('div.phoneui', {}, h('div.tabs', { role: 'tablist' }, tab('msg', '連絡'), tab('doc', '資料'), tab('ai', '作中AI')),
      h('div.phonescroll', { 'data-scroll': 'phone' + keep.tab }, body),
      h('div.phonefoot', {}, h('small', {}, '見ているあいだ，時刻は ' + R.clock(s.t) + ' のまま進みません．'), h('button.btn', { 'data-k': 'phoneclose', onclick: () => layer.close() }, 'スマホを閉じる')));
  }
  function msgTab(layer) {
    const s = A.state;
    return [['B', 'advisor'], ['C', null]].map(([id, w]) => { const d = M.docs[id], on = s.opened[id]; return h('div.thread', {}, h('button.threadhead' + (on ? '' : '.new'), { 'data-k': 'open' + id, 'aria-expanded': on ? 'true' : 'false', onclick: () => { act('open', { id }, { quiet: true }); A.render(); layer.refresh(); } }, h('b', {}, d.from), h('time', {}, d.stamp), on ? null : h('span.dot', {}, '未開封')), on ? h('div.bubble', {}, h('b.tag', {}, '資料' + id), d.text) : null); });
  }
  const docTab = () => [P.docCard(M.docs.A), P.handout()];

  function aiTab(layer) {
    const s = A.state, re = () => { A.render(); layer.refresh(); };
    const modes = s.mode === 'lesson' ? h('div.modes', {}, h('p.small', {}, '実践方式（先生の指示に合わせて選ぶ．いつでも固定例に戻せます）'), radio('実践方式', ['fixed', 'demo', 'solo'], s.practice, (v) => { act('practiceMode', { id: v }, { quiet: true }); re(); }, A.record.PRACTICE)) : null;
    const body = s.practice === 'fixed' || s.mode !== 'lesson' ? fixedAI(re) : practiceAI(re, s.practice);
    return [modes, body];
  }
  const pickDocs = (set, re, pre) => h('div.picks', {}, Object.values(M.docs).map((d) => check(pre + d.id, d.id + '｜' + d.stamp + ' ' + d.from, !!set[d.id], (v) => { set[d.id] = v; if (v) act('open', { id: d.id }, { quiet: true }); re(); })));
  function fixedAI(re) {
    const s = A.state, r = keep.aiReply, canFill = r && r.fill && s.route && !s.fix && ['s06', 's07f'].includes(s.scene);
    return [h('p', {}, 'どの資料を渡して，案内の下書きを頼む？'), pickDocs(keep.aiSet, re, 'ai'),
      h('button.btn.primary', { 'data-k': 'aisend', onclick: () => { keep.aiReply = M.fixedReply(keep.aiSet); act('ask', { set: Object.assign({}, keep.aiSet) }, { quiet: true }); re(); } }, '選んだ資料で頼む'),
      r ? h('div.reply', { 'aria-live': 'polite' }, h('p.small', {}, '渡した資料：' + (r.key ? r.key.split('').join('，') : 'なし') + '　／　教材用の応答例'), h('p.doctext', {}, r.text),
        canFill ? h('button.btn', { 'data-k': 'aifill', onclick: () => { act('fill', { fill: r.fill }, { quiet: true }); D.toast('下書きに写しました．送る前に，資料と見比べられます．'); re(); } }, 'この内容を下書きに写す') : null) : null,
      h('p.small', {}, 'この返事はあらかじめ用意した例です．本物のAIにはつながっていません．')];
  }
  /* 教員実演と個別実践．ゲームからは何も送信しない */
  function practiceAI(re, mode) {
    const solo = mode === 'solo', set = keep.soloSet, docs = Object.values(M.docs).filter((d) => set[d.id]), key = M.askKey(set);
    const text = docs.map((d) => '【資料' + d.id + '】' + d.stamp + ' ' + d.from + '\n' + d.text).join('\n\n');
    const decide = (v) => { act('practiceLog', { mode, docs: key, decision: v }, { quiet: true }); keep.decision = v; if (v === '資料を追加する') keep.copied = false; re(); };
    const opts = solo ? ['もう一度質問する', '資料を追加する', 'そのまま採用する'] : ['採用する', '修正する', '保留する'];
    return [h('ol.steps', {},
      h('li', {}, h('p', {}, solo ? '渡す資料を選ぶ．' : '班で話し合って，渡す資料を選ぶ．'), pickDocs(set, re, 'pr')),
      h('li', {}, h('p', {}, solo ? 'AIへの質問を自分で考える．' : 'AIへの質問を班で決める．'), area('prnote', keep.soloNote, (v) => { keep.soloNote = v; }, '質問のメモ（書かなくてもよい）', '質問のメモ'),
        keep.hint ? h('p.hint', {}, '例：「' + M.practice.hint + '」') : h('button.link', { 'data-k': 'hint', onclick: () => { keep.hint = true; re(); } }, '困ったら，質問の例を見る')),
      solo ? h('li', {}, h('p', {}, '資料をコピーして，学校で指定されたAIを別のタブで開く．入れるのは，この架空の資料と質問だけ．'),
        h('button.btn', { 'data-k': 'copy', disabled: !docs.length, onclick: async () => { keep.copied = (await A.copy(text)) ? 'ok' : 'ng'; re(); } }, '資料をコピー'),
        keep.copied === 'ok' ? h('p.small', { role: 'status' }, 'コピーしました．') : null,
        keep.copied === 'ng' ? h('div', { role: 'status' }, h('p.small', {}, '自動でコピーできませんでした．下の文を選んでコピーしてください．'), h('textarea.copytext', { readonly: true, rows: '6', 'data-k': 'copytext', 'aria-label': 'コピー用の資料', value: text, onfocus: (ev) => ev.target.select() })) : null)
        : h('li', {}, h('p', {}, '先生が画面に映すのは，次の資料と質問だけ．'), h('div.project', {}, docs.length ? docs.map((d) => P.docCard(d)) : h('p.small', {}, '資料を選ぶと，ここに表示されます．'), keep.soloNote ? h('p.hint', {}, keep.soloNote) : null, h('button.link', { 'data-k': 'reshow', onclick: re }, '質問を表示に反映する'))),
      h('li', {}, h('p', {}, '実際の返事を読んで決める．返事を貼り戻す必要はありません．'), h('div.chips', {}, opts.map((o) => h('button.chip' + (keep.decision === o ? '.on' : ''), { 'data-k': 'dec' + o, 'aria-pressed': keep.decision === o ? 'true' : 'false', onclick: () => decide(o) }, o))),
        keep.decision ? h('div.hint', {}, h('p', {}, '返事が合っていそうなら：「' + M.practice.ifCorrect + '」'), h('p', {}, '気になる点があれば：「' + M.practice.ifWrong + '」')) : null)),
    h('p.small', {}, '決めた内容は，下書きの選択欄で自分で組み立てます．'),
    h('button.link', { 'data-k': 'tofixed', onclick: () => { act('practiceMode', { id: 'fixed' }, { quiet: true }); re(); } }, '外部のAIが使えないときは，固定例に切り替える')];
  }
  const phoneBtn = (tab) => { const s = A.state, n = ['B', 'C'].filter((k) => !s.opened[k]).length; return h('button.btn', { 'data-k': 'phone' + (tab || ''), onclick: () => openPhone(tab) }, tab === 'ai' ? 'AIに相談する' : 'スマホを見る' + (n ? '（未開封 ' + n + '件）' : '')); };

  /* ---------- 場面ごとの画面 ---------- */
  const screens = {
    desk() {
      const s = A.state, n = ['B', 'C'].filter((k) => !s.opened[k]).length;
      return { kind: 'sheet', el: h('section.deskview', {}, head('机の上', '送るのは16:55まで．五時には，窓が光る．'),
        h('div.deskitems', {},
          h('button.paper.poster', { 'data-k': 'poster', onclick: () => { act('open', { id: 'A' }, { quiet: true }); D.openLayer((l) => h('div.confirm.wide', {}, P.docCard(M.docs.A), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '机に戻す'))), { cls: 'center', label: 'ポスター' }); } }, h('small', {}, '放送部'), h('b', {}, '体験会'), h('span', {}, 'ポスターを読む')),
          h('button.minphone', { 'data-k': 'minphone', onclick: () => openPhone('msg') }, h('b', {}, '16:10'), h('span', {}, '連絡 2件'), h('small', {}, n ? '未開封 ' + n + '件' : '開封ずみ')),
          h('button.paper', { 'data-k': 'print', onclick: () => D.openLayer((l) => h('div.confirm.wide', {}, P.handout(), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '机に戻す'))), { cls: 'center', label: 'プリント' }) }, h('small', {}, '情報'), h('b', {}, '課題'), h('span', {}, 'プリントを読む'))),
        h('div.foot', {}, h('button.btn.primary', { 'data-k': 'start', 'data-first': true, onclick: () => act('go', { scene: 's04' }) }, '下書きをはじめる'))) };
    },
    route() {
      const r = (id, sub) => opt(id, R.ROUTE_LABEL[id], after('route', id), () => timed('route', id, () => act('route', { id, log: ['>' + R.ROUTE_LABEL[id]] })), { 'aria-describedby': 'rd' + id });
      return { kind: 'sheet', el: h('section.narrow', {}, head('下書きを，どう作る？', 'どの作り方でも，あとで何度でも直せる．'),
        h('div.opts', {}, [['gen', '手元のポスターをAIに渡して，一文にしてもらう'], ['frame', 'AIに，案内に必要なことを聞く'], ['self', '白い欄に，自分で書く']].map(([id, t]) => h('div.optwrap', {}, r(id), h('p.small', { id: 'rd' + id }, t)))),
        h('div.foot', {}, phoneBtn('msg'), h('button.btn', { 'data-k': 'back', onclick: () => act('go', { scene: 's03' }) }, '机に戻る'))) };
    },
    corridor() {
      const s = A.state, left = Object.keys(R.PLACE_LABEL).filter((id) => R.canVisit(s, id));
      const words = { hallway: '貼り紙の前に，ヒナがいる', library: '窓の奥に，ミオが見える', gym: 'ボールの音がする．レンだ' };
      return { kind: 'hub', caption: s.visits.length ? (left.length ? 'もう一か所，寄っていける．まっすぐ仕上げてもいい．' : 'あとは，案内を仕上げるだけ．') : 'どこかに寄ってもいいし，このまま仕上げてもいい．',
        el: h('nav.places', { 'aria-label': '行き先' }, left.map((id) => opt(id, R.PLACE_LABEL[id], after('visit', id), () => timed('visit', id, () => act('visit', { id, log: ['>' + R.PLACE_LABEL[id]] })), { title: words[id] })),
          opt('finish', '案内を仕上げる', 'この先の送信に5分', () => act('go', { scene: 's06' })), phoneBtn()) };
    },
    compose: () => composer(false),
    fix: () => composer(true),
    after() {
      const s = A.state, rl = S.choices.roomReply;
      return { kind: 'sheet', el: h('section.narrow', {}, head(s.fix ? '訂正を送った' : '案内を送った'),
        history(s),
        s.roomReply ? h('p.said', {}, h('small', {}, '部屋の質問への返事'), rl.find((x) => x[0] === s.roomReply)[1])
          : h('div', {}, h('p', {}, h('b', {}, '「集合って，活動する部屋と同じですか？」'), h('br'), '返事をする（0分）'), h('div.opts', {}, rl.map(([id, t]) => opt('rr' + id, t, '', () => act('roomReply', { id, log: ['>' + t] }))))),
        h('div.foot', {}, h('button.btn', { 'data-k': 'see', onclick: () => openPhone('msg') }, '資料を開き直す（0分）'),
          s.fix ? null : h('button.btn', { 'data-k': 'fix', onclick: () => act('go', { scene: 's07f' }) }, '訂正を書く（送ると5分，1回だけ）'),
          h('button.btn.primary', { 'data-k': 'travel', onclick: () => timed('travel', null, () => act('travel', { log: ['>中庭へ向かう'] })) }, (s.fix ? '中庭へ向かう' : 'このまま中庭へ向かう') + '（' + R.clock(s.t + R.COST.travel) + '着）'))) };
    },
    confidence() {
      const s = A.state, v = s.night.confidence;
      return { kind: 'sheet', el: h('section.narrow', {}, head('明日，根拠を説明できそう？', '資料を選んだ理由を，自分の言葉で．いまの感じで答えていい．'),
        radio('説明できそうか', R.CONF, v, (x) => act('confidence', { value: x }), { 0: '0％', 25: '25％', 50: '50％', 75: '75％', 100: '100％', hold: '保留' }),
        h('div.foot', {}, h('button.btn.primary', { 'data-k': 'next', disabled: v === null, onclick: () => act('go', { scene: 's09n' }) }, '決めた'))) };
    },
    night() {
      const s = A.state;
      const memo = () => D.openLayer((l) => { let t = s.night.memo; return h('div.confirm.wide', {}, h('h3', {}, '自分で一行メモ'), area('memo', A.state.night.memo, (v) => { t = v; act('memo', { text: v }, { quiet: true }); }, '今日のこと，明日話すこと．何でも', '夜のメモ'), h('p.small', {}, '書かなくてもかまいません．書いた内容はこの端末の中だけに残ります．'), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, 'ノートを閉じる'))); }, { cls: 'center', label: 'メモ' });
      return { kind: 'hub', caption: '寝るまで，あと少し．', el: h('nav.places', { 'aria-label': '夜の過ごし方' }, opt('memo', '自分で一行メモ', '', memo), opt('quiz', 'AIに質問してもらう', '', quizLayer), opt('diary', '日記を見る', '', diaryLayer), opt('sleep', '休む', '翌朝へ', () => act('go', { scene: 's10' }))) };
    },
    newtask() {
      const s = A.state, m = s.morning, a = keep.drafts.nt || (keep.drafts.nt = {}), T = M.newTask;
      const form = (first) => h('div', {}, Object.keys(T.items).map((k) => h('div.field', {}, h('b', {}, T.items[k].label), radio(T.items[k].label, T.items[k].options, a[k], (v) => { a[k] = v; A.render(); }))),
        h('div.foot', {}, h('button.btn.primary', { 'data-k': 'ans', disabled: !Object.keys(T.items).every((k) => a[k]), onclick: () => { const x = Object.assign({}, a); keep.drafts.nt = {}; keep.redo = false; act('newTask', { answers: x }); } }, first ? 'この内容で答える' : '見直した内容で答える')));
      const left = h('div.docs', { 'data-scroll': 'ntdocs' }, T.docs.map((d) => P.docCard(d)));
      let right;
      if (!m.new1) right = [h('p', {}, '三つの連絡から，体験に来る人へ伝える内容を選ぶ．'), form(true)];
      else {
        right = [gradeView('最初の答え', R.grade(T, m.new1))];
        if (m.new2) right.push(gradeView('見直した答え', R.grade(T, m.new2)));
        else if (keep.redo) right.push(h('p', {}, '最初の答えは残したまま，もう一度選べます．'), form(false));
        else if (Object.values(R.grade(T, m.new1)).some((g) => !g.ok)) right.push(h('button.btn', { 'data-k': 'redo', onclick: () => { keep.redo = true; A.render(); } }, 'もう一度選んでみる'));
        right.push(h('div.beside', {}, h('b', {}, '昨夜の見積りと並べてみる'), h('p', {}, '「説明できそう？」：' + confText(s)), h('p', {}, 'ミオへの説明（最初）：' + M.reasons[m.reason1]),
          h('p.small', {}, '問題は四つだけです．ここから何かが得意，苦手とは決められません．')),
        h('div', {}, h('p.small', {}, 'この問題で，外部のAIを使った？（答えても答えなくてもよい）'), radio('外部AIの利用', ['used', 'unused', 'untold'], m.aiUse, (v) => act('aiUse', { id: v }), A.record.AIUSE)),
        h('div.foot', {}, h('button.btn.primary', { 'data-k': 'next', onclick: () => act('go', { scene: 's11' }) }, 'つづける')));
      }
      return { kind: 'sheet', el: h('section.split', {}, head('新聞部の体験，どう伝える？'), h('div.cols', {}, left, h('div.pane', { 'data-scroll': 'ntpane' }, right))) };
    },
    last() {
      if (keep.lastText === null) keep.lastText = A.state.last.text;
      const end = (held) => { act('last', { text: keep.lastText, held }, { quiet: true }); act('done', {}, { quiet: true }); keep.lastText = null; act('go', { scene: 's12', log: ['>' + (held ? '保留にする' : 'レンに答える')] }); };
      return { kind: 'sheet', el: h('section.narrow', {}, head('俺らが勉強するのって，何のため？', '正解は用意していません．'), area('last', keep.lastText, (v) => { keep.lastText = v; document.querySelector('[data-k=say]').disabled = !v.trim(); }, 'いまの考えを書いてみる', 'レンへの答え'),
        h('div.foot', {}, h('button.btn', { 'data-k': 'hold', onclick: () => end(true) }, 'まだ答えを出さない'), h('button.btn.primary', { 'data-k': 'say', disabled: !keep.lastText.trim(), onclick: () => end(false) }, 'レンに答える'))) };
    },
    end() {
      const s = A.state;
      return { kind: 'sheet', el: h('section.endview', {}, h('p.next', {}, '5月へつづく（準備中）'), diary(s),
        h('div.foot.wrap', {}, h('button.btn.primary', { 'data-k': 'again', onclick: () => A.restart('start') }, '別の放課後を試す'), s.checkpoints.beforeSend ? h('button.btn', { 'data-k': 'before', onclick: () => A.restart('beforeSend') }, '最初の送信の直前に戻る') : null,
          h('button.btn', { 'data-k': 'album', onclick: albumLayer }, '写真を見る'), h('button.btn', { 'data-k': 'rec', onclick: A.recordLayer }, '記録を見る・書き出す'),
          s.mode === 'lesson' ? h('button.btn', { 'data-k': 'toexit', onclick: () => act('go', { scene: 'lessonExit' }) }, '退出課題へ') : null, h('button.btn', { 'data-k': 'title', onclick: A.toTitle }, 'タイトルへ'))) };
    },
    exit() {
      const s = A.state, T = M.exitTask, x = s.exit, a = keep.drafts.ex || (keep.drafts.ex = {});
      const form = () => h('div', {}, Object.keys(T.items).map((k) => h('div.field', {}, h('b', {}, T.items[k].label), radio(T.items[k].label, T.items[k].options, a[k], (v) => { a[k] = v; A.render(); }))),
        h('button.btn.primary', { 'data-k': 'ans', disabled: !Object.keys(T.items).every((k) => a[k]), onclick: () => { const v = Object.assign({}, a); keep.drafts.ex = {}; keep.redoX = false; act('exit', { answers: v }); } }, 'この判断で答える'));
      const right = [];
      if (!x.first) right.push(h('p', {}, 'AIの案を，どこまで採用する？'), form());
      else {
        right.push(gradeView('最初の判断', R.grade(T, x.first)));
        if (x.second) right.push(gradeView('見直した判断', R.grade(T, x.second))); else if (keep.redoX) right.push(form()); else if (Object.values(R.grade(T, x.first)).some((g) => !g.ok)) right.push(h('button.btn', { 'data-k': 'redo', onclick: () => { keep.redoX = true; A.render(); } }, 'もう一度選んでみる'));
      }
      right.push(h('div.field', {}, h('b', {}, '送る前に，何を，だれに確かめる？'), area('excheck', x.check, (v) => act('exitCheck', { text: v }, { quiet: true }), '書かなくても先に進めます', '確かめること')));
      right.push(h('div.foot.wrap', {}, h('button.btn', { 'data-k': 'rec', onclick: A.recordLayer }, '記録を見る・書き出す'), h('button.btn', { 'data-k': 'title', onclick: A.toTitle }, 'タイトルへ')));
      return { kind: 'sheet', el: h('section.split', {}, head('退出課題', '作品の募集に応募する．AIに案を頼んだら「木曜までに800字」と返ってきた．'), h('div.cols', {}, h('div.docs', { 'data-scroll': 'exdocs' }, T.docs.map((d) => P.docCard(d))), h('div.pane', { 'data-scroll': 'expane' }, right))) };
    },
  };
  const confText = (s) => (s.night.confidence === null ? '未回答' : s.night.confidence === 'hold' ? '保留' : s.night.confidence + '％');
  const gradeView = (title, g) => h('div.grade', {}, h('h3', {}, title), Object.values(g).map((x) => h('div.gitem', {}, h('p', {}, h('b', {}, x.label + '：' + x.chosen), h('span.mark', {}, x.ok ? '資料と合っている' : '資料では「' + x.answer + '」')), h('p.quote', {}, x.from + '「' + x.quote + '」'), x.note ? h('p.small', {}, x.note) : null)));
  const history = (s) => h('ol.history', {}, [['最初の案内', s.first], ['訂正', s.fix]].filter((x) => x[1]).map(([t, m]) => h('li', {}, h('small', {}, t + '　' + R.clock(m.sentAt) + (m.sentAt <= R.DEADLINE ? '' : '（締切後）')), h('p', {}, m.text))));

  /* 参照資料と送信文を並べて見比べる */
  function composer(isFix) {
    const s = A.state, d = s.draft, text = R.sentence(d), ev = s.evidence;
    const src = Object.values(M.docs).map((doc) => s.opened[doc.id] ? P.docCard(doc) : h('button.doc.closed', { 'data-k': 'op' + doc.id, onclick: () => act('open', { id: doc.id }) }, h('b', {}, doc.id), ' ' + doc.from, h('time', {}, doc.stamp), h('span.dot', {}, 'まだ開いていない．押して読む')));
    const same = isFix && R.sameText(d, s.first.fields), e = R.estimate(s, isFix ? 'fix' : 'send');
    const right = [
      isFix ? history(s) : null,
      Object.keys(M.fields).map((k) => h('div.field', {}, h('b', {}, M.fields[k].label), radio(M.fields[k].label, M.fields[k].options, d[k], (v) => act('draft', { key: k, value: v })))),
      h('div.field.ev', {}, h('b', {}, '根拠の資料'), h('div', {}, h('p.small', {}, 'いくつ選んでもよい．選ばずに送ることもできる．'), h('div.picks.inline', {}, Object.values(M.docs).map((x) => check('ev' + x.id, x.id + '｜' + x.from, ev[x.id], (v) => act('evidence', { id: x.id, on: v })))),
        ev.C ? h('div.ccheck', {}, h('p', {}, 'Cの話は，どの情報と照らし合わせた？'), radio('Cの照合先', ['A', 'B', 'none'], s.cCheck, (v) => act('cCheck', { id: v }), { A: 'Aと', B: 'Bと', none: 'まだ照らしていない' })) : null)),
    ];
    return { kind: 'sheet', el: h('section.split.compose', {}, head(isFix ? '訂正を書く' : '案内を仕上げる', isFix ? '最初の案内は残る．訂正を送れるのは1回だけ．' : '資料と見比べて，四つの欄を決める．直すのに時間はかからない．'),
      h('div.cols', {}, h('div.docs', { 'data-scroll': 'docs' }, src, phoneBtn('ai')), h('div.pane', { 'data-scroll': 'pane' }, right)),
      h('div.preview', {}, h('div.previewtext', { 'aria-live': 'polite' }, h('small', {}, '送る文'), h('p', {}, text || '（まだ決めていない欄：' + R.FIELD_KEYS.filter((k) => !d[k]).map((k) => M.fields[k].label).join('，') + '）')),
        h('div.row', {}, h('button.btn', { 'data-k': 'back', onclick: () => act('go', { scene: isFix ? 's07r' : 's05' }) }, isFix ? 'やめて戻る' : '廊下に戻る'),
          h('button.btn.primary', { 'data-k': 'send', disabled: !text || same, onclick: () => timed(isFix ? 'fix' : 'send', null, () => act(isFix ? 'fix' : 'send', { log: ['>' + text] })) }, same ? '最初の案内と同じ文です' : (isFix ? '訂正を送る' : '送信する') + '（5分，' + R.clock(e.to) + '）')))) };
  }

  /* ---------- 夜の練習，日記，アルバム ---------- */
  function quizLayer() {
    let i = 0;
    D.openLayer((l) => {
      const s = A.state, q = S.quiz[i], done = s.night.quiz[q.id], txt = (keep.drafts.quiz = keep.drafts.quiz || {});
      const solo = s.mode === 'lesson' && s.practice === 'solo' && i === 0;
      return h('div.confirm.wide', {}, h('p.small', {}, '作中AIとの説明練習　' + (i + 1) + '／' + S.quiz.length + '　教材用の固定の質問'), h('h3', {}, q.q),
        area('q' + q.id, done ? done.text : txt[q.id] || '', (v) => { txt[q.id] = v; }, '声に出すだけ，頭の中だけでもよい', '自分の説明'),
        done ? h('div.reply', { role: 'status' }, h('p.small', {}, '資料' + q.doc + 'のこの部分と比べてみてください．'), h('p.doctext', {}, '「' + q.quote + '」'), q.extra ? h('p.small', {}, q.extra) : null) : h('p.small', {}, '説明するまで，手がかりは出しません．'),
        solo ? h('p.hint', {}, '学校指定のAIで練習するときの例：「' + M.practice.night + '」') : null,
        h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, 'ここまでにする'),
          done ? (i < S.quiz.length - 1 ? h('button.btn.primary', { 'data-k': 'qn', onclick: () => { i++; l.refresh(); } }, '次の質問') : h('button.btn.primary', { 'data-k': 'qn', onclick: () => l.close() }, '練習を終える'))
            : h('button.btn.primary', { 'data-k': 'qn', onclick: () => { act('quiz', { id: q.id, text: txt[q.id] || '' }, { quiet: true }); l.refresh(); } }, '説明してみた')));
    }, { cls: 'center', label: '説明の練習' });
  }
  function diary(s) {
    const o = R.outcome(s), L = [];
    if (s.invite) L.push('ヒナに「' + R.INVITE_LABEL[s.invite] + '」と返した．');
    if (s.route) L.push({ gen: '案内は，AIの下書きから作った．', frame: '案内は，AIに必要なことを聞いてから作った．', self: '案内は，自分で書いた．' }[s.route]);
    s.visits.forEach((v) => L.push({ hallway: '廊下で，古いポスターを撮った．', library: '図書室で，ミオにしおりをもらった．', gym: '体育館で，レンの初サーブを見た．' }[v.id]));
    if (s.first) L.push(R.clock(s.first.sentAt) + '　案内を送った．「' + s.first.text + '」');
    if (s.fix) L.push(R.clock(s.fix.sentAt) + '　訂正を送った．「' + s.fix.text + '」');
    if (o && s.arrivedAt !== null) L.push(R.clock(s.arrivedAt) + '　中庭に着いた．');
    return h('div.book', {}, h('div.page.left', {}, s.photo ? [h('div.taped', {}, P.photo(s.photo)), h('p.caption', {}, P.PHOTOS[s.photo].title)] : null, s.visits.some((v) => v.id === 'library') ? h('div.shiori', {}, P.photo('shiori')) : null),
      h('div.page.right', {}, h('h3', {}, '4月12日　放課後'), h('ul', {}, L.map((t) => h('li', {}, t))), s.night.memo ? h('p.memo', {}, s.night.memo) : null, h('p.theme', {}, 'AIにどこまで任せる？')));
  }
  function diaryLayer() { D.openLayer((l) => h('div.bookwrap', {}, diary(A.state), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '日記を閉じる'))), { cls: 'center', label: '日記' }); }
  function albumLayer() {
    const got = A.store.album(A.state ? A.state.mode : 'main');
    D.openLayer((l) => h('div.confirm.wide', {}, h('h3', {}, '写真'), h('div.album', {}, ['senpai', 'group', 'shooter', 'window', 'gym', 'shiori'].map((id) => got.includes(id) ? h('div', {}, P.photo(id), h('p.caption', {}, P.PHOTOS[id].title)) : h('div', {}, h('div.photo.blank', {}, 'まだ見ていない一枚')))), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '閉じる'))), { cls: 'center', label: '写真' });
  }
  A.screens = { screens, opt, radio, check, area, head, openPhone, albumLayer, diaryLayer };
})(globalThis);
