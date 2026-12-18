(() => {
  'use strict';

  document.querySelectorAll('.ik-shared-overlay-thumb-frames').forEach((root) => {
    const cap = root.querySelector('.ik-shared-overlay-thumb-frames__cap');
    const btns = [...root.querySelectorAll('.ik-shared-overlay-thumb-frames__btn')];

    root.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.addEventListener('change', () => { if (r.checked) root.dataset.ikStyle = r.value; });
    });
    btns.forEach((b) => {
      b.addEventListener('click', () => {
        const was = b.getAttribute('aria-pressed') === 'true';
        btns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(!was));
        cap.textContent = was ? 'click a picture to read its plate.' : `${b.dataset.ikName} - framed with the ${root.dataset.ikStyle === 'rows' ? 'frame of its row' : `${root.dataset.ikStyle} frame`}.`;
      });
    });
  });
})();
