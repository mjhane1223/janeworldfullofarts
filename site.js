/* site.js — maliliit na gamit na pinagsasaluhan ng Artwork, Shop at Lifestyle */
(() => {
  'use strict';

  /* Gumagawa ng elemento nang hindi gumagamit ng innerHTML (ligtas sa kahit anong text) */
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(k => {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else n.setAttribute(k, v === true ? '' : v);
      });
    }
    kids.flat().forEach(c => {
      if (c == null || c === false) return;
      n.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return n;
  }

  /* http/https lang ang papayagan sa mga external na link */
  function safeUrl(u) {
    if (!u) return '';
    try {
      const x = new URL(u, location.href);
      return /^https?:$/.test(x.protocol) ? x.href : '';
    } catch (e) { return ''; }
  }

  /* Pop-up na may close button, ESC, at hindi lumalabas sa focus */
  const Modal = (() => {
    let root, panel, body, closeBtn, last = null, keyHandler = null, onCloseCb = null, closing = null;

    function build() {
      root = el('div', { class: 'modal', hidden: true });
      const backdrop = el('div', { class: 'modal-backdrop' });
      panel = el('div', { class: 'modal-panel', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' });
      closeBtn = el('button', { class: 'modal-close', type: 'button', 'aria-label': 'Close', text: '\u00d7' });
      body = el('div', { class: 'modal-body' });
      panel.append(closeBtn, body);
      root.append(backdrop, panel);
      document.body.appendChild(root);
      backdrop.addEventListener('click', close);
      closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', e => {
        if (root.hidden) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); return; }
        if (e.key === 'Tab') {
          const f = Array.from(panel.querySelectorAll('a[href],button:not([disabled])'));
          if (!f.length) return;
          const first = f[0], end = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
          else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
        } else if (keyHandler) keyHandler(e);
      });
    }

    function open(content, o) {
      o = o || {};
      if (!root) build();
      clearTimeout(closing);
      if (root.hidden) last = document.activeElement;
      panel.className = 'modal-panel ' + (o.className || '');
      panel.setAttribute('aria-label', o.label || 'Dialog');
      body.replaceChildren(content);
      keyHandler = o.onKey || null;
      onCloseCb = o.onClose || null;
      root.hidden = false;
      document.body.classList.add('modal-lock');
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('open')));
      panel.scrollTop = 0;
      closeBtn.focus({ preventScroll: true });
    }

    function close() {
      if (!root || root.hidden) return;
      root.classList.remove('open');
      document.body.classList.remove('modal-lock');
      const cb = onCloseCb;
      onCloseCb = null;
      keyHandler = null;
      closing = setTimeout(() => {
        root.hidden = true;
        body.replaceChildren();
        if (last && last.focus) last.focus({ preventScroll: true });
        last = null;
      }, 320);
      if (cb) cb();
    }

    return { open, close };
  })();

  window.MJ = { el, safeUrl, Modal };
})();

