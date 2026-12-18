(() => {
  'use strict';
  const KEY = 'ik:animation-warning-gate';

  document.querySelectorAll('.ik-animation-warning-gate').forEach((root) => {
    const gate = root.querySelector('[data-view="gate"]');
    const inside = root.querySelector('[data-view="inside"]');
    const freezeBtn = root.querySelector('[data-action="freeze"]');
    const enterBtn = root.querySelector('[data-action="enter"]');
    const backBtn = root.querySelector('[data-action="back"]');
    const mode = root.querySelector('[data-field="mode"]');
    let frozen = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const s = localStorage.getItem(KEY);
      if (s === 'frozen') frozen = true;
      else if (s === 'moving') frozen = false;
    } catch (err) { /* ignore */ }

    const render = () => {
      root.classList.toggle('ik-animation-warning-gate--frozen', frozen);
      freezeBtn.textContent = 'freeze animations: ' + (frozen ? 'on' : 'off');
      freezeBtn.setAttribute('aria-pressed', String(frozen));
      mode.textContent = frozen ? 'Everything is holding still for you. You can unfreeze it from the gate.' : 'Everything is moving. Enjoy!';
    };
    freezeBtn.addEventListener('click', () => {
      frozen = !frozen;
      render();
      try { localStorage.setItem(KEY, frozen ? 'frozen' : 'moving'); } catch (err) { /* ignore */ }
    });
    const show = (inView) => {
      gate.hidden = inView;
      inside.hidden = !inView;
      (inView ? backBtn : enterBtn).focus();
    };
    enterBtn.addEventListener('click', () => show(true));
    backBtn.addEventListener('click', () => show(false));
    render();
  });
})();
