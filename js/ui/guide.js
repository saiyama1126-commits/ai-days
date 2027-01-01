/* 案内役：いまやること，進み具合，残り時間と，一手ずつ進む画面（机・作り方・寄り道・文づくり・返事） */
(function (root) {
  const A = root.AIDays, { h } = A, M = A.materials, R = A.rules, S = A.script, P = A.parts, D = A.dom, X = A.screens, keep = A.keep;
  const act = (...a) => A.dispatch(...a);
  const ALL = ['A', 'B', 'C'], unread = (s) => ALL.filter((k) => !s.opened[k]);

  /* ---------- 上端：いまやること ---------- */
  const STEPS = ['約束', '手がかり', '下書き', '寄り道', '送信', '中庭', '夜', '翌朝'];
  const stepOf = (id) => (/^s0[12]/.test(id) ? 0 : id === 's03' ? 1 : /^s04/.test(id) ? 2 : /^(s05|v_)/.test(id) ? 3 : /^s0[67]/.test(id) ? 4 : /^s08/.test(id) ? 5 : /^s09/.test(id) ? 6 : /^s1[01]/.test(id) ? 7 : -1);
  /* talk は台詞を読んでいるあいだ，turn は選ぶ番 */
  const GOALS = {
    s01: ['ヒナからの連絡を読もう', 'ヒナに返事をしよう'], s01b: ['ヒナからの連絡を読もう'], s02: ['ミオとレンの話を聞こう'],
    s03: ['体験会の案内を，1通送ろう', (s) => (unread(s).length ? '手がかりを読もう（' + (3 - unread(s).length) + '／3）' : '手がかりがそろった．下書きへ進もう')],
    s04: ['', '案内の作り方をえらぼう'], s04b: ['できた下書きを見てみよう'], s05: ['', (s) => (Object.keys(R.PLACE_LABEL).some((id) => R.canVisit(s, id)) ? '寄り道する？ それとも案内を仕上げる？' : '案内を仕上げよう')],
    v_hallway: ['ヒナと話そう'], v_library: ['ミオと話そう'], v_gym: ['レンのサーブを見よう'],
    s06: ['', '案内の文を完成させて，16:55までに送ろう'], s07: ['送った案内の反応を見よう', (s) => (s.roomReply ? '中庭へ向かおう' : '届いた質問に返事をしよう')], s07f: ['', '直したいところを押して，訂正を送ろう'], s07c: ['訂正が届いたか見てみよう'],
    s08: ['窓が光るのを待とう', '写真の撮り方をえらぼう'], s08b: ['撮れた写真を見よう'], s08late: ['ヒナからの連絡を見よう'],
    s09: ['届いた返事を読もう', '明日の自信をえらぼう'], s09n: ['', '好きなことをしたら，休んで翌朝へ'],
    s10: ['レンの話を聞こう', 'レンに返事をしよう'], s10a: ['ミオの質問を聞こう', '自分の理由をえらぼう'], s10b: ['資料をもう一度見よう', '理由を見直そう'], s10c: ['森先生の話を聞こう', (s) => (s.morning.new1 ? '答えと資料を見比べよう' : '三つの連絡から，正しい内容をえらぼう')], s11: ['レンの話を聞こう', 'レンに，自分の考えを返そう'],
  };
  GOALS.s07r = GOALS.s07; GOALS.s07c[1] = GOALS.s07[1];
  function goalBar(s, turn) {
    const g = GOALS[s.scene], at = stepOf(s.scene); if (!g || at < 0) return null;
    const v = g[turn ? 1 : 0] || g[0], text = typeof v === 'function' ? v(s) : v;
    return h('div.goal', {}, h('p.goaltext', { 'aria-live': 'polite' }, h('b', {}, 'いまやること'), h('span', {}, text)),
      h('ol.steps8', { 'aria-label': '進み具合　' + (at + 1) + '／' + STEPS.length + '　' + STEPS[at] }, STEPS.map((t, i) => h('li' + (i < at ? '.done' : i === at ? '.now' : ''), { 'aria-hidden': 'true' }, h('span', {}, t)))));
  }

  /* 放課後の残り時間．to を渡すと，選んだあとの位置も見せる */
  const FROM = R.START, TO = R.SUNSET + 20, pct = (m) => Math.max(0, Math.min(100, ((m - FROM) / (TO - FROM)) * 100));
  const timeline = (s) => h('div.timeline', { role: 'img', 'aria-label': 'いま' + R.clock(s.t) + '．送る締切は16:55，窓が光るのは17:00' },
    h('div.tl', {}, h('i.fill', { style: 'width:' + pct(s.t) + '%' }), h('i.next', { style: 'left:' + pct(s.t) + '%;width:0' }), h('i.mark.dl', { style: 'left:' + pct(R.DEADLINE) + '%' }), h('i.mark.sun', { style: 'left:' + pct(R.SUNSET) + '%' }), h('i.nowdot', { style: 'left:' + pct(s.t) + '%' })),
    h('div.tlabels', { 'aria-hidden': 'true' }, h('span.a', {}, 'いま ' + R.clock(s.t)), h('span.b', { style: 'right:' + (100 - pct(R.DEADLINE)) + '%' }, '16:55 送る締切'), h('span.c', { style: 'left:' + pct(R.SUNSET) + '%' }, '17:00 窓が光る')));
  const peek = (to) => { const f = () => { const e = document.querySelector('.timeline .next'); if (e) e.style.width = pct(to) - pct(A.state.t) + '%'; }, o = () => { const e = document.querySelector('.timeline .next'); if (e) e.style.width = '0'; }; return { onmouseenter: f, onfocus: f, onmouseleave: o, onblur: o }; };
  /* この行動のあと，まっすぐ送って中庭へ行ったらどうなるか */
  function verdict(to) {
    const sent = to + R.COST.send, there = sent + R.COST.travel;
    if (sent > R.DEADLINE) return h('span.verdict.v3', {}, '締切をすぎる');
    return there > R.SUNSET ? h('span.verdict.v2', {}, '締切に間に合う／窓の光には遅れる') : h('span.verdict.v1', {}, '締切にも，窓の光にも間に合う');
  }
  const friend = (who, ex, t) => h('div.friend', {}, P.icon(who), h('p', {}, h('b', {}, S.NAMES[who]), t));
  const arrow = () => h('span.go', { 'aria-hidden': 'true' }, '▶');

  /* ---------- 03 手がかりを読む ---------- */
  const VOICE = { A: ['mio', '日にち，時刻，場所，持ち物．全部のってるね．ほかに連絡は来てないかな？'], B: ['mio', 'ポスターと見比べてみて．変わったのは，どこ？ 変わらないのは？'], C: ['ren', '「聞いたけど」って言ってるな．これ，どのくらい確かな話？'] };
  function readClue(id) {
    act('open', { id }, { quiet: true }); A.render();
    const rest = unread(A.state), to = (fn) => (l) => () => { l.close(); fn(); };
    D.openLayer((l) => h('div.confirm.wide.clue', {}, h('p.small', {}, '手がかり　' + (3 - rest.length) + '／3'), P.docCard(M.docs[id]), friend(VOICE[id][0], '', VOICE[id][1]),
      h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '机に戻る'),
        A.state.scene !== 's03' ? null : rest.length ? h('button.btn.cta', { 'data-k': 'nextclue', 'data-first': true, onclick: to(() => readClue(rest[0]))(l) }, 'つぎの手がかりを読む', arrow())
          : h('button.btn.cta', { 'data-k': 'todraft', 'data-first': true, onclick: to(() => act('go', { scene: 's04' }))(l) }, '下書きをはじめる', arrow()))), { cls: 'center', label: '手がかり' });
  }
  const phoneBtn = X.phoneBtn;
  X.screens.desk = () => {
    const s = A.state, left = unread(s), next = left[0];
    const clue = (id, cls, kids) => h('button.' + cls + (s.opened[id] ? '.read' : '') + (next === id ? '.pulse' : ''), { 'data-k': 'clue' + id, onclick: () => readClue(id) }, kids, h('em.state', {}, s.opened[id] ? '読んだ ✓' : '押して読む'));
    return { kind: 'sheet', el: h('section.deskview', {},
      h('header.mission', {}, h('h2', { tabindex: '-1' }, '明日の放送部体験の案内を，同級生に1通送ろう'),
        h('ol', {}, h('li' + (left.length ? '.now' : '.done'), {}, '手がかりを読む'), h('li' + (left.length ? '' : '.now'), {}, '案内の文を作る'), h('li', {}, '16:55までに送る'), h('li.goalend', {}, '17:00　中庭で写真'))),
      h('div.deskitems', {}, clue('A', 'paper.poster', [h('small', {}, '4/10　放送部'), h('b', {}, '体験会'), h('span.kind', {}, '机のポスター')]),
        h('div.deskphone', { role: 'group', 'aria-label': 'スマホに届いた連絡' }, h('p', { 'aria-hidden': 'true' }, 'スマホの連絡'),
          ['B', 'C'].map((id) => clue(id, 'notice', [h('small', {}, M.docs[id].stamp), h('b', {}, M.docs[id].from)])))),
      h('div.foot', {}, h('button.btn', { 'data-k': 'print', onclick: () => D.openLayer((l) => h('div.confirm.wide', {}, P.handout(), h('div.row', {}, h('button.btn', { 'data-k': 'x', onclick: () => l.close() }, '机に戻る'))), { cls: 'center', label: 'プリント' }) }, '課題プリントを見る'), phoneBtn('ai'),
        h('button.btn' + (left.length ? '' : '.cta.pulse'), { 'data-k': 'start', onclick: () => act('go', { scene: 's04' }) }, left.length ? '読まずに下書きへ進む' : '下書きをはじめる', left.length ? null : arrow()))) };
  };

  /* ---------- 04 作り方 ---------- */
  const ROUTES = { gen: ['AIに書いてもらう', 'ポスターをAIに渡して，一文にしてもらう'], frame: ['AIに相談して書く', '「何を書けばいい？」とAIに聞いてから書く'], self: ['自分で書く', '白い紙から，自分で組み立てる'] };
  X.screens.route = () => ({ kind: 'sheet', el: h('section.wide3', {}, X.head('案内の下書きを，どう作る？', 'どれを選んでも，あとで自由に直せます．ちがうのは，かかる時間です．'),
    h('div.cards3.opts', {}, Object.entries(ROUTES).map(([id, [t, d]]) => { const e = R.estimate(A.state, 'route', id);
      return h('button.pick', Object.assign({ 'data-k': id, onclick: () => X.timed('route', id, () => act('route', { id, log: ['>' + t] })) }, peek(e.to)), h('span.min', {}, h('b', {}, e.min), '分'), h('strong', {}, t), h('span', {}, d), h('small', {}, R.clock(e.to) + 'に終わる')); })),
    h('div.foot', {}, h('button.btn', { 'data-k': 'back', onclick: () => act('go', { scene: 's03' }) }, '手がかりに戻る'))) });

  /* ---------- 05 寄り道 ---------- */
  const SPOT = { hallway: ['hina', 'ヒナが貼り紙を見ている'], library: ['mio', 'ミオが本を読んでいる'], gym: ['ren', 'レンがバレー部を体験中'] };
  X.screens.corridor = () => {
    const s = A.state, left = Object.keys(R.PLACE_LABEL).filter((id) => R.canVisit(s, id));
    return { kind: 'hub', caption: left.length ? '友達に会いに行くと，時間がすすむ．' : '寄り道はおしまい．案内を仕上げよう．', el: h('nav.spots.places', { 'aria-label': '行き先' },
      left.map((id) => { const e = R.estimate(s, 'visit', id); return h('button.spot', Object.assign({ 'data-k': id, onclick: () => X.timed('visit', id, () => act('visit', { id, log: ['>' + R.PLACE_LABEL[id]] })) }, peek(e.to)), P.icon(SPOT[id][0]), h('span.body', {}, h('b', {}, R.PLACE_LABEL[id], h('small', {}, '＋' + e.min + '分')), h('span', {}, SPOT[id][1]), verdict(e.to))); }),
      h('button.spot.finish', Object.assign({ 'data-k': 'finish', onclick: () => { keep.step = null; act('go', { scene: 's06' }); } }, peek(s.t + R.COST.send)), h('span.body', {}, h('b', {}, '案内を仕上げる'), h('span', {}, '文を完成させて送る'), verdict(s.t)), arrow())) };
  };

  /* ---------- 06 文づくり：一つずつ決めて，最後に送る ---------- */
  const ASK = { date: '体験会は，何日？', time: '何時に集まる？', place: 'どこに集まる？', item: '何を持ってきてもらう？' };
  const KEYS = R.FIELD_KEYS, EV = KEYS.length, SEND = EV + 1;
  const word = (k, v) => (k === 'time' && v ? v.replace(':00', '時').replace(':30', '時30分') : v);
  function goStep(n) { keep.step = n; A.render(); const e = document.querySelector('.ask'); if (e) e.focus({ preventScroll: true }); }
  const history = X.history;
  function composer(isFix) {
    const s = A.state, d = s.draft, ev = s.evidence, text = R.sentence(d), e = R.estimate(s, isFix ? 'fix' : 'send');
    if (keep.step === null || keep.step === undefined || keep.stepFor !== s.scene) { keep.stepFor = s.scene; keep.step = isFix ? SEND : 0; }
    const at = keep.step, same = isFix && R.sameText(d, s.first.fields);
    const slot = (k, i) => h('button.slot' + (d[k] ? '' : '.empty') + (at === i ? '.now' : ''), { 'data-k': 'slot' + k, 'aria-label': M.fields[k].label + '：' + (word(k, d[k]) || 'まだ決めていない') + '．押して決め直す', onclick: () => goStep(i) }, word(k, d[k]) || M.fields[k].label + '？');
    const sentence = h('div.slots', { role: 'group', 'aria-label': '送る文' }, slot('date', 0), 'の', slot('time', 1), 'に', slot('place', 2), '集合．', slot('item', 3), 'を持ってきてね');
    const names = KEYS.map((k) => M.fields[k].label).concat('根拠', isFix ? '訂正' : '送信');
    const trail = h('ol.trail', { 'aria-hidden': 'true' }, names.map((t, i) => h('li' + (i === at ? '.now' : i < at ? '.done' : ''), {}, t)));
    const ask = (t, sub) => [h('h3.ask', { tabindex: '-1' }, t), sub ? h('p.small', {}, sub) : null];
    const back = at > 0 && !isFix ? h('button.btn', { 'data-k': 'prev', onclick: () => goStep(at - 1) }, 'ひとつ前へ') : null;
    let body;
    if (at < EV) {
      const k = KEYS[at], ai = s.route === 'gen' && !isFix ? M.fixed.A.fill[k] : null;
      body = [ask(ASK[k], d[k] ? 'いまは「' + word(k, d[k]) + '」．資料と見比べて，合っているほうを押そう．' : '資料を見て，合っているものを押そう．'),
        h('div.answers.opts', {}, M.fields[k].options.map((o) => h('button.answer' + (d[k] === o ? '.on' : ''), { 'data-k': M.fields[k].label + o, 'aria-pressed': d[k] === o ? 'true' : 'false', onclick: () => { act('draft', { key: k, value: o }, { quiet: true }); goStep(isFix ? SEND : at + 1); } }, word(k, o), ai === o ? h('small', {}, 'AIの案') : null)))];
    } else if (at === EV) {
      body = [ask('どの資料を見て決めた？', 'いくつ選んでもOK．明日の朝，この理由を聞かれるよ．'),
        h('div.picks', {}, Object.values(M.docs).map((x) => X.check('ev' + x.id, x.id + '｜' + x.from, ev[x.id], (v) => act('evidence', { id: x.id, on: v })))),
        ev.C ? h('div.ccheck', {}, h('p', {}, 'Cの話は，どの情報と照らし合わせた？'), X.radio('Cの照合先', ['A', 'B', 'none'], s.cCheck, (v) => act('cCheck', { id: v }), { A: 'Aと', B: 'Bと', none: 'まだ照らしていない' })) : null,
        h('button.btn.cta', { 'data-k': 'evnext', onclick: () => goStep(SEND) }, ALL.some((x) => ev[x]) ? 'これで決まり' : '選ばずに進む', arrow())];
    } else {
      const miss = KEYS.findIndex((k) => !d[k]), rest = unread(s), why = ALL.filter((x) => ev[x]).join('，');
      body = [ask(isFix ? (same ? '直したいところを，上の文から押そう' : 'この内容に直す？') : 'この文で送る？', isFix ? '訂正を送れるのは1回だけ．最初の案内も記録に残ります．' : '変えたいところは，上の文を押すと直せます．'),
        isFix ? history(s) : null,
        h('div.whyrow', {}, h('span', {}, '根拠の資料：' + (why || 'えらんでいない')), h('button.link', { 'data-k': 'slotev', onclick: () => goStep(EV) }, '根拠を変える')),
        rest.length ? friend('mio', '', 'まだ読んでいない資料があるよ．送る前に見ておく？') : null,
        miss >= 0 ? h('button.btn.cta', { 'data-k': 'tomiss', onclick: () => goStep(miss) }, M.fields[KEYS[miss]].label + 'を決める', arrow())
          : h('button.btn.cta.big', { 'data-k': 'send', disabled: same, onclick: () => X.timed(isFix ? 'fix' : 'send', null, () => act(isFix ? 'fix' : 'send', { log: ['>' + text] })) }, same ? 'まだ何も変えていません' : h('span', {}, isFix ? '訂正を送る' : '案内を送る', h('small', {}, '5分かかる　' + R.clock(e.to) + 'に届く')), same ? null : arrow())];
    }
    const src = Object.values(M.docs).map((doc) => (s.opened[doc.id] ? P.docCard(doc) : h('button.doc.closed', { 'data-k': 'op' + doc.id, onclick: () => act('open', { id: doc.id }) }, h('b', {}, doc.id), ' ' + doc.from, h('time', {}, doc.stamp), h('span.dot', {}, 'まだ読んでいない．押して読む'))));
    return { kind: 'sheet', el: h('section.maker', {}, h('h2.sr', { tabindex: '-1' }, isFix ? '訂正を書く' : '案内を仕上げる'), trail, sentence,
      h('div.cols', {}, h('div.pane', {}, body, h('div.foot.left', {}, back, h('button.btn', { 'data-k': 'back', onclick: () => { keep.step = null; act('go', { scene: isFix ? 's07r' : 's05' }); } }, isFix ? '訂正をやめる' : '廊下に戻る'))),
        h('div.docs', {}, h('p.small', {}, '見比べる資料'), src, phoneBtn('ai')))) };
  }
  X.screens.compose = () => composer(false);
  X.screens.fix = () => composer(true);

  /* ---------- 07 質問に返事をして，中庭へ ---------- */
  X.screens.after = () => {
    const s = A.state, rl = S.choices.roomReply, e = R.estimate(s, 'travel'), okLight = e.to <= R.SUNSET;
    const chat = h('div.chat', {}, [s.first, s.fix].filter(Boolean).map((m, i) => h('div.mine', {}, h('small', {}, (i ? '訂正　' : '') + R.clock(m.sentAt) + (m.sentAt <= R.DEADLINE ? '　締切に間に合った' : '　締切後')), h('p', {}, m.text))),
      h('div.theirs', {}, P.icon('reader'), h('div', {}, h('small', {}, S.NAMES.reader), h('p', {}, '集合って，活動する部屋と同じですか？'))),
      s.roomReply ? h('div.mine', {}, h('p', {}, rl.find((x) => x[0] === s.roomReply)[1])) : null);
    const body = !s.roomReply ? [h('h3.ask', {}, 'なんて返事をする？'), h('div.answers.opts.col', {}, rl.map(([id, t]) => h('button.answer', { 'data-k': 'rr' + id, onclick: () => act('roomReply', { id, log: ['>' + t] }) }, t)))]
      : [h('h3.ask', {}, 'つぎは，どうする？'), h('button.btn.cta.big', Object.assign({ 'data-k': 'travel', onclick: () => X.timed('travel', null, () => act('travel', { log: ['>中庭へ向かう'] })) }, peek(e.to)), h('span', {}, '中庭へ向かう', h('small', {}, R.clock(e.to) + 'に着く　' + (okLight ? '窓の光に間に合う' : '窓の光には遅れる'))), arrow()),
        s.fix ? null : h('button.btn.big', { 'data-k': 'fix', onclick: () => { keep.step = null; act('go', { scene: 's07f' }); } }, h('span', {}, '送った案内を直す', h('small', {}, '訂正を送ると5分かかる．1回だけ')))];
    return { kind: 'sheet', el: h('section.narrow.aftersend', {}, h('h2.sr', { tabindex: '-1' }, s.fix ? '訂正を送った' : '案内を送った'), chat, h('div.answerbox', {}, body, h('button.link', { 'data-k': 'see', onclick: () => X.openPhone('msg') }, '資料をもう一度見る（時間はすすまない）'))) };
  };

  /* 時間の帯を出すのは，時刻が大事な放課後だけ */
  const showTime = (s, turn) => turn && s.arrivedAt === null && ['s03', 's04', 's05', 's06', 's07', 's07r', 's07f', 's07c'].includes(s.scene);
  A.guide = { goalBar, timeline, showTime, readClue, GOALS };
})(globalThis);
