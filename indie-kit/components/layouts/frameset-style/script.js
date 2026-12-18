(() => {
  'use strict';
  const KEY = 'ik:frameset-style';

  document.querySelectorAll('.ik-frameset-style').forEach((root) => {
    const links = [...root.querySelectorAll('[data-ik-open]')];
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const address = root.querySelector('[data-ik-address]');
    const scroller = root.querySelector('.ik-frameset-style__scroll');
    const split = root.querySelector('.ik-frameset-style__split');

    // Opening a link swaps the content pane, like a frame target did.
    const open = (name) => {
      pages.forEach((p) => { p.hidden = p.dataset.ikPage !== name; });
      links.forEach((a) => {
        if (a.dataset.ikOpen === name) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      if (address) address.textContent = `pages/${name}.htm`;
      if (scroller) scroller.scrollTop = 0;
    };
    links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(a.dataset.ikOpen); }));

    // Draggable, keyboard-resizable divider.
    if (!split) return;
    const MIN = 120;
    const maxWidth = () => Math.max(MIN, root.clientWidth - 200);
    let width = parseInt(root.dataset.ikSplit, 10) || 190;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) width = saved;
    } catch (err) { /* storage unavailable */ }

    const apply = (w, save) => {
      width = Math.min(maxWidth(), Math.max(MIN, Math.round(w)));
      root.style.setProperty('--ik-nav-width', `${width}px`);
      split.setAttribute('aria-valuenow', String(width));
      if (save) { try { localStorage.setItem(KEY, String(width)); } catch (err) { /* ignore */ } }
    };
    split.setAttribute('aria-valuemin', String(MIN));
    apply(width, false);

    split.addEventListener('pointerdown', (e) => {
      split.setPointerCapture(e.pointerId);
      split.classList.add('ik-frameset-style__split--drag');
      const left = root.getBoundingClientRect().left;
      const move = (ev) => apply(ev.clientX - left, false);
      const up = () => {
        split.classList.remove('ik-frameset-style__split--drag');
        split.removeEventListener('pointermove', move);
        split.removeEventListener('pointerup', up);
        split.removeEventListener('pointercancel', up);
        apply(width, true);
      };
      split.addEventListener('pointermove', move);
      split.addEventListener('pointerup', up);
      split.addEventListener('pointercancel', up);
    });
    split.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { apply(width - 16, true); e.preventDefault(); }
      if (e.key === 'ArrowRight') { apply(width + 16, true); e.preventDefault(); }
    });
  });
})();
