(() => {
  'use strict';

  document.querySelectorAll('.ik-moved-site-logo-link-notice').forEach((root) => {
    const wait = Math.max(1, parseInt(root.dataset.ikWait, 10) || 4);
    const target = root.dataset.ikRedirect || '';
    const logo = root.querySelector('[data-ik-logo]');
    const msg = root.querySelector('[data-ik-message]');
    let tries = 0;

    // Step one: try the automatic jump. Step two, if we are still on this page: point at the logo.
    const stuck = () => {
      root.dataset.ikPhase = 'stuck';
      if (msg) msg.textContent = 'The jump did not work.';
      if (logo) logo.focus({ preventScroll: true });
    };
    setTimeout(() => {
      tries += 1;
      if (target) {
        window.location.assign(target);
        // A working redirect unloads this page, so reaching the next timer means it failed.
        setTimeout(stuck, 3000);
      } else {
        stuck();
      }
    }, wait * 1000);

    if (logo && !target) {
      logo.addEventListener('click', (e) => {
        e.preventDefault();
        if (msg) msg.textContent = 'Demo: the logo would walk you to the new site now.';
        root.dataset.ikPhase = 'moving';
        tries = 0;
        setTimeout(stuck, 3000);
      });
    }
  });
})();
