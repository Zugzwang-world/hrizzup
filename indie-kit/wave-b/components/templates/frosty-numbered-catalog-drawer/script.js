(() => {
  'use strict';
  document.querySelectorAll('.ik-frosty-numbered-catalog-drawer').forEach((root) => {
    const toggle = root.querySelector('.ik-frosty-numbered-catalog-drawer__toggle');
    const drawer = root.querySelector('.ik-frosty-numbered-catalog-drawer__drawer');
    const label = root.querySelector('.ik-frosty-numbered-catalog-drawer__toggle-text');

    const setOpen = (open) => {
      if (!toggle || !drawer) return;
      toggle.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
      if (label) label.textContent = open ? 'close menu' : 'open menu';
    };

    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });
      root.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          toggle.focus();
        }
      });
    }

    const copyBtn = root.querySelector('.ik-frosty-numbered-catalog-drawer__copy');
    const code = root.querySelector('.ik-frosty-numbered-catalog-drawer__code');
    const status = root.querySelector('.ik-frosty-numbered-catalog-drawer__copied');
    let timer = 0;

    const say = (text) => {
      if (!status) return;
      status.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    };

    const fallback = () => {
      code.focus();
      code.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      say(ok ? 'copied! go paste it somewhere cosy.' : 'selected! press ctrl+c (or cmd+c) to copy.');
    };

    if (copyBtn && code) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value)
            .then(() => say('copied! go paste it somewhere cosy.'))
            .catch(fallback);
        } else {
          fallback();
        }
      });
    }
  });
})();
