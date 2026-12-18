(() => {
  'use strict';
  const KEY = 'ik:trophy-room-popup-panel';

  document.querySelectorAll('.ik-trophy-room-popup-panel').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const win = q('[data-ik-window]');
    const reopen = q('[data-ik-reopen]');
    const reopenCount = q('[data-ik-reopen-count]');
    const toast = q('[data-ik-toast]');
    const fill = q('.ik-trophy-room-popup-panel__meter-fill');
    const items = [...root.querySelectorAll('.ik-trophy-room-popup-panel__item')];
    const lamp = q('[data-ik-do="lamp"]');
    const plant = q('[data-ik-do="plant"]');
    const radio = q('[data-ik-do="radio"]');
    const waterEl = q('[data-ik-water]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let state = { got: [], water: 0, hinted: [], lampWasOn: false, closedOnce: false };
    let toastTimer = 0;
    let ctx = null;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Array.isArray(saved.got)) state = Object.assign(state, saved);
    } catch (err) { /* start fresh */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ } };
    const byId = (id) => items.find((li) => li.dataset.ikId === id);
    const pts = (li) => parseInt(li.dataset.ikPts, 10) || 0;
    const total = items.reduce((n, li) => n + pts(li), 0);

    const draw = () => {
      let score = 0;
      items.forEach((li) => {
        const got = state.got.includes(li.dataset.ikId);
        li.dataset.ikGot = String(got);
        if (!li.dataset.ikOpen) li.dataset.ikOpen = 'false';
        if (got) score += pts(li);
      });
      q('[data-ik-points]').textContent = String(score);
      q('[data-ik-max]').textContent = String(total);
      fill.style.width = `${total ? (score / total) * 100 : 0}%`;
      reopenCount.textContent = `${state.got.length}/${items.length}`;
      waterEl.textContent = `${Math.min(state.water, 3)}/3`;
      root.style.setProperty('--ik-grow', String(0.8 + Math.min(state.water, 3) * 0.1));
    };

    const showToast = (text) => {
      toast.textContent = text;
      toast.dataset.ikShow = 'true';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.dataset.ikShow = 'false'; }, 3200);
    };
    const unlock = (id) => {
      if (state.got.includes(id)) return;
      const li = byId(id);
      if (!li) return;
      state.got.push(id);
      save(); draw();
      showToast(`Achievement unlocked: ${li.querySelector('.ik-trophy-room-popup-panel__name').textContent} (+${pts(li)})`);
      const others = items.filter((x) => x.dataset.ikId !== 'all');
      if (others.every((x) => state.got.includes(x.dataset.ikId))) setTimeout(() => unlock('all'), reduce.matches ? 50 : 1500);
    };

    const openWin = () => {
      win.hidden = false; reopen.hidden = true;
      win.dataset.ikClosing = 'false';
      if (!state.got.includes('welcome')) unlock('welcome');
      if (state.closedOnce) unlock('tidy');
    };
    const closeWin = () => {
      if (win.hidden) return;
      state.closedOnce = true; save();
      const finish = () => { win.hidden = true; reopen.hidden = false; reopen.focus(); };
      if (reduce.matches) { finish(); return; }
      win.dataset.ikClosing = 'true';
      setTimeout(finish, 420);
    };

    q('[data-ik-close]').addEventListener('click', closeWin);
    reopen.addEventListener('click', openWin);
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !win.hidden) closeWin(); });

    items.forEach((li) => li.querySelector('button').addEventListener('click', (e) => {
      const open = li.dataset.ikOpen !== 'true';
      li.dataset.ikOpen = String(open);
      e.currentTarget.setAttribute('aria-expanded', String(open));
      if (open && !state.got.includes(li.dataset.ikId) && !li.hasAttribute('data-ik-secret')) {
        if (!state.hinted.includes(li.dataset.ikId)) { state.hinted.push(li.dataset.ikId); save(); }
        if (state.hinted.length >= 3) unlock('curious');
      }
    }));

    lamp.addEventListener('click', () => {
      const on = root.dataset.ikLamp !== 'on';
      root.dataset.ikLamp = on ? 'on' : 'off';
      lamp.setAttribute('aria-pressed', String(on));
      if (on) { state.lampWasOn = true; save(); unlock('light'); } else if (state.lampWasOn) unlock('dark');
    });
    plant.addEventListener('click', () => {
      state.water += 1; save(); draw();
      if (state.water >= 3) unlock('plant');
    });
    radio.addEventListener('click', () => {
      radio.dataset.ikPlaying = 'false'; void radio.offsetWidth; radio.dataset.ikPlaying = 'true';
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        [392, 494, 587].forEach((f, i) => {
          const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime + i * 0.14;
          o.type = 'triangle'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
          o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.35);
        });
      } catch (err) { /* silent radio */ }
      unlock('radio');
    });
    q('[data-ik-reset]').addEventListener('click', () => {
      state = { got: [], water: 0, hinted: [], lampWasOn: false, closedOnce: false };
      items.forEach((li) => { li.dataset.ikOpen = 'false'; li.querySelector('button').setAttribute('aria-expanded', 'false'); });
      root.dataset.ikLamp = 'off'; lamp.setAttribute('aria-pressed', 'false');
      save(); draw(); showToast('Trophies reset. Fresh shelf!');
    });

    draw();
    if (state.got.includes('welcome')) { win.hidden = false; } else { openWin(); }
  });
})();
