(() => {
  'use strict';
  const LINES = {
    about: 'who lives here: one person, two lamps.',
    diary: 'entries written between midnight and three.',
    artwork: 'drawings, mostly of moons.',
    music: 'tapes made from the sound of the fridge.',
    ask: 'leave a question; it may be answered in spring.',
    shop: 'stickers, a zine, one lonely badge.',
    realms: 'invented countries with excellent weather.',
    poetry: 'short, damp, hopeful.',
    photos: 'doorways, mostly.',
    terminal: 'type help. it will not.',
    inventor: 'half-built machines and their blueprints.',
    press: 'a single review, from a cat.'
  };

  document.querySelectorAll('.ik-split-word-link-row').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-split-word-link-row__link')];
    const note = root.querySelector('.ik-split-word-link-row__note');
    const say = (a) => {
      if (note) note.textContent = LINES[a.dataset.word] || a.dataset.word;
    };
    links.forEach((a) => {
      a.addEventListener('mouseenter', () => say(a));
      a.addEventListener('focus', () => say(a));
      a.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach((x) => x.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        say(a);
      });
    });
  });
})();
