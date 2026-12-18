(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HELLOS = {
    Miso: 'Miso the cat says: mrrp. (that means hello)', Pom: 'Pom the bunny says: have you seen my berries?', 'Boo-boo': 'Boo-boo says: boo! ...sorry, reflex.',
    Capi: 'Capi the mushroom says: please do not eat me.', Berry: 'Berry says: I am a fruit AND a friend.', Teddy: 'Teddy says: hugs are free today.',
    Ribbit: 'Ribbit says: ribbit. (it means hello, too)', Waddle: 'Waddle says: it is a lovely day for walking in a line.', Puff: 'Puff says: I am mostly air and good intentions.',
    Peep: 'Peep says: peep peep peep!', Cherrie: 'Cherrie says: there are two of me, and we are both fine.',
  };
  document.querySelectorAll('.ik-kawaii-quilt-button-hub').forEach((root) => {
    const video = root.querySelector('[data-video]');
    const btn = root.querySelector('[data-vbtn]');
    const setPaused = (p) => {
      if (p) video.setAttribute('data-paused', ''); else video.removeAttribute('data-paused');
      btn.textContent = p ? 'play' : 'pause'; btn.setAttribute('aria-pressed', String(p));
    };
    btn.addEventListener('click', () => setPaused(!video.hasAttribute('data-paused')));
    document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
    setPaused(reduce);

    const who = root.querySelector('[data-who]');
    const sprites = root.querySelectorAll('[data-sprite]');
    sprites.forEach((s) => {
      s.setAttribute('aria-pressed', 'false');
      s.addEventListener('click', () => {
        sprites.forEach((o) => o.setAttribute('aria-pressed', String(o === s)));
        who.textContent = HELLOS[s.dataset.sprite] || (s.dataset.sprite + ' says hello!');
      });
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
