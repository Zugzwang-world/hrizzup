(() => {
  'use strict';
  const COPY = {
    about: 'one person, a shelf of tapes and a very loud kettle. nice to meet you.',
    music: 'every release comes with a hand-drawn insert and a tiny apology for the hiss.',
    updates: 'the changelog: new pages, fixed typos, and one deleted joke that was not funny.',
    files: 'wallpapers, two fonts and a zip of stickers. everything free, nothing guaranteed.',
    blog: 'ramblings about recording on a bus and the correct way to wind a spool.',
    'cool sites': 'a hand-picked list of other homepages. all of them are better than this one.',
    guestbook: 'say hello, leave a doodle, do not leave glitter.',
    contact: 'write a proper letter. replies take about nine days and arrive in lowercase.',
    home: 'welcome back! the front room is where all the doors meet.',
    splash: 'the original loud entrance page, kept for sentimental reasons.'
  };

  document.querySelectorAll('.ik-icon-blurb-sidebar').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-icon-blurb-sidebar__item')];
    const heading = root.querySelector('.ik-icon-blurb-sidebar__heading');
    const lead = root.querySelector('.ik-icon-blurb-sidebar__lead');
    const paras = [...root.querySelectorAll('.ik-icon-blurb-sidebar__main p')].filter(
      (p) => !p.classList.contains('ik-icon-blurb-sidebar__lead') && !p.classList.contains('ik-icon-blurb-sidebar__stamp')
    );

    items.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        items.forEach((x) => x.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        const t = a.dataset.title;
        if (heading) heading.textContent = t;
        if (lead) lead.textContent = a.dataset.blurb;
        if (paras[0]) paras[0].textContent = COPY[t] || '';
        if (paras[1]) paras[1].textContent = 'this is only a demo page, so the real thing would open here.';
      });
    });
  });
})();
