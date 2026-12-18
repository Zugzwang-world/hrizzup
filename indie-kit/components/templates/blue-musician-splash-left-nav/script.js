(() => {
  'use strict';
  const KEY = 'ik:blue-musician-splash-left-nav';
  const P = 'ik-blue-musician-splash-left-nav';

  // Short original tunes: semitones from A3 (null = rest), one step is an eighth note.
  const TUNES = [
    { wave: 'sine', bpm: 84, notes: [0, 3, 7, 10, 7, 3, 5, 8, 12, 8, 5, 3, 0, null, 3, null] },
    { wave: 'triangle', bpm: 96, notes: [7, null, 5, 7, 10, null, 7, 5, 3, null, 5, 7, 3, null, 0, null] },
    { wave: 'sine', bpm: 72, notes: [0, 5, 7, 12, 10, 7, 5, 3, 2, 5, 7, 10, 7, 5, 2, null] },
    { wave: 'triangle', bpm: 66, notes: [3, null, 10, null, 8, null, 7, null, 5, null, 8, null, 7, null, 3, null] },
    { wave: 'sine', bpm: 78, notes: [-2, 3, 7, 3, -2, 5, 8, 5, 0, 3, 7, 12, 10, 7, 3, null] }
  ];
  const fmt = (s) => '0:' + String(Math.max(0, Math.floor(s))).padStart(2, '0');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const views = new Map([...root.querySelectorAll('[data-ik-view]')].map((v) => [v.dataset.ikView, v]));
    const site = root.querySelector('[data-ik-site]');
    const navLinks = [...root.querySelectorAll('[data-ik-nav]')];
    const filters = [...root.querySelectorAll('[data-ik-filter]')];
    let ctx = null;
    let active = null;

    const stopAll = () => {
      if (active) active.stop();
    };

    const show = (name) => {
      if (name !== 'archive' && name !== 'home' && name !== 'splash') return;
      stopAll();
      views.forEach((v, k) => { v.hidden = k !== name; });
      if (site) site.hidden = name === 'splash';
      navLinks.forEach((a) => {
        const on = a.dataset.ikNav === name;
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    };
    root.querySelectorAll('[data-ik-go]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      show(a.dataset.ikGo);
    }));
    navLinks.forEach((a) => {
      if (a.hasAttribute('data-ik-go')) return;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        navLinks.forEach((x) => x.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
      });
    });
    show(root.dataset.ikStart || 'home');

    // archive filter
    filters.forEach((f) => f.addEventListener('click', (e) => {
      e.preventDefault();
      show('archive');
      filters.forEach((x) => x.removeAttribute('aria-current'));
      f.setAttribute('aria-current', 'true');
      const kind = f.dataset.ikFilter;
      root.querySelectorAll('[data-ik-kind]').forEach((r) => { r.hidden = kind !== 'all' && r.dataset.ikKind !== kind; });
      root.querySelectorAll('[data-ik-year]').forEach((y) => { y.hidden = !y.querySelector('[data-ik-kind]:not([hidden])'); });
    }));

    // players: tiny WebAudio loops, only after a click
    const LOOP = 16;
    root.querySelectorAll('[data-ik-player]').forEach((box) => {
      const btn = box.querySelector('[data-ik-play]');
      const fill = box.querySelector('i');
      const out = box.querySelector('output');
      const tune = TUNES[parseInt(box.dataset.ikTune, 10) % TUNES.length] || TUNES[0];
      let timer = 0;
      let startAt = 0;
      let nextStep = 0;
      let master = null;

      const note = (semi, when, len) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tune.wave;
        osc.frequency.value = 220 * Math.pow(2, semi / 12);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(0.5, when + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + len);
        osc.connect(gain);
        gain.connect(master);
        osc.start(when);
        osc.stop(when + len + 0.05);
      };
      const stepLen = 30 / tune.bpm;
      const schedule = () => {
        while (nextStep * stepLen < (ctx.currentTime - startAt) + 0.4) {
          const n = tune.notes[nextStep % tune.notes.length];
          if (n !== null) note(n, startAt + nextStep * stepLen, stepLen * 1.8);
          nextStep += 1;
        }
        const t = (ctx.currentTime - startAt) % LOOP;
        if (fill) fill.parentNode.style.setProperty('--ik-pos', ((t / LOOP) * 100).toFixed(1) + '%');
        if (out) out.textContent = fmt(t) + ' / ' + fmt(LOOP);
      };
      const stop = () => {
        if (!timer) return;
        clearInterval(timer);
        timer = 0;
        if (master) { master.gain.value = 0; master.disconnect(); master = null; }
        btn.innerHTML = '&#9654;';
        if (active === ctrl) active = null;
      };
      const ctrl = { stop };
      btn.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        stopAll();
        master = ctx.createGain();
        master.gain.value = 0.16;
        master.connect(ctx.destination);
        startAt = ctx.currentTime + 0.05;
        nextStep = 0;
        timer = setInterval(schedule, 120);
        active = ctrl;
        btn.innerHTML = '&#10074;&#10074;';
        schedule();
      });
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });

    // chatbox (kept in this browser only)
    const list = root.querySelector('[data-ik-messages]');
    const form = root.querySelector('[data-ik-chat]');
    if (list && form) {
      const state = load();
      const seeded = [
        ['mossy_tam', 'the new record sounds like a rainy bus window. i mean that kindly'],
        ['ellie k', 'whoever made the nav descriptions: thank you, i was lost'],
        ['anon', 'is track 6 a kettle?']
      ];
      const draw = () => {
        list.innerHTML = '';
        seeded.concat(state.msgs || []).forEach(([who, msg]) => {
          const li = document.createElement('li');
          const b = document.createElement('b');
          b.textContent = who + ': ';
          li.append(b, document.createTextNode(msg));
          list.appendChild(li);
        });
        list.scrollTop = list.scrollHeight;
      };
      draw();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const who = (form.elements.who.value.trim() || 'anon').slice(0, 16);
        const msg = form.elements.msg.value.trim().slice(0, 80);
        if (!msg) return;
        state.msgs = (state.msgs || []).concat([[who, msg]]).slice(-20);
        save(state);
        form.elements.msg.value = '';
        draw();
      });
      form.querySelector('[data-ik-chat-clear]').addEventListener('click', () => {
        state.msgs = [];
        save(state);
        draw();
      });
    }
    void reduce;
  });
})();
