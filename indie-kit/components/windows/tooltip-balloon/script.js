(() => {
  'use strict';

  document.querySelectorAll('.ik-tooltip-balloon').forEach((root, inst) => {
    const tip = root.querySelector('.ik-tooltip-balloon__tip');
    if (!tip) return;
    if (inst > 0) tip.id = `${tip.id || 'ik-tb-tip'}-${inst}`;
    const delay = parseInt(root.dataset.ikDelay, 10) || 450;
    const autoclose = parseInt(root.dataset.ikAutoclose, 10) || 0;
    let timer = 0;
    let current = null;

    const hideTip = () => {
      clearTimeout(timer);
      tip.hidden = true;
      if (current) current.removeAttribute('aria-describedby');
      current = null;
    };

    const showTip = (el) => {
      tip.textContent = el.getAttribute('data-ik-tip');
      tip.hidden = false;
      el.setAttribute('aria-describedby', tip.id);
      current = el;
      const r = root.getBoundingClientRect();
      const t = el.getBoundingClientRect();
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      let left = t.left - r.left + 6;
      left = Math.max(0, Math.min(left, r.width - w));
      let top = t.bottom - r.top + 8;
      if (top + h > r.height) top = t.top - r.top - h - 6;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };

    const arm = (el) => {
      clearTimeout(timer);
      timer = setTimeout(() => showTip(el), delay);
    };

    root.querySelectorAll('[data-ik-tip]').forEach((el) => {
      el.addEventListener('pointerenter', () => arm(el));
      el.addEventListener('pointerleave', hideTip);
      el.addEventListener('focus', () => arm(el));
      el.addEventListener('blur', hideTip);
      el.addEventListener('pointerdown', hideTip);
    });

    // Balloons: a button with aria-controls opens one, the x or Escape closes it.
    const balloons = [...root.querySelectorAll('.ik-tooltip-balloon__balloon')];
    const closeBalloon = (b) => {
      b.hidden = true;
      const opener = root.querySelector(`[aria-controls="${b.id}"]`);
      if (opener) opener.setAttribute('aria-expanded', 'false');
      clearTimeout(b._ikTimer);
    };
    balloons.forEach((b) => {
      const opener = root.querySelector(`[aria-controls="${b.id}"]`);
      const x = b.querySelector('.ik-tooltip-balloon__close');
      if (x) x.addEventListener('click', () => { closeBalloon(b); if (opener) opener.focus(); });
      if (!opener) return;
      opener.addEventListener('click', () => {
        const opening = b.hidden;
        balloons.forEach(closeBalloon);
        hideTip();
        if (opening) {
          b.hidden = false;
          opener.setAttribute('aria-expanded', 'true');
          if (autoclose) b._ikTimer = setTimeout(() => closeBalloon(b), autoclose);
        }
      });
    });

    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      hideTip();
      balloons.forEach(closeBalloon);
    });
  });
})();
