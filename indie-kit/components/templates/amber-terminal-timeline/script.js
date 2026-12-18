(() => {
  'use strict';
  const P = 'ik-amber-terminal-timeline';
  const KEY = 'ik:amber-terminal-timeline:crt';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const input = root.querySelector('[data-ik-cmd]');
    const form = root.querySelector(`.${P}__prompt`);
    const out = root.querySelector('[data-ik-out]');
    const crt = root.querySelector('[data-ik-crt]');
    const narrow = root.querySelector('[data-ik-narrow]');

    // scanlines: on by default, remembered
    let scan = true;
    try { scan = localStorage.getItem(KEY) !== 'off'; } catch (err) { scan = true; }
    const setScan = (on) => {
      scan = on;
      root.dataset.ikScan = on ? 'on' : 'off';
      if (crt) { crt.setAttribute('aria-pressed', String(on)); crt.textContent = `scanlines: ${on ? 'on' : 'off'}`; }
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (err) { /* private mode */ }
    };
    const setNarrow = (on) => {
      root.dataset.ikNarrow = on ? 'on' : 'off';
      if (narrow) { narrow.setAttribute('aria-pressed', String(on)); narrow.textContent = `view at 1024x768: ${on ? 'on' : 'off'}`; }
    };
    setScan(scan);
    setNarrow(false);
    if (crt) crt.addEventListener('click', () => setScan(!scan));
    if (narrow) narrow.addEventListener('click', () => setNarrow(root.dataset.ikNarrow !== 'on'));

    const go = (id, label) => {
      const target = root.querySelector(`#${id}`);
      if (!target) return;
      target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      out.textContent = `jumped to ${label}.`;
    };

    const run = (raw) => {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      if (cmd === 'help') out.textContent = 'Commands: help, warning, history, index, guestbook, crt, 1024.';
      else if (cmd === 'warning') go('ik-att-warning', 'the warning');
      else if (cmd === 'history' || cmd === 'timeline') go('ik-att-timeline', 'the history log');
      else if (cmd === 'index' || cmd === 'ls') go('ik-att-index', 'the page index');
      else if (cmd === 'guestbook') go('ik-att-guestbook', 'the guestbook');
      else if (cmd === 'crt') { setScan(!scan); out.textContent = `scanlines are ${scan ? 'on' : 'off'}.`; }
      else if (cmd === '1024') { setNarrow(root.dataset.ikNarrow !== 'on'); out.textContent = `1024x768 view is ${root.dataset.ikNarrow}.`; }
      else out.textContent = `ember: command not found: ${cmd.slice(0, 24)}. try help.`;
    };

    if (form && input && out) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        run(input.value);
        input.value = '';
      });
    }
  });
})();
