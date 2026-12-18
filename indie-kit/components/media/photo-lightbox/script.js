(() => {
  'use strict';
  const P = 'ik-photo-lightbox';

  document.querySelectorAll('.' + P).forEach((root) => {
    const thumbs = [...root.querySelectorAll('.' + P + '__thumb')];
    const box = root.querySelector('.' + P + '__box');
    const big = root.querySelector('.' + P + '__big');
    const cap = root.querySelector('.' + P + '__cap');
    const close = root.querySelector('.' + P + '__close');
    const prev = root.querySelector('.' + P + '__nav--prev');
    const next = root.querySelector('.' + P + '__nav--next');
    if (!box || !thumbs.length) return;

    let index = 0;
    let opener = null;

    const show = (i) => {
      index = (i + thumbs.length) % thumbs.length;
      const t = thumbs[index];
      big.textContent = '';
      big.appendChild(t.querySelector('svg').cloneNode(true));
      cap.textContent = (index + 1) + ' of ' + thumbs.length + ': ' + (t.dataset.caption || '');
    };

    const open = (i) => {
      opener = thumbs[i];
      show(i);
      box.hidden = false;
      close.focus();
    };

    const shut = () => {
      box.hidden = true;
      if (opener) opener.focus();
    };

    thumbs.forEach((t, i) => t.addEventListener('click', () => open(i)));
    close.addEventListener('click', shut);
    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    box.addEventListener('click', (e) => { if (e.target === box) shut(); });

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); shut(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); return; }
      if (e.key === 'Tab') {
        // keep focus inside the open viewer
        const stops = [close, prev, next];
        const at = stops.indexOf(document.activeElement);
        const to = e.shiftKey ? (at <= 0 ? stops.length - 1 : at - 1) : (at + 1) % stops.length;
        e.preventDefault();
        stops[to].focus();
      }
    });
  });
})();
