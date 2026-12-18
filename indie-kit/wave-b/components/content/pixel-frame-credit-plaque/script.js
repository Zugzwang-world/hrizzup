(() => {
  'use strict';

  const P = 'ik-pixel-frame-credit-plaque';

  document.querySelectorAll('.' + P).forEach((root) => {
    const toggle = root.querySelector('.' + P + '__toggle');
    const more = root.querySelector('.' + P + '__more');
    const copy = root.querySelector('.' + P + '__copy');
    const note = root.querySelector('.' + P + '__note');
    const title = root.querySelector('.' + P + '__title b');
    if (!toggle || !more) return;

    const setOpen = (open) => {
      more.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'who drew this? \u25B4' : 'who drew this? \u25BE';
    };
    setOpen(root.dataset.ikOpen === 'true');
    toggle.addEventListener('click', () => setOpen(more.hidden));

    if (copy) {
      copy.addEventListener('click', () => {
        const first = more.querySelector('p');
        const credit = (title ? title.textContent + ' - ' : '') + (first ? first.textContent.split('.')[0] : '');
        const done = (msg) => { if (note) note.textContent = msg; };
        try {
          navigator.clipboard.writeText(credit).then(() => done('copied, thank you!'), () => done(credit));
        } catch (e) {
          done(credit);
        }
      });
    }
  });
})();
