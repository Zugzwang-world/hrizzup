(() => {
  'use strict';
  document.querySelectorAll('.ik-review-log-year-pager').forEach((root) => {
    const buttons = Array.from(root.querySelectorAll('[data-ik-go]'));
    const entries = Array.from(root.querySelectorAll('.ik-review-log-year-pager__entry'));
    const foot = root.querySelector('[data-ik-foot]');

    function show(year) {
      let n = 0;
      entries.forEach((t) => { const on = t.dataset.year === year; t.hidden = !on; if (on) n += 1; });
      buttons.forEach((b) => b.setAttribute('aria-current', String(b.dataset.ikGo === year)));
      foot.textContent = n + ' game' + (n === 1 ? '' : 's') + ' logged in ' + year + '. Newer years on the left.';
      root.dataset.ikYear = year;
    }
    buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.ikGo)));
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (!e.target.matches('[data-ik-go]')) return;
      const i = buttons.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1);
      const next = buttons[(i + buttons.length) % buttons.length];
      next.focus(); show(next.dataset.ikGo);
    });
    show(root.dataset.ikYear || buttons[0].dataset.ikGo);
  });
})();
