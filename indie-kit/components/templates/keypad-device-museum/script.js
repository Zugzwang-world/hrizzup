(() => {
  'use strict';
  const KEY = 'ik:keypad-device-museum';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Little tunes: [frequency Hz (0 = rest), beats]; wave; beat length in seconds.
  const TUNES = {
    pager: { name: 'two-tone telegram', wave: 'square', beat: 0.11, notes: [[1760, 1], [0, 0.5], [1760, 1], [0, 0.5], [1319, 2], [0, 1], [1760, 1], [0, 0.5], [1760, 1], [0, 0.5], [1319, 2]] },
    flip: { name: 'hinge waltz', wave: 'triangle', beat: 0.17, notes: [[523, 1], [659, 1], [784, 1], [1047, 2], [784, 1], [659, 1], [587, 1], [698, 1], [880, 1], [1175, 2], [880, 1], [698, 1], [659, 3]] },
    handheld: { name: 'four shades theme', wave: 'square', beat: 0.1, notes: [[392, 1], [0, 0.3], [523, 1], [0, 0.3], [659, 1], [0, 0.3], [784, 2], [659, 1], [784, 4]] },
    tape: { name: 'tape click', wave: 'noise', beat: 0.1, notes: [] }
  };

  document.querySelectorAll('.ik-keypad-device-museum').forEach((root) => {
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const keys = [...root.querySelectorAll('[data-ik-go]')];
    const where = root.querySelector('[data-ik-where]');
    let at = 1;
    try { at = parseInt(localStorage.getItem(KEY + ':at'), 10); } catch (err) { at = NaN; }
    if (!(at >= 0 && at < pages.length)) at = Math.min(pages.length - 1, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0));

    const show = (n) => {
      at = (n + pages.length) % pages.length;
      pages.forEach((p, i) => { p.hidden = i !== at; });
      keys.forEach((k) => {
        const go = k.dataset.ikGo;
        k.classList.toggle('is-on', go !== 'random' && Number(go) === at);
        if (go !== 'random' && Number(go) === at) k.setAttribute('aria-current', 'page'); else k.removeAttribute('aria-current');
      });
      if (where) where.textContent = String(at + 1);
      try { localStorage.setItem(KEY + ':at', String(at)); } catch (err) { /* private mode */ }
    };
    const randomPage = () => {
      let n = at;
      while (n === at && pages.length > 1) n = Math.floor(Math.random() * pages.length);
      show(n);
    };

    keys.forEach((k) => k.addEventListener('click', () => {
      if (k.dataset.ikGo === 'random') randomPage(); else show(Number(k.dataset.ikGo));
      root.classList.remove('has-keys-open');
      const burger = root.querySelector('[data-ik-burger]');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    }));
    root.querySelectorAll('[data-ik-step]').forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.ikStep))));

    const burger = root.querySelector('[data-ik-burger]');
    if (burger) {
      burger.addEventListener('click', () => {
        const open = root.classList.toggle('has-keys-open');
        burger.setAttribute('aria-expanded', String(open));
      });
    }

    // Number keys dial a section, like a phone shortcut.
    if (root.dataset.ikKeys !== 'off') {
      document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const t = e.target;
        if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
        if (/^[0-8]$/.test(e.key)) show(Number(e.key));
        else if (e.key === '9') randomPage();
        else if (e.key === '*') show(at - 1);
        else if (e.key === '#') show(at + 1);
      });
    }

    // Live date and clock
    const dateOut = root.querySelector('[data-ik-date]');
    const timeOut = root.querySelector('[data-ik-time]');
    const zoneOut = root.querySelector('[data-ik-zone]');
    const tick = () => {
      const now = new Date();
      try {
        if (dateOut) dateOut.textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(now);
        if (timeOut) timeOut.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
        if (zoneOut) {
          const part = new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' }).formatToParts(now).find((p) => p.type === 'timeZoneName');
          zoneOut.textContent = part ? part.value : '';
        }
      } catch (err) {
        if (timeOut) timeOut.textContent = now.toTimeString().slice(0, 8);
      }
    };
    tick();
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });

    // Sound: created only after a click.
    let ctx = null;
    const status = root.querySelector('[data-ik-nowplaying]');
    const play = (id, source) => {
      const tune = TUNES[id];
      if (!tune) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { if (status) status.textContent = 'This browser cannot make sound.'; return; }
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      const master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      let t = ctx.currentTime + 0.03;
      if (tune.wave === 'noise') {
        const len = Math.floor(ctx.sampleRate * 0.9);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (i < 900 ? 1 : 0.12);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 3200;
        src.connect(filter);
        filter.connect(master);
        src.start(t);
        const blip = ctx.createOscillator();
        const bg = ctx.createGain();
        blip.frequency.value = 440;
        bg.gain.setValueAtTime(0.0001, t + 0.5);
        bg.gain.exponentialRampToValueAtTime(0.5, t + 0.52);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
        blip.connect(bg);
        bg.connect(master);
        blip.start(t + 0.5);
        blip.stop(t + 0.85);
      } else {
        tune.notes.forEach(([hz, beats]) => {
          const dur = beats * tune.beat;
          if (hz > 0) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = tune.wave;
            osc.frequency.value = hz;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.9, t + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
            osc.connect(g);
            g.connect(master);
            osc.start(t);
            osc.stop(t + dur);
          }
          t += dur;
        });
      }
      if (status) status.textContent = 'Now playing: ' + tune.name + '.';
      if (source && !reduce.matches) {
        source.classList.add('is-playing');
        setTimeout(() => source.classList.remove('is-playing'), Math.min(1200, (t - ctx.currentTime) * 1000));
      }
    };
    root.querySelectorAll('[data-ik-sound]').forEach((b) => b.addEventListener('click', () => play(b.dataset.ikSound, b.classList.contains('ik-keypad-device-museum__pic') ? b : null)));

    show(at);
  });
})();
