(() => {
  'use strict';
  const P = 'ik-pixel-animator-player-blog-home';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SKINS = ['sunny', 'grape', 'mint'];

  // Invented chiptune tracks: midi note numbers per step, 0 is a rest.
  const TRACKS = [
    { title: 'Sleepy Comet Theme', by: 'Pip & Marlow', bpm: 96, wave: 'triangle',
      lead: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 77, 0, 81, 0, 77, 0, 72, 0, 76, 0, 79, 83, 79, 0, 74, 0, 72, 0, 67, 0, 0, 0],
      bass: [48, 0, 0, 0, 55, 0, 0, 0, 50, 0, 0, 0, 57, 0, 0, 0] },
    { title: 'Lemonade Parade', by: 'Pip & Marlow', bpm: 132, wave: 'square',
      lead: [67, 69, 71, 74, 71, 69, 67, 0, 64, 66, 67, 71, 67, 66, 64, 0, 62, 64, 66, 69, 66, 64, 62, 0, 67, 0, 71, 0, 74, 0, 79, 0],
      bass: [43, 0, 50, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 50, 0] },
    { title: 'Night Bus to Nowhere', by: 'Pip & Marlow', bpm: 78, wave: 'sawtooth',
      lead: [64, 0, 0, 67, 0, 0, 71, 0, 69, 0, 0, 67, 0, 0, 64, 0, 62, 0, 0, 65, 0, 0, 69, 0, 67, 0, 0, 64, 0, 0, 0, 0],
      bass: [40, 0, 0, 0, 40, 0, 0, 0, 38, 0, 0, 0, 43, 0, 0, 0] }
  ];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (s) => root.querySelector(s);
    const player = q('.' + P + '__player');
    const playBtn = q('[data-play]');
    const titleEl = q('[data-title]');
    const timeEl = q('[data-time]');
    const nowEl = q('[data-now]');
    const volEl = q('[data-vol]');
    const skinBtn = q('[data-skinbtn]');
    const bars = [...root.querySelectorAll('.' + P + '__bars i')];
    const trackBtns = [...root.querySelectorAll('[data-track]')];
    let ctx = null, master = null, analyser = null, data = null;
    let current = 0, playing = false, step = 0, nextTime = 0, timer = null, raf = 0, startedAt = 0, elapsed = 0;

    const mark = () => trackBtns.forEach((b, i) => b.setAttribute('aria-current', String(i === current)));
    const label = () => {
      const t = TRACKS[current];
      titleEl.textContent = (playing ? '\u266A ' : '') + t.title + ' - ' + t.by;
      nowEl.textContent = t.title + ' by ' + t.by + (playing ? '' : ' (paused)');
      mark();
    };

    const note = (freq, when, len, wave, gain) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(gain, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, when + len);
      o.connect(g); g.connect(master);
      o.start(when); o.stop(when + len + 0.02);
    };

    const schedule = () => {
      const t = TRACKS[current];
      const dur = 60 / t.bpm / 2;
      while (nextTime < ctx.currentTime + 0.25) {
        const l = t.lead[step % t.lead.length];
        if (l) note(hz(l), nextTime, dur * 0.9, t.wave, 0.18);
        const b = t.bass[(step / 2) % t.bass.length];
        if (step % 2 === 0 && b) note(hz(b), nextTime, dur * 1.8, 'triangle', 0.22);
        nextTime += dur;
        step += 1;
      }
    };

    const setVol = () => { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(volEl.value / 100, ctx.currentTime); };
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const draw = () => {
      raf = 0;
      if (!playing) return;
      timeEl.textContent = fmt(elapsed + ctx.currentTime - startedAt);
      if (!reduce) {
        analyser.getByteFrequencyData(data);
        bars.forEach((bar, i) => { bar.style.height = Math.max(10, (data[i * 2 + 1] / 255) * 100) + '%'; });
      }
      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { nowEl.textContent = 'Your browser has no WebAudio.'; return; }
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = volEl.value / 100;
        analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        data = new Uint8Array(analyser.frequencyBinCount);
        master.connect(analyser); analyser.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      setVol();
      playing = true;
      step = 0; nextTime = ctx.currentTime + 0.05; startedAt = ctx.currentTime;
      timer = setInterval(schedule, 80);
      schedule();
      playBtn.innerHTML = '&#9208;'; playBtn.setAttribute('aria-label', 'Pause');
      label();
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      if (!playing) return;
      elapsed += ctx.currentTime - startedAt;
      playing = false;
      clearInterval(timer);
      // Let the last notes ring out, then freeze the clock so nothing plays on.
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      setTimeout(() => { if (!playing) ctx.suspend(); }, 200);
      bars.forEach((b) => { b.style.height = ''; });
      playBtn.innerHTML = '&#9654;'; playBtn.setAttribute('aria-label', 'Play');
      label();
    };
    const choose = (i, keepPlaying) => {
      const wasPlaying = playing;
      if (playing) stop();
      current = (i + TRACKS.length) % TRACKS.length;
      elapsed = 0; timeEl.textContent = '0:00';
      label();
      if (wasPlaying || keepPlaying) setTimeout(start, wasPlaying ? 230 : 0);
    };

    playBtn.addEventListener('click', () => { if (playing) stop(); else start(); });
    q('[data-next]').addEventListener('click', () => choose(current + 1));
    q('[data-prev]').addEventListener('click', () => choose(current - 1));
    trackBtns.forEach((b) => b.addEventListener('click', () => choose(Number(b.dataset.track), true)));
    volEl.addEventListener('input', () => { if (master && playing) setVol(); });
    skinBtn.addEventListener('click', () => {
      const next = SKINS[(SKINS.indexOf(player.dataset.skin) + 1) % SKINS.length];
      player.dataset.skin = next;
      skinBtn.textContent = 'Skin: ' + next;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else if (playing && !raf) raf = requestAnimationFrame(draw); });

    const form = q('.' + P + '__form');
    const thanks = q('.' + P + '__thanks');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (input.value && input.checkValidity()) { thanks.hidden = false; input.value = ''; } else input.focus();
    });
    mark();
  });
})();
