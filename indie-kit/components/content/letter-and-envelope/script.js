(() => {
  'use strict';

  document.querySelectorAll('.ik-letter-and-envelope').forEach((root) => {
    const open = root.querySelector('.ik-letter-and-envelope__btn[aria-expanded]');
    const read = root.querySelector('.ik-letter-and-envelope__btn--read');
    const letter = root.querySelector('.ik-letter-and-envelope__letter');
    if (!open || !read || !letter) return;
    let state = 'closed';

    const render = () => {
      root.classList.toggle('ik-letter-and-envelope--open', state !== 'closed');
      root.classList.toggle('ik-letter-and-envelope--reading', state === 'reading');
      open.setAttribute('aria-expanded', String(state !== 'closed'));
      open.textContent = state === 'closed' ? 'open the envelope' : 'fold it back up';
      read.disabled = state === 'closed';
      read.textContent = state === 'reading' ? 'tuck it back' : 'unfold & read';
    };

    open.addEventListener('click', () => { state = state === 'closed' ? 'open' : 'closed'; render(); });
    read.addEventListener('click', () => { state = state === 'reading' ? 'open' : 'reading'; render(); });
    letter.addEventListener('click', () => {
      if (state === 'open') { state = 'reading'; render(); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state !== 'closed') { state = 'closed'; render(); open.focus(); }
    });
    render();
  });
})();
