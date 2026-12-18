(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ctx = null;

  function honk() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(330, t);
    osc.frequency.linearRampToValueAtTime(260, t + 0.25);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.32);
  }

  document.querySelectorAll('.ik-circus-stripe-sidebar-left').forEach((root) => {
    const log = root.querySelector('.ik-circus-stripe-sidebar-left__log');
    const more = root.querySelector('.ik-circus-stripe-sidebar-left__more');
    if (log && more) {
      const items = Array.from(log.children);
      const visible = parseInt(log.getAttribute('data-ik-visible') || '4', 10);
      const apply = (open) => {
        items.forEach((li, i) => { li.hidden = !open && i >= visible; });
        more.setAttribute('aria-expanded', String(open));
        more.textContent = open ? 'hide older updates' : 'show older updates';
      };
      if (items.length <= visible) more.hidden = true;
      apply(false);
      more.addEventListener('click', () => apply(more.getAttribute('aria-expanded') !== 'true'));
    }

    const btn = root.querySelector('.ik-circus-stripe-sidebar-left__honk');
    if (btn) {
      btn.addEventListener('click', () => {
        honk();
        if (reduce.matches) return;
        btn.classList.remove('is-honking');
        void btn.offsetWidth;
        btn.classList.add('is-honking');
      });
      btn.addEventListener('animationend', () => btn.classList.remove('is-honking'));
    }
  });
})();
