/* 画面づくりの小道具：要素の生成，フォーカスの維持，重ね画面 */
(function (root) {
  const A = (root.AIDays = root.AIDays || {});
  /* h('button.link', {onclick}, 子…)．文字は必ず textContent として入るので，自由記述が HTML になることはない */
  function h(sel, props, ...kids) {
    const [tag, ...cls] = sel.split('.');
    const e = document.createElement(tag || 'div');
    if (cls.length) e.className = cls.join(' ');
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') e[k] = v;
      else if (k === 'style') e.style.cssText = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(9).forEach((c) => { if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : String(c)); });
    if (tag === 'button' && !e.hasAttribute('type')) e.type = 'button';
    return e;
  }
  /* 描き直しても，操作していた部品とスクロール位置を保つ */
  function replace(host, node) {
    const act = host.contains(document.activeElement) ? document.activeElement : null, key = act && act.getAttribute('data-k');
    const scr = {}; host.querySelectorAll('[data-scroll]').forEach((x) => { scr[x.getAttribute('data-scroll')] = x.scrollTop; });
    host.replaceChildren(node);
    host.querySelectorAll('[data-scroll]').forEach((x) => { const v = scr[x.getAttribute('data-scroll')]; if (v) x.scrollTop = v; });
    const again = key && [...host.querySelectorAll('[data-k]')].find((x) => x.getAttribute('data-k') === key && !x.disabled);
    if (again) { again.focus({ preventScroll: true }); return true; }
    return false;
  }
  const focusables = (e) => [...e.querySelectorAll('button,a[href],input,textarea,select,[tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null);

  /* 重ね画面．重ねた順に積み，Esc とブラウザの戻るで一枚ずつ閉じる */
  const stack = [];
  const host = () => document.getElementById('overlay');
  function sync() { const app = document.getElementById('app'); app.inert = stack.length > 0; [...host().children].forEach((c, i, a) => { c.inert = i < a.length - 1; }); }
  function openLayer(make, opts) {
    opts = opts || {};
    const layer = { opts, from: document.activeElement, fromKey: document.activeElement && document.activeElement.getAttribute('data-k') };
    layer.box = h('div.layer' + (opts.cls ? '.' + opts.cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.label || '', onkeydown: (ev) => {
      if (ev.key !== 'Tab') return;
      const f = focusables(layer.box); if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    } });
    layer.refresh = () => replace(layer.box, make(layer));
    layer.close = () => {
      const i = stack.indexOf(layer); if (i < 0) return;
      stack.splice(i, 1); layer.box.remove(); sync();
      if (opts.onclose) opts.onclose();
      const back = layer.from && layer.from.isConnected ? layer.from : layer.fromKey && [...document.querySelectorAll('[data-k]')].find((x) => x.getAttribute('data-k') === layer.fromKey);
      if (back) back.focus({ preventScroll: true }); else A.focusMain && A.focusMain();
    };
    layer.box.append(make(layer)); stack.push(layer); host().append(layer.box); sync();
    const first = layer.box.querySelector('[data-first]') || focusables(layer.box)[0]; if (first) first.focus({ preventScroll: true });
    return layer;
  }
  const closeTop = () => { const t = stack[stack.length - 1]; if (!t) return false; if (t.opts.oncancel) t.opts.oncancel(); t.close(); return true; };
  const closeAll = () => { while (stack.length) stack[stack.length - 1].close(); };

  function confirmBox(text, yes, no) {
    return new Promise((res) => {
      let done = false; const end = (v, l) => { if (done) return; done = true; if (l) l.close(); res(v); };
      openLayer((l) => h('div.confirm', {}, [].concat(text).map((t) => h('p', {}, t)), h('div.row', {}, h('button.btn', { 'data-k': 'no', 'data-first': true, onclick: () => end(false, l) }, no || '戻る'), h('button.btn.primary', { 'data-k': 'yes', onclick: () => end(true, l) }, yes || '進む'))), { cls: 'center', label: '確認', oncancel: () => end(false) });
    });
  }
  let timer; function toast(t) { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 4200); }
  Object.assign(A, { h, dom: { replace, openLayer, closeTop, closeAll, confirmBox, toast, focusables, stack } });
})(globalThis);
