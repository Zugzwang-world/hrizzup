(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-taskbar-project-showcase').forEach((root) => {
    const apps = Array.from(root.querySelectorAll('.ik-taskbar-project-showcase__app'));
    const tasks = Array.from(root.querySelectorAll('.ik-taskbar-project-showcase__task'));
    const win = root.querySelector('.ik-taskbar-project-showcase__window');
    const title = root.querySelector('.ik-taskbar-project-showcase__wintitle');
    const text = root.querySelector('.ik-taskbar-project-showcase__wintext');
    const next = root.querySelector('.ik-taskbar-project-showcase__next');
    if (!apps.length || !win) return;
    let current = 0;
    const select = (n) => {
      current = (n + apps.length) % apps.length;
      apps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
      tasks.forEach((t, i) => t.classList.toggle('is-active', i === current));
      const task = tasks[current];
      if (title) title.textContent = apps[current].textContent;
      if (text && task) text.textContent = task.getAttribute('data-ik-text') || '';
      if (!reduce.matches) {
        win.style.animation = 'none';
        void win.offsetWidth;
        win.style.animation = '';
      }
    };
    apps.forEach((b, i) => b.addEventListener('click', () => select(i)));
    if (next) next.addEventListener('click', () => select(current + 1));
  });
})();
