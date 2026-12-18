(() => {
  'use strict';
  const P = 'ik-pinned-link-list';
  const KEY = 'ik:pinned-link-list';

  document.querySelectorAll('.ik-pinned-link-list').forEach((root) => {
    const list = root.querySelector(`.${P}__list`);
    const items = [...list.querySelectorAll(`.${P}__item`)];
    const order = items.map((li) => li.dataset.ikId);
    const unpin = root.querySelector(`.${P}__unpin`);
    let pinned = root.dataset.ikPinned || '';

    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) pinned = saved;
    } catch (err) { /* storage blocked: keep the default */ }

    const apply = () => {
      items.forEach((li) => {
        const on = li.dataset.ikId === pinned;
        li.classList.toggle(`${P}__item--pinned`, on);
        li.querySelector(`.${P}__pin`).setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      // pinned first, everyone else in their original order
      const sorted = items.slice().sort((a, b) => {
        const ap = a.dataset.ikId === pinned ? -1 : 0;
        const bp = b.dataset.ikId === pinned ? -1 : 0;
        return ap - bp || order.indexOf(a.dataset.ikId) - order.indexOf(b.dataset.ikId);
      });
      sorted.forEach((li) => list.appendChild(li));
    };

    const save = () => { try { localStorage.setItem(KEY, pinned); } catch (err) { /* ignore */ } };

    items.forEach((li) => {
      li.querySelector(`.${P}__pin`).addEventListener('click', () => {
        pinned = pinned === li.dataset.ikId ? '' : li.dataset.ikId;
        save();
        apply();
        li.querySelector(`.${P}__pin`).focus();
      });
      li.querySelector(`.${P}__link`).addEventListener('click', (ev) => ev.preventDefault());
    });
    if (unpin) unpin.addEventListener('click', () => { pinned = ''; save(); apply(); });

    // first visit: the newest post is pinned, like a real pinned post
    if (!pinned && !localStorageHas()) pinned = order[0];
    apply();

    function localStorageHas() {
      try { return localStorage.getItem(KEY) !== null; } catch (err) { return false; }
    }
  });
})();
