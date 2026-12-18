(() => {
  'use strict';
  const KEY = 'ik:maximalist-fog-door-widget-stack';
  const P = 'ik-maximalist-fog-door-widget-stack';

  const TRACKS = [
    { name: 'track 1: bucket song', wave: 'triangle', bpm: 100, notes: [0, 4, 7, 4, 0, 4, 9, 7, 5, 9, 12, 9, 7, 4, 2, null] },
    { name: 'track 2: low tide disco', wave: 'square', bpm: 118, notes: [0, null, 7, 0, 5, null, 7, 5, 3, null, 7, 3, 2, null, 5, 2] },
    { name: 'track 3: knots', wave: 'sine', bpm: 80, notes: [7, 5, 3, null, 7, 5, 2, null, 5, 3, 0, null, 3, 5, 7, null] }
  ];
  const MOODS = ['damp', 'giddy', 'sleepy'];

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.' + P).forEach((root) => {
    const state = load();
    let ctx = null;
    const audio = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };

    // views
    const views = new Map([...root.querySelectorAll('[data-ik-view]')].map((v) => [v.dataset.ikView, v]));
    const show = (name) => {
      views.forEach((v, k) => { v.hidden = k !== name; });
      if (name !== 'home') stopTrack();
    };
    root.querySelectorAll('[data-ik-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.ikGo); }));

    // clock
    const clock = root.querySelector('[data-ik-clock]');
    const tick = () => {
      if (!clock) return;
      const d = new Date();
      clock.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    };
    tick();
    setInterval(() => { if (!document.hidden) tick(); }, 1000);

    // mood
    const faces = [...root.querySelectorAll('[data-ik-face]')];
    const moodName = root.querySelector('[data-ik-moodname]');
    const paintMood = (m) => {
      faces.forEach((f) => { f.hidden = f.dataset.ikFace !== m; });
      if (moodName) moodName.textContent = m;
    };
    const hour = new Date().getHours();
    let mood = MOODS.includes(state.mood) ? state.mood : (hour < 7 || hour > 22 ? 'sleepy' : 'damp');
    paintMood(mood);
    const moodBtn = root.querySelector('[data-ik-mood]');
    if (moodBtn) moodBtn.addEventListener('click', () => {
      mood = MOODS[(MOODS.indexOf(mood) + 1) % MOODS.length];
      state.mood = mood;
      save(state);
      paintMood(mood);
    });

    // old updates
    const old = root.querySelector('[data-ik-old]');
    const oldLink = root.querySelector('[data-ik-oldtoggle]');
    if (old && oldLink) oldLink.addEventListener('click', (e) => {
      e.preventDefault();
      old.hidden = !old.hidden;
      oldLink.setAttribute('aria-expanded', old.hidden ? 'false' : 'true');
      oldLink.innerHTML = old.hidden ? 'old updates &raquo;' : '&laquo; hide old updates';
    });

    // todo
    const todo = state.todo || {};
    root.querySelectorAll('[data-ik-todo] input').forEach((box) => {
      const id = box.dataset.ikId;
      if (todo[id] !== undefined) box.checked = todo[id];
      const paint = () => box.closest('li').classList.toggle('is-done', box.checked);
      paint();
      box.addEventListener('change', () => {
        todo[id] = box.checked;
        state.todo = todo;
        save(state);
        paint();
      });
    });

    // sounds
    const sounds = root.querySelector('.' + P + '__sounds');
    const title = root.querySelector('[data-ik-title]');
    const playLink = root.querySelector('[data-ik-play]');
    let track = 0;
    let timer = 0;
    let startAt = 0;
    let step = 0;
    let master = null;
    function stopTrack() {
      if (timer) {
        clearInterval(timer);
        timer = 0;
        if (master) { master.disconnect(); master = null; }
      }
      if (sounds) sounds.classList.remove('is-playing');
      if (playLink) { playLink.textContent = 'play'; playLink.setAttribute('aria-pressed', 'false'); }
    }
    const startTrack = () => {
      const c = audio();
      if (!c) return;
      stopTrack();
      const t = TRACKS[track];
      master = c.createGain();
      master.gain.value = 0.14;
      master.connect(c.destination);
      startAt = c.currentTime + 0.05;
      step = 0;
      const len = 30 / t.bpm;
      const schedule = () => {
        while (step * len < (c.currentTime - startAt) + 0.4) {
          const n = t.notes[step % t.notes.length];
          if (n !== null && master) {
            const when = startAt + step * len;
            const o = c.createOscillator();
            const g = c.createGain();
            o.type = t.wave;
            o.frequency.value = 196 * Math.pow(2, n / 12);
            g.gain.setValueAtTime(0.0001, when);
            g.gain.exponentialRampToValueAtTime(0.6, when + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, when + len * 1.7);
            o.connect(g);
            g.connect(master);
            o.start(when);
            o.stop(when + len * 1.7 + 0.05);
          }
          step += 1;
        }
      };
      timer = setInterval(schedule, 120);
      schedule();
      if (sounds) sounds.classList.add('is-playing');
      if (playLink) { playLink.textContent = 'pause'; playLink.setAttribute('aria-pressed', 'true'); }
    };
    const setTrack = (n) => {
      const was = !!timer;
      track = (n + TRACKS.length) % TRACKS.length;
      if (title) title.textContent = TRACKS[track].name;
      if (was) startTrack();
    };
    const bind = (sel, fn) => {
      const el = root.querySelector(sel);
      if (el) el.addEventListener('click', (e) => { e.preventDefault(); fn(); });
    };
    bind('[data-ik-play]', () => { if (timer) stopTrack(); else startTrack(); });
    bind('[data-ik-prev]', () => setTrack(track - 1));
    bind('[data-ik-next]', () => setTrack(track + 1));
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopTrack(); });

    // chatbox
    const msgs = root.querySelector('[data-ik-msgs]');
    const form = root.querySelector('[data-ik-chat]');
    if (msgs && form) {
      const seed = [['pip', 'is the door open?'], ['otto', 'always. mind the bucket.'], ['anon', 'the jungle bird says hi']];
      const draw = () => {
        msgs.innerHTML = '';
        seed.concat(state.chat || []).forEach(([who, msg]) => {
          const li = document.createElement('li');
          const b = document.createElement('b');
          b.textContent = who + ': ';
          li.append(b, document.createTextNode(msg));
          msgs.appendChild(li);
        });
        msgs.scrollTop = msgs.scrollHeight;
      };
      draw();
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = form.elements.msg.value.trim().slice(0, 60);
        if (!msg) return;
        const who = (form.elements.who.value.trim() || 'anon').slice(0, 12);
        state.chat = (state.chat || []).concat([[who, msg]]).slice(-20);
        save(state);
        form.elements.msg.value = '';
        draw();
      });
    }

    // visitors
    const vis = root.querySelector('[data-ik-visitors]');
    if (vis) {
      const n = (parseInt(state.visits, 10) || 4812) + 1;
      state.visits = n;
      save(state);
      vis.textContent = String(n).padStart(6, '0');
    }

    // ring
    const rand = root.querySelector('[data-ik-random]');
    const ringOut = root.querySelector('[data-ik-ringout]');
    const SITES = ['tidepool.example', 'lamp-and-moth.example', 'the-attic-radio.example', 'buttonbarn.example'];
    if (rand && ringOut) rand.addEventListener('click', (e) => {
      e.preventDefault();
      ringOut.textContent = 'off to: ' + SITES[Math.floor(Math.random() * SITES.length)];
    });

    // piano
    const piano = root.querySelector('[data-ik-piano]');
    if (piano) {
      const keys = [...piano.querySelectorAll('[data-ik-semi]')];
      const byKey = new Map(keys.map((k) => [k.dataset.ikK, k]));
      const press = (key) => {
        const c = audio();
        if (!c) return;
        key.classList.add('is-down');
        const now = c.currentTime;
        const o = c.createOscillator();
        const o2 = c.createOscillator();
        const g = c.createGain();
        const f = 261.63 * Math.pow(2, parseInt(key.dataset.ikSemi, 10) / 12);
        o.type = 'triangle';
        o2.type = 'sine';
        o.frequency.value = f;
        o2.frequency.value = f * 2;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.35, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
        o.connect(g);
        o2.connect(g);
        g.connect(c.destination);
        o.start(now);
        o2.start(now);
        o.stop(now + 1.4);
        o2.stop(now + 1.4);
        setTimeout(() => key.classList.remove('is-down'), 140);
      };
      keys.forEach((k) => k.addEventListener('pointerdown', (e) => { e.preventDefault(); press(k); }));
      keys.forEach((k) => k.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        const target = byKey.get(e.key.toLowerCase());
        if (target) { e.preventDefault(); press(target); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(k); }
      }));
    }

    show(root.dataset.ikStart === 'entry' ? 'entry' : 'home');
  });
})();
