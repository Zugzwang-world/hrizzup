(() => {
  'use strict';
  const KEY = 'ik:pixel-hub-sitemap';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-pixel-hub-sitemap').forEach((root) => {
    const store = {
      get(k, d) { try { const v = localStorage.getItem(KEY + ':' + k); return v === null ? d : v; } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(KEY + ':' + k, String(v)); } catch (e) { /* private mode */ } },
    };
    let ctx = null;
    const blip = (f) => {
      if (root.dataset.sound !== 'on') return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'square'; o.frequency.value = f || 660;
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
        o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.1);
      } catch (e) { /* no audio */ }
    };

    // Settings toggles
    if (reduce) root.dataset.motion = 'off';
    const apply = {
      theme: (on) => { root.dataset.theme = on ? 'dark' : 'light'; },
      font: (on) => { root.dataset.font = on ? 'plain' : 'pixel'; },
      motion: (on) => { root.dataset.motion = on ? 'off' : 'on'; },
      sound: (on) => { root.dataset.sound = on ? 'on' : 'off'; },
    };
    root.querySelectorAll('[data-setting]').forEach((btn) => {
      const name = btn.dataset.setting;
      let on = store.get(name, name === 'motion' && reduce ? '1' : '0') === '1';
      const sync = () => { btn.setAttribute('aria-pressed', String(on)); apply[name](on); };
      sync();
      btn.addEventListener('click', () => { on = !on; store.set(name, on ? '1' : '0'); sync(); blip(on ? 880 : 440); });
    });

    // Now playing (visual only)
    const np = root.querySelector('.ik-pixel-hub-sitemap__nowplaying');
    const npBtn = root.querySelector('[data-np]');
    if (np && npBtn) {
      npBtn.addEventListener('click', () => {
        const paused = np.toggleAttribute('data-paused');
        npBtn.textContent = paused ? 'play' : 'pause';
        npBtn.setAttribute('aria-pressed', String(!paused));
        blip(520);
      });
    }

    // Virtual pet
    const pet = root.querySelector('.ik-pixel-hub-sitemap__pet');
    if (pet) {
      const line = pet.querySelector('.ik-pixel-hub-sitemap__pet-line');
      const food = pet.querySelector('[data-meter="food"]');
      const joy = pet.querySelector('[data-meter="joy"]');
      const clamp = (n) => Math.max(0, Math.min(100, n));
      const mood = () => {
        const low = food.value < 25 || joy.value < 25;
        pet.dataset.mood = low ? 'sad' : 'ok';
        line.textContent = food.value < 25 ? 'Blobby is hungry...' : joy.value < 25 ? 'Blobby is bored.' : 'Blobby is content.';
      };
      pet.querySelectorAll('[data-pet]').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.pet === 'feed') { food.value = clamp(food.value + 25); line.textContent = 'Nom nom!'; }
        else { joy.value = clamp(joy.value + 25); food.value = clamp(food.value - 5); line.textContent = 'Wheee!'; }
        blip(b.dataset.pet === 'feed' ? 700 : 900);
        window.setTimeout(mood, 1200);
      }));
      window.setInterval(() => {
        if (document.hidden) return;
        food.value = clamp(food.value - 4); joy.value = clamp(joy.value - 3); mood();
      }, 4000);
    }

    // Webring
    const sites = ['Mossbit Meadow', 'Quillnest', 'Cobalt Cat', 'Tin Lantern', 'Mothbox', 'Jam Jar', 'Sunday Fern'];
    const ringNow = root.querySelector('.ik-pixel-hub-sitemap__webring-now');
    let at = 0;
    root.querySelectorAll('[data-ring]').forEach((b) => b.addEventListener('click', () => {
      const d = parseInt(b.dataset.ring, 10);
      at = d === 0 ? Math.floor(Math.random() * sites.length) : (at + d + sites.length) % sites.length;
      if (ringNow) ringNow.textContent = 'now showing: ' + sites[at];
      blip(600);
    }));

    // Guestbook
    const form = root.querySelector('.ik-pixel-hub-sitemap__form');
    const list = root.querySelector('.ik-pixel-hub-sitemap__entries');
    const add = (n, m, first) => {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = n;
      li.append(b, ': ' + m);
      if (first) list.prepend(li); else list.append(li);
    };
    try {
      JSON.parse(store.get('guests', '[]')).forEach((g) => add(g.n, g.m, true));
    } catch (e) { /* ignore corrupt data */ }
    if (form) form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const n = form.elements.n.value.trim(); const m = form.elements.m.value.trim();
      if (!n || !m) return;
      add(n, m, true);
      let all = [];
      try { all = JSON.parse(store.get('guests', '[]')); } catch (e) { all = []; }
      all.push({ n, m }); store.set('guests', JSON.stringify(all.slice(-20)));
      form.reset(); blip(780);
    });

    // LED counter and clap
    const led = root.querySelector('.ik-pixel-hub-sitemap__led');
    if (led) {
      const n = parseInt(store.get('hits', led.dataset.start), 10) + 1;
      store.set('hits', n);
      led.textContent = String(n).padStart(6, '0');
    }
    const clap = root.querySelector('[data-clap]');
    const clapOut = root.querySelector('[data-clap-count]');
    if (clap && clapOut) {
      let c = parseInt(store.get('claps', '0'), 10) || 0;
      const show = () => { clapOut.textContent = c + (c === 1 ? ' clap' : ' claps'); };
      show();
      clap.addEventListener('click', () => { c += 1; store.set('claps', c); show(); blip(500 + (c % 5) * 90); });
    }
  });
})();
