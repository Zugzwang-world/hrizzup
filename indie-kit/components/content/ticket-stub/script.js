(() => {
  'use strict';
  const KEY = 'ik:ticket-stub';

  document.querySelectorAll('.ik-ticket-stub').forEach((root) => {
    const btn = root.querySelector('.ik-ticket-stub__btn');
    const stub = root.querySelector('.ik-ticket-stub__stub');
    const status = root.querySelector('.ik-ticket-stub__status');
    if (!btn || !stub) return;
    let torn = false;
    let count = 0;
    try { count = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { count = 0; }

    const render = () => {
      root.classList.toggle('ik-ticket-stub--torn', torn);
      btn.setAttribute('aria-pressed', String(torn));
      btn.textContent = torn ? 'tape it back together' : 'tear off the stub';
      if (status) {
        status.textContent = torn
          ? `RRRIP! Stub kept. You have torn ${count} ticket${count === 1 ? '' : 's'} here.`
          : 'Ticket is whole. The usher is waiting.';
      }
    };
    const toggle = () => {
      torn = !torn;
      if (torn) {
        count += 1;
        try { localStorage.setItem(KEY, String(count)); } catch (err) { /* not saved */ }
      }
      render();
    };
    btn.addEventListener('click', toggle);
    stub.addEventListener('click', () => { if (!torn) toggle(); });
    render();
  });
})();
