(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MESSAGES = {
    info: ['Did you know?', 'Your pet rock has been online for 4,012 days.'],
    ok: ['All done!', 'Your mixtape was saved to My Bedroom. Gently.'],
    warn: ['Careful...', 'Your snack supply is running dangerously low.'],
    error: ['Oops!', 'The printer is out of ink and also out of patience.']
  };
  const MARK = { info: 'i', ok: 'OK', warn: '!', error: 'x' };

  document.querySelectorAll('.ik-toast-alerts-retro').forEach((root) => {
    const stack = root.querySelector('.ik-toast-alerts-retro__stack');
    const dialog = root.querySelector('.ik-toast-alerts-retro__dialog');
    const life = parseInt(root.dataset.ikTime, 10) || 5000;
    let n = 0;

    const dismiss = (toast) => {
      if (!toast.isConnected) return;
      clearTimeout(toast._t);
      if (reduced.matches) { toast.remove(); return; }
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 260);
    };

    const toast = (kind) => {
      const [title, msg] = MESSAGES[kind];
      const el = document.createElement('div');
      el.className = `ik-toast-alerts-retro__toast ik-toast-alerts-retro__toast--${kind}`;
      el.style.setProperty('--ik-life', `${life}ms`);
      const bar = document.createElement('div');
      bar.className = 'ik-toast-alerts-retro__bar';
      const t = document.createElement('span');
      t.textContent = `${title} (${MARK[kind]})`;
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'ik-toast-alerts-retro__x';
      x.textContent = 'x';
      x.setAttribute('aria-label', `Close notice: ${title}`);
      x.addEventListener('click', () => dismiss(el));
      bar.append(t, x);
      const p = document.createElement('p');
      p.className = 'ik-toast-alerts-retro__msg';
      p.textContent = `${msg} #${(n += 1)}`;
      el.append(bar, p);
      if (!reduced.matches) {
        const timer = document.createElement('span');
        timer.className = 'ik-toast-alerts-retro__timer';
        timer.appendChild(document.createElement('span'));
        el.appendChild(timer);
      }
      stack.appendChild(el);
      while (stack.children.length > 4) stack.firstElementChild.remove();
      el._t = setTimeout(() => dismiss(el), life);
      el.addEventListener('mouseenter', () => clearTimeout(el._t));
      el.addEventListener('mouseleave', () => { el._t = setTimeout(() => dismiss(el), 1500); });
    };

    root.querySelectorAll('[data-ik-kind]').forEach((b) => b.addEventListener('click', () => toast(b.dataset.ikKind)));

    const opener = root.querySelector('[data-ik-dialog]');
    if (opener && dialog) {
      opener.addEventListener('click', () => { dialog.hidden = false; dialog.querySelector('[data-ik-close]').focus(); });
      dialog.querySelectorAll('[data-ik-close]').forEach((b) => b.addEventListener('click', () => { dialog.hidden = true; opener.focus(); }));
      dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') { dialog.hidden = true; opener.focus(); } });
    }
    // Greet the visitor so the demo is never an empty desktop.
    toast('info');
    toast('warn');
  });
})();
