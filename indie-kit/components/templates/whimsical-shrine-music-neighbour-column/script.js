(() => {
  'use strict';
  const SLUG = 'whimsical-shrine-music-neighbour-column';
  const TRACKS = [
    { t: 'Kettle Weather', a: 'the Marmalade Owls, from the album <em>Soft Hours</em>', n: [262, 330, 392, 330, 294, 349, 440, 349] },
    { t: 'Bus Stop Lullaby', a: 'Pim &amp; the Umbrellas, a single', n: [220, 262, 330, 262, 247, 294, 370, 294] },
    { t: 'Moths in the Porch Light', a: 'Tallow Choir, from <em>Small Lamps</em>', n: [330, 392, 494, 392, 349, 440, 523, 440] }
  ];
  const MOODS = [['(◕‿◕)', 'sleepy but pleased'], ['(＾▽＾)', 'bouncing gently'], ['(ᵕ—ᴗ—)', 'tea-shaped'], ['(°ロ°)', 'one spoon short'], ['(¬‿¬)', 'plotting a shrine']];

  document.querySelectorAll('.ik-' + SLUG).forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const playBtn = $('[data-play]'), vol = $('[data-vol]');
    let cur = 0, ctx = null, gain = null, timer = null, step = 0, playing = false;

    const show = () => {
      $('[data-song]').textContent = TRACKS[cur].t;
      $('[data-artist]').innerHTML = TRACKS[cur].a;
      root.querySelectorAll('[data-track]').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.track) === cur)));
    };
    const blip = () => {
      const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
      o.type = 'triangle'; o.frequency.value = TRACKS[cur].n[step % 8]; step++;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      o.connect(g); g.connect(gain); o.start(now); o.stop(now + 0.32);
    };
    const stop = () => { playing = false; clearInterval(timer); playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = '▶ play'; };
    const start = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC(); gain = ctx.createGain(); gain.connect(ctx.destination);
        gain.gain.value = vol.value / 100 * 0.5;
      }
      if (ctx.resume) ctx.resume();
      playing = true; playBtn.setAttribute('aria-pressed', 'true'); playBtn.textContent = '❚❚ pause';
      timer = setInterval(blip, 340); blip();
    };
    playBtn.addEventListener('click', () => (playing ? stop() : start()));
    vol.addEventListener('input', () => { if (gain) gain.gain.value = vol.value / 100 * 0.5; });
    root.querySelectorAll('[data-track]').forEach((b) => b.addEventListener('click', () => { cur = Number(b.dataset.track); step = 0; show(); }));
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });

    let m = 0;
    $('[data-next-mood]').addEventListener('click', () => {
      m = (m + 1) % MOODS.length;
      $('[data-face]').textContent = MOODS[m][0];
      $('[data-mood]').textContent = MOODS[m][1];
    });
  });
})();
