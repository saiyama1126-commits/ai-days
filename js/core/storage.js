/* 保存：本編と授業の領域を分け，壊れた記録と保存不能に備える */
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const api = factory(isNode ? require('./rules.js') : root.AIDays.rules);
  if (isNode) module.exports = api;
  (root.AIDays = root.AIDays || {}).storage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (R) {
  const P = 'aidays.v1.';

  /* local / session は Storage と同じ形．使えない環境では null を渡す */
  function open(local, session) {
    const memory = new Map();
    let broken = false; /* 一度でも保存に失敗したら true */
    const keepLesson = () => read(local, P + 'lesson.keep') === '1';
    const area = (mode) => (mode === 'lesson' && !keepLesson() ? session : local);

    function read(st, key) {
      if (memory.has(key)) return memory.get(key);
      try { return st ? st.getItem(key) : null; } catch (e) { return null; }
    }
    function write(st, key, val) {
      try {
        if (!st) throw new Error('no storage');
        st.setItem(key, val); memory.delete(key); return true;
      } catch (e) { memory.set(key, val); broken = true; return false; }
    }
    function erase(st, key) { memory.delete(key); try { if (st) st.removeItem(key); } catch (e) { /* 消せなくても続行 */ } }
    const parse = (raw) => { try { return JSON.parse(raw); } catch (e) { return undefined; } };
    const slot = (mode) => P + mode + '.slot';

    return {
      get failing() { return broken; },
      /* 状態は一回の書き込みで確定する．直前の版を予備に残す */
      save(s) {
        const st = area(s.mode), key = slot(s.mode), cur = read(st, key);
        if (cur) { const c = parse(cur); if (c && R.isValid(c) && c.rev !== s.rev) write(st, key + '.prev', cur); }
        return write(st, key, JSON.stringify(s));
      },
      /* status: none / ok / recovered（予備から復旧）/ broken（読めない） */
      load(mode) {
        const st = area(mode), key = slot(mode), raw = read(st, key), prev = read(st, key + '.prev');
        if (raw === null && prev === null) return { status: 'none', state: null };
        const s = raw === null ? undefined : parse(raw);
        if (s && R.isValid(s)) return { status: 'ok', state: s };
        if (raw !== null) write(st, key + '.broken', raw);
        const p = prev === null ? undefined : parse(prev);
        if (p && R.isValid(p)) return { status: 'recovered', state: p };
        return { status: 'broken', state: null };
      },
      clear(mode) { const st = area(mode); ['', '.prev', '.broken'].forEach((x) => erase(st, slot(mode) + x)); },
      album(mode) { const a = parse(read(area(mode), P + mode + '.album') || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; },
      addPhoto(mode, id) {
        const a = this.album(mode); if (a.includes(id)) return a;
        a.push(id); write(area(mode), P + mode + '.album', JSON.stringify(a)); return a;
      },
      clearAlbum(mode) { erase(area(mode), P + mode + '.album'); },
      readLines() { const a = parse(read(local, P + 'read') || '[]'); return new Set(Array.isArray(a) ? a : []); },
      saveReadLines(set) { write(local, P + 'read', JSON.stringify([...set])); },
      clearReadLines() { erase(local, P + 'read'); },
      settings() { const s = parse(read(local, P + 'settings') || '{}'); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; },
      saveSettings(s) { write(local, P + 'settings', JSON.stringify(s)); },
      keepLesson,
      setKeepLesson(on) {
        const from = area('lesson');
        const keys = [slot('lesson'), slot('lesson') + '.prev', P + 'lesson.album'];
        const vals = keys.map((k) => read(from, k));
        keys.forEach((k) => erase(from, k));
        if (on) write(local, P + 'lesson.keep', '1'); else erase(local, P + 'lesson.keep');
        const to = area('lesson');
        keys.forEach((k, i) => { if (vals[i] !== null) write(to, k, vals[i]); });
      },
      slotKey: slot,
    };
  }
  return { open };
});
