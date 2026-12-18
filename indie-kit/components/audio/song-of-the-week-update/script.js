(() => {
  'use strict';

  // Each track: tempo, wave, lead notes [midi, beats] (0 = rest), bass notes [midi, beats].
  const TRACKS = [
    { title: 'Porch Light Waltz', by: 'The Quiet Kettles', why: 'Heard it on the bus, missed my stop, did not mind.', bpm: 104, wave: 'triangle',
      lead: [[72, 1], [76, 1], [79, 2], [76, 1], [74, 1], [72, 2], [69, 1], [72, 1], [74, 2], [67, 1], [69, 1], [72, 2]],
      bass: [[48, 4], [45, 4], [41, 4], [43, 4]] },
    { title: 'Moth Hours', by: 'Lampshade Choir', why: 'Last week. Still the only thing I hum in the shower.', bpm: 128, wave: 'square',
      lead: [[64, 0.5], [67, 0.5], [71, 0.5], [67, 0.5], [64, 0.5], [67, 0.5], [71, 1], [62, 0.5], [66, 0.5], [69, 0.5], [66, 0.5], [62, 0.5], [66, 0.5], [69, 1], [64, 0.5], [67, 0.5], [71, 0.5], [76, 0.5], [74, 1], [71, 1], [67, 2]],
      bass: [[40, 2], [40, 2], [38, 2], [38, 2], [40, 2], [43, 2], [40, 2]] },
    { title: 'Small Green Hours', by: 'Moss &amp; Marlow', why: 'A lullaby for plants. Mine are doing better already.', bpm: 76, wave: 'sine',
      lead: [[67, 2], [71, 1], [74, 1], [72, 2], [69, 2], [67, 1], [64, 1], [62, 2], [67, 4]],
      bass: [[43, 4], [36, 4], [38, 4], [43, 4]] },
    { title: 'Tin Roof Rain', by: 'Dot Matrix Sisters', why: 'Crunchy, bouncy, exactly the sound of a Tuesday.', bpm: 150, wave: 'sawtooth',
      lead: [[60, 0.5], [0, 0.5], [60, 0.5], [63, 0.5], [67, 1], [65, 0.5], [63, 0.5], [60, 1], [0, 1], [62, 0.5], [0, 0.5], [62, 0.5], [65, 0.5], [69, 1], [67, 0.5], [65, 0.5], [62, 1], [0, 1]],
      bass: [[36, 1], [43, 1], [36, 1], [43, 1], [38, 1], [45, 1], [38, 1], [45, 1]] },
  ];

  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const total = (notes) => notes.reduce((s, n) => s + n[1], 0);
  const decode = (s) => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };

  document.querySelectorAll('.ik-song-of-the-week-update').forEach((root) => {
    const playBtn = root.querySelector('[data-ik-play]');
    const prog = root.querySelector('[data-ik-prog]');
    const vol = root.querySelector('[data-ik-vol]');
    const chips = [...root.querySelectorAll('[data-ik-track]')];
    const title = root.querySelector('[data-ik-title]');
    const by = root.querySelector('[data-ik-by]');
    const why = root.querySelector('[data-ik-why]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx = null;
    let master = null;
    let timer = 0;
    let track = 0;
    let playing = false;
    let loopStart = 0;
    let nextStart = 0;

    const loopLen = () => total(TRACKS[track].lead) * 60 / TRACKS[track].bpm;

    const voice = (when, dur, midi, wave, level) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = freq(midi);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.08, dur * 0.95));
      osc.connect(g);
      g.connect(master);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    };

    const scheduleLoop = (at) => {
      const t = TRACKS[track];
      const beat = 60 / t.bpm;
      let when = at;
      t.lead.forEach(([m, b]) => {
        if (m) voice(when, b * beat, m, t.wave, t.wave === 'sine' ? 0.28 : 0.14);
        when += b * beat;
      });
      when = at;
      t.bass.forEach(([m, b]) => {
        voice(when, b * beat, m, 'sine', 0.3);
        when += b * beat;
      });
      loopStart = at;
      nextStart = at + loopLen();
    };

    const tick = () => {
      if (!ctx) return;
      if (nextStart - ctx.currentTime < 0.5) scheduleLoop(nextStart);
      const pos = (ctx.currentTime - loopStart) / loopLen();
      prog.style.width = Math.max(0, Math.min(1, pos)) * 100 + '%';
    };

    const setVolume = () => { if (master) master.gain.value = vol.value / 100; };

    const startTrack = () => {
      if (master) { try { master.disconnect(); } catch (err) { /* already gone */ } }
      master = ctx.createGain();
      setVolume();
      master.connect(ctx.destination);
      scheduleLoop(ctx.currentTime + 0.06);
      window.clearInterval(timer);
      timer = window.setInterval(tick, 120);
    };

    const setPlaying = (on) => {
      playing = on;
      root.classList.toggle('ik-song-of-the-week-update--playing', on && !reduce);
      playBtn.setAttribute('aria-pressed', String(on));
      playBtn.textContent = on ? '\u275A\u275A Pause' : '\u25B6 Play';
    };

    playBtn.addEventListener('click', () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { why.textContent = 'This browser has no WebAudio, sorry.'; return; }
      if (!playing) {
        if (!ctx) { ctx = new AC(); startTrack(); } else { ctx.resume(); window.clearInterval(timer); timer = window.setInterval(tick, 120); }
        setPlaying(true);
      } else {
        ctx.suspend();
        window.clearInterval(timer);
        setPlaying(false);
      }
    });

    vol.addEventListener('input', setVolume);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        track = parseInt(chip.dataset.ikTrack, 10) || 0;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        const t = TRACKS[track];
        title.textContent = t.title;
        by.textContent = 'by ' + decode(t.by);
        why.textContent = t.why;
        prog.style.width = '0';
        if (ctx) {
          startTrack();
          if (playing) ctx.resume();
        }
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) { ctx.suspend(); window.clearInterval(timer); setPlaying(false); }
    });
  });
})();
