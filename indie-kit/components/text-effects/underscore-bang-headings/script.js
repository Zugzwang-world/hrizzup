(() => {
  'use strict';
  const P = 'ik-underscore-bang-headings';
  const FRAMES = {
    bang: ['!!_', '_!!'],
    dots: ['.._', '_...'],
    arrows: ['>>_', '_<<'],
    tilde: ['~~_', '_~~'],
    plus: ['+*_', '_*+'],
  };
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const clean = (t, fb) => (t.toUpperCase().replace(/[^A-Z0-9]/g, '') || fb);

  document.querySelectorAll('.' + P).forEach((root) => {
    const form = root.querySelector('.' + P + '__lab');
    const live = root.querySelector('.' + P + '__h--live');
    const note = root.querySelector('.' + P + '__note');
    if (!form || !live) return;
    let plain = '';

    const render = () => {
      const a = clean(form.elements.a.value, 'ONE');
      const b = clean(form.elements.b.value, 'TWO');
      const f = FRAMES[form.elements.frame.value] || FRAMES.bang;
      const d = (t) => `<span class="${P}__deco" aria-hidden="true">${esc(t)}</span>`;
      const w = (t) => `<span class="${P}__w">${t}</span>`;
      live.dataset.frame = form.elements.frame.value;
      live.setAttribute('aria-label', (a + ' ' + b).toLowerCase());
      live.innerHTML = d(f[0]) + w(a) + d('__') + w(b) + d(f[1]);
      plain = f[0] + a + '__' + b + f[1];
    };

    form.addEventListener('input', render);
    form.addEventListener('change', render);
    form.addEventListener('submit', (e) => e.preventDefault());
    root.querySelector('.' + P + '__copy').addEventListener('click', () => {
      const done = (ok) => { note.textContent = ok ? 'copied: ' + plain : 'select it by hand: ' + plain; };
      try {
        navigator.clipboard.writeText(plain).then(() => done(true), () => done(false));
      } catch (err) { done(false); }
    });
    render();
  });
})();
