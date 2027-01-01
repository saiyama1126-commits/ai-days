/* はじめに：どんなゲームで，何をして，何を学ぶか．初回だけ自動で出し，タイトルとメニューから見返せる */
(function (root) {
  const A = root.AIDays, { h } = A, P = A.parts, D = A.dom;
  const img = (p, cls) => h('img' + (cls ? '.' + cls : ''), { src: P.asset(p), alt: '' });
  const pages = [
    { label: 'どんなゲーム？', title: 'AIとの付き合い方を，物語の中でためすゲーム', body: () => [
      h('div.introhero', { 'aria-hidden': 'true' }, img('bg/slope', 'bg'), ['ren_normal', 'mio_smile', 'hina_normal'].map((c) => img('chara/' + c, 'c'))),
      h('p', {}, 'あなたは，高校に入ったばかりの新入生．レン，ミオ，ヒナと，4月12日の放課後から翌朝までを過ごします．'),
      h('p', {}, '大事な案内を1通たのまれたあなた．', h('b', {}, 'AIに，どこまで任せますか？'))] },
    { label: '何をする？', title: '案内を送って，夕方の中庭へ', body: () => [
      h('ol.introflow', {}, [['bg/classroom', '資料を読む', 'ポスターやスマホの連絡から，手がかりを集める'], ['bg/corridor', '案内を作って送る', 'AIに頼むか，自分で書くかを選び，16:55までに送る'], ['bg/courtyard_gold', '中庭で写真を撮る', '17:00に窓が光る．寄り道すると，時間がすすむ']].map(([p, t, d]) => h('li', {}, img(p), h('b', {}, t), h('span', {}, d)))),
      h('p', {}, '操作は，押して選ぶだけ．迷ったら，', h('mark', {}, '山吹色のボタン'), 'と，画面の上の「いまやること」を見てください．')] },
    { label: '何を学ぶ？', title: 'AIの答えを，自分で確かめて使う', body: () => [
      h('ul.introlearn', {}, [['渡す', 'AIに，どの資料を渡すかを選ぶ'], ['比べる', 'AIの答えを，もとの資料と見比べる'], ['分ける', '確かなことと，まだ分からないことを分ける'], ['説明する', '決めた理由を，自分の言葉で伝える']].map(([t, d]) => h('li', {}, h('b', {}, t), h('span', {}, d)))),
      h('p', {}, '点数はつきません．まちがえても物語は続き，あとから別の選び方もためせます．'),
      h('p.small', {}, '作中のAIの返事は，あらかじめ用意した例です．本物のAIにはつながっていません．遊ぶ時間の目安は15〜20分です．')] },
  ];
  /* start があるときは，読み終えると物語が始まる */
  A.intro = (start) => {
    let at = 0;
    D.openLayer((l) => {
      const p = pages[at], last = at === pages.length - 1, go = (n) => { at = n; l.refresh(); const e = l.box.querySelector('.intro h3'); if (e) e.focus({ preventScroll: true }); l.box.scrollTop = 0; };
      const end = () => { l.close(); if (start) start(); };
      return h('div.confirm.intro', {}, h('ol.introtabs', {}, pages.map((x, i) => h('li', {}, h('button' + (i === at ? '.now' : ''), { 'data-k': 'intro' + i, 'aria-current': i === at ? 'step' : null, onclick: () => go(i) }, x.label)))),
        h('h3', { tabindex: '-1' }, p.title), h('div.introbody', {}, p.body()),
        h('div.row', {}, last ? null : h('button.btn', { 'data-k': 'introskip', onclick: end }, start ? '説明をとばして始める' : '閉じる'), at ? h('button.btn', { 'data-k': 'introback', onclick: () => go(at - 1) }, 'もどる') : null,
          h('button.btn.cta', { 'data-k': 'intronext', 'data-first': true, onclick: () => (last ? end() : go(at + 1)) }, last ? (start ? '物語をはじめる' : '閉じる') : 'つぎへ', last && !start ? null : h('span.go', { 'aria-hidden': 'true' }, '▶'))));
    }, { cls: 'center', label: 'このゲームについて' });
  };
})(globalThis);
