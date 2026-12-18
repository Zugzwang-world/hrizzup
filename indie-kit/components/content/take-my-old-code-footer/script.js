(() => {
  'use strict';
  const KEY = 'ik:take-my-old-code-footer';

  const fallbackCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    return ok;
  };

  document.querySelectorAll('.ik-take-my-old-code-footer').forEach((root) => {
    const count = root.querySelector('.ik-take-my-old-code-footer__count');
    const status = root.querySelector('.ik-take-my-old-code-footer__status');
    let tally = parseInt(root.dataset.ikTally, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) tally = saved;
    } catch (err) { /* private mode: keep the starting number */ }
    if (count) count.textContent = String(tally);

    root.querySelectorAll('.ik-take-my-old-code-footer__copy').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const card = btn.closest('.ik-take-my-old-code-footer__card');
        const code = card.querySelector('code').textContent;
        const name = card.querySelector('h3').textContent;
        let ok = false;
        try {
          await navigator.clipboard.writeText(code);
          ok = true;
        } catch (err) {
          ok = fallbackCopy(code);
        }
        if (status) status.textContent = ok ? `"${name}" is in your clipboard. Enjoy!` : 'Could not copy here - select the box and copy by hand.';
        if (!ok) return;
        tally += 1;
        try { localStorage.setItem(KEY, String(tally)); } catch (err) { /* ignore */ }
        if (count) {
          count.textContent = String(tally);
          count.classList.remove('ik-take-my-old-code-footer__count--bump');
          void count.offsetWidth;
          count.classList.add('ik-take-my-old-code-footer__count--bump');
        }
      });
    });
  });
})();
