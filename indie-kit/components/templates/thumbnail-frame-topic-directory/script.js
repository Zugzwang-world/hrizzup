(() => {
  'use strict';
  document.querySelectorAll('.ik-thumbnail-frame-topic-directory').forEach((root) => {
    const P = 'ik-thumbnail-frame-topic-directory';
    const items = [...root.querySelectorAll('.' + P + '__item')];
    const btn = root.querySelector('.' + P + '__pick');
    const out = root.querySelector('.' + P + '__picked');
    let last = -1;
    if (!btn || !items.length) return;
    btn.addEventListener('click', () => {
      let n;
      do { n = Math.floor(Math.random() * items.length); } while (n === last && items.length > 1);
      last = n;
      items.forEach((li, i) => li.classList.toggle(P + '__item--picked', i === n));
      const link = items[n].querySelector('a');
      const label = items[n].querySelector('.' + P + '__label');
      if (out) out.textContent = 'try: ' + (label ? label.textContent : '');
      if (link) link.focus();
    });
  });
})();
