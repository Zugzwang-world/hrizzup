(() => {
  'use strict';
  const P = 'ik-cosmic-pet-player-column';
  const THEME_KEY = 'ik:cosmic-pet-player-column:theme';
  const PET_KEY = 'ik:cosmic-pet-player-column:pet';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // C major pentatonic across two octaves; digits pick a note, "-" rests.
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  const TRACKS = [
    { title: 'Cosy Comet (demo tune)', step: 0.28, wave: 'triangle', notes: '0-2-4-2-5-4-2-0-1-2-4-2-1---0---' },
    { title: 'Biscuit Waltz (demo tune)', step: 0.22, wave: 'square', notes: '4-5-7-5-4-2-0-2-4---2---1-2-4-2-' },
    { title: 'Lantern Lift (demo tune)', step: 0.32, wave: 'sine', notes: '0-0-4-4-5-5-4---3-3-2-2-1-1-0---' }
  ];

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const $ = (sel) => root.querySelector(sel);

    // ----- theme -----
    const themeBtn = $('[data-ik-theme-toggle]');
    const setTheme = (mode) => {
      root.dataset.ikTheme = mode;
      if (themeBtn) themeBtn.setAttribute('aria-pressed', String(mode === 'dark'));
      try { localStorage.setItem(THEME_KEY, mode); } catch (err) { /* private mode */ }
    };
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) { saved = null; }
    setTheme(saved === 'light' ? 'light' : root.dataset.ikTheme || 'dark');
    if (themeBtn) themeBtn.addEventListener('click', () => setTheme(root.dataset.ikTheme === 'dark' ? 'light' : 'dark'));

    // ----- player (sound starts only after the first press of play) -----
    const song = $('[data-ik-song]');
    const playBtn = $('[data-ik-play]');
    const repeatBtn = $('[data-ik-repeat]');
    const elapsed = $('[data-ik-elapsed]');
    const total = $('[data-ik-total]');
    const bar = $('[data-ik-bar]');
    const vol = $('[data-ik-volume]');
    let ctx = null;
    let master = null;
    let at = 0;
    let step = 0;
    let timer = null;
    let repeat = false;

    const totalSecs = () => TRACKS[at].step * 32;
    const paint = () => {
      const t = TRACKS[at];
      if (song) song.textContent = t.title;
      if (total) total.textContent = fmt(totalSecs());
      if (elapsed) elapsed.textContent = fmt(step * t.step);
      if (bar) bar.style.width = `${(step / 32) * 100}%`;
    };
    const volume = () => (vol ? Number(vol.value) / 100 : 0.4);
    const blip = (freq, wave, len) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.5, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + len);
      osc.connect(env);
      env.connect(master);
      osc.start(now);
      osc.stop(now + len + 0.05);
    };
    const tick = () => {
      const t = TRACKS[at];
      const ch = t.notes[step % t.notes.length];
      if (ch !== '-') blip(SCALE[Number(ch)], t.wave, t.step * 1.6);
      step += 1;
      if (step >= 32) {
        step = 0;
        if (!repeat) at = (at + 1) % TRACKS.length;
        restartTimer();
      }
      paint();
    };
    const restartTimer = () => {
      clearInterval(timer);
      timer = setInterval(tick, TRACKS[at].step * 1000);
    };
    const pause = () => {
      clearInterval(timer);
      timer = null;
      if (playBtn) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.setAttribute('aria-label', 'Play'); playBtn.textContent = '\u25B6'; }
    };
    const play = () => {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { if (song) song.textContent = 'Your browser has no WebAudio, sorry!'; return; }
      if (!ctx) {
        ctx = new Ctx();
        master = ctx.createGain();
        master.gain.value = volume() * 0.5;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (playBtn) { playBtn.setAttribute('aria-pressed', 'true'); playBtn.setAttribute('aria-label', 'Pause'); playBtn.textContent = '\u23F8'; }
      restartTimer();
      tick();
    };
    const go = (dir) => {
      at = (at + dir + TRACKS.length) % TRACKS.length;
      step = 0;
      paint();
      if (timer) restartTimer();
    };
    if (playBtn) playBtn.addEventListener('click', () => { if (timer) pause(); else play(); });
    const prev = $('[data-ik-prev]');
    const next = $('[data-ik-nexttrack]');
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    if (repeatBtn) repeatBtn.addEventListener('click', () => { repeat = !repeat; repeatBtn.setAttribute('aria-pressed', String(repeat)); });
    if (vol) vol.addEventListener('input', () => { if (master) master.gain.value = volume() * 0.5; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) pause(); });
    paint();

    // ----- link-back code -----
    const copy = $('[data-ik-copy]');
    const code = $('[data-ik-code]');
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.select();
        let done = false;
        try { done = document.execCommand('copy'); } catch (err) { done = false; }
        if (!done && navigator.clipboard) navigator.clipboard.writeText(code.value).then(() => {}, () => {});
        copy.textContent = 'Copied!';
        setTimeout(() => { copy.textContent = 'Copy code'; }, 1500);
      });
    }

    // ----- virtual pet -----
    const adoptBox = $('[data-ik-adopt-box]');
    const dogBox = $('[data-ik-dogbox]');
    const nameIn = $('[data-ik-name]');
    const nameOut = $('[data-ik-petname]');
    const say = $('[data-ik-say]');
    const hungerEl = $('[data-ik-hunger]');
    const joyEl = $('[data-ik-joy]');
    let pet = { adopted: false, name: 'Biscuit', hunger: 70, joy: 70 };
    try {
      const raw = JSON.parse(localStorage.getItem(PET_KEY));
      if (raw && typeof raw === 'object' && raw.adopted) pet = { adopted: true, name: String(raw.name || 'Biscuit').slice(0, 12), hunger: clamp(Number(raw.hunger) || 0, 0, 100), joy: clamp(Number(raw.joy) || 0, 0, 100) };
    } catch (err) { /* ignore a broken save */ }
    const store = () => { try { localStorage.setItem(PET_KEY, JSON.stringify(pet)); } catch (err) { /* private mode */ } };
    const speak = (text) => { if (say) say.textContent = text; };
    const showPet = () => {
      if (!adoptBox || !dogBox) return;
      adoptBox.hidden = pet.adopted;
      dogBox.hidden = !pet.adopted;
      if (nameOut) nameOut.textContent = pet.name;
      if (hungerEl) hungerEl.value = pet.hunger;
      if (joyEl) joyEl.value = pet.joy;
      const low = Math.min(pet.hunger, pet.joy);
      dogBox.classList.toggle('is-sad', low < 30);
      dogBox.classList.toggle('is-happy', low >= 60);
    };
    const bounce = () => {
      if (!dogBox || reduce.matches) return;
      dogBox.classList.remove('is-bounce');
      void dogBox.offsetWidth;
      dogBox.classList.add('is-bounce');
    };
    const act = (fn, line) => {
      if (!pet.adopted) return;
      fn();
      pet.hunger = clamp(pet.hunger, 0, 100);
      pet.joy = clamp(pet.joy, 0, 100);
      speak(line);
      bounce();
      showPet();
      store();
    };
    const on = (sel, fn) => { const el = $(sel); if (el) el.addEventListener('click', fn); };
    on('[data-ik-adopt]', () => {
      pet = { adopted: true, name: ((nameIn && nameIn.value.trim()) || 'Biscuit').slice(0, 12), hunger: 70, joy: 70 };
      showPet();
      speak(`${pet.name} says hello! Woof!`);
      store();
      if (dogBox) dogBox.querySelector('button').focus();
    });
    on('[data-ik-feed]', () => act(() => { pet.hunger += 25; }, pet.hunger > 85 ? 'Too full... but ok.' : 'Nom nom nom!'));
    on('[data-ik-play-with]', () => act(() => { pet.joy += 20; pet.hunger -= 6; }, 'Zoomies!!'));
    on('[data-ik-pat]', () => act(() => { pet.joy += 8; }, 'Happy tail noises.'));
    on('[data-ik-release]', () => {
      pet = { adopted: false, name: 'Biscuit', hunger: 70, joy: 70 };
      showPet();
      store();
      if (nameIn) nameIn.focus();
    });
    // the pet slowly gets hungry and bored, but only while you are looking
    setInterval(() => {
      if (document.hidden || !pet.adopted) return;
      pet.hunger = clamp(pet.hunger - 2, 0, 100);
      pet.joy = clamp(pet.joy - 1.5, 0, 100);
      if (pet.hunger < 30) speak('My tummy is rumbling...');
      showPet();
      store();
    }, 6000);
    showPet();
  });
})();
