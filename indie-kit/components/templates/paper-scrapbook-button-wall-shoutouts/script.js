(() => {
  'use strict';
  document.querySelectorAll('.ik-paper-scrapbook-button-wall-shoutouts').forEach((root) => {
    const q = (s) => root.querySelector(s);
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    const items = [...root.querySelectorAll('.ik-paper-scrapbook-button-wall-shoutouts__btn')];
    const find = q('[data-ik-find]');
    const count = q('[data-ik-count]');
    const update = () => {
      const v = find.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const hit = !v || li.textContent.toLowerCase().includes(v);
        li.hidden = !hit;
        if (hit) shown += 1;
      });
      count.textContent = v ? shown + ' of ' + items.length + ' friends match' : items.length + ' friends and counting';
    };
    find.addEventListener('input', update);
    update();
    const ring = ["Pepper's Poem Jar", "Ludo's Map Shed", 'the.quiet.kettle', 'Cinder Sketchbook', 'Hollow Tree Zine'];
    let i = 0;
    const name = q('[data-ik-ringname]');
    const show = (k) => { i = (k + ring.length) % ring.length; name.textContent = ring[i]; };
    q('[data-ik-rprev]').addEventListener('click', () => show(i - 1));
    q('[data-ik-rnext]').addEventListener('click', () => show(i + 1));
  });
})();
