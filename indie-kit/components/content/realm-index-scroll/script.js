(() => {
  'use strict';
  const P = 'ik-realm-index-scroll';

  document.querySelectorAll('.ik-realm-index-scroll').forEach((root) => {
    const chips = [...root.querySelectorAll(`.${P}__chip`)];
    const entries = [...root.querySelectorAll(`.${P}__entry`)];
    const empty = root.querySelector(`.${P}__empty`);
    const list = root.querySelector(`.${P}__list`);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const want = chip.dataset.ikShow;
        chips.forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
        let shown = 0;
        entries.forEach((e) => {
          const show = want === 'all' || e.dataset.ikKind === want;
          e.hidden = !show;
          if (show) shown += 1;
        });
        if (empty) empty.hidden = shown > 0;
        if (list) list.scrollTop = 0;
      });
    });

    root.querySelectorAll(`.${P}__entry a`).forEach((a) => {
      a.addEventListener('click', (ev) => ev.preventDefault());
    });
  });
})();
