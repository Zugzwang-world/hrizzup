(() => {
  'use strict';
  const words = ['mrrp', 'prrr', 'mew?', 'nap time', 'purr'];
  document.querySelectorAll('.ik-tower-floors-cat-map').forEach((root) => {
    const cat = root.querySelector('.ik-tower-floors-cat-map__cat');
    const meow = root.querySelector('.ik-tower-floors-cat-map__meow');
    const floors = Math.max(2, parseInt(root.dataset.ikFloors || '3', 10));
    let level = 0;
    let n = 0;
    let timer = 0;
    const go = (to) => {
      level = to;
      // floor 0 is the ground floor; the cat stands in the bottom strip of its floor
      cat.style.setProperty('--ik-cat-y', String(level));
      cat.style.setProperty('--ik-cat-x', String((level % 2) * 55));
    };
    cat.addEventListener('click', () => {
      go((level + 1) % floors);
      meow.textContent = words[n++ % words.length];
      clearTimeout(timer);
      timer = setTimeout(() => { meow.textContent = ''; }, 1600);
    });
    // wander on its own now and then, unless the visitor prefers calm
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) {
      setInterval(() => {
        if (!document.hidden) go(Math.floor(Math.random() * floors));
      }, 7000);
    }
  });
})();
