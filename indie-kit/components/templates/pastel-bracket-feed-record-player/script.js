(() => {
  'use strict';
  const KEY = 'ik:pastel-bracket-feed-record-player';
  const SOUVENIRS = [
    'A pressed clover from a very tidy meadow.',
    'One bus ticket to nowhere in particular, stamped happily.',
    'A teaspoon-sized rainbow, slightly melted.',
    'A pebble shaped exactly like a sigh.',
    'The last page of a diary that only says "good day".',
    'A paper star folded by someone you will never meet.'
  ];
  // two short invented tunes: [midi-ish frequency, beats]
  const TRACKS = [
    { title: 'side A: lamp song', tempo: 0.42, wave: 'triangle', notes: [[523, 1], [659, 1], [784, 2], [698, 1], [659, 1], [587, 2], [523, 1], [587, 1], [659, 1], [523, 1], [392, 2], [0, 2]] },
    { title: 'side B: rainy bus', tempo: 0.34, wave: 'sine', notes: [[440, 1], [523, 1], [440, 1], [392, 1], [349, 2], [392, 2], [440, 1], [494, 1], [523, 2], [494, 1], [440, 1], [330, 2], [0, 2]] }
  ];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-pastel-bracket-feed-record-player').forEach((root) => {
    const q = (s) => root.querySelector('.ik-pastel-bracket-feed-record-player__' + s);

    // ---- souvenir widget
    const btn = q('souvbtn');
    const text = q('souvtext');
    const gift = q('gift');
    const countEl = q('souvcount b');
    let found = [];
    try { found = JSON.parse(localStorage.getItem(KEY + ':souvenirs') || '[]').filter((n) => Number.isInteger(n)); } catch (err) { found = []; }
    const showCount = () => { if (countEl) countEl.textContent = String(new Set(found).size); };
    showCount();
    if (btn && text) {
      btn.addEventListener('click', () => {
        const n = Math.floor(Math.random() * SOUVENIRS.length);
        text.textContent = SOUVENIRS[n];
        if (!found.includes(n)) found.push(n);
        try { localStorage.setItem(KEY + ':souvenirs', JSON.stringify(found)); } catch (err) { /* ignore */ }
        showCount();
        if (gift && !reduced) {
          gift.classList.remove('is-popped');
          void gift.offsetWidth;
          gift.classList.add('is-popped');
        }
      });
    }

    // ---- record player (sound only after pressing play)
    const play = q('play');
    const flip = q('flip');
    const vol = q('vol');
    const title = q('track');
    const time = q('time');
    if (!play) return;

    let side = 0;
    let ctx = null;
    let master = null;
    let timer = null;
    let loopTimer = null;
    let elapsed = 0;
    let playing = false;

    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    const setTime = () => { if (time) time.textContent = fmt(elapsed); };

    const scheduleTune = () => {
      const track = TRACKS[side];
      let t = ctx.currentTime + 0.05;
      track.notes.forEach(([freq, beats]) => {
        const dur = beats * track.tempo;
        if (freq) {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = track.wave;
          osc.frequency.value = freq;
          env.gain.setValueAtTime(0.0001, t);
          env.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
          env.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
          osc.connect(env);
          env.connect(master);
          osc.start(t);
          osc.stop(t + dur);
        }
        t += dur;
      });
      return (t - ctx.currentTime) * 1000;
    };

    const loop = () => {
      if (!playing) return;
      const ms = scheduleTune();
      loopTimer = window.setTimeout(loop, ms);
    };

    const stop = () => {
      playing = false;
      window.clearTimeout(loopTimer);
      window.clearInterval(timer);
      if (ctx) { try { ctx.suspend(); } catch (err) { /* ignore */ } }
      root.classList.remove('is-playing');
      play.textContent = 'play';
      play.setAttribute('aria-pressed', 'false');
    };

    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { if (title) title.textContent = 'no sound support here'; return; }
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = vol ? Number(vol.value) / 100 * 0.5 : 0.2;
        master.connect(ctx.destination);
      }
      ctx.resume();
      playing = true;
      root.classList.add('is-playing');
      play.textContent = 'pause';
      play.setAttribute('aria-pressed', 'true');
      loop();
      window.clearInterval(timer);
      timer = window.setInterval(() => { elapsed += 1; setTime(); }, 1000);
    };

    play.addEventListener('click', () => { if (playing) stop(); else start(); });
    if (flip) {
      flip.addEventListener('click', () => {
        const was = playing;
        if (was) stop();
        side = (side + 1) % TRACKS.length;
        elapsed = 0;
        setTime();
        if (title) title.textContent = TRACKS[side].title;
        if (was) start();
      });
    }
    if (vol) {
      vol.addEventListener('input', () => { if (master) master.gain.value = Number(vol.value) / 100 * 0.5; });
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  });
})();
