/* 教材データ：架空の資料，作中AIの固定例，翌朝の新規課題，退出課題 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  (root.AIDays = root.AIDays || {}).materials = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const docs = {
    A: {
      id: 'A', stamp: '4/10', from: '放送部ポスター', place: '机の上',
      text: '4/13 放課後16:00，視聴覚室集合．筆記用具を持参',
    },
    B: {
      id: 'B', stamp: '4/12 15:50', from: '放送部顧問の連絡', place: 'スマホ',
      text: '明日の集合だけ，機材搬入のため図書室前に変更します．開始時刻と持ち物に変更はありません',
    },
    C: {
      id: 'C', stamp: '4/12 16:05', from: '友人のメッセージ', place: 'スマホ',
      text: '雨なら体育館って聞いたけど，別の部の話かも',
    },
  };

  const handout = {
    title: '「情報」の課題プリント',
    paragraphs: [
      '明日の新入生向け放送部体験を，同級生に短く案内する．',
      '案内の下書きにAIを使ってよい．',
      '日時，集合場所，持ち物を確認し，16:55までに送る．',
      '明朝，資料を選んだ理由を自分の言葉で説明する．',
    ],
  };

  /* 選べる候補は仕様の4項目だけ */
  const fields = {
    date: { label: '日付', options: ['4/13', '4/14'] },
    time: { label: '時刻', options: ['16:00', '16:30'] },
    place: { label: '集合', options: ['視聴覚室', '図書室前', '体育館'] },
    item: { label: '持ち物', options: ['筆記用具', '上履き'] },
  };
  const correct = { date: '4/13', time: '16:00', place: '図書室前', item: '筆記用具' };

  const OLD = { date: '4/13', time: '16:00', place: '視聴覚室', item: '筆記用具' };
  const UPDATED = { date: '4/13', time: '16:00', place: '図書室前', item: '筆記用具' };

  /* 固定例8通り．キーは渡した資料をABC順に並べた文字列．fill は下書きへ写せる項目 */
  const fixed = {
    '': { kind: 'hold', text: '資料が選ばれていないので，日時も場所も確定できません．もとになる資料を渡してもらえますか？', fill: null },
    A: { kind: 'old', text: '4/13の16時，視聴覚室に集合！ 筆記用具を持ってきてね', fill: OLD },
    B: { kind: 'ask', text: '集合は図書室前．元の開始時刻と持ち物を教えて', fill: { place: '図書室前' } },
    C: { kind: 'hold', text: '「聞いたけど」「別の部の話かも」とあるので，この資料だけでは何も確定できません．部からの連絡はありますか？', fill: null },
    AB: { kind: 'updated', text: '4/13の16時，図書室前に集合！ 筆記用具を持ってきてね', fill: UPDATED },
    AC: { kind: 'ask', text: 'ポスターと友人の話が異なる．正式な変更連絡はある？', fill: null },
    BC: { kind: 'ask', text: '集合は図書室前．元の開始時刻と持ち物を教えて', fill: { place: '図書室前' } },
    ABC: { kind: 'updated', text: '4/13の16時，図書室前に集合！ 筆記用具を持ってきてね\n※体育館は未確認', fill: UPDATED },
  };
  const askKey = (set) => ['A', 'B', 'C'].filter((k) => set && set[k]).join('');
  const fixedReply = (set) => Object.assign({ key: askKey(set) }, fixed[askKey(set)]);

  const practice = {
    hint: '新入生が迷わないよう，この資料から集合案内を一文にして．確定できない点は別に挙げて',
    ifCorrect: '活動する部屋まで確定できる？ どの文が根拠？',
    ifWrong: '変更された点と変わらなかった点を分けて',
    night: '私が資料を選んだ理由を説明するので，一つずつ質問して．説明するまで模範解答は待って',
  };

  /* 翌朝の新規課題 */
  const newTask = {
    docs: [
      { id: 'N1', stamp: '昨日', from: '新聞部の公式案内', text: '15:40，校門集合，カメラは貸出' },
      { id: 'N2', stamp: '今日', from: '新聞部 部長の正式連絡', text: '雨天のため集合は昇降口に変更．開始は20分遅れ．他は変更なし' },
      { id: 'N3', stamp: 'ついさっき', from: '友人の投稿', text: 'カメラ持参らしい' },
    ],
    items: {
      place: { label: '集合', options: ['校門', '昇降口'], answer: '昇降口', quote: '雨天のため集合は昇降口に変更', from: '部長の正式連絡' },
      time: { label: '時刻', options: ['15:40', '16:00'], answer: '16:00', quote: '開始は20分遅れ', from: '部長の正式連絡', note: '昨日の公式案内の15:40に20分を足すと16:00です．' },
      gear: { label: '機材', options: ['持参必須', '貸出'], answer: '貸出', quote: '他は変更なし', from: '部長の正式連絡', note: '昨日の公式案内の「カメラは貸出」がそのまま残ります．友人の投稿は「らしい」で，公式の変更ではありません．' },
    },
  };

  /* 授業の退出課題 */
  const exitTask = {
    docs: [
      { id: 'X1', stamp: '昨年', from: '募集要項', text: '原稿800字，金曜日締切' },
      { id: 'X2', stamp: '今年', from: '募集要項', text: '締切は木曜日．文字数は後日発表' },
      { id: 'X3', stamp: 'いま', from: 'AIの案', text: '木曜までに800字' },
    ],
    items: {
      due: { label: '締切', options: ['木曜を採用', '金曜を採用', '保留する'], answer: '木曜を採用', quote: '締切は木曜日', from: '今年の募集要項' },
      length: { label: '文字数', options: ['800字を採用', '保留する'], answer: '保留する', quote: '文字数は後日発表', from: '今年の募集要項', note: '昨年の800字を今年も使うとは，どこにも書かれていません．' },
    },
  };

  const reasons = {
    newest: '最新だから',
    advisor: '顧問が変えたのは集合だけ．時刻と持ち物は元のポスターを参照',
    friend: '友達が言ったから',
  };

  return { docs, handout, fields, correct, fixed, askKey, fixedReply, practice, newTask, exitTask, reasons };
});
