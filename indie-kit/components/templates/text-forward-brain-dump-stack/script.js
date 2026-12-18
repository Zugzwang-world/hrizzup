(() => {
  'use strict';

  const TRACKS = [
    { name: 'onions slowly', notes: [262, 330, 392, 330, 294, 349, 440, 349], bpm: 84, wave: 'triangle' },
    { name: 'rice, rinsed thrice', notes: [392, 392, 440, 392, 523, 494, 440, 392], bpm: 100, wave: 'sine' },
    { name: 'burnt toast waltz', notes: [220, 330, 330, 247, 370, 370, 262, 392], bpm: 120, wave: 'square' },
    { name: 'washing up at dusk', notes: [330, 294, 262, 294, 330, 330, 330, 0], bpm: 72, wave: 'sine' },
  ];
  const KETTLE = { name: 'kettle tune', notes: [523, 659, 784, 659, 523, 0, 392, 0], bpm: 140, wave: 'triangle' };

  document.querySelectorAll('.ik-text-forward-brain-dump-stack').forEach((root) => {
    let ctx = null;
    let master = null;
    const ensure = () => {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (!master) { master = ctx.createGain(); master.connect(ctx.destination); }
      ctx.resume();
    };
    // A tiny sequencer: plays one track's notes in a loop until stopped.
    const makeLoop = () => {
      let timer = null; let i = 0; let tr = null;
      const beat = () => {
        const hz = tr.notes[i % tr.notes.length];
        i += 1;
        if (!hz) return;
        const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime + 0.02; const len = 60 / tr.bpm;
        o.type = tr.wave; o.frequency.value = hz;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.95);
        o.connect(g).connect(master); o.start(t); o.stop(t + len);
      };
      return {
        start(track) { this.stop(); tr = track; i = 0; beat(); timer = setInterval(beat, (60 / tr.bpm) * 1000); },
        stop() { if (timer) { clearInterval(timer); timer = null; } },
        get on() { return timer !== null; },
      };
    };

    const main = makeLoop();
    const mini = makeLoop();
    const player = root.querySelector('[data-ik-player]');
    const now = player.querySelector('[data-ik-now]');
    const toggle = player.querySelector('[data-ik-toggle]');
    const vol = player.querySelector('[data-ik-vol]');
    const items = player.querySelectorAll('[data-ik-tracks] li');
    const miniBtn = root.querySelector('[data-ik-mini]');
    let cur = 0;

    const showMain = () => {
      toggle.setAttribute('aria-pressed', String(main.on));
      toggle.textContent = main.on ? '\u275A\u275A pause' : '\u25B6 play';
      items.forEach((li, n) => li.classList.toggle('is-on', n === cur));
      now.textContent = main.on ? 'now playing: ' + TRACKS[cur].name : 'paused on: ' + TRACKS[cur].name;
    };
    const showMini = () => {
      miniBtn.setAttribute('aria-pressed', String(mini.on));
      miniBtn.textContent = (mini.on ? '\u275A\u275A ' : '\u266B ') + 'kettle tune';
    };
    const playMain = () => { ensure(); mini.stop(); showMini(); main.start(TRACKS[cur]); showMain(); };
    const setVol = () => { if (master) master.gain.value = vol.value / 100; };

    toggle.addEventListener('click', () => { if (main.on) { main.stop(); showMain(); } else { playMain(); setVol(); } });
    player.querySelector('[data-ik-next]').addEventListener('click', () => { cur = (cur + 1) % TRACKS.length; if (main.on) playMain(); else showMain(); });
    player.querySelector('[data-ik-prev]').addEventListener('click', () => { cur = (cur + TRACKS.length - 1) % TRACKS.length; if (main.on) playMain(); else showMain(); });
    player.querySelectorAll('[data-ik-track]').forEach((b) => b.addEventListener('click', () => { cur = Number(b.dataset.ikTrack); playMain(); setVol(); }));
    vol.addEventListener('input', setVol);
    miniBtn.addEventListener('click', () => {
      if (mini.on) { mini.stop(); showMini(); return; }
      ensure(); main.stop(); showMain(); mini.start(KETTLE); showMini(); setVol();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { main.stop(); mini.stop(); showMain(); showMini(); } });

    // avatar one is clickable: change mood
    const MOODS = [
      { cap: 'me, at the workbench', mouth: 'M27 35q5 4 10 0' },
      { cap: 'me, after coffee', mouth: 'M26 34q6 8 12 0' },
      { cap: 'me, reading the council minutes', mouth: 'M27 37h10' },
    ];
    let mood = 0;
    const av = root.querySelector('[data-ik-avatar]');
    av.addEventListener('click', () => {
      mood = (mood + 1) % MOODS.length;
      av.querySelector('[data-ik-avmouth]').setAttribute('d', MOODS[mood].mouth);
      root.querySelector('[data-ik-avcap]').textContent = MOODS[mood].cap;
    });

    showMain(); showMini();
  });
})();
