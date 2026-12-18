(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-page-curl-corner').forEach((root) => {
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const button = root.querySelector('.ik-page-curl-corner__curl');
    const count = root.querySelector('.ik-page-curl-corner__count');
    if (!pages.length || !button) return;
    let index = Math.max(0, pages.findIndex((p) => !p.hidden));
    let busy = false;

    const show = (n) => {
      index = (n + pages.length) % pages.length;
      pages.forEach((p, i) => { p.hidden = i !== index; });
      if (count) count.textContent = `page ${index + 1} of ${pages.length}`;
    };

    const finish = () => {
      show(index + 1);
      root.removeAttribute('data-ik-turning');
      busy = false;
    };

    button.addEventListener('click', () => {
      if (busy) return;
      if (reduced.matches) { show(index + 1); return; }
      busy = true;
      root.setAttribute('data-ik-turning', '');
      let done = false;
      const end = () => { if (!done) { done = true; finish(); } };
      root.addEventListener('transitionend', end, { once: true });
      setTimeout(end, 700); // safety net if the transition never reports
    });
  });
})();
