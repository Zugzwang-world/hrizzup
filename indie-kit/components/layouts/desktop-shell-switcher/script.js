(() => {
  'use strict';
  const KEY = 'ik:desktop-shell-switcher';
  const SHELLS = ['classic', 'millennium', 'pro', 'pocket', 'cards'];
  const NAMES = { readme: 'Read Me', pictures: 'Pictures', display: 'Display', bin: 'Bin' };
  const START_POS = { readme: [90, 16], pictures: [250, 250], display: [120, 110], bin: [200, 40] };

  document.querySelectorAll('.ik-desktop-shell-switcher').forEach((root) => {
    const P = 'ik-desktop-shell-switcher__';
    const q = (s) => root.querySelector(s);
    const wins = {};
    root.querySelectorAll('[data-ik-win]').forEach((w) => { wins[w.dataset.ikWin] = w; });
    const tasks = q('[data-ik-tasks]');
    const menu = q('[data-ik-menu]');
    const startBtn = q('[data-ik-start]');
    let z = 2;
    let active = null;
    const mobile = () => root.dataset.ikShell === 'pocket' || root.dataset.ikShell === 'cards';

    // ---- shells
    const setShell = (name) => {
      if (!SHELLS.includes(name)) name = 'classic';
      root.dataset.ikShell = name;
      root.querySelectorAll('input[name="ik-dss-shell"]').forEach((r) => { r.checked = r.value === name; });
      Object.values(wins).forEach((w) => { if (!w.hidden) { w.style.left = ''; w.style.top = ''; place(w); } });
      try { localStorage.setItem(KEY, name); } catch (err) { /* private mode */ }
    };

    // ---- windows
    const place = (w) => {
      const key = w.dataset.ikWin;
      const deskW = w.parentElement.clientWidth;
      const maxLeft = Math.max(0, deskW - Math.min(420, deskW * 0.92));
      w.style.left = Math.min(START_POS[key][0] + 70, maxLeft) + 'px';
      w.style.top = START_POS[key][1] + 'px';
    };
    const syncTasks = () => {
      tasks.textContent = '';
      Object.keys(wins).forEach((k) => {
        const w = wins[k];
        if (w.hidden) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = P + 'task';
        b.textContent = NAMES[k];
        b.setAttribute('aria-label', NAMES[k]);
        b.setAttribute('aria-pressed', String(active === k && !w.classList.contains(P + 'win--min')));
        b.addEventListener('click', () => {
          if (active === k && !w.classList.contains(P + 'win--min')) w.classList.add(P + 'win--min');
          else { w.classList.remove(P + 'win--min'); focus(k); }
          syncTasks();
        });
        tasks.appendChild(b);
      });
    };
    const focus = (k) => {
      active = k;
      Object.entries(wins).forEach(([n, w]) => { w.dataset.ikActive = n === k ? '1' : '0'; });
      wins[k].style.zIndex = String(z += 1);
    };
    const open = (k) => {
      const w = wins[k];
      if (w.hidden) { w.hidden = false; w.classList.remove(P + 'win--min'); place(w); }
      w.classList.remove(P + 'win--min');
      focus(k);
      syncTasks();
      closeMenu();
    };
    const close = (k) => {
      wins[k].hidden = true;
      if (active === k) active = null;
      syncTasks();
    };
    root.querySelectorAll('[data-ik-open]').forEach((b) => b.addEventListener('click', () => open(b.dataset.ikOpen)));
    Object.entries(wins).forEach(([k, w]) => {
      w.addEventListener('pointerdown', () => { if (active !== k) { focus(k); syncTasks(); } });
      w.querySelector('[data-ik-close]').addEventListener('click', () => close(k));
      w.querySelector('[data-ik-min]').addEventListener('click', () => { w.classList.add(P + 'win--min'); active = null; syncTasks(); });
      // drag by the title bar (pointer only; every action also works by keyboard)
      const bar = w.querySelector('[data-ik-drag]');
      let drag = null;
      bar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || mobile()) return;
        drag = { dx: e.clientX - w.offsetLeft, dy: e.clientY - w.offsetTop };
        try { bar.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      });
      bar.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const desk = w.parentElement;
        w.style.left = Math.max(0, Math.min(desk.clientWidth - 60, e.clientX - drag.dx)) + 'px';
        w.style.top = Math.max(0, Math.min(desk.clientHeight - 30, e.clientY - drag.dy)) + 'px';
      });
      const end = () => { drag = null; };
      bar.addEventListener('pointerup', end);
      bar.addEventListener('pointercancel', end);
    });

    // ---- start menu
    function closeMenu() { menu.hidden = true; startBtn.setAttribute('aria-expanded', 'false'); }
    startBtn.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      startBtn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    root.addEventListener('click', (e) => { if (!e.target.closest('[data-ik-menu], [data-ik-start]')) closeMenu(); });
    q('[data-ik-cycle]').addEventListener('click', () => { setShell(SHELLS[(SHELLS.indexOf(root.dataset.ikShell) + 1) % SHELLS.length]); closeMenu(); });
    root.querySelectorAll('input[name="ik-dss-shell"]').forEach((r) => r.addEventListener('change', () => setShell(r.value)));

    // ---- bin
    const binMsg = q('[data-ik-binmsg]');
    root.querySelectorAll('[data-ik-restore]').forEach((b) => b.addEventListener('click', () => {
      const li = b.closest('li');
      const name = li.querySelector('span').textContent;
      li.remove();
      const left = q('[data-ik-binlist]').children.length;
      binMsg.textContent = 'Restored ' + name + ' (to nowhere in particular). ' + (left ? left + ' items left.' : 'The bin is empty.');
    }));

    // ---- clock (no sweeping hand: updates twice a minute)
    const clock = q('[data-ik-clock]');
    const tick = () => { const d = new Date(); clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    tick();
    setInterval(tick, 30000);

    let saved = root.dataset.ikShell;
    try { saved = localStorage.getItem(KEY) || saved; } catch (err) { /* private mode */ }
    setShell(saved);
    open('pictures');
    open('readme');
  });
})();
