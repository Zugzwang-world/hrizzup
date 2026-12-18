(() => {
  'use strict';
  const KEY = 'ik:system-notice-warning-trio';

  document.querySelectorAll('.ik-system-notice-warning-trio').forEach((root) => {
    const acks = [...root.querySelectorAll('[data-ik-role="ack"]')];
    const calm = root.querySelector('[data-ik-role="calm"]');
    const go = root.querySelector('[data-ik-role="go"]');
    const status = root.querySelector('[data-ik-role="status"]');
    const done = root.querySelector('[data-ik-role="done"]');
    const again = root.querySelector('[data-ik-role="again"]');
    if (!go || !done) return;

    const update = () => {
      const n = acks.filter((a) => a.checked).length;
      acks.forEach((a) => a.closest('li').classList.toggle('is-read', a.checked));
      go.disabled = n < acks.length;
      if (status) status.textContent = n === acks.length ? 'All read. Thank you!' : `${n} of ${acks.length} read`;
    };
    acks.forEach((a) => a.addEventListener('change', update));

    if (calm) {
      const wantCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (wantCalm) calm.checked = true;
      const apply = () => root.classList.toggle('is-calm', calm.checked);
      calm.addEventListener('change', apply);
      apply();
    }

    const show = (isDone) => {
      done.hidden = !isDone;
      if (isDone) again.focus(); else (acks[0] || go).focus();
    };
    go.addEventListener('click', () => {
      try { localStorage.setItem(KEY, 'read'); } catch (err) { /* private mode */ }
      show(true);
    });
    again.addEventListener('click', () => {
      acks.forEach((a) => { a.checked = false; });
      update();
      show(false);
    });
    update();
  });
})();
