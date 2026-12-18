(() => {
  'use strict';
  const P = 'ik-carousel-coverflow';

  document.querySelectorAll('.' + P).forEach((root) => {
    const items = [...root.querySelectorAll('.' + P + '__item')];
    const stage = root.querySelector('.' + P + '__stage');
    const nameEl = root.querySelector('.' + P + '__name');
    const metaEl = root.querySelector('.' + P + '__meta');
    const countEl = root.querySelector('.' + P + '__bar-count');
    if (!items.length || !stage) return;

    let cur = 0;

    const render = () => {
      items.forEach((item, i) => {
        const d = i - cur;
        const sign = Math.sign(d);
        const far = Math.min(Math.abs(d), 4);
        // x is in cover widths: the centre cover stays put, the rest tuck close together
        item.style.setProperty('--ik-x', String(d * 0.34 + sign * 0.62));
        item.style.setProperty('--ik-rot', (-sign * 58) + 'deg');
        item.style.setProperty('--ik-z', (d === 0 ? 70 : -far * 40) + 'px');
        item.style.zIndex = String(100 - Math.abs(d));
        item.classList.toggle(P + '__item--on', d === 0);
        item.setAttribute('aria-hidden', String(d !== 0));
      });
      const it = items[cur];
      nameEl.textContent = it.dataset.title;
      metaEl.textContent = it.dataset.artist + ' \u00B7 ' + it.dataset.year;
      if (countEl) countEl.textContent = (cur + 1) + ' of ' + items.length;
    };

    const go = (i) => {
      cur = Math.max(0, Math.min(items.length - 1, i));
      render();
    };

    items.forEach((item, i) => item.addEventListener('click', () => go(i)));
    root.querySelector('.' + P + '__arrow--prev').addEventListener('click', () => go(cur - 1));
    root.querySelector('.' + P + '__arrow--next').addEventListener('click', () => go(cur + 1));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(items.length - 1); }
    });

    // swipe on touch screens
    let startX = null;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (startX !== null && Math.abs(e.clientX - startX) > 40) go(cur + (e.clientX < startX ? 1 : -1));
      startX = null;
    });

    go(Math.floor(items.length / 2));
  });
})();
