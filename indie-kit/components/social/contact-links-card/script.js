(() => {
  'use strict';

  document.querySelectorAll('.ik-contact-links-card').forEach((root) => {
    const clock = root.querySelector('.ik-contact-links-card__clock');
    const addr = root.querySelector('.ik-contact-links-card__addr');
    const copy = root.querySelector('.ik-contact-links-card__copy');
    const status = root.querySelector('.ik-contact-links-card__status');

    // Shows the visitor's own clock as a stand-in; a real card would use data-ik-zone="Europe/Lisbon".
    const tick = () => {
      const zone = clock.dataset.ikZone;
      const opts = { hour: '2-digit', minute: '2-digit', hour12: false };
      if (zone && zone !== 'local') opts.timeZone = zone;
      try { clock.textContent = new Date().toLocaleTimeString([], opts); } catch (err) { clock.textContent = '--:--'; }
    };
    tick();
    setInterval(tick, 20000);

    const text = () => addr.textContent.trim();
    copy.addEventListener('click', () => {
      const ok = () => { status.textContent = 'Address copied. Say hi!'; };
      const manual = () => {
        const range = document.createRange();
        range.selectNodeContents(addr);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        status.textContent = 'Address selected. Press Ctrl+C (or Cmd+C) to copy.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text()).then(ok, manual);
      else manual();
    });

    root.querySelectorAll('.ik-contact-links-card__link').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      status.textContent = `(demo) would open "${a.firstElementChild.nextSibling.textContent.trim()}"`;
    }));
  });
})();
