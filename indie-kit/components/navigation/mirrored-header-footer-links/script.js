(() => {
  'use strict';
  const TEXT = {
    images: ['Pictures of Grumblecat looking at things he disagrees with. Sorted by level of disagreement.', 'Please do not hotlink the sulking photos.'],
    videos: ['Three videos, all of a cat staring at a closed door. A masterpiece in each.', 'No sound. The cat did not consent.'],
    blogs: ['Long, correct opinions on tuna, naps and the proper height of a sofa arm.', 'New post every time somebody is wrong online.'],
    characters: ['Meet the cast of the Grumblecat comic: Grumblecat himself (always right), Biscuit the dog (always wrong), and Mrs. Plink the lamp (never consulted).', 'Correction: Grumblecat is eleven, not twelve. He has asked me to mention this twice.'],
    guestbook: ['Sign the book! Grumblecat reads every entry and corrects the spelling in red.', 'Be nice. Or be accurate. Ideally both.'],
    shrine: ['A small shrine to the sunbeam that crosses the hallway at 3:40 each afternoon.', 'Offerings accepted: crumbs, string.'],
    'other pages': ['Odds and ends: the FAQ nobody asked for, a map of the flat and a list of banned toys.', 'Under construction since 2004.']
  };

  document.querySelectorAll('.ik-mirrored-header-footer-links').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-mirrored-header-footer-links__link')];
    const h = root.querySelector('.ik-mirrored-header-footer-links__h');
    const paras = [...root.querySelectorAll('.ik-mirrored-header-footer-links__p')];

    // Both rows share one state: the page named in data-page is current in each.
    const show = (page) => {
      links.forEach((l) => {
        if (l.dataset.page === page) l.setAttribute('aria-current', 'page');
        else l.removeAttribute('aria-current');
      });
      const t = TEXT[page];
      if (!t) return;
      if (h) h.textContent = page;
      if (paras[0]) paras[0].textContent = t[0];
      if (paras[1]) paras[1].textContent = t[1];
    };

    links.forEach((l) => l.addEventListener('click', (e) => {
      e.preventDefault();
      show(l.dataset.page);
    }));
  });
})();
