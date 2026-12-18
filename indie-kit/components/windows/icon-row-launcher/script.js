(() => {
  'use strict';

  document.querySelectorAll('.ik-icon-row-launcher').forEach((root) => {
    const icons = [...root.querySelectorAll('[data-ik-open]')];
    const win = root.querySelector('.ik-icon-row-launcher__win');
    const title = root.querySelector('.ik-icon-row-launcher__wintitle');
    const body = root.querySelector('[data-ik-body]');
    const close = root.querySelector('.ik-icon-row-launcher__close');
    const task = root.querySelector('[data-ik-task]');
    const clock = root.querySelector('[data-ik-clock]');
    let current = null;

    const select = (icon) => {
      icons.forEach((i) => i.setAttribute('aria-pressed', i === icon ? 'true' : 'false'));
    };

    const open = (icon) => {
      const tpl = root.querySelector(`template[data-ik-tpl="${icon.dataset.ikOpen}"]`);
      if (!tpl) return;
      icons.forEach((i) => i.setAttribute('aria-expanded', i === icon ? 'true' : 'false'));
      select(icon);
      const name = icon.querySelector('.ik-icon-row-launcher__label').textContent;
      title.textContent = name;
      body.textContent = '';
      body.appendChild(tpl.content.cloneNode(true));
      win.hidden = false;
      if (task) { task.hidden = false; task.textContent = name; }
      current = icon;
      win.focus();
    };

    const shut = () => {
      win.hidden = true;
      if (task) task.hidden = true;
      icons.forEach((i) => i.setAttribute('aria-expanded', 'false'));
      if (current) current.focus();
      current = null;
    };

    // Like a real desktop: first click selects, a second click, double-click or Enter opens.
    icons.forEach((icon) => {
      icon.setAttribute('aria-pressed', 'false');
      icon.setAttribute('aria-expanded', 'false');
      icon.addEventListener('click', (e) => {
        if (icon.getAttribute('aria-pressed') === 'true' || e.detail === 0) open(icon);
        else select(icon);
      });
      icon.addEventListener('dblclick', () => open(icon));
    });
    close.addEventListener('click', shut);

    const start = root.querySelector('[data-ik-start]');
    if (start && icons[0]) start.addEventListener('click', () => open(icons[0]));

    // Little programs inside the window: the vault lock and the pet.
    const MOODS = {
      crumb: ['Mood: crunchy (^o^)', 'Mood: full, but would accept one more', 'Mood: asleep on the crumbs (-_-)zz'],
      praise: ['Mood: blushing (*^_^*)', 'Mood: antenna glowing', 'Mood: insufferably proud'],
    };
    const fed = { crumb: 0, praise: 0 };
    body.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-ik-vault]');
      if (!form) return;
      e.preventDefault();
      const field = form.querySelector('input');
      const msg = form.querySelector('[data-ik-msg]');
      const ok = field.value.trim().toLowerCase() === (root.dataset.ikPassword || 'biscuit');
      msg.textContent = ok ? 'UNLOCKED. Inside: 3 drawings of clouds and a very old poem.' : 'WRONG. The vault hums disapprovingly.';
      if (!ok) field.select();
    });
    body.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ik-feed]');
      if (!btn) return;
      const kind = btn.dataset.ikFeed;
      const list = MOODS[kind];
      const mood = body.querySelector('[data-ik-mood]');
      if (!list || !mood) return;
      mood.textContent = list[fed[kind] % list.length];
      fed[kind] += 1;
    });
    win.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });

    const first = icons[0];
    if (first) { open(first); win.blur(); first.blur(); }

    const tick = () => {
      if (!clock) return;
      const d = new Date();
      clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    window.setInterval(tick, 20000);
  });
})();
