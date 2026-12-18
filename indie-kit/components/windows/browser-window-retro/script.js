(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-browser-window-retro').forEach((root) => {
    const q = (s) => root.querySelector('.ik-browser-window-retro__' + s);
    const view = q('view');
    const url = q('url');
    const msg = q('msg');
    const form = q('location');
    const pages = [...root.querySelectorAll('[data-ik-url]')];
    const missing = root.querySelector('[data-ik-missing]');
    const cmd = (n) => root.querySelector('[data-ik-cmd="' + n + '"]');
    if (!view || !url || !pages.length) return;

    const loadMs = reduced ? 150 : Math.max(100, parseInt(root.dataset.ikLoad, 10) || 700);
    root.style.setProperty('--ik-load-time', loadMs + 'ms');
    const home = pages[0].dataset.ikUrl;
    const stack = [home];
    let index = 0;
    let timer = 0;

    const find = (u) => pages.find((p) => p.dataset.ikUrl === u);
    const show = (u) => {
      const hit = find(u);
      pages.forEach((p) => { p.hidden = true; });
      if (hit) { hit.hidden = false; document.title = hit.dataset.ikTitle || document.title; }
      else if (missing) {
        missing.querySelector('.ik-browser-window-retro__missing-url').textContent = u;
        missing.hidden = false;
      }
      url.value = u;
      view.scrollTop = 0;
    };
    const buttons = () => {
      cmd('back').disabled = index === 0;
      cmd('forward').disabled = index >= stack.length - 1;
    };
    const finish = (u) => {
      root.classList.remove('ik-browser-window-retro--loading');
      cmd('stop').disabled = true;
      show(u);
      msg.textContent = find(u) ? 'Document: Done' : 'Error: page not found';
      buttons();
    };
    const load = (u) => {
      clearTimeout(timer);
      root.classList.add('ik-browser-window-retro--loading');
      cmd('stop').disabled = false;
      msg.textContent = 'Opening ' + u + '...';
      // restart the progress animation
      const fill = q('fill');
      fill.style.animation = 'none';
      void fill.offsetWidth;
      fill.style.animation = '';
      timer = setTimeout(() => finish(u), loadMs);
    };
    const go = (u) => {
      u = u.trim();
      if (!u) return;
      if (!/^[a-z]+:\/\//i.test(u)) u = 'starfish://' + u.replace(/^\/+/, '');
      stack.length = index + 1;
      stack.push(u);
      index += 1;
      load(u);
    };

    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-ik-go]');
      if (a) { e.preventDefault(); go(a.dataset.ikGo); }
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); go(url.value); });
    cmd('back').addEventListener('click', () => { if (index > 0) { index -= 1; load(stack[index]); } });
    cmd('forward').addEventListener('click', () => { if (index < stack.length - 1) { index += 1; load(stack[index]); } });
    cmd('reload').addEventListener('click', () => load(stack[index]));
    cmd('home').addEventListener('click', () => { if (stack[index] !== home) go(home); else load(home); });
    cmd('stop').addEventListener('click', () => {
      clearTimeout(timer);
      root.classList.remove('ik-browser-window-retro--loading');
      cmd('stop').disabled = true;
      msg.textContent = 'Transfer interrupted!';
    });
    show(home);
    buttons();
  });
})();
