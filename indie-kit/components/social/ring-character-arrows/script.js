(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SITES = [
    { name: 'Marshmallow Observatory', coat: '#fff4f8', cheek: '#ff9ab8' },
    { name: 'Tea & Static', coat: '#eef7ff', cheek: '#9ac4ff' },
    { name: 'Cloudberry Cottage', coat: '#fff2dc', cheek: '#ffab7a' },
    { name: 'The Quiet Pencil Case', coat: '#eefbe9', cheek: '#8fd88a' },
    { name: 'Lantern Moth Diary', coat: '#f1eaff', cheek: '#c29aff' }
  ];

  document.querySelectorAll('.ik-ring-character-arrows').forEach((root) => {
    const prev = root.querySelector('.ik-ring-character-arrows__arrow--prev');
    const next = root.querySelector('.ik-ring-character-arrows__arrow--next');
    const pal = root.querySelector('.ik-ring-character-arrows__pal');
    const site = root.querySelector('.ik-ring-character-arrows__site');
    const count = root.querySelector('.ik-ring-character-arrows__count');
    const what = root.querySelector('.ik-ring-character-arrows__what');
    const help = root.querySelector('.ik-ring-character-arrows__help');
    const accs = root.querySelectorAll('.ik-ring-character-arrows__acc');
    if (!prev || !next || !site) return;

    let i = Math.min(SITES.length - 1, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0));

    const show = (hop) => {
      const s = SITES[i];
      site.textContent = s.name;
      root.style.setProperty('--ik-char', s.coat);
      root.style.setProperty('--ik-cheek', s.cheek);
      accs.forEach((a) => { a.hidden = Number(a.dataset.i) !== i; });
      if (count) count.innerHTML = `site <b>${i + 1}</b> of <b>${SITES.length}</b>`;
      if (hop && pal && !reduce.matches) {
        pal.classList.remove('is-hop');
        void pal.getBoundingClientRect();
        pal.classList.add('is-hop');
      }
    };
    const go = (d) => { i = (i + d + SITES.length) % SITES.length; show(true); };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
    if (what && help) {
      what.addEventListener('click', () => {
        const open = help.hidden;
        help.hidden = !open;
        what.setAttribute('aria-expanded', String(open));
      });
    }
    show(false);
  });
})();
