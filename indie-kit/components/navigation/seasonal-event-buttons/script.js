(() => {
  'use strict';
  document.querySelectorAll('.ik-seasonal-event-buttons').forEach((root) => {
    const btns = Array.from(root.querySelectorAll('.ik-seasonal-event-buttons__btn'));
    const blurb = root.querySelector('.ik-seasonal-event-buttons__blurb');
    const pick = (btn) => {
      btns.forEach((b) => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'page');
      blurb.textContent = btn.getAttribute('data-ik-blurb') || '';
    };
    btns.forEach((btn) => {
      btn.addEventListener('click', (e) => { e.preventDefault(); pick(btn); });
    });
    const start = parseInt(root.getAttribute('data-ik-default') || '0', 10);
    if (btns[start]) pick(btns[start]);
  });
})();
