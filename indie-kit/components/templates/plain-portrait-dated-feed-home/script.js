(() => {
  'use strict';
  const P = 'ik-plain-portrait-dated-feed-home';

  document.querySelectorAll('.' + P).forEach((root) => {
    const items = [...root.querySelectorAll('.' + P + '__log li')];
    const count = root.querySelector('[data-count]');
    const buttons = [...root.querySelectorAll('.' + P + '__filters button')];

    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      let n = 0;
      items.forEach((li) => {
        const show = f === 'all' || li.dataset.label === f;
        li.hidden = !show;
        if (show) n += 1;
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (count) count.textContent = '(' + n + (n === 1 ? ' entry)' : ' entries)');
    }));

    const form = root.querySelector('.' + P + '__form');
    const thanks = root.querySelector('.' + P + '__thanks');
    if (form && thanks) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        if (input && input.checkValidity() && input.value) {
          thanks.hidden = false;
          input.value = '';
        } else if (input) {
          input.focus();
        }
      });
    }

    const copy = root.querySelector('[data-copy]');
    const area = root.querySelector('.' + P + '__cell textarea');
    if (copy && area) {
      copy.addEventListener('click', () => {
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        copy.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
        setTimeout(() => { copy.textContent = 'Copy code'; }, 1800);
      });
    }
  });
})();
