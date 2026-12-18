(() => {
  'use strict';
  const B = 'ik-paper-link-hub-column';
  // No animation is driven from here; prefers-reduced-motion is handled in style.css.

  document.querySelectorAll('.' + B).forEach((root) => {
    // 1. Rummage box: filters the link directory as you type.
    const input = root.querySelector('.' + B + '__filter-input');
    const clear = root.querySelector('.' + B + '__filter-clear');
    const count = root.querySelector('.' + B + '__filter-count');
    const empty = root.querySelector('.' + B + '__empty');
    const groups = [...root.querySelectorAll('.' + B + '__group')];
    const links = [...root.querySelectorAll('.' + B + '__link')];

    const apply = () => {
      const q = input ? input.value.trim().toLowerCase() : '';
      let shown = 0;
      links.forEach((li) => {
        const hit = !q || li.textContent.toLowerCase().includes(q);
        li.hidden = !hit;
        if (hit) shown += 1;
      });
      groups.forEach((group) => {
        group.hidden = !group.querySelector('.' + B + '__link:not([hidden])');
      });
      if (empty) empty.hidden = shown > 0;
      if (count) {
        count.textContent = q
          ? shown + ' of ' + links.length + ' links match'
          : links.length + ' links in the drawer';
      }
    };
    if (input) input.addEventListener('input', apply);
    if (clear) {
      clear.addEventListener('click', () => {
        if (input) { input.value = ''; input.focus(); }
        apply();
      });
    }
    apply();

    // 2. Copy the link-back code.
    const copy = root.querySelector('.' + B + '__copy');
    const code = root.querySelector('.' + B + '__code');
    const status = root.querySelector('.' + B + '__copy-status');
    let timer = 0;
    const say = (ok) => {
      if (!status) return;
      status.textContent = ok ? 'copied. paste it somewhere nice.' : 'selected: now press Ctrl+C or Cmd+C.';
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2600);
    };
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => say(true), () => say(false));
        } else {
          say(false);
        }
      });
    }
  });
})();
