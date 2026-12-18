(() => {
  'use strict';
  const P = 'ik-dialog-error-popup';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const trigger = root.querySelector(`.${P}__trigger`);
    const veil = root.querySelector(`.${P}__veil`);
    const okBtn = root.querySelector(`.${P}__btn--ok`);
    const detailsBtn = root.querySelector(`.${P}__btn--details`);
    const more = root.querySelector(`.${P}__more`);
    const counter = root.querySelector(`.${P}__count`);
    const box = root.querySelector(`.${P}__box`);
    if (!trigger || !veil || !okBtn || !box) return;

    const soundOn = root.dataset.ikSound !== 'off';
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let errors = 0;
    let ctx = null;

    // Two short square-wave notes, made only after a click.
    const beep = () => {
      if (!soundOn) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = ctx || new AC();
        [330, 220].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = ctx.currentTime + i * 0.14;
          osc.type = 'square';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.04, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.13);
        });
      } catch (err) { /* sound is a bonus */ }
    };

    const open = (quiet) => {
      errors += 1;
      if (counter) counter.textContent = `Errors so far: ${errors}`;
      veil.hidden = false;
      if (more) more.hidden = true;
      if (detailsBtn) detailsBtn.setAttribute('aria-expanded', 'false');
      if (!reduce) {
        box.style.animation = 'none';
        void box.offsetWidth;
        box.style.animation = '';
      }
      if (quiet !== true) beep();
      okBtn.focus({ preventScroll: true });
    };
    const close = () => {
      veil.hidden = true;
      trigger.focus();
    };

    trigger.addEventListener('click', () => open(false));
    if (root.dataset.ikOpen === 'load') open(true);
    okBtn.addEventListener('click', close);
    if (detailsBtn && more) {
      detailsBtn.addEventListener('click', () => {
        more.hidden = !more.hidden;
        detailsBtn.setAttribute('aria-expanded', String(!more.hidden));
      });
    }
    veil.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
      } else if (ev.key === 'Tab') {
        const items = [detailsBtn, okBtn].filter(Boolean);
        const first = items[0];
        const last = items[items.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
  });
})();
