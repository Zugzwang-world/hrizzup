(() => {
  'use strict';
  const KEY = 'ik:badge-adoption-slip:count';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = () => {
    try { return parseInt(localStorage.getItem(KEY) || '0', 10) || 0; } catch (e) { return 0; }
  };
  const write = (n) => {
    try { localStorage.setItem(KEY, String(n)); } catch (e) { /* storage is off; the count just resets */ }
  };
  const say = (n) => (n === 0 ? 'Not adopted from this computer yet.'
    : n === 1 ? 'Adopted once from this computer.' : 'Adopted ' + n + ' times from this computer.');

  document.querySelectorAll('.ik-badge-adoption-slip').forEach((root) => {
    const code = root.querySelector('.ik-badge-adoption-slip__code');
    const btn = root.querySelector('.ik-badge-adoption-slip__copy');
    const status = root.querySelector('.ik-badge-adoption-slip__status');
    if (!code || !btn || !status) return;
    const idle = btn.textContent;
    const done = root.getAttribute('data-ik-done-label') || 'Copied!';
    let timer = 0;
    status.textContent = say(read());
    code.addEventListener('focus', () => code.select());

    const execCopy = () => {
      code.focus();
      code.select();
      try { return document.execCommand('copy'); } catch (e) { return false; }
    };
    const finish = (ok) => {
      if (!ok) {
        status.textContent = 'Your browser said no. The code is selected: press Ctrl+C (or Cmd+C).';
        return;
      }
      const n = read() + 1;
      write(n);
      status.textContent = say(n);
      root.classList.remove('ik-badge-adoption-slip--taken');
      if (!reduce) void root.offsetWidth;
      root.classList.add('ik-badge-adoption-slip--taken');
      btn.textContent = done;
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = idle; }, 2000);
    };

    btn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.value).then(() => finish(true), () => finish(execCopy()));
      } else {
        finish(execCopy());
      }
    });
  });
})();
