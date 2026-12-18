(() => {
  'use strict';
  const ROOT = '.ik-doorstep-adventure-win9x-sign';

  const REPLIES = {
    inspect: [
      'You lean over the bowl. A round dumpling bobs there like a small moon. It looks back.',
      'You inspect it again. There is a very small flag stuck in the dumpling. It says: HELLO.',
      'The broth is now slightly colder, which feels like a personal failure.'
    ],
    knock: [
      'You knock twice. Somewhere inside, a kettle clears its throat.',
      'You knock again. A note slides under the door: "back in five (years)".'
    ],
    sign: [
      'The sign reads MIND THE WET PAINT AND LOOSE PIXELS. Underneath, in marker, someone has written an apology.'
    ]
  };

  document.querySelectorAll(ROOT).forEach((root) => {
    const q = (s) => root.querySelector('.ik-doorstep-adventure-win9x-sign__' + s);
    const win = q('window');
    const log = q('log');
    const items = q('items');
    const turnsEl = q('turns');
    const min = q('min');
    const max = q('max');
    const close = q('close');
    const home = q('home');
    const seen = { inspect: 0, knock: 0, sign: 0 };
    const got = new Set();
    let turns = 0;

    const say = (text) => {
      if (!log) return;
      const p = document.createElement('p');
      p.textContent = text;
      log.appendChild(p);
      while (log.children.length > 4) log.removeChild(log.firstChild);
    };
    const update = () => {
      if (turnsEl) turnsEl.textContent = String(turns);
      if (items) items.textContent = String(got.size);
    };

    root.querySelectorAll('[data-verb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const verb = btn.dataset.verb;
        const list = REPLIES[verb];
        if (!list) return;
        const n = Math.min(seen[verb], list.length - 1);
        seen[verb] += 1;
        turns += 1;
        say('> ' + btn.textContent + '. ' + list[n]);
        if (verb === 'inspect' && seen[verb] >= 2) got.add('flag');
        if (verb === 'knock' && seen[verb] >= 2) got.add('note');
        update();
      });
    });

    if (home) {
      home.addEventListener('click', (e) => {
        e.preventDefault();
        if (log) log.textContent = '';
        seen.inspect = 0; seen.knock = 0; seen.sign = 0;
        got.clear();
        turns = 0;
        update();
        say('You walk home, a little hungry, a little wiser. The doorstep waits.');
      });
    }

    if (min && win) {
      min.addEventListener('click', () => {
        const on = win.classList.toggle('is-min');
        min.setAttribute('aria-expanded', String(!on));
      });
    }
    if (max && win) {
      max.addEventListener('click', () => {
        const on = win.classList.toggle('is-max');
        max.setAttribute('aria-pressed', String(on));
      });
    }
    if (close) {
      close.addEventListener('click', () => {
        if (win) win.classList.remove('is-min');
        say('You try to close the door. It is already open, which is the whole point of doors.');
      });
    }
  });
})();
