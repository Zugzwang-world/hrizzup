(() => {
  'use strict';
  const KEY = 'ik:peel-sticker-pack';
  const STEP = 8;

  document.querySelectorAll('.ik-peel-sticker-pack').forEach((root, idx) => {
    const stickers = [...root.querySelectorAll('.ik-peel-sticker-pack__sticker')];
    const reset = root.querySelector('.ik-peel-sticker-pack__reset');
    const pos = new Map();
    let top = 10;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY + ':' + idx) || '{}') || {}; } catch (err) { saved = {}; }

    const place = (el, x, y) => {
      el.style.setProperty('--ik-x', x + 'px');
      el.style.setProperty('--ik-y', y + 'px');
      pos.set(el, [x, y]);
    };
    const persist = () => {
      try {
        const out = {};
        stickers.forEach((el, i) => { const p = pos.get(el); if (p && (p[0] || p[1])) out[i] = p; });
        localStorage.setItem(KEY + ':' + idx, JSON.stringify(out));
      } catch (err) { /* storage unavailable */ }
    };

    stickers.forEach((el, i) => {
      const s = saved[i];
      place(el, s ? Number(s[0]) || 0 : 0, s ? Number(s[1]) || 0 : 0);
      let grab = null;
      el.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        const p = pos.get(el);
        grab = { x: ev.clientX - p[0], y: ev.clientY - p[1] };
        el.setPointerCapture(ev.pointerId);
        el.style.zIndex = String(++top);
        el.classList.add('is-lifted');
      });
      el.addEventListener('pointermove', (ev) => {
        if (!grab) return;
        place(el, Math.round(ev.clientX - grab.x), Math.round(ev.clientY - grab.y));
      });
      const drop = () => {
        if (!grab) return;
        grab = null;
        el.classList.remove('is-lifted');
        persist();
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
      el.addEventListener('keydown', (ev) => {
        const d = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[ev.key];
        if (!d) return;
        ev.preventDefault();
        const p = pos.get(el);
        place(el, p[0] + d[0], p[1] + d[1]);
        el.style.zIndex = String(++top);
        persist();
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        stickers.forEach((el) => place(el, 0, 0));
        persist();
      });
    }
  });
})();
