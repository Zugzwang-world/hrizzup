(() => {
  'use strict';
  document.querySelectorAll('.ik-cause-badge-rows').forEach((root) => {
    const out = root.querySelector('.ik-cause-badge-rows__pledge');
    const badges = root.querySelectorAll('.ik-cause-badge-rows__badge');
    if (!out) return;
    const idle = out.textContent;

    const show = (badge) => {
      badges.forEach((b) => b.classList.toggle('is-on', b === badge));
      out.textContent = badge ? '\u261E ' + (badge.dataset.pledge || '') : idle;
    };
    badges.forEach((badge) => {
      // Demo links go nowhere; a real badge links to the cause.
      badge.addEventListener('click', (ev) => { ev.preventDefault(); show(badge); });
      badge.addEventListener('focus', () => show(badge));
      badge.addEventListener('mouseenter', () => show(badge));
    });
    root.addEventListener('mouseleave', () => {
      const focused = root.querySelector('.ik-cause-badge-rows__badge:focus');
      show(focused);
    });
  });
})();
