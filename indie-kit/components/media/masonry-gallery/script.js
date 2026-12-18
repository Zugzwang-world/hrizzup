(() => {
  'use strict';
  const P = 'ik-masonry-gallery';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const tiles = [...root.querySelectorAll(`.${P}__tile`)];
    const chips = [...root.querySelectorAll(`.${P}__chip`)];
    const light = root.querySelector(`.${P}__light`);
    const bigPic = root.querySelector(`.${P}__bigpic`);
    const cap = root.querySelector(`.${P}__cap`);
    if (!tiles.length || !light || !bigPic || !cap) return;
    let shown = [];
    let index = 0;
    let opener = null;

    const visible = () => tiles.filter((t) => !t.hidden);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const f = chip.dataset.ikFilter;
        chips.forEach((c) => {
          const on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', String(on));
        });
        tiles.forEach((t) => { t.hidden = f !== 'all' && t.dataset.ikTag !== f; });
      });
    });

    const show = (i) => {
      index = (i + shown.length) % shown.length;
      const tile = shown[index];
      const pic = tile.querySelector(`.${P}__pic`);
      const kind = [...pic.classList].find((c) => c.indexOf(`${P}__pic--`) === 0);
      bigPic.className = `${P}__bigpic ${kind || ''}`;
      cap.textContent = tile.querySelector('figcaption').textContent;
    };
    const close = () => {
      light.hidden = true;
      if (opener) opener.focus();
    };

    tiles.forEach((tile) => {
      tile.querySelector(`.${P}__open`).addEventListener('click', (e) => {
        shown = visible();
        opener = e.currentTarget;
        show(shown.indexOf(tile));
        light.hidden = false;
        light.querySelector(`.${P}__close`).focus();
      });
    });
    light.addEventListener('click', (e) => {
      const go = e.target.closest('[data-ik-go]');
      if (go) show(index + Number(go.dataset.ikGo));
      else if (e.target.closest(`.${P}__close`) || e.target === light) close();
    });
    root.addEventListener('keydown', (e) => {
      if (light.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'Tab') {
        const items = [...light.querySelectorAll('button')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  });
})();
