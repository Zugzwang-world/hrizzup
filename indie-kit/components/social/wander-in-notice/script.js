(() => {
  'use strict';
  const KEY = 'ik:wander-in-notice';

  document.querySelectorAll('.ik-wander-in-notice').forEach((root) => {
    const zoom = root.querySelector('.ik-wander-in-notice__zoom');
    const read = root.querySelector('.ik-wander-in-notice__read');
    const mini = root.querySelector('.ik-wander-in-notice__mini');
    const ok = root.querySelector('.ik-wander-in-notice__ok');
    const set = root.querySelector('.ik-wander-in-notice__set');
    const again = root.querySelector('.ik-wander-in-notice__again');
    const best = root.querySelector('.ik-wander-in-notice__best');
    if (!zoom || !mini) return;

    const target = parseInt(root.dataset.ikBest, 10) || 90;
    if (best) best.textContent = `${target}%`;
    if (set) set.textContent = `Set zoom to ${target}%`;

    const apply = () => {
      const v = Number(zoom.value);
      mini.style.setProperty('--ik-zoom', String(v / 100));
      if (read) read.textContent = `${v}%`;
    };
    zoom.addEventListener('input', apply);
    if (set) set.addEventListener('click', () => { zoom.value = String(target); apply(); zoom.focus(); });
    apply();

    const close = (closed) => {
      root.classList.toggle('is-closed', closed);
      if (again) again.hidden = !closed;
      try { localStorage.setItem(KEY, closed ? 'closed' : 'open'); } catch (err) { /* ignore */ }
      if (closed && again) again.focus();
      else if (ok) ok.focus();
    };
    try {
      if (localStorage.getItem(KEY) === 'closed') {
        root.classList.add('is-closed');
        if (again) again.hidden = false;
      }
    } catch (err) { /* ignore */ }
    if (ok) ok.addEventListener('click', () => close(true));
    if (again) again.addEventListener('click', () => close(false));
  });
})();
