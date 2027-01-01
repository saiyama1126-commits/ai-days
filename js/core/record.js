/* 記録の出力：人が読めるテキストとJSON．自由記述は初期値で除外する */
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const api = isNode ? factory(require('./rules.js'), require('../data/materials.js')) : factory(root.AIDays.rules, root.AIDays.materials);
  if (isNode) module.exports = api;
  (root.AIDays = root.AIDays || {}).record = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (R, M) {
  const PRACTICE = { fixed: '固定例', demo: '教員実演', solo: '個別実践' };
  const PHOTO = { group: 'みんなと写った一枚', shooter: '自分が撮った一枚', window: 'ヒナから届いた一枚' };
  const AIUSE = { used: '使った', unused: '使っていない', untold: '答えない' };
  const ev = (e) => { const k = M.askKey(e); return k ? k.split('') : []; };
  const message = (m) => m && { text: m.text, fields: m.fields, correct: R.checkText(m.fields).ok, evidence: ev(m.evidence), checkedC: m.cCheck, sentAt: R.clock(m.sentAt), onTime: m.sentAt <= R.DEADLINE };

  function build(s, opts) {
    const free = !!(opts && opts.includeFree), o = R.outcome(s);
    const g = (task, a) => { if (!a) return null; const r = R.grade(task, a); const x = {}; Object.keys(r).forEach((k) => { x[k] = { chosen: r[k].chosen, matchesSource: r[k].ok, source: r[k].from + '「' + r[k].quote + '」' }; }); return x; };
    const rec = {
      title: 'AI DAYS 4月編 プレイ記録', format: 1, mode: s.mode === 'lesson' ? '授業' : '本編',
      practice: PRACTICE[s.practice], practiceLog: s.practiceLog.map((p) => ({ mode: PRACTICE[p.mode], docs: p.docs, decision: p.decision, gameTime: R.clock(p.at) })),
      invite: s.invite ? R.INVITE_LABEL[s.invite] : null,
      route: s.route ? R.ROUTE_LABEL[s.route] : null,
      visits: s.visits.map((v) => ({ place: R.PLACE_LABEL[v.id], from: R.clock(v.from), to: R.clock(v.to) })),
      openedDocs: Object.keys(s.opened).filter((k) => s.opened[k]),
      firstMessage: message(s.first) || null, corrected: !!s.fix, correction: message(s.fix) || null,
      finalSentAt: o ? R.clock(o.finalSentAt) : null,
      arrivedAt: s.arrivedAt === null ? null : R.clock(s.arrivedAt), photo: PHOTO[s.photo] || null,
      firstConfidence: s.night.confidence === null ? null : s.night.confidence === 'hold' ? '保留' : s.night.confidence + '%',
      reasonFirst: M.reasons[s.morning.reason1] || null, reasonSecond: M.reasons[s.morning.reason2] || null,
      newTaskFirst: g(M.newTask, s.morning.new1), newTaskSecond: g(M.newTask, s.morning.new2),
      externalAiSelfReport: AIUSE[s.morning.aiUse] || '未回答',
      exitTaskFirst: g(M.exitTask, s.exit.first), exitTaskSecond: g(M.exitTask, s.exit.second),
      freeTextIncluded: free,
    };
    if (free) rec.freeText = { firstThought: s.firstThought, nightMemo: s.night.memo, nightExplanations: Object.values(s.night.quiz).map((q) => q.text).filter(Boolean), answerToRen: s.last.text, exitCheck: s.exit.check };
    return rec;
  }

  function toText(r) {
    const L = [], add = (k, v) => L.push(k + '：' + (v === null || v === undefined || v === '' ? '未回答' : v));
    L.push('■ ' + r.title); add('区分', r.mode); add('AIの実践方式', r.practice);
    r.practiceLog.forEach((p) => L.push('　' + p.gameTime + ' ' + p.mode + '／渡した資料 ' + (p.docs || 'なし') + '／判断 ' + (p.decision || '記録なし')));
    L.push('', '■ 放課後'); add('ヒナへの返事', r.invite); add('原案の作り方', r.route);
    add('寄り道', r.visits.length ? r.visits.map((v) => v.place + '（' + v.from + '〜' + v.to + '）').join('，') : 'なし');
    add('開いた資料', r.openedDocs.join('，') || 'なし');
    const msg = (name, m) => {
      add(name, m.text); add('　送った時刻', m.sentAt + (m.onTime ? '（16:55までに送信）' : '（16:55を過ぎて送信）'));
      add('　資料との一致', m.correct ? '4項目とも一致' : '一致しない項目あり'); add('　根拠に選んだ資料', m.evidence.join('，') || 'なし（未確認で送信）');
    };
    if (r.firstMessage) msg('最初の案内', r.firstMessage); else add('最初の案内', null);
    if (r.correction) msg('訂正した案内', r.correction); else add('訂正', 'なし');
    add('最終版の時刻', r.finalSentAt); add('中庭に着いた時刻', r.arrivedAt); add('写真', r.photo);
    L.push('', '■ 夜と翌朝'); add('説明できそうか（最初の見積り）', r.firstConfidence);
    add('資料を選んだ理由（最初）', r.reasonFirst); add('資料を選んだ理由（見直し後）', r.reasonSecond || '見直しなし');
    const task = (name, t) => { if (!t) return add(name, null); L.push(name); Object.values(t).forEach((x) => L.push('　' + x.chosen + '（' + (x.matchesSource ? '資料と一致' : '資料と不一致') + '）　根拠 ' + x.source)); };
    task('新聞部の問題（最初）', r.newTaskFirst); if (r.newTaskSecond) task('新聞部の問題（見直し後）', r.newTaskSecond);
    add('外部AIの利用（本人の申告）', r.externalAiSelfReport);
    if (r.exitTaskFirst) { L.push('', '■ 退出課題'); task('最初の判断', r.exitTaskFirst); if (r.exitTaskSecond) task('見直し後', r.exitTaskSecond); }
    if (r.freeText) {
      L.push('', '■ 自由に書いた文章'); add('最初の考え', r.freeText.firstThought); add('夜のメモ', r.freeText.nightMemo);
      r.freeText.nightExplanations.forEach((t) => add('夜の説明練習', t)); add('レンへの返事', r.freeText.answerToRen); add('退出課題で確かめること', r.freeText.exitCheck);
    } else L.push('', '※日記など自由に書いた文章は含めていません．');
    L.push('', '※少ない問題の結果なので，能力を示すものではありません．');
    return L.join('\n');
  }
  return { build, toText, PRACTICE, PHOTO, AIUSE };
});
