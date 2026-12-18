(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEY = 'ik:bgm-toggle-corner';
  // Slow, dreamy two-bar arpeggio in a major key (semitones above C4).
  const CHORDS = [[0, 4, 7, 11], [5, 9, 12, 16], [7, 11, 14, 17], [4, 7, 11, 14]];
  const BEAT = 0.42;

  document.querySelectorAll('.ik-bgm-toggle-corner').forEach((root) => {
    const q = (s) => root.querySelector('.ik-bgm-toggle-corner__' + s);
    const button = q('button');
    const tip = q('tip');
    const slider = q('slider');
    if (!button || !AC) return;
    let ctx = null, master = null, on = false, timer = 0, nextTime = 0, beat = 0;
    let volume = parseFloat(root.dataset.ikVolume);
    if (Number.isNaN(volume)) volume = 0.5;

    // Remember only the volume and a note that the visitor liked the music; never autoplay.
    let liked = false;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) { volume = saved.volume; liked = !!saved.on; }
    } catch (err) { /* private mode */ }
    slider.value = String(Math.round(volume * 100));
    tip.textContent = liked ? 'music is off - tap to resume' : 'tap for garden music';

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify({ volume, on })); } catch (err) { /* ignore */ }
    }

    function note(freq, t, dur, vol, type) {
      const o = ctx.createOscillator();
      const e = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(e);
      e.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    const hz = (semi) => 261.63 * Math.pow(2, semi / 12);

    function schedule() {
      while (nextTime < ctx.currentTime + 0.4) {
        const chord = CHORDS[Math.floor(beat / 8) % CHORDS.length];
        const i = beat % 8;
        const idx = i < 4 ? i : 7 - i;
        note(hz(chord[idx] + 12), nextTime, BEAT * 2.4, 0.22, 'triangle');
        if (i === 0) {
          note(hz(chord[0] - 12), nextTime, BEAT * 7, 0.18, 'sine');
          note(hz(chord[2]), nextTime, BEAT * 7, 0.07, 'sine');
        }
        nextTime += BEAT;
        beat += 1;
      }
    }

    function set(next) {
      on = next;
      button.setAttribute('aria-pressed', String(on));
      if (on) {
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(volume * 0.9, ctx.currentTime, 0.1);
        nextTime = ctx.currentTime + 0.05;
        clearInterval(timer);
        timer = setInterval(schedule, 100);
        schedule();
        tip.textContent = 'now playing: "Moth Hour" (tap to mute)';
      } else {
        clearInterval(timer);
        if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.15); }
        tip.textContent = 'music is off - tap to resume';
      }
      save();
    }

    button.addEventListener('click', () => set(!on));
    slider.addEventListener('input', () => {
      volume = slider.value / 100;
      if (master && on) master.gain.setTargetAtTime(volume * 0.9, ctx.currentTime, 0.05);
      save();
    });
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !on) return;
      if (document.hidden) { ctx.suspend(); } else { ctx.resume(); nextTime = ctx.currentTime + 0.05; }
    });
    // Honour reduced motion: the invitation pulse is CSS-only and switched off there.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      button.style.animation = 'none';
    }
  });
})();
