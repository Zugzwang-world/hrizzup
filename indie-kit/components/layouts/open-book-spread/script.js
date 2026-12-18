(() => {
  'use strict';

  document.querySelectorAll('.ik-open-book-spread').forEach((root) => {
    const spreads = [...root.querySelectorAll('.ik-open-book-spread__spread')];
    const count = root.querySelector('.ik-open-book-spread__count');
    const back = root.querySelector('[data-ik-dir="-1"]');
    const next = root.querySelector('[data-ik-dir="1"]');
    if (!spreads.length) return;
    let at = 0;

    const show = (n) => {
      at = Math.max(0, Math.min(spreads.length - 1, n));
      spreads.forEach((s, i) => {
        s.hidden = i !== at;
        // re-trigger the flip animation on the page that just appeared
        const right = s.querySelector('.ik-open-book-spread__page--right');
        if (right && i === at) { right.style.animation = 'none'; void right.offsetWidth; right.style.animation = ''; }
      });
      if (count) count.textContent = `Pages ${at * 2 + 1}\u2013${at * 2 + 2} of ${spreads.length * 2}`;
      if (back) back.disabled = at === 0;
      if (next) next.disabled = at === spreads.length - 1;
    };

    root.addEventListener('click', (e) => {
      const dir = e.target.closest('[data-ik-dir]');
      const go = e.target.closest('[data-ik-go]');
      if (dir && root.contains(dir)) show(at + Number(dir.dataset.ikDir));
      else if (go) { e.preventDefault(); show(Number(go.dataset.ikGo)); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    show(0);
  });
})();
