(() => {
  'use strict';
  document.querySelectorAll('.ik-faves-platform-shelf').forEach((root) => {
    const tabs = [...root.querySelectorAll('.ik-faves-platform-shelf__tab')];
    const panels = [...root.querySelectorAll('.ik-faves-platform-shelf__panel')];
    const foot = root.querySelector('.ik-faves-platform-shelf__foot');
    const show = (i, focus) => {
      tabs.forEach((t, n) => {
        t.setAttribute('aria-selected', n === i ? 'true' : 'false');
        t.tabIndex = n === i ? 0 : -1;
        panels[n].hidden = n !== i;
      });
      if (foot) foot.textContent = 'shelf ' + (i + 1) + ' of ' + tabs.length + ': ' + tabs[i].textContent;
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => {
        let n = i;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        else return;
        e.preventDefault();
        show(n, true);
      });
    });
    show(0);
  });
})();
