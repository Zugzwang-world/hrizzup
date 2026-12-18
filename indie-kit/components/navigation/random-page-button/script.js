(() => {
  'use strict';

  document.querySelectorAll('.ik-random-page-button').forEach((root) => {
    const button = root.querySelector('.ik-random-page-button__button');
    const ticker = root.querySelector('[data-ik-ticker]');
    const card = root.querySelector('.ik-random-page-button__card');
    const link = root.querySelector('[data-ik-result]');
    const blurb = root.querySelector('.ik-random-page-button__blurb');
    const history = root.querySelector('[data-ik-history]');
    const pool = [...root.querySelectorAll('.ik-random-page-button__pool li')].map((li) => ({
      name: li.textContent.trim(),
      blurb: li.getAttribute('data-ik-blurb') || '',
    }));
    if (!button || !ticker || pool.length < 2) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const spinMs = parseInt(root.dataset.ikSpin, 10) || 1300;
    const past = [];
    let last = -1;
    let timer = 0;

    const pick = () => {
      let n;
      do { n = Math.floor(Math.random() * pool.length); } while (n === last);
      last = n;
      return pool[n];
    };

    const land = (page) => {
      window.clearInterval(timer);
      root.classList.remove('ik-random-page-button--spinning');
      button.disabled = false;
      ticker.textContent = page.name;
      link.textContent = page.name;
      blurb.textContent = page.blurb;
      card.hidden = false;
      // restart the pop-in each time
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';
      past.unshift(page.name);
      if (past.length > 4) past.length = 4;
      history.textContent = past.slice(1).join(' / ') || 'just this one!';
      link.focus({ preventScroll: true });
    };

    button.addEventListener('click', () => {
      const result = pick();
      if (reduce.matches) {
        land(result);
        return;
      }
      button.disabled = true;
      card.hidden = true;
      root.classList.add('ik-random-page-button--spinning');
      let ticks = 0;
      const total = Math.max(4, Math.round(spinMs / 100));
      timer = window.setInterval(() => {
        ticks += 1;
        if (ticks >= total) {
          land(result);
        } else {
          ticker.textContent = pool[Math.floor(Math.random() * pool.length)].name;
        }
      }, 100);
    });

    link.addEventListener('click', (e) => {
      e.preventDefault(); // a real site would navigate to the chosen page here
    });
  });
})();
