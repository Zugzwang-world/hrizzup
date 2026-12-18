(() => {
  'use strict';
  const P = 'ik-tidepool-dream-three-column';
  const KEY = 'ik:tidepool-dream-three-column';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(KEY + ':' + k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* storage off */ }
    }
  };

  // Three tiny songs, as [midi note, beats] pairs, synthesized on demand.
  const SONGS = [
    { title: 'low tide lullaby', bpm: 84, notes: [[64,1],[67,1],[71,2],[69,1],[67,1],[64,2],[62,1],[64,1],[67,2],[64,3]] },
    { title: 'lantern parade', bpm: 120, notes: [[72,1],[72,1],[76,1],[79,1],[77,2],[76,1],[74,1],[72,2],[67,1],[72,3]] },
    { title: 'blue pencil waltz', bpm: 100, notes: [[69,2],[72,1],[76,2],[74,1],[72,2],[71,1],[69,3],[64,2],[69,4]] }
  ];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  document.querySelectorAll('.' + P).forEach((root) => {
    // visitor counter
    const digits = root.querySelector('.' + P + '__digits');
    if (digits) {
      const start = parseInt(root.dataset.ikStart || '0', 10) || 0;
      const visits = store.get('visits', 0) + 1;
      store.set('visits', visits);
      digits.textContent = String(start + visits).padStart(7, '0');
    }

    // copy link-back code
    const copyBtn = root.querySelector('[data-ik-copy]');
    const code = root.querySelector('.' + P + '__code');
    if (copyBtn && code) {
      copyBtn.addEventListener('click', () => {
        code.select();
        const done = () => { copyBtn.textContent = 'copied!'; setTimeout(() => { copyBtn.textContent = 'copy code'; }, 1600); };
        try {
          if (navigator.clipboard) navigator.clipboard.writeText(code.value).then(done, done);
          else done();
        } catch (e) { done(); }
      });
    }

    // microblog: show older posts
    const more = root.querySelector('[data-ik-more]');
    if (more) {
      more.addEventListener('click', () => {
        root.querySelectorAll('.' + P + '__posts li[hidden]').forEach((li) => { li.hidden = false; });
        more.hidden = true;
      });
    }

    // chatbox, remembered on this device only
    const chat = root.querySelector('.' + P + '__chat');
    const form = root.querySelector('.' + P + '__form');
    const addLine = (name, msg) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = name + ':';
      li.append(b, ' ' + msg);
      chat.appendChild(li);
      chat.scrollTop = chat.scrollHeight;
    };
    if (chat && form) {
      store.get('chat', []).forEach((m) => addLine(m.n, m.m));
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = form.elements.name.value.trim().slice(0, 20);
        const msg = form.elements.msg.value.trim().slice(0, 120);
        if (!name || !msg) return;
        addLine(name, msg);
        const saved = store.get('chat', []);
        saved.push({ n: name, m: msg });
        store.set('chat', saved.slice(-20));
        form.elements.msg.value = '';
      });
    }

    // music player: WebAudio, starts only after a click
    const player = root.querySelector('[data-ik-player]');
    if (!player) return;
    const playBtn = player.querySelector('[data-ik-play]');
    const label = player.querySelector('.' + P + '__track');
    const fill = player.querySelector('.' + P + '__bar i');
    const items = player.querySelectorAll('.' + P + '__songs li');
    let ctx = null;
    let gain = null;
    let idx = 0;
    let playing = false;
    let startAt = 0;
    let length = 0;
    let raf = 0;
    let endTimer = 0;
    let voices = [];

    const mark = () => {
      items.forEach((li, i) => li.classList.toggle('is-on', i === idx));
      label.textContent = (playing ? '\u266A ' : '') + SONGS[idx].title;
    };
    const stop = () => {
      voices.forEach((o) => { try { o.stop(); } catch (e) { /* already stopped */ } });
      voices = [];
      clearTimeout(endTimer);
      cancelAnimationFrame(raf);
      playing = false;
      playBtn.textContent = 'play';
      playBtn.setAttribute('aria-pressed', 'false');
      fill.style.width = '0';
      mark();
    };
    const tick = () => {
      if (!playing) return;
      const p = Math.min(1, (ctx.currentTime - startAt) / length);
      fill.style.width = (p * 100).toFixed(1) + '%';
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { label.textContent = 'no sound on this browser'; return; }
        ctx = new AC();
        gain = ctx.createGain();
        gain.gain.value = 0.12;
        gain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      const song = SONGS[idx];
      const beat = 60 / song.bpm;
      let t = ctx.currentTime + 0.05;
      startAt = t;
      song.notes.forEach(([n, b]) => {
        const o = ctx.createOscillator();
        const env = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = hz(n);
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(1, t + 0.02);
        env.gain.exponentialRampToValueAtTime(0.001, t + b * beat * 0.95);
        o.connect(env);
        env.connect(gain);
        o.start(t);
        o.stop(t + b * beat);
        voices.push(o);
        t += b * beat;
      });
      length = t - startAt;
      playing = true;
      playBtn.textContent = 'pause';
      playBtn.setAttribute('aria-pressed', 'true');
      mark();
      if (reduce.matches) fill.style.width = '100%';
      else raf = requestAnimationFrame(tick);
      endTimer = setTimeout(() => { stop(); }, length * 1000 + 120);
    };

    playBtn.addEventListener('click', () => { if (playing) stop(); else play(); });
    player.querySelector('[data-ik-next]').addEventListener('click', () => {
      const was = playing; stop(); idx = (idx + 1) % SONGS.length; mark(); if (was) play();
    });
    player.querySelector('[data-ik-prev]').addEventListener('click', () => {
      const was = playing; stop(); idx = (idx + SONGS.length - 1) % SONGS.length; mark(); if (was) play();
    });
  });
})();
