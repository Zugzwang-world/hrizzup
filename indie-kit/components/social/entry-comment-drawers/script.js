(() => {
  'use strict';
  const KEY = 'ik:entry-comment-drawers';
  const SEED = {
    slugs: [
      { who: 'Pip', msg: 'Beer traps. Trust me. Sacrifice a lager, save a lettuce.', t: '3 jun, 21:10' },
      { who: 'Auntie Fen', msg: 'The speech notes were the tastiest part, honestly.', t: '4 jun, 08:02' }
    ],
    beans: [{ who: 'rootless', msg: 'Sideways beans are the future. Send seeds.', t: '26 may, 17:45' }],
    rain: []
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-entry-comment-drawers').forEach((root) => {
    const delay = reduce ? 0 : parseInt(root.dataset.ikDelay, 10) || 0;
    let store;
    try { store = JSON.parse(localStorage.getItem(KEY)); } catch (err) { store = null; }
    if (!store || typeof store !== 'object') store = JSON.parse(JSON.stringify(SEED));
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (err) { /* private mode */ } };

    const render = (entry) => {
      const id = entry.dataset.entry;
      const list = entry.querySelector('.ik-entry-comment-drawers__list');
      list.textContent = '';
      (store[id] || []).forEach((c) => {
        const li = document.createElement('li');
        li.className = 'ik-entry-comment-drawers__item';
        const who = document.createElement('span');
        who.className = 'ik-entry-comment-drawers__who';
        who.textContent = c.who;
        const when = document.createElement('span');
        when.className = 'ik-entry-comment-drawers__when';
        when.textContent = ' - ' + c.t;
        const p = document.createElement('div');
        p.textContent = c.msg;
        li.append(who, when, p);
        list.appendChild(li);
      });
      entry.querySelector('.ik-entry-comment-drawers__count').textContent = String((store[id] || []).length);
    };

    root.querySelectorAll('.ik-entry-comment-drawers__entry').forEach((entry) => {
      const btn = entry.querySelector('.ik-entry-comment-drawers__toggle');
      const drawer = entry.querySelector('.ik-entry-comment-drawers__drawer');
      const status = entry.querySelector('.ik-entry-comment-drawers__status');
      const form = entry.querySelector('.ik-entry-comment-drawers__form');
      let loaded = false;
      render(entry);

      const open = () => {
        btn.setAttribute('aria-expanded', 'true');
        drawer.hidden = false;
        if (loaded) return;
        // Pretend the thread comes from an outside comment service.
        form.hidden = true;
        entry.querySelector('.ik-entry-comment-drawers__list').hidden = true;
        status.textContent = 'asking the post office';
        status.classList.add('is-loading');
        window.setTimeout(() => {
          loaded = true;
          status.classList.remove('is-loading');
          status.textContent = '';
          form.hidden = false;
          entry.querySelector('.ik-entry-comment-drawers__list').hidden = false;
        }, delay);
      };
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-expanded') === 'true') {
          btn.setAttribute('aria-expanded', 'false');
          drawer.hidden = true;
        } else open();
      });

      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const who = form.elements.who.value.trim();
        const msg = form.elements.msg.value.trim();
        if (!who || !msg) return;
        const d = new Date();
        const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        const t = d.getDate() + ' ' + months[d.getMonth()] + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        const id = entry.dataset.entry;
        store[id] = (store[id] || []).concat({ who, msg, t });
        save();
        render(entry);
        form.reset();
        status.textContent = 'pinned. thank you!';
      });
    });

    // First drawer starts open so the demo shows a thread.
    const first = root.querySelector('.ik-entry-comment-drawers__toggle');
    if (first) first.click();
  });
})();
