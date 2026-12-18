(() => {
  'use strict';
  const KEY = 'ik:dual-random-pickers';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-dual-random-pickers').forEach((root) => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { saved = {}; }
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ } };

    root.querySelectorAll('[data-ik-deck]').forEach((deck, n) => {
      const id = 'd' + n;
      const q = (s) => deck.querySelector(s);
      const screen = q('[data-ik-screen]');
      const result = q('[data-ik-result]');
      const go = q('[data-ik-go]');
      const pick = q('[data-ik-pick]');
      const skip = q('[data-ik-skip]');
      const count = q('[data-ik-count]');
      const log = q('[data-ik-log]');
      const verb = deck.dataset.ikVerb || 'Open it';
      const excludes = [...deck.querySelectorAll('[data-ik-exclude]')];
      const pool = [...deck.querySelectorAll('[data-ik-pool] li')].map((li) => ({
        name: li.textContent.trim(),
        tags: (li.dataset.tags || '').split(/\s+/).filter(Boolean),
      }));
      let last = '';
      let timer = 0;

      const state = saved[id] || { skip: false, off: [] };
      skip.checked = !!state.skip;
      excludes.forEach((c) => { c.checked = (state.off || []).indexOf(c.dataset.ikExclude) >= 0; });

      const eligible = () => {
        const off = excludes.filter((c) => c.checked).map((c) => c.dataset.ikExclude);
        return pool.filter((p) => !p.tags.some((t) => off.indexOf(t) >= 0));
      };
      const refresh = () => {
        const n2 = eligible().length;
        count.textContent = n2 + (n2 === 1 ? ' thing' : ' in the pool') + (n2 === 0 ? ' - nothing left!' : '');
        pick.disabled = n2 === 0 || !!timer;
        saved[id] = { skip: skip.checked, off: excludes.filter((c) => c.checked).map((c) => c.dataset.ikExclude) };
        persist();
      };
      excludes.concat([skip]).forEach((c) => c.addEventListener('change', refresh));

      const land = (item) => {
        last = item.name;
        screen.textContent = item.name;
        result.textContent = 'Picked: ' + item.name + '.';
        go.textContent = verb + ': ' + item.name + ' \u2192';
        go.hidden = false;
        if (log) {
          const empty = log.querySelector('.ik-dual-random-pickers__log-empty');
          if (empty) empty.remove();
          const li = document.createElement('li');
          li.textContent = item.name;
          log.prepend(li);
          while (log.children.length > 3) log.lastElementChild.remove();
        }
        deck.removeAttribute('data-ik-state');
        timer = 0;
        refresh();
        go.focus({ preventScroll: true });
      };

      pick.addEventListener('click', () => {
        const list = eligible();
        if (!list.length || timer) return;
        const choices = list.length > 1 ? list.filter((p) => p.name !== last) : list;
        const target = choices[Math.floor(Math.random() * choices.length)];
        go.hidden = true;
        if (skip.checked || reduce.matches) { land(target); return; }
        deck.setAttribute('data-ik-state', 'spinning');
        result.textContent = 'Shuffling...';
        let steps = 0;
        const total = 14 + Math.floor(Math.random() * 4);
        timer = 1;
        const tick = () => {
          steps += 1;
          if (steps >= total) { land(target); return; }
          screen.textContent = list[Math.floor(Math.random() * list.length)].name;
          timer = setTimeout(tick, 60 + steps * steps * 1.6);
        };
        refresh();
        tick();
      });

      refresh();
    });
  });
})();
