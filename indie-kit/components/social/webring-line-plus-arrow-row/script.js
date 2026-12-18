(() => {
  'use strict';
  const SITES = [
    ['Biscuit Observatory', 'Charts of the sky above one very small garden.', 20],
    ['The Snail Mail Annex', 'Pen pals wanted. Stamps appreciated.', 160],
    ['Wobble Cartography', 'Hand-drawn maps of places that do not exist yet.', 340],
    ['Nightbus Notebook', 'Poems written on the last bus home.', 280],
    ['Pocket Fern Society', 'Houseplants, one cutting at a time.', 130],
    ['Tin Whistle Tuesday', 'A new tune every week, played badly and proudly.', 45],
    ['Cozy Circuit Bench', 'Soldering, tea and the occasional small fire.', 195],
    ['Paper Lantern Diary', 'Daily scribbles by a very sleepy illustrator.', 310],
  ];

  document.querySelectorAll('.ik-webring-line-plus-arrow-row').forEach((root) => {
    const site = root.querySelector('[data-ik-site]');
    const name = root.querySelector('[data-ik-name]');
    const blurb = root.querySelector('[data-ik-blurb]');
    const pos = root.querySelector('[data-ik-pos]');
    const total = root.querySelector('[data-ik-total]');
    const mid = root.querySelector('[data-ik-mid]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = ((parseInt(root.dataset.ikStart, 10) || 1) - 1 + SITES.length) % SITES.length;

    const show = () => {
      const s = SITES[i];
      const prev = SITES[(i + SITES.length - 1) % SITES.length][0];
      const next = SITES[(i + 1) % SITES.length][0];
      name.textContent = s[0];
      blurb.textContent = s[1];
      pos.textContent = String(i + 1);
      total.textContent = String(SITES.length);
      mid.textContent = prev + ' \u2190 you \u2192 ' + next;
      root.style.setProperty('--ik-hue', String(s[2]));
      if (!reduce) {
        site.classList.remove('ik-webring-line-plus-arrow-row__site--hop');
        void site.offsetWidth;
        site.classList.add('ik-webring-line-plus-arrow-row__site--hop');
      }
    };

    root.querySelectorAll('[data-ik-go]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const go = el.dataset.ikGo;
        if (go === 'prev') i = (i + SITES.length - 1) % SITES.length;
        else if (go === 'next') i = (i + 1) % SITES.length;
        else if (go === 'random') {
          let n = i;
          while (n === i) n = Math.floor(Math.random() * SITES.length);
          i = n;
        } else i = 0;
        show();
      });
    });
    show();
  });
})();
