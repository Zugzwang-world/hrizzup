(() => {
  'use strict';
  const KEY = 'ik:unstyled-sitemap-stamp-archive';
  const P = 'ik-unstyled-sitemap-stamp-archive';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    // Cursor toggle (both links stay in step).
    const links = [...root.querySelectorAll('[data-ik-cursor]')];
    const setCursor = (on) => {
      root.classList.toggle(`${P}--pencil`, on);
      links.forEach((a) => {
        a.setAttribute('aria-pressed', String(on));
        a.textContent = on ? '[ put the normal cursor back ]' : '[ get the little pencil cursor ]';
      });
      try { localStorage.setItem(`${KEY}:cursor`, on ? '1' : '0'); } catch (err) { /* ignore */ }
    };
    links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setCursor(!root.classList.contains(`${P}--pencil`)); }));
    try { if (localStorage.getItem(`${KEY}:cursor`) === '1') setCursor(true); } catch (err) { /* ignore */ }

    // Filter the wall by kind.
    const buttons = [...root.querySelectorAll('[data-ik-show]')];
    const runs = [...root.querySelectorAll('[data-ik-group]')];
    buttons.forEach((b) => b.addEventListener('click', () => {
      const want = b.dataset.ikShow;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      runs.forEach((r) => {
        const show = want === 'all' || r.dataset.ikGroup === want;
        r.hidden = !show;
        const h = r.previousElementSibling;
        if (h && h.tagName === 'H3') h.hidden = !show;
      });
    }));

    // Take a picture: marks it and counts.
    const taken = root.querySelector('[data-ik-taken]');
    const imgs = [...root.querySelectorAll(`.${P}__img`)].filter((i) => !i.classList.contains(`${P}__img--barrier`));
    imgs.forEach((i) => {
      i.tabIndex = 0;
      i.setAttribute('role', 'button');
      i.setAttribute('aria-pressed', 'false');
      i.addEventListener('click', () => {
        i.classList.toggle('is-taken');
        i.setAttribute('aria-pressed', String(i.classList.contains('is-taken')));
        const n = imgs.filter((x) => x.classList.contains('is-taken')).length;
        if (taken) taken.textContent = `click any picture to take it (${n} taken)`;
      });
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); i.click(); } });
    });
  });
})();
