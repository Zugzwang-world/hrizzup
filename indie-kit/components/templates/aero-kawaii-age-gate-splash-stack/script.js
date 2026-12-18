(() => {
  'use strict';
  document.querySelectorAll('.ik-aero-kawaii-age-gate-splash-stack').forEach((root) => {
    const agree = root.querySelector('[data-agree]');
    const enter = root.querySelector('[data-enter]');
    const welcome = root.querySelector('[data-welcome]');
    agree.addEventListener('change', () => {
      enter.setAttribute('aria-disabled', String(!agree.checked));
      if (!agree.checked) welcome.hidden = true;
    });
    enter.addEventListener('click', (e) => {
      e.preventDefault();
      if (enter.getAttribute('aria-disabled') === 'true') return;
      welcome.hidden = false;
    });

    const code = root.querySelector('[data-code]');
    const msg = root.querySelector('[data-copy-msg]');
    root.querySelector('[data-copy]').addEventListener('click', () => {
      code.select();
      let ok = false;
      try { ok = !!(navigator.clipboard && navigator.clipboard.writeText); if (ok) navigator.clipboard.writeText(code.value).catch(() => {}); } catch (e) { ok = false; }
      if (!ok) { try { ok = document.execCommand('copy'); } catch (e) { ok = false; } }
      msg.textContent = ok ? 'copied!' : 'selected, press Ctrl+C';
    });
  });
})();
