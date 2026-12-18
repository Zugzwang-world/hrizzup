(() => {
  'use strict';
  const KEY = 'ik:bottom-bar-mute-nowplaying';

  // Invented songs. notes are semitones above the root, null is a rest.
  const SONGS = [
    { title: 'Lantern on the Ferry', artist: 'Tuesday Orchard', bpm: 96, root: 220, notes: [0, 3, 7, 3, 5, 8, 12, 8, 7, 3, 0, null] },
    { title: 'Small Frog Energy', artist: 'The Damp Committee', bpm: 124, root: 196, notes: [0, 0, 7, 7, 9, 9, 7, null, 5, 5, 4, 4, 2, 2, 0, null] },
    { title: 'Key in the Other Coat', artist: 'Pocket Lint', bpm: 84, root: 247, notes: [0, 4, 7, 11, 9, 7, 4, 2, 0, null, null, null] },
  ];

  document.querySelectorAll('.ik-bottom-bar-mute-nowplaying').forEach((root) => {
    const btn = root.querySelector('[data-ik-mute]');
    const text = root.querySelector('[data-ik-text]');
    if (!btn || !text) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx = null;
    let master = null;
    let timer = 0;
    let dots = 0;
    let step = 0;
    let nextTime = 0;
    let song = SONGS[0];
    let muted = true;
    let run = 0;

    const pump = () => {
      const len = 60 / song.bpm / 2;
      while (nextTime < ctx.currentTime + 0.3) {
        const n = song.notes[step % song.notes.length];
        if (n !== null) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'square';
          o.frequency.value = song.root * Math.pow(2, n / 12);
          g.gain.setValueAtTime(0.0001, nextTime);
          g.gain.exponentialRampToValueAtTime(0.12, nextTime + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, nextTime + len * 1.6);
          o.connect(g).connect(master);
          o.start(nextTime);
          o.stop(nextTime + len * 1.7);
        }
        nextTime += len;
        step += 1;
      }
    };

    const stopSound = () => {
      window.clearInterval(timer);
      if (master) { const m = master; m.gain.setTargetAtTime(0, ctx.currentTime, 0.04); window.setTimeout(() => m.disconnect(), 300); master = null; }
    };

    const setMuted = (value) => {
      muted = value;
      run += 1;
      btn.setAttribute('aria-pressed', String(muted));
      btn.setAttribute('aria-label', muted ? 'Music is off. Turn music on' : 'Music is on. Mute');
      try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch (err) { /* ignore */ }
      if (muted) { stopSound(); text.textContent = 'off (click the speaker)'; return; }

      // "Checking" first, like looking up what is playing, then the song and artist.
      const mine = run;
      text.textContent = reduced ? 'checking...' : 'checking';
      if (!reduced) {
        dots = 0;
        const dotTimer = window.setInterval(() => {
          if (mine !== run) { window.clearInterval(dotTimer); return; }
          dots = (dots + 1) % 4;
          text.textContent = 'checking' + '.'.repeat(dots);
        }, 300);
        window.setTimeout(() => window.clearInterval(dotTimer), 1300);
      }
      window.setTimeout(() => {
        if (mine !== run) return;
        song = SONGS[Math.floor(Math.random() * SONGS.length)];
        text.textContent = '\u266A ' + song.title + ' - ' + song.artist;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
        step = 0;
        nextTime = ctx.currentTime + 0.05;
        pump();
        timer = window.setInterval(pump, 100);
      }, reduced ? 200 : 1400);
    };

    btn.addEventListener('click', () => setMuted(!muted));
    // Browsers refuse sound before a click, so a saved "on" only shows the wish, not the music.
    try { if (localStorage.getItem(KEY) === 'on') text.textContent = 'off (click the speaker to resume)'; } catch (err) { /* ignore */ }
    document.addEventListener('visibilitychange', () => { if (!ctx || muted) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  });
})();
