(() => {
  'use strict';

  document.querySelectorAll('.ik-code-block-retro').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => root.querySelector(`#${t.getAttribute('aria-controls')}`));
    const msg = root.querySelector('.ik-code-block-retro__msg');
    const copy = root.querySelector('.ik-code-block-retro__copy');
    let current = 0;
    let timer = 0;

    const say = (text) => { msg.textContent = text; };
    const select = (i, focus) => {
      current = i;
      tabs.forEach((t, n) => {
        t.setAttribute('aria-selected', String(n === i));
        t.tabIndex = n === i ? 0 : -1;
        panels[n].hidden = n !== i;
      });
      if (focus) tabs[i].focus();
      say(`Ln 1, Col 1 - ${tabs[i].textContent}`);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (event) => {
        let to = -1;
        if (event.key === 'ArrowRight') to = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') to = (i + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') to = 0;
        else if (event.key === 'End') to = tabs.length - 1;
        if (to >= 0) { event.preventDefault(); select(to, true); }
      });
    });

    const fallbackCopy = (text) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      area.remove();
      return ok;
    };

    copy.addEventListener('click', () => {
      const text = panels[current].querySelector('code').innerText.replace(/^\d+\s*/gm, '');
      const done = (ok) => {
        say(ok ? `Copied ${tabs[current].textContent} to the clipboard.` : 'Copy blocked - select the text instead.');
        window.clearTimeout(timer);
        timer = window.setTimeout(() => say(`Ln 1, Col 1 - ${tabs[current].textContent}`), 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => done(true), () => done(fallbackCopy(text)));
      } else {
        done(fallbackCopy(text));
      }
    });
  });
})();
