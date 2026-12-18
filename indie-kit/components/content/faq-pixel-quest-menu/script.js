(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-faq-pixel-quest-menu').forEach((root) => {
    const tabs = [...root.querySelectorAll('.ik-faq-pixel-quest-menu__q')];
    const panel = root.querySelector('.ik-faq-pixel-quest-menu__dialog');
    const out = root.querySelector('.ik-faq-pixel-quest-menu__text');
    const skip = root.querySelector('.ik-faq-pixel-quest-menu__skip');
    const speed = Math.max(5, parseInt(root.dataset.ikSpeed, 10) || 22);
    let timer = 0;
    let full = '';

    const finish = () => {
      clearInterval(timer);
      timer = 0;
      out.textContent = full;
      skip.hidden = true;
    };

    const say = (tab, instant) => {
      full = tab.dataset.answer;
      panel.setAttribute('aria-labelledby', tab.id);
      clearInterval(timer);
      if (reduce || instant) { finish(); return; }
      let i = 0;
      out.textContent = '';
      skip.hidden = false;
      timer = setInterval(() => {
        i += 1;
        out.textContent = full.slice(0, i);
        if (i >= full.length) finish();
      }, speed);
    };

    const select = (tab, focus, instant) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      say(tab, instant);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); select(tabs[n], true); }
      });
    });
    skip.addEventListener('click', finish);
    select(tabs[0], false, true);
  });
})();
