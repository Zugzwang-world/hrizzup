(() => {
  'use strict';
  const KEY = 'ik:y2k-desktop-hub';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Four short invented melodies as semitone offsets from A3; null is a rest.
  const TUNES = [
    { name: 'Steam Whistle Waltz', step: 0.28, wave: 'triangle', notes: [0, 4, 7, 12, 7, 4, 0, null, 2, 5, 9, 14, 9, 5, 2, null] },
    { name: 'Night Shift Noodles', step: 0.2, wave: 'square', notes: [0, 0, 7, 7, 9, 9, 7, null, 5, 5, 4, 4, 2, 2, 0, null] },
    { name: 'Rice Cooker Lullaby', step: 0.36, wave: 'sine', notes: [12, 9, 7, 4, 7, 9, 12, null, 14, 12, 9, 7, 9, 12, 14, null] },
  ];

  document.querySelectorAll('.ik-y2k-desktop-hub').forEach((root) => {
    const get = (k) => { try { return localStorage.getItem(KEY + ':' + k); } catch (e) { return null; } };
    const put = (k, v) => { try { localStorage.setItem(KEY + ':' + k, v); } catch (e) { /* ignore */ } };

    // Trophies
    const medals = Array.from(root.querySelectorAll('.ik-y2k-desktop-hub__medals li'));
    let earned = [];
    try { earned = JSON.parse(get('medals') || '[]'); } catch (e) { earned = []; }
    const paint = () => medals.forEach((li, i) => { li.dataset.earned = String(i === 0 || earned.includes(i)); });
    const award = (i) => { if (!earned.includes(i)) { earned.push(i); put('medals', JSON.stringify(earned)); paint(); } };
    paint();

    const dialog = root.querySelector('.ik-y2k-desktop-hub__trophies');
    const openBtn = root.querySelector('[data-open="trophies"]');
    const closeBtn = root.querySelector('[data-close]');
    if (dialog && openBtn && closeBtn) {
      openBtn.addEventListener('click', () => { dialog.hidden = false; closeBtn.focus(); });
      const close = () => { dialog.hidden = true; openBtn.focus(); };
      closeBtn.addEventListener('click', close);
      dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
      dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
    }

    // Start menu
    const start = root.querySelector('.ik-y2k-desktop-hub__start');
    const menu = root.querySelector('.ik-y2k-desktop-hub__startmenu');
    if (start && menu) {
      const toggle = (open) => { menu.hidden = !open; start.setAttribute('aria-expanded', String(open)); if (open) award(3); };
      start.addEventListener('click', () => toggle(menu.hidden));
      document.addEventListener('click', (e) => { if (!root.contains(e.target) || !e.target.closest('.ik-y2k-desktop-hub__startwrap')) toggle(false); });
      root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); start.focus(); } });
    }

    // Clock
    const clock = root.querySelector('[data-clock]');
    const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
    tick();
    window.setInterval(() => { if (!document.hidden) tick(); }, 15000);

    // Shoutbox
    const form = root.querySelector('.ik-y2k-desktop-hub__shoutform');
    const shouts = root.querySelector('.ik-y2k-desktop-hub__shouts');
    if (form && shouts) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const text = input.value.trim();
        if (!text) return;
        const li = document.createElement('li');
        const b = document.createElement('b'); b.textContent = 'you: ';
        li.append(b, text);
        shouts.append(li); shouts.scrollTop = shouts.scrollHeight;
        input.value = ''; award(1);
      });
    }

    // Freeze the fish
    const stream = root.querySelector('.ik-y2k-desktop-hub__stream');
    const freeze = root.querySelector('[data-stream]');
    if (stream && freeze) {
      freeze.addEventListener('click', () => {
        const frozen = stream.toggleAttribute('data-frozen');
        freeze.textContent = frozen ? 'resume' : 'freeze frame';
        if (frozen) award(4);
      });
    }

    // Copy code
    const copy = root.querySelector('[data-copy]');
    const code = root.querySelector('#ik-y2k-code');
    const note = root.querySelector('.ik-y2k-desktop-hub__copied');
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.select();
        const done = () => { if (note) note.textContent = 'copied!'; award(5); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.value).then(done, () => { if (note) note.textContent = 'press Ctrl+C'; });
        else if (note) note.textContent = 'press Ctrl+C';
      });
    }

    // Player (WebAudio, created on first press)
    const player = root.querySelector('.ik-y2k-desktop-hub__player');
    if (player) {
      const label = player.querySelector('.ik-y2k-desktop-hub__now');
      const toggleBtn = player.querySelector('[data-player="toggle"]');
      const vol = player.querySelector('[data-player="vol"]');
      let ctx = null; let master = null; let timer = null; let track = 0; let i = 0;
      const playing = () => timer !== null;
      const show = () => {
        label.textContent = (playing() ? '\u266B ' : '\u25A0 ') + TUNES[track].name;
        toggleBtn.innerHTML = playing() ? '&#10074;&#10074;' : '&#9654;';
        toggleBtn.setAttribute('aria-label', playing() ? 'Pause' : 'Play');
      };
      const note1 = () => {
        const t = TUNES[track]; const n = t.notes[i % t.notes.length]; i += 1;
        if (n !== null) {
          const o = ctx.createOscillator(); const g = ctx.createGain();
          o.type = t.wave; o.frequency.value = 220 * Math.pow(2, n / 12);
          g.gain.setValueAtTime(0.0001, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t.step * 0.95);
          o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + t.step);
        }
      };
      const play = () => {
        try {
          ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
          if (!master) { master = ctx.createGain(); master.connect(ctx.destination); }
          master.gain.value = (vol.value / 100) * 0.3;
          if (ctx.state === 'suspended') ctx.resume();
        } catch (e) { return; }
        window.clearInterval(timer);
        timer = window.setInterval(note1, TUNES[track].step * 1000);
        award(2); show();
      };
      const pause = () => { window.clearInterval(timer); timer = null; show(); };
      toggleBtn.addEventListener('click', () => (playing() ? pause() : play()));
      player.querySelector('[data-player="next"]').addEventListener('click', () => { track = (track + 1) % TUNES.length; i = 0; if (playing()) play(); else show(); });
      player.querySelector('[data-player="prev"]').addEventListener('click', () => { track = (track + TUNES.length - 1) % TUNES.length; i = 0; if (playing()) play(); else show(); });
      vol.addEventListener('input', () => { if (master) master.gain.value = (vol.value / 100) * 0.3; });
      document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) pause(); });
      show();
    }

    if (reduce) root.dataset.motion = 'reduced';
  });
})();
