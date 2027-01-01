/* 台本：4月12日の放課後から翌朝まで．
   lines の w は話し手，t は本文，ex は表情，when は rules.facts の事実名（! で否定，配列はすべて満たす），
   card は手元に見せる物，msg は画面のスマホに届く連絡，bg と cast は途中で場面を変えるとき */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  (root.AIDays = root.AIDays || {}).script = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const NAMES = { ren: 'レン', mio: 'ミオ', hina: 'ヒナ', mori: '森先生', advisor: '放送部顧問', reader: '案内を読んだ人', staff: '放送部の先輩' };
  const c = (id, pos, ex) => ({ id, pos, ex: ex || 'normal' });

  const nodes = {
    /* 01 一度だけ光る窓 */
    s01: {
      title: '一度だけ光る窓', bg: 'slope', cast: [],
      lines: [
        { msg: true, w: 'hina', card: 'photo:senpai', t: '去年の先輩の写真．旧校舎の窓，今の時期だけこうなるんだって' },
        { msg: true, w: 'hina', card: 'photo:senpai', t: '今日の五時，ここで撮ろうよ' },
      ],
      then: { choices: 'invite', prompt: 'ヒナに返事をする' },
    },
    s01b: {
      bg: 'slope', cast: [],
      lines: [
        { msg: true, w: 'hina', when: 'promise', t: 'やった．約束ね' },
        { msg: true, w: 'hina', when: 'maybe', t: 'うん．来られたら，手ふって' },
        { msg: true, w: 'hina', when: 'ahead', t: 'わかった．気が変わったら，いつでも来て' },
        { msg: true, w: 'hina', t: '今日の光，たぶん五分ももたないよ' },
        { bg: 'classroom', cast: [], t: '教室に戻ると，窓ぎわの席に，まだ二人残っていた．' },
      ],
      then: { go: 's02' },
    },
    /* 02 引き受けたのは一通だけ */
    s02: {
      title: '引き受けたのは一通だけ', bg: 'classroom', cast: [c('mio', 'right')],
      lines: [
        { w: 'mio', t: 'ねえ，今日の宿題ってAI使っていいのかな？' },
        { t: '机の上のプリントを，三人でのぞきこむ．', card: 'handout' },
        { w: 'mio', ex: 'smile', card: 'handout', t: '「下書きにAIを使ってよい」．書いてあった．でも，確認するのは自分たちなんだね' },
        { cast: [c('ren', 'left'), c('mio', 'right')], w: 'ren', t: '締切，16:55か．じゃ，送る方はさっさと済ませよう' },
        { cast: [c('ren', 'left', 'smile'), c('mio', 'right')], w: 'ren', t: '早く終わったら，五時の窓も間に合うじゃん' },
        { cast: [c('ren', 'left'), c('mio', 'right', 'worry')], w: 'mio', t: '一通だけなのに，日時も場所も持ち物も……．間違えたら，明日だれか迷うよね' },
      ],
      then: { go: 's03' },
    },
    /* 03 机の上の資料 */
    s03: { title: '机の上の資料', bg: 'desk', cast: [], lines: [{ t: '引き受けたのは，明日の放送部体験の案内を一通．机にはポスター，スマホには連絡が2件．' }], then: { screen: 'desk' } },
    /* 04 三つの作り方 */
    s04: { title: '三つの作り方', bg: 'desk', cast: [], lines: [], then: { screen: 'route' } },
    s04b: {
      bg: 'classroom', cast: [c('ren', 'left'), c('mio', 'right')],
      lines: [
        { when: 'routeGen', card: 'aidraft', t: '保存してあったポスターだけをもとに，AIの下書きが出てきた．' },
        { when: 'routeGen', w: 'ren', ex: 'smile', t: '5分で一文．これ，そのまま送れそうじゃない？' },
        { when: 'routeGen', w: 'mio', t: 'AIには，どの紙を渡したんだっけ' },
        { when: 'routeFrame', card: 'aiframe', t: 'AIから返ってきたのは，文章ではなく三つの問いだった．' },
        { when: 'routeFrame', w: 'mio', t: '「変更の連絡は来てる？」……．場所だけ，空けてあるね' },
        { when: 'routeSelf', t: 'だれに，何から伝えるか．15分かけて，順番を考えた．' },
        { when: 'routeSelf', w: 'mio', ex: 'smile', t: '自分で書くと，どこがあやふやか，わかるよね' },
        { w: 'ren', t: '俺，先に体育館のぞいてくる．バレー部の体験やってるんだ' },
      ],
      then: { go: 's05' },
    },
    /* 05 寄り道 */
    s05: { title: '寄り道', bg: 'corridor', cast: [], lines: [], then: { screen: 'corridor' } },
    v_hallway: {
      bg: 'corridor', cast: [c('hina', 'center')],
      lines: [
        { w: 'hina', t: 'ここ，まだ古いポスター貼ってあるんだ' },
        { w: 'hina', card: 'doc:A', t: '4月10日って書いてある．放送部の体験，明日だよね' },
        { t: '掲示を一枚，写真に撮った．紙はきれいなままで，古いかどうかは見た目ではわからない．' },
        { w: 'hina', ex: 'smile', t: 'こういうの，あとで見るとおもしろいんだよ．じゃ，中庭で場所とってるね' },
      ],
      then: { go: 's05' },
    },
    v_library: {
      bg: 'library', cast: [c('mio', 'center')],
      lines: [
        { w: 'mio', ex: 'smile', card: 'photo:shiori', t: 'これ，あげる．落ちてた桜で作ったの' },
        { w: 'mio', t: '新聞部，見学してきたんだ．同じ一文を，三回も直してた' },
        { w: 'mio', t: 'そういえば．明日，この前で待ち合わせの人がいるらしいよ' },
        { t: '図書室の前で，待ち合わせ．ポスターには，なんて書いてあっただろう．' },
        { w: 'mio', ex: 'worry', t: '「予定」と「決定」って，けっこう違わない？ わたし，そこで止まっちゃうんだよね' },
      ],
      then: { go: 's05' },
    },
    v_gym: {
      bg: 'gym', cast: [c('ren', 'center', 'smile')],
      lines: [
        { w: 'ren', ex: 'smile', t: 'お，来た．見てて．初サーブ' },
        { t: 'ボールは高く上がって，レンの手は空を切った．' },
        { w: 'ren', ex: 'worry', t: 'いまの，見なかったことにして' },
        { w: 'ren', ex: 'smile', card: 'photo:gym', t: '……撮ってた？ まあいいや．早く終わったら，もう一本打てるじゃん' },
        { w: 'ren', t: '今日は俺が夕飯の番だから，そんなに残れないけどさ．来月も体験あるって．一緒に来る？' },
      ],
      then: { go: 's05' },
    },
    /* 06 送信 */
    s06: { title: '送信', bg: 'desk', cast: [], lines: [], then: { screen: 'compose' } },
    /* 07 既読がつく */
    s07: {
      title: '既読がつく', bg: 'corridor', cast: [],
      lines: [
        { t: '送信．既読がひとつ，またひとつと増えていく．' },
        { msg: true, w: 'reader', t: '集合って，活動する部屋と同じですか？' },
      ],
      then: { screen: 'after' },
    },
    s07r: { bg: 'corridor', cast: [], lines: [], then: { screen: 'after' } },
    s07f: { bg: 'desk', cast: [], lines: [], then: { screen: 'fix' } },
    s07c: {
      bg: 'corridor', cast: [],
      lines: [{ t: '訂正を送った．最初の案内も，消さずに残っている．' }],
      then: { screen: 'after' },
    },
    /* 08 中庭 */
    s08: {
      title: '中庭', bg: 'courtyard_late', cast: [c('hina', 'center')],
      lines: [
        { when: 'early', w: 'hina', ex: 'smile', t: '早い！ じゃあ，光るまで一緒に待とう' },
        { when: 'early', cast: [c('ren', 'left'), c('hina', 'center'), c('mio', 'right')], t: 'レンとミオも来た．窓はまだ，ただの窓のまま．' },
        { when: '!early', cast: [c('ren', 'left', 'smile'), c('hina', 'center', 'smile'), c('mio', 'right')], w: 'ren', t: 'ぎりぎり！ 走ってくると思った' },
        { bg: 'courtyard_gold', clock: '17:00', cast: [c('ren', 'left'), c('hina', 'center', 'smile'), c('mio', 'right', 'smile')], w: 'hina', t: '今！ そこに立って！' },
      ],
      then: { choices: 'photo', prompt: '窓が光っているあいだに' },
    },
    s08b: {
      bg: 'courtyard_gold', cast: [c('ren', 'left', 'smile'), c('hina', 'center', 'smile'), c('mio', 'right', 'smile')],
      lines: [
        { when: 'photoGroup', card: 'photo:group', t: '腕をいっぱいに伸ばして，みんなで一枚．' },
        { when: 'photoGroup', w: 'hina', card: 'photo:group', t: 'いい顔．ピースが大きすぎるけど' },
        { when: 'photoShooter', card: 'photo:shooter', t: '三人と窓が，ちょうど収まるところまで下がって，シャッターを切った．' },
        { when: 'photoShooter', w: 'hina', card: 'photo:shooter', t: 'この距離，好き．撮った人が見てた景色なんだね' },
        { bg: 'courtyard_late', w: 'hina', ex: 'normal', t: '……終わっちゃった．ね，五分もたなかったでしょ' },
        { bg: 'courtyard_late', w: 'hina', ex: 'smile', t: '夏も，同じ窓で撮ろう' },
      ],
      then: { go: 's09' },
    },
    s08late: {
      title: '中庭', bg: 'courtyard_late', cast: [],
      lines: [
        { t: '中庭には，もうだれもいなかった．窓は，いつもの窓に戻っている．' },
        { msg: true, w: 'hina', card: 'photo:window', t: '撮れたよ．いちばんきれいだったとき' },
        { msg: true, w: 'hina', card: 'photo:window', t: '光は終わったけど，今度は夏のも撮ろう' },
      ],
      then: { go: 's09' },
    },
    /* 09 机の灯り */
    s09: {
      title: '19:30，机の灯り', bg: 'room', cast: [], clock: '19:30',
      lines: [
        { t: '夜．机の灯りをつけると，スマホに返事が届いていた．' },
        { msg: true, w: 'advisor', when: 'keptCorrect', t: '案内，そのまま部の掲示にも使っていい？' },
        { msg: true, w: 'advisor', when: 'repaired', t: '直してくれて助かった．最初のを見た人にも伝えとく' },
        { msg: true, w: 'advisor', when: 'unfixed', t: '最初の案内の方が合っていました．変えた理由，よかったら今度聞かせてください' },
        { msg: true, w: 'advisor', when: 'wrong', t: '正しい案内を転送します．4/13の16時，図書室前集合．持ち物は筆記用具です' },
        { msg: true, w: 'staff', when: 'overdue', t: '締めの放送に間に合わず，個別連絡になったよ．みんなには届いてるから大丈夫' },
        { msg: true, w: 'staff', when: 'fixOverdue', t: '訂正は締めの放送のあとだったから，個別に連絡しておいたよ' },
        { msg: true, w: 'advisor', when: 'roomSame', t: '活動する部屋は，まだどこにも書いていませんでした．聞いてくれた人には，こちらで確かめて返事をします' },
        { msg: true, w: 'advisor', when: 'roomUnknown', t: '部屋のこと，「わからない」と返してくれてありがとう．こちらで確かめて返事をします' },
      ],
      then: { screen: 'confidence' },
    },
    s09n: { bg: 'room', cast: [], clock: '19:30', lines: [], then: { screen: 'night' } },
    /* 10 翌朝 */
    s10: {
      title: '翌朝，別の部から', bg: 'classroom', cast: [c('mio', 'right')], clock: '翌朝', date: '4/13',
      lines: [
        { when: 'promisedLate', cast: [c('ren', 'center')], w: 'ren', t: '昨日，ちょっと待ったぞ' },
      ],
      then: { choices: 'renReply', when: 'promisedLate', prompt: 'レンに' },
    },
    s10a: {
      bg: 'classroom', cast: [c('mio', 'right')], clock: '翌朝', date: '4/13',
      lines: [
        { when: ['promisedLate', 'renSorry'], cast: [c('ren', 'center', 'smile')], w: 'ren', t: 'おう．連絡くれたら，もうちょい粘ったのに' },
        { when: ['promisedLate', 'renThanks'], cast: [c('ren', 'center', 'smile')], w: 'ren', t: 'ヒナがさ，最後まで入口の方見てたんだよ．次は四人な' },
        { when: 'saidLibrary', cast: [c('mio', 'right')], w: 'mio', t: '昨日の案内，いちばん新しいメッセージは体育館だったよね．どうして図書室前にしたの？' },
        { when: 'saidAV', cast: [c('mio', 'right')], w: 'mio', t: '昨日の案内，視聴覚室になってたよね．いちばん新しいメッセージは体育館で，先生の連絡は図書室前' },
        { when: 'saidAV', cast: [c('mio', 'right')], w: 'mio', t: 'どう決めたらいいんだろう' },
        { when: 'saidGym', cast: [c('mio', 'right')], w: 'mio', t: '昨日の案内，体育館になってたよね．いちばん新しいメッセージだったから？ どう決めたらいいんだろう' },
      ],
      then: { choices: 'reason1', prompt: 'いまの自分なら，どう説明する？' },
    },
    s10b: {
      bg: 'classroom', cast: [c('mio', 'right')], clock: '翌朝', date: '4/13',
      lines: [
        { when: 'reasonAdvisor', w: 'mio', ex: 'smile', card: 'docs', t: '変わったところだけ入れかえて，残りは元の紙．それなら，だれに聞かれても同じ答えになるね' },
        { when: 'reasonNewest', w: 'mio', card: 'docs', t: '新しい順だと，16:05の「体育館って聞いたけど」が一番だよ．でも，「別の部の話かも」って続いてる' },
        { when: 'reasonFriend', w: 'mio', card: 'docs', t: '友達も，「別の部の話かも」って自分で書いてるよ．言い切ってるのは，どれだろう' },
        { when: 'evAB', w: 'mio', card: 'docs', t: '根拠に，ポスターと先生の連絡の両方を選んでたよね．片方だけだと，どこが足りなくなる？' },
        { when: ['evABC', 'cFromB'], w: 'mio', card: 'docs', t: '体育館の話は，先生の連絡と照らし合わせたんだね．だから，外せたんだ' },
        { when: ['evABC', '!cFromB'], w: 'mio', card: 'docs', t: '体育館のメッセージも根拠に選んでたよね．あれは，どの連絡と照らし合わせた？' },
        { when: 'evA', w: 'mio', card: 'docs', t: '根拠はポスターだけだったよね．じゃあ，集合場所が変わってないかは，どの文でわかる？' },
        { when: 'evB', w: 'mio', card: 'docs', t: '根拠は先生の連絡だけだったよね．「変更はありません」の元の時刻は，どこに書いてあった？' },
        { when: 'evC', w: 'mio', card: 'docs', t: '根拠は友達のメッセージだけだったよね．部からの連絡と比べると，どう見える？' },
        { when: 'evAC', w: 'mio', card: 'docs', t: 'ポスターと友達の話，場所が食い違ってるよね．どっちかに決められる連絡は，あったかな' },
        { when: 'evBC', w: 'mio', card: 'docs', t: '先生の連絡と，友達の話．元の時刻と持ち物は，どの紙に書いてあった？' },
        { when: 'evNone', w: 'mio', card: 'docs', t: '根拠のところ，空けてあったよね．もし明日も聞かれたら，どの文を見せる？' },
      ],
      then: { choices: 'reason2', prompt: '資料を見たうえで，説明を選び直してもいい' },
    },
    s10c: {
      bg: 'classroom', cast: [], clock: '翌朝', date: '4/13',
      lines: [
        { w: 'mori', t: 'その話，聞かせてもらっていいかな．先生も，宿題の出し方を迷っているところなんだ' },
        { w: 'mori', t: 'ちょうど，新聞部からも一件来ている．今度は，どう読む？' },
      ],
      then: { screen: 'newtask' },
    },
    s11: {
      bg: 'classroom', cast: [c('ren', 'center')], clock: '翌朝', date: '4/13',
      lines: [
        { w: 'ren', t: '同じ連絡を読めばAIだって直せるよね' },
        { w: 'ren', ex: 'worry', t: 'じゃあ，俺らが勉強するのって何のため？' },
      ],
      then: { screen: 'last' },
    },
    s12: {
      bg: 'desk', cast: [], clock: '', date: '',
      lines: [
        { t: '窓の外で，桜がまた少し散った．答えは，まだ途中でいい．' },
        { cast: [c('mio', 'right', 'worry')], w: 'mio', t: '……ねえ，聞いた？ 試験中もAIを使っていいって，本当？' },
      ],
      then: { screen: 'end' },
    },
    lessonExit: { title: '退出課題', bg: 'desk', cast: [], clock: '', date: '', lines: [], then: { screen: 'exit' } },
  };

  const quiz = [
    { id: 'place', q: '集合場所は，どの資料の，どの言葉で決めましたか？', doc: 'B', quote: '明日の集合だけ，機材搬入のため図書室前に変更します' },
    { id: 'keep', q: '変わらなかったのは何ですか？ 元の情報は，どこに書いてありましたか？', doc: 'A', quote: '放課後16:00……筆記用具を持参', extra: '顧問の連絡には「開始時刻と持ち物に変更はありません」とあります．' },
    { id: 'unused', q: '「体育館」という話は，どう扱いましたか？ なぜですか？', doc: 'C', quote: '聞いたけど，別の部の話かも' },
  ];

  const choices = {
    invite: [['promise', '行く，待ってて'], ['maybe', '間に合ったら行く'], ['ahead', '今日は先に行ってて']],
    photo: [['group', 'みんなと写る'], ['shooter', '自分が撮る']],
    renReply: [['sorry', 'ごめん，次は連絡する'], ['thanks', '待ってくれてありがとう']],
    roomReply: [['same', '同じだと思う'], ['unknown', '資料には集合場所しかない．部屋は確認するね'], ['later', 'あとで返事をする']],
  };

  return { nodes, NAMES, quiz, choices };
});
