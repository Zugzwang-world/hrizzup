(() => {
  'use strict';
  const KEY = 'ik:cream-cat-button-widget-column';
  const OPTIONS = ['Popcorn', 'Dumplings', 'Cheese toasties', 'Just tea'];
  const MOODS = ['(=^･ω･^=) sleepy', '(^_^) cheerful', '(>_<) overstimulated', '(-_-) pondering', '(^o^) snack-powered'];
  const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

  const load = (name, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(`${KEY}:${name}`)); return v === null ? fallback : v; } catch (err) { return fallback; }
  };
  const save = (name, v) => { try { localStorage.setItem(`${KEY}:${name}`, JSON.stringify(v)); } catch (err) { /* ignore */ } };

  document.querySelectorAll('.ik-cream-cat-button-widget-column').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Mood and temperature
    const face = q('[data-ik-face]');
    let mood = 0;
    const moodBtn = q('[data-ik-mood]');
    if (moodBtn && face) moodBtn.addEventListener('click', () => { mood = (mood + 1) % MOODS.length; face.textContent = MOODS[mood]; });
    const tempEl = q('[data-ik-temp]');
    let c = 8;
    let f = false;
    const unit = q('[data-ik-unit]');
    const drawTemp = () => { if (tempEl) tempEl.textContent = f ? `${Math.round(c * 1.8 + 32)}\u00B0F` : `${c}\u00B0C`; };
    if (unit) unit.addEventListener('click', () => { f = !f; drawTemp(); });

    // Poll
    const poll = q('[data-ik-poll]');
    const results = q('[data-ik-results]');
    let votes = load('poll', [7, 5, 4, 3]);
    const drawPoll = () => {
      if (!results) return;
      const total = votes.reduce((a, b) => a + b, 0) || 1;
      results.textContent = '';
      votes.forEach((n, i) => {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = OPTIONS[i];
        const bar = document.createElement('i');
        bar.style.setProperty('--ik-w', `${Math.round((n / total) * 100)}%`);
        const pct = document.createElement('span');
        pct.textContent = `${Math.round((n / total) * 100)}%`;
        li.append(name, bar, pct);
        results.appendChild(li);
      });
    };
    drawPoll();
    if (poll) poll.addEventListener('submit', (e) => {
      e.preventDefault();
      const i = Number(poll.elements.snack.value);
      votes[i] += 1;
      save('poll', votes);
      drawPoll();
    });

    // Guestbook
    const notes = q('[data-ik-notes]');
    const guest = q('[data-ik-guest]');
    let msgs = load('guest', ['meow from the other side of the web', 'Soft Reset is such a good album!!', 'your shrine made me replay the whole game']);
    const drawNotes = () => {
      if (!notes) return;
      notes.textContent = '';
      msgs.forEach((m) => { const li = document.createElement('li'); li.textContent = `\u2665 ${m}`; notes.appendChild(li); });
      notes.scrollTop = notes.scrollHeight;
    };
    drawNotes();
    if (guest) guest.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = guest.elements.msg.value.trim();
      if (!v) return;
      msgs = msgs.concat(v).slice(-20);
      save('guest', msgs);
      guest.reset();
      drawNotes();
    });

    // Visitor counter: counts your own visits on top of a start number.
    const counter = q('[data-ik-counter]');
    if (counter) {
      const n = load('hits', 1204) + 1;
      save('hits', n);
      counter.textContent = String(n).padStart(6, '0');
    }

    // Background music: opt-in, a soft four-bar loop.
    const bgm = q('[data-ik-bgm]');
    let ctx = null;
    let timer = null;
    let i = 0;
    const stop = () => {
      clearInterval(timer);
      timer = null;
      if (bgm) { bgm.setAttribute('aria-pressed', 'false'); bgm.textContent = '\u266B music: off'; }
    };
    const tone = () => {
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = MELODY[i % MELODY.length];
      i += 1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.6);
    };
    if (bgm) {
      bgm.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        tone();
        timer = setInterval(tone, reduce ? 700 : 480);
        bgm.setAttribute('aria-pressed', 'true');
        bgm.textContent = '\u266B music: on';
      });
      document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
    }
  });
})();
