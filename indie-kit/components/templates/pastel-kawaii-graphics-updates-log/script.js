(() => {
  'use strict';
  const KEY = 'ik:pastel-kawaii-graphics-updates-log';
  const RING = ['Peach Pit Pixels', 'Marshmallow Mail', 'Tiny Teacup Sprites', 'Soda Float Studio', 'Moth & Moon Graphics'];

  document.querySelectorAll('.ik-pastel-kawaii-graphics-updates-log').forEach((root) => {
    // hit counter: starts from data-ik-start, +1 per new session
    let total = parseInt(root.dataset.ikStart, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY + ':total') || '', 10);
      total = Number.isFinite(saved) ? saved : total;
      if (!sessionStorage.getItem(KEY + ':seen')) { total += 1; sessionStorage.setItem(KEY + ':seen', '1'); }
      localStorage.setItem(KEY + ':total', String(total));
    } catch (e) { total += 1; }
    root.querySelector('[data-ik-total]').textContent = String(total).padStart(6, '0');
    root.querySelector('[data-ik-total-sr]').textContent = String(total);

    // visitors online: a gentle pretend wobble
    const online = root.querySelector('[data-ik-online]');
    const dots = root.querySelector('[data-ik-online-dots]');
    let n = 2;
    const showOnline = () => { online.textContent = String(n); dots.textContent = '\u2661'.repeat(n); };
    showOnline();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) {
      setInterval(() => {
        if (document.hidden) return;
        n = Math.max(1, Math.min(5, n + (Math.random() < 0.5 ? -1 : 1)));
        showOnline();
      }, 6000);
    }

    // copy link-back code
    const code = root.querySelector('[data-ik-code]');
    const copied = root.querySelector('[data-ik-copied]');
    root.querySelector('[data-ik-copy]').addEventListener('click', () => {
      code.focus(); code.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      copied.textContent = ok ? 'copied! thank you \u2661' : 'press ctrl+c to copy \u2661';
    });

    // webring
    let ring = 0;
    const ringName = root.querySelector('[data-ik-ring-name]');
    root.querySelectorAll('[data-ik-ring]').forEach((b) => b.addEventListener('click', () => {
      ring = (ring + Number(b.dataset.ikRing) + RING.length) % RING.length;
      ringName.textContent = RING[ring];
    }));

    // older updates
    const more = root.querySelector('[data-ik-more]');
    const old = root.querySelectorAll('[data-ik-updates] .ik-pastel-kawaii-graphics-updates-log__old');
    more.addEventListener('click', () => {
      const open = more.getAttribute('aria-expanded') !== 'true';
      old.forEach((li) => { li.hidden = !open; });
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'hide older updates' : 'show older updates (back to 2023)';
    });
  });
})();
