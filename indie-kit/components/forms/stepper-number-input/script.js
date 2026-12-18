(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-stepper-number-input').forEach((root) => {
    const field = root.querySelector('.ik-stepper-number-input__field');
    const note = root.querySelector('.ik-stepper-number-input__note');
    const minus = root.querySelector('[data-ik-dir="-1"]');
    const plus = root.querySelector('[data-ik-dir="1"]');
    const min = Number.isFinite(parseFloat(root.dataset.ikMin)) ? parseFloat(root.dataset.ikMin) : 0;
    const max = Number.isFinite(parseFloat(root.dataset.ikMax)) ? parseFloat(root.dataset.ikMax) : 10;
    const step = parseFloat(root.dataset.ikStep) || 1;
    const unit = parseFloat(root.dataset.ikUnit) || 0;
    const noun = root.dataset.ikNoun || 'item';
    let value = Math.min(max, Math.max(min, parseFloat(field.value) || min));
    let delay = 0;
    let repeat = 0;

    field.setAttribute('role', 'spinbutton');
    field.setAttribute('aria-valuemin', String(min));
    field.setAttribute('aria-valuemax', String(max));

    const render = (warning) => {
      field.value = String(value);
      field.setAttribute('aria-valuenow', String(value));
      minus.disabled = value <= min;
      plus.disabled = value >= max;
      const plural = value === 1 ? noun : `${noun}s`;
      const cost = unit ? ` = $${(value * unit).toFixed(2)}` : '';
      note.textContent = warning || `${value} ${plural}${cost}`;
      note.classList.toggle('is-warn', Boolean(warning));
    };

    const set = (v, fromUser) => {
      const clamped = Math.min(max, Math.max(min, v));
      const hit = clamped !== v;
      value = clamped;
      render(hit && fromUser ? (v > max ? `That's the most we can do: ${max}.` : `Can't go below ${min}.`) : '');
      if (!reduced.matches) {
        field.classList.remove('is-bump');
        void field.offsetWidth;
        field.classList.add('is-bump');
      }
    };

    const stopHold = () => { clearTimeout(delay); clearInterval(repeat); delay = 0; repeat = 0; root.querySelectorAll('.is-held').forEach((b) => b.classList.remove('is-held')); };

    [minus, plus].forEach((btn) => {
      const dir = parseInt(btn.dataset.ikDir, 10);
      btn.addEventListener('click', (e) => { if (e.detail === 0 || !btn.dataset.held) set(value + dir * step, true); delete btn.dataset.held; });
      btn.addEventListener('pointerdown', () => {
        stopHold();
        delay = setTimeout(() => {
          btn.dataset.held = '1';
          btn.classList.add('is-held');
          repeat = setInterval(() => {
            const next = value + dir * step;
            if (next < min || next > max) { stopHold(); return; }
            set(next, false);
          }, reduced.matches ? 300 : 90);
        }, 450);
      });
    });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((t) => root.addEventListener(t, stopHold, true));

    field.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); set(value + step, true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); set(value - step, true); }
      else if (e.key === 'PageUp') { e.preventDefault(); set(value + step * 5, true); }
      else if (e.key === 'PageDown') { e.preventDefault(); set(value - step * 5, true); }
      else if (e.key === 'Home') { e.preventDefault(); set(min, true); }
      else if (e.key === 'End') { e.preventDefault(); set(max, true); }
    });
    field.addEventListener('change', () => {
      const typed = parseFloat(field.value);
      set(Number.isFinite(typed) ? typed : value, true);
    });
    render('');
  });
})();
