(() => {
  'use strict';
  const KEY = 'ik:reaction-emoji-bar';
  const EXTRAS = [
    ['\u263C', 'bright'], ['\u266B', 'tune'], ['\u2602', 'damp'], ['\u2665', 'aww'], ['\u2606', 'ooh'],
  ];

  document.querySelectorAll('.ik-reaction-emoji-bar').forEach((root) => {
    const bar = root.querySelector('.ik-reaction-emoji-bar__bar');
    const add = root.querySelector('.ik-reaction-emoji-bar__add');
    const status = root.querySelector('.ik-reaction-emoji-bar__status');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mine = [];
    try { mine = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { mine = []; }
    let extraAt = 0;

    const label = (pill) => pill.querySelector('.ik-reaction-emoji-bar__name').textContent;
    const render = (pill) => {
      const on = mine.includes(label(pill));
      pill.setAttribute('aria-pressed', String(on));
      pill.querySelector('.ik-reaction-emoji-bar__num').textContent = String(parseInt(pill.dataset.n, 10) + (on ? 1 : 0));
    };
    const wire = (pill) => pill.addEventListener('click', () => {
      const name = label(pill);
      const i = mine.indexOf(name);
      if (i >= 0) mine.splice(i, 1); else mine.push(name);
      try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (err) { /* ignore */ }
      render(pill);
      status.textContent = i >= 0 ? `Took back "${name}".` : `You reacted with "${name}".`;
      if (!reduced) {
        pill.classList.remove('is-bump');
        void pill.offsetWidth;
        pill.classList.add('is-bump');
      }
    });

    bar.querySelectorAll('.ik-reaction-emoji-bar__pill').forEach((p) => { render(p); wire(p); });

    add.addEventListener('click', () => {
      if (extraAt >= EXTRAS.length) { status.textContent = 'That is every reaction in the drawer.'; add.disabled = true; return; }
      const [sym, name] = EXTRAS[extraAt];
      extraAt += 1;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'ik-reaction-emoji-bar__pill';
      pill.dataset.n = '0';
      const s = document.createElement('span');
      s.className = 'ik-reaction-emoji-bar__sym';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = sym;
      const n = document.createElement('span');
      n.className = 'ik-reaction-emoji-bar__name';
      n.textContent = name;
      const c = document.createElement('span');
      c.className = 'ik-reaction-emoji-bar__num';
      pill.append(s, n, c);
      bar.insertBefore(pill, add);
      render(pill);
      wire(pill);
      pill.click();
      pill.focus();
    });
  });
})();
