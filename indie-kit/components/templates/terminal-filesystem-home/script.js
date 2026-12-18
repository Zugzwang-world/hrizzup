(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-terminal-filesystem-home').forEach((root) => {
    const q = (s) => root.querySelector('.ik-terminal-filesystem-home__' + s);
    const splash = q('splash');
    const btn = q('enter-btn');
    if (btn && splash) {
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        splash.hidden = false;
        btn.setAttribute('aria-expanded', String(!open));
        if (open) {
          splash.querySelector('.ik-terminal-filesystem-home__poem').hidden = true;
          splash.querySelector('.ik-terminal-filesystem-home__path').hidden = true;
          splash.querySelector('.ik-terminal-filesystem-home__hint').textContent = '(folded. press again to unfold)';
          btn.textContent = '/entrance';
        } else {
          splash.querySelector('.ik-terminal-filesystem-home__poem').hidden = false;
          splash.querySelector('.ik-terminal-filesystem-home__path').hidden = false;
          splash.querySelector('.ik-terminal-filesystem-home__hint').textContent = '(press to fold the entrance away)';
          btn.textContent = '/home';
        }
      });
    }

    // Stats fall back to ??? placeholders if this block never runs.
    const visitors = q('visitors');
    const updated = q('updated');
    let n = parseInt(root.dataset.ikVisitors, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem('ik:terminal-filesystem-home'), 10);
      if (!Number.isNaN(saved)) n = saved;
      n += 1;
      localStorage.setItem('ik:terminal-filesystem-home', String(n));
    } catch (err) { n += 1; }
    if (visitors) visitors.textContent = String(n);
    if (updated) updated.textContent = root.dataset.ikUpdated || '??/??/??';
    const state = q('scriptstate');
    if (state) { state.dataset.state = 'on'; state.querySelector('span').textContent = reduce ? 'running (calm mode)' : 'running'; }
  });
})();
