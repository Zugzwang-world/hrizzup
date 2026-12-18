(() => {
  'use strict';
  const KEY = 'ik:profile-card-icon-details';

  document.querySelectorAll('.ik-profile-card-icon-details').forEach((root) => {
    const timeBtn = root.querySelector('.ik-profile-card-icon-details__time');
    const sign = root.querySelector('.ik-profile-card-icon-details__sign');
    const reading = root.querySelector('.ik-profile-card-icon-details__reading');
    const tz = root.dataset.ikTz || '';
    let h12 = false;
    try { h12 = localStorage.getItem(KEY) === '12'; } catch (err) { /* ignore */ }

    const fmt = () => {
      const opts = { hour: 'numeric', minute: '2-digit', hour12: h12 };
      try { return new Intl.DateTimeFormat(undefined, tz ? Object.assign({ timeZone: tz }, opts) : opts).format(new Date()); }
      catch (err) { return new Intl.DateTimeFormat(undefined, opts).format(new Date()); }
    };
    const tick = () => { if (timeBtn) timeBtn.textContent = fmt(); };

    if (timeBtn) {
      timeBtn.addEventListener('click', () => {
        h12 = !h12;
        try { localStorage.setItem(KEY, h12 ? '12' : '24'); } catch (err) { /* ignore */ }
        tick();
      });
      tick();
      // update on the minute; the page being hidden pauses it
      let id = setInterval(tick, 10000);
      document.addEventListener('visibilitychange', () => {
        clearInterval(id);
        if (!document.hidden) { tick(); id = setInterval(tick, 10000); }
      });
    }

    if (sign && reading) {
      sign.addEventListener('click', () => {
        const open = reading.hidden;
        reading.hidden = !open;
        sign.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  });
})();
