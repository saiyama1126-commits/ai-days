/* 場面をまたいで使う部品：背景と立ち絵，資料カード，スマホ，写真 */
(function (root) {
  const A = root.AIDays, { h } = A, M = A.materials, R = A.rules, S = A.script;
  const asset = (p) => (root.AIDAYS_ASSETS && root.AIDAYS_ASSETS[p]) || 'assets/' + p + '.webp';
  const PHOTOS = {
    senpai: { title: '去年の先輩の写真', alt: '夕日で金色に光る旧校舎の大きな窓' },
    group: { title: 'みんなと写った一枚', alt: '金色の窓の前で笑うレン，ミオ，ヒナ．手前にピースサインの手' },
    shooter: { title: '自分が撮った一枚', alt: '金色の窓を背に並んで笑う三人' },
    window: { title: 'ヒナから届いた一枚', alt: '金色の窓の下で，レンとミオが待っている' },
    gym: { title: '初サーブ', alt: '体育館で照れ笑いするレンと，宙に浮いたボール' },
    shiori: { title: 'ミオのしおり', alt: '桜の押し花のしおり' },
  };
  const photo = (id, cls) => h('figure.photo' + (cls ? '.' + cls : '') + (id === 'shiori' ? '.slim' : ''), {}, h('img', { src: asset('photo/' + id), alt: PHOTOS[id].alt }));
  const icon = (who) => (['ren', 'mio', 'hina'].includes(who) ? h('span.icon', { 'aria-hidden': 'true' }, h('img', { src: asset('chara/' + who + '_normal'), alt: '' })) : h('span.icon.letter', { 'aria-hidden': 'true' }, S.NAMES[who][0]));

  const docBody = (d) => [h('p.docfrom', {}, h('b', {}, d.id.length === 1 ? d.id : ''), h('span', {}, d.from), h('time', {}, d.stamp)), h('p.doctext', {}, d.text)];
  const docCard = (d, extra) => h('article.doc.doc' + d.id, {}, docBody(d), extra);
  const handout = () => h('article.doc.handout', {}, h('p.docfrom', {}, h('span', {}, M.handout.title)), h('ul', {}, M.handout.paragraphs.map((p) => h('li', {}, p))));

  /* line.card の見た目 */
  function card(spec) {
    if (spec.startsWith('photo:')) return photo(spec.slice(6));
    if (spec === 'handout') return handout();
    if (spec.startsWith('doc:')) return docCard(M.docs[spec.slice(4)]);
    if (spec === 'docs') return h('div.docs3', {}, Object.values(M.docs).map((d) => docCard(d)));
    if (spec === 'aidraft') return h('article.doc.ai', {}, h('p.docfrom', {}, h('span', {}, '作中AIの下書き'), h('time', {}, '教材用の例')), h('p.doctext', {}, M.fixed.A.text), h('p.small', {}, '入力した資料：A（4/10 放送部ポスター）'));
    if (spec === 'aiframe') return h('article.doc.ai', {}, h('p.docfrom', {}, h('span', {}, '作中AIの骨組み'), h('time', {}, '教材用の例')), h('ul', {}, ['いつ，どこ，何を持っていく？', '変更の連絡は来てる？'].map((t) => h('li', {}, t))), h('p.small', {}, '下書きの集合場所は空欄のままです．'));
    return null;
  }
  /* 場面のスマホ：届いた連絡を順に並べる */
  function phoneStage(list) {
    const last = list[list.length - 1];
    return h('div.phone', { 'aria-hidden': 'true' }, h('div.phonehead', {}, S.NAMES[last.w]), h('div.phonebody', {}, list.filter((x) => x.w === last.w).map((l, i, a) => [l.card && (!a[i - 1] || a[i - 1].card !== l.card) ? h('div.msg', {}, icon(l.w), photo(l.card.slice(6))) : null, h('div.msg', {}, icon(l.w), h('p', {}, l.t))])));
  }

  const clockText = (s, node) => {
    if (node && node.clock !== undefined) return [node.date === undefined ? '4/12' : node.date, node.clock];
    return ['4/12', R.clock(s.t)];
  };
  /* 背景と立ち絵．前の背景から静かに切り替える */
  let lastBg = null, bgEl = null;
  function stage(bg, cast, speaker, ex, inner, blur) {
    const host = h('div.stage.on-' + bg + (blur ? '.blur' : '') + ((cast || []).length > 1 ? '.n' + cast.length : '') + (inner && inner.classList.contains('docs3') ? '.hasdocs' : '') + (inner ? '.withcard' : ''), {});
    if (lastBg && lastBg !== bg) host.append(h('img.bg', { src: asset('bg/' + lastBg), alt: '' }));
    bgEl = h('img.bg' + (lastBg !== bg ? '.fadein' : ''), { src: asset('bg/' + bg), alt: '' });
    lastBg = bg; host.append(bgEl);
    (cast || []).forEach((c) => host.append(h('img.chara.' + c.pos + (speaker && speaker !== c.id && cast.length > 1 ? '.dim' : ''), { src: asset('chara/' + c.id + '_' + (speaker === c.id && ex ? ex : c.ex)), alt: '' })));
    if (inner) host.append(h('div.held' + ((cast || []).length ? '.aside' : ''), {}, inner));
    return host;
  }
  function preload() {
    if (root.AIDAYS_ASSETS) return;
    const all = ['bg/slope', 'bg/classroom', 'photo/senpai', 'chara/mio_normal', 'chara/ren_normal', 'bg/desk', 'bg/corridor', 'bg/courtyard_gold', 'bg/courtyard_late', 'chara/hina_normal', 'chara/ren_smile', 'chara/mio_smile', 'chara/hina_smile', 'bg/room', 'bg/library', 'bg/gym'];
    all.forEach((p) => { const i = new Image(); i.src = asset(p); });
  }
  A.parts = { asset, PHOTOS, photo, icon, docCard, handout, card, phoneStage, stage, clockText, preload };
})(globalThis);
