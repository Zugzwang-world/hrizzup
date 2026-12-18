(() => {
  'use strict';
  const QUOTES = [
    '"Beep! Please read everything slowly. The comics will still be here."',
    '"I counted every thumbnail on this page. There are 19. I am very proud."',
    '"A robot never forgets a link. A robot sometimes forgets to close a tag."',
    '"Today\'s forecast: 80% chance of fan art."',
    '"Please do not feed the sorter any toasters."'
  ];
  // A short original waltz in A minor: [semitones from A3, beats].
  const MELODY = [[0, 1], [7, 1], [12, 1], [14, 1.5], [12, .5], [7, 1], [5, 1], [7, 1], [9, 1], [10, 1.5], [9, .5], [5, 1], [2, 1], [5, 1], [7, 2], [0, 1], [-5, 1], [0, 1], [3, 3]];
  const BASS = [-12, -12, -17, -17, -10, -10, -17, -17];

  document.querySelectorAll('.ik-plain-html-thumb-rows-robot-mascot').forEach((root) => {
    // Mascot quotes.
    const quote = root.querySelector('.ik-plain-html-thumb-rows-robot-mascot__quote');
    const qBtn = root.querySelector('[data-ik-action="quote"]');
    let qi = 0;
    if (quote && qBtn) {
      qBtn.addEventListener('click', () => {
        qi = (qi + 1) % QUOTES.length;
        quote.textContent = QUOTES[qi];
      });
    }

    // Mini player: WebAudio, created only after the first press of play.
    const player = root.querySelector('.ik-plain-html-thumb-rows-robot-mascot__player');
    if (!player) return;
    const btn = player.querySelector('.ik-plain-html-thumb-rows-robot-mascot__play');
    const vol = player.querySelector('.ik-plain-html-thumb-rows-robot-mascot__vol');
    const timeEl = player.querySelector('.ik-plain-html-thumb-rows-robot-mascot__time');
    const tempo = parseInt(player.dataset.ikTempo, 10) || 104;
    const beat = 60 / tempo;
    const total = MELODY.reduce((s, n) => s + n[1], 0) * beat;
    let ctx = null;
    let master = null;
    let loopTimer = null;
    let clock = null;
    let elapsed = 0;
    let playing = false;

    const freq = (semi) => 220 * Math.pow(2, semi / 12);
    const note = (semi, start, len, type, level) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq(semi);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(level, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, start + len * 0.95);
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + len);
    };
    const scheduleBar = (t0) => {
      let t = t0;
      MELODY.forEach((n) => { note(n[0], t, n[1] * beat, 'triangle', 0.5); t += n[1] * beat; });
      BASS.forEach((s, i) => note(s, t0 + i * (total / BASS.length), (total / BASS.length) * 0.9, 'sine', 0.35));
    };
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const setVol = () => { if (master) master.gain.value = (parseInt(vol.value, 10) || 0) / 100 * 0.5; };

    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.connect(ctx.destination);
      }
      setVol();
      ctx.resume();
      scheduleBar(ctx.currentTime + 0.05);
      loopTimer = setInterval(() => scheduleBar(ctx.currentTime + 0.05), total * 1000);
      clock = setInterval(() => { elapsed += 1; if (timeEl) timeEl.textContent = fmt(elapsed % total); }, 1000);
      playing = true;
    };
    const stop = () => {
      clearInterval(loopTimer);
      clearInterval(clock);
      loopTimer = null;
      clock = null;
      if (ctx) ctx.close();
      ctx = null;
      master = null;
      playing = false;
    };
    btn.addEventListener('click', () => {
      if (playing) stop(); else start();
      btn.setAttribute('aria-pressed', String(playing));
      btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      btn.textContent = playing ? '\u275A\u275A' : '\u25B6';
      if (!playing) { elapsed = 0; if (timeEl) timeEl.textContent = '0:00'; }
    });
    vol.addEventListener('input', setVol);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) btn.click();
    });
  });
})();
