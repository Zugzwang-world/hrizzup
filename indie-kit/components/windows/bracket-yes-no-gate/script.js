(() => {
  'use strict';
  const KEY = 'ik:bracket-yes-no-gate';
  document.querySelectorAll('.ik-bracket-yes-no-gate').forEach((root) => {
    const reply = root.querySelector('.ik-bracket-yes-no-gate__reply');
    const site = document.getElementById('ik-demo-site');
    const remember = root.dataset.ikRemember === 'true';
    const open = () => {
      root.hidden = true;
      if (site) site.hidden = false;
    };
    if (remember) {
      try { if (localStorage.getItem(KEY) === 'yes') open(); } catch (e) { /* storage unavailable */ }
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ik-choice]');
      if (!b) return;
      if (b.dataset.ikChoice === 'yes') {
        if (remember) { try { localStorage.setItem(KEY, 'yes'); } catch (err) { /* ignore */ } }
        open();
      } else {
        reply.textContent = 'ok. no hard feelings. you can close this tab.';
      }
    });
    root.addEventListener('keydown', (e) => {
      const btns = [...root.querySelectorAll('[data-ik-choice]')];
      const i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { btns[(i + 1) % btns.length].focus(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { btns[(i + btns.length - 1) % btns.length].focus(); e.preventDefault(); }
    });
    const again = document.querySelector('.ik-demo__again');
    if (again) {
      again.addEventListener('click', (e) => {
        e.preventDefault();
        root.hidden = false;
        reply.textContent = '';
        if (site) site.hidden = true;
        root.querySelector('[data-ik-choice]').focus();
      });
    }
  });
})();
