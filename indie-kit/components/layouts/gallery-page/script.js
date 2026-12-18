(() => {
  'use strict';
  document.querySelectorAll('.ik-gallery-page').forEach((root) => {
    const frames = [...root.querySelectorAll('.ik-gallery-page__frame')];
    const box = root.querySelector('.ik-gallery-page__lightbox');
    if (!box || !frames.length) return;
    const stage = box.querySelector('.ik-gallery-page__stage');
    const title = box.querySelector('.ik-gallery-page__captitle');
    const meta = box.querySelector('.ik-gallery-page__capmeta');
    const note = box.querySelector('.ik-gallery-page__capnote');
    const prev = box.querySelector('.ik-gallery-page__prev');
    const next = box.querySelector('.ik-gallery-page__next');
    const close = box.querySelector('.ik-gallery-page__close');
    let index = 0;
    let opener = null;

    const render = () => {
      const frame = frames[index];
      stage.textContent = '';
      stage.appendChild(frame.querySelector('svg').cloneNode(true));
      title.textContent = frame.dataset.ikTitle;
      meta.textContent = frame.dataset.ikMeta;
      note.textContent = frame.dataset.ikNote;
    };
    const open = (i) => {
      index = i;
      opener = document.activeElement;
      render();
      box.hidden = false;
      close.focus();
    };
    const shut = () => {
      box.hidden = true;
      if (opener) opener.focus();
    };
    const step = (d) => { index = (index + d + frames.length) % frames.length; render(); };

    frames.forEach((frame, i) => frame.addEventListener('click', () => open(i)));
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    close.addEventListener('click', shut);
    box.addEventListener('click', (event) => { if (event.target === box) shut(); });
    box.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { shut(); return; }
      if (event.key === 'ArrowLeft') { step(-1); return; }
      if (event.key === 'ArrowRight') { step(1); return; }
      if (event.key === 'Tab') {
        const btns = [prev, close, next];
        const at = btns.indexOf(document.activeElement);
        const to = event.shiftKey ? (at <= 0 ? btns.length - 1 : at - 1) : (at === btns.length - 1 ? 0 : at + 1);
        event.preventDefault();
        btns[to].focus();
      }
    });
  });
})();
