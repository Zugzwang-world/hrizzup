(() => {
  'use strict';
  const KEY = 'ik:fave-list-icons';

  document.querySelectorAll('.ik-fave-list-icons').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-fave-list-icons__item')];
    const tally = root.querySelector('.ik-fave-list-icons__tally');
    let agreed = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) agreed = saved;
    } catch (err) { /* keep empty */ }

    const messages = [
      'we could be friends!',
      'a promising start.',
      'ooh, some overlap.',
      'getting suspicious. in a good way.',
      'basically twins now.',
      'ALMOST twins.',
      'identical. tell no one.',
    ];

    const paint = () => {
      items.forEach((li, i) => {
        const on = agreed.includes(i);
        li.classList.toggle('ik-fave-list-icons__item--on', on);
        li.querySelector('.ik-fave-list-icons__heart').setAttribute('aria-pressed', String(on));
      });
      tally.textContent = `${agreed.length} of ${items.length} agreed. ${messages[Math.min(agreed.length, messages.length - 1)]}`;
    };

    items.forEach((li, i) => {
      li.querySelector('.ik-fave-list-icons__heart').addEventListener('click', () => {
        agreed = agreed.includes(i) ? agreed.filter((n) => n !== i) : [...agreed, i];
        try { localStorage.setItem(KEY, JSON.stringify(agreed)); } catch (err) { /* ignore */ }
        paint();
      });
    });
    paint();
  });
})();
