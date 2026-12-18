(() => {
  'use strict';
  const KEY = 'ik:uppercase-zine-directory-column';
  const LEN = 48;
  const TRACKS = [
    { name: '01 STAPLE GUN LULLABY', wave: 'triangle', bpm: 96, notes: [262, 330, 392, 330, 294, 349, 440, 349] },
    { name: '02 PHOTOCOPIER WEATHER', wave: 'square', bpm: 120, notes: [220, 0, 262, 330, 220, 0, 294, 349] },
    { name: '03 SMALL WEB WALK', wave: 'sine', bpm: 80, notes: [392, 440, 494, 587, 494, 440, 392, 330] }
  ];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  document.querySelectorAll('.ik-uppercase-zine-directory-column').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = 'ik-uppercase-zine-directory-column';

    // Footer tile strip: one tile repeated.
    const tiles = q(`.${p}__tiles`);
    if (tiles) {
      for (let i = 0; i < 40; i += 1) tiles.appendChild(document.createElement('span'));
      if (reduce) tiles.classList.add(`${p}__still`);
    }

    // Player
    const title = q('[data-ik-title]');
    const timeEl = q('[data-ik-time]');
    const play = q('[data-ik-play]');
    const vol = q('[data-ik-vol]');
    let ctx = null;
    let master = null;
    let idx = 0;
    let playing = false;
    let elapsed = 0;
    let step = 0;
    let timer = null;
    const show = () => {
      if (title) title.textContent = `${playing ? 'NOW PLAYING' : 'PAUSED'} * ${TRACKS[idx].name}`;
      if (timeEl) timeEl.textContent = `${fmt(elapsed)} / ${fmt(LEN)}`;
      if (play) {
        play.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
        play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
        play.setAttribute('aria-pressed', String(playing));
      }
    };
    const note = () => {
      const t = TRACKS[idx];
      const f = t.notes[step % t.notes.length];
      step += 1;
      if (!f) return;
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = t.wave;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      o.connect(g).connect(master);
      o.start(now);
      o.stop(now + 0.45);
    };
    const loop = () => {
      const t = TRACKS[idx];
      note();
      elapsed += 60 / t.bpm / 2;
      if (elapsed >= LEN) { idx = (idx + 1) % TRACKS.length; elapsed = 0; step = 0; restart(); }
      show();
    };
    const restart = () => {
      clearInterval(timer);
      if (playing) timer = setInterval(loop, (60 / TRACKS[idx].bpm / 2) * 1000);
    };
    const setVol = () => { if (master && vol) master.gain.value = Number(vol.value) / 100; };
    const toggle = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      setVol();
      playing = !playing;
      restart();
      show();
    };
    const go = (d) => { idx = (idx + d + TRACKS.length) % TRACKS.length; elapsed = 0; step = 0; restart(); show(); };
    if (play) play.addEventListener('click', toggle);
    const prev = q('[data-ik-prev]');
    const next = q('[data-ik-next]');
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    if (vol) vol.addEventListener('input', setVol);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) toggle(); });

    // Wishlist
    const wishes = [...root.querySelectorAll('[data-ik-wish]')];
    const count = q('[data-ik-wishcount]');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(`${KEY}:wish`) || '[]'); } catch (err) { saved = []; }
    const upd = () => {
      if (count) count.textContent = `${wishes.filter((w) => w.checked).length}/${wishes.length} GOT`;
      wishes.forEach((w) => w.closest('li').classList.toggle(`${p}__got`, w.checked));
      try { localStorage.setItem(`${KEY}:wish`, JSON.stringify(wishes.map((w) => w.checked))); } catch (err) { /* ignore */ }
    };
    wishes.forEach((w, i) => { w.checked = !!saved[i]; w.addEventListener('change', upd); });
    upd();

    // Guestbook
    const list = q('[data-ik-entries]');
    const form = q('[data-ik-guest]');
    let notes = ['HELLO FROM A STRANGER WITH GOOD TASTE', 'LOVE THE BADGE WALL', 'WHERE DID YOU FIND THAT STAPLER'];
    try {
      const s = JSON.parse(localStorage.getItem(`${KEY}:guest`) || 'null');
      if (Array.isArray(s)) notes = s;
    } catch (err) { /* seed */ }
    const draw = () => {
      if (!list) return;
      list.textContent = '';
      notes.forEach((n) => { const li = document.createElement('li'); li.textContent = `* ${n}`; list.appendChild(li); });
      list.scrollTop = list.scrollHeight;
    };
    draw();
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = form.elements.msg.value.trim();
        if (!v) return;
        notes = notes.concat(v.toUpperCase()).slice(-25);
        try { localStorage.setItem(`${KEY}:guest`, JSON.stringify(notes)); } catch (err) { /* ignore */ }
        form.reset();
        draw();
      });
    }
    show();
  });
})();
