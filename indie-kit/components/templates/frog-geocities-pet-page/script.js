(() => {
  'use strict';
  const ROOT = '.ik-frog-geocities-pet-page';
  const COLORS = {
    fire: ['#ff7a33', '#ffc08a'],
    water: ['#3aa0ff', '#a6d6ff'],
    leaf: ['#54c447', '#b6ec9e'],
    star: ['#ffd23a', '#fff1a0'],
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const sprite = (cfg) => {
    const [c, c2] = COLORS[cfg.element] || COLORS.leaf;
    const eyes = '<circle cx="14" cy="17" r="3.4" fill="#fff"/><circle cx="26" cy="17" r="3.4" fill="#fff"/><circle cx="14.6" cy="17.4" r="1.7" fill="#111"/><circle cx="25.4" cy="17.4" r="1.7" fill="#111"/>';
    const mouth = '<path d="M15 25q5 3.5 10 0" fill="none" stroke="#222" stroke-width="1.4" stroke-linecap="round"/>';
    let body;
    if (cfg.type === 'puff') {
      body = `<g fill="${c}"><circle cx="12" cy="24" r="8"/><circle cx="28" cy="24" r="8"/><circle cx="20" cy="17" r="9"/><rect x="12" y="24" width="16" height="9" rx="4"/></g><ellipse cx="20" cy="30" rx="6" ry="3" fill="${c2}"/>${eyes}${mouth}`;
    } else if (cfg.type === 'bean') {
      body = `<rect x="7" y="7" width="26" height="30" rx="13" fill="${c}"/><ellipse cx="20" cy="31" rx="8" ry="4" fill="${c2}"/><path d="M20 7q-1-5 3-6" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="23.4" cy="1.6" r="2" fill="${c2}"/>${eyes}${mouth}`;
    } else {
      body = `<ellipse cx="20" cy="26" rx="15" ry="11" fill="${c}"/><circle cx="12" cy="13" r="6" fill="${c}"/><circle cx="28" cy="13" r="6" fill="${c}"/><ellipse cx="20" cy="31" rx="8" ry="4.5" fill="${c2}"/><circle cx="12" cy="13" r="4" fill="#fff"/><circle cx="28" cy="13" r="4" fill="#fff"/><circle cx="12.7" cy="13.5" r="2" fill="#111"/><circle cx="27.3" cy="13.5" r="2" fill="#111"/>${mouth.replace('15 25', '14 24').replace('q5 3.5 10 0', 'q6 4 12 0')}`;
    }
    let extra = '';
    if (cfg.gender === 'girl') extra = '<g fill="#ff4fb0"><circle cx="32" cy="8" r="3"/><circle cx="37" cy="8" r="3"/><circle cx="34.5" cy="8" r="1.5" fill="#fff"/></g>';
    if (cfg.gender === 'boy') extra = '<path d="M17 6l3-5 3 5z" fill="#14501b"/>';
    return `<svg viewBox="-2 -2 44 44" role="img" aria-label="${esc(cfg.name)}, a ${esc(cfg.element)} ${esc(cfg.type)}">${body}${extra}</svg>`;
  };

  const place = (pet, stage, first) => {
    const maxX = Math.max(0, stage.clientWidth - 44);
    const maxY = Math.max(0, stage.clientHeight - 44);
    const x = first ? maxX * 0.4 : Math.random() * maxX;
    const y = first ? maxY * 0.6 : maxY * (0.25 + Math.random() * 0.75);
    pet.style.setProperty('--ik-x', `${Math.round(x)}px`);
    pet.style.setProperty('--ik-y', `${Math.round(y)}px`);
  };

  document.querySelectorAll(ROOT).forEach((root) => {
    const mood = root.querySelector(`${ROOT}__mood`);
    const pets = [];

    const mount = (pet, cfg) => {
      pet.innerHTML = sprite(cfg);
      pet.dataset.name = cfg.name;
    };
    const poke = (pet) => {
      pet.classList.remove('ik-frog-geocities-pet-page__pet--poked');
      void pet.offsetWidth;
      pet.classList.add('ik-frog-geocities-pet-page__pet--poked');
      const heart = document.createElement('span');
      heart.className = 'ik-frog-geocities-pet-page__heart';
      heart.textContent = '\u2665';
      heart.setAttribute('aria-hidden', 'true');
      pet.appendChild(heart);
      setTimeout(() => heart.remove(), 1200);
      if (mood) mood.textContent = `${pet.dataset.name} wiggles happily. Good poke.`;
    };

    root.querySelectorAll(`${ROOT}__pet`).forEach((el) => {
      const pet = document.createElement('button');
      pet.type = 'button';
      pet.className = el.className;
      el.replaceWith(pet);
      const d = el.dataset;
      if (d.ikName) mount(pet, { name: d.ikName, gender: d.ikGender, element: d.ikElement, type: d.ikType });
      pet.setAttribute('aria-label', `Poke ${d.ikName || 'your pet'}`);
      pet.addEventListener('click', () => poke(pet));
      pets.push(pet);
    });

    // Builder
    const form = root.querySelector(`${ROOT}__form`);
    const live = root.querySelector(`${ROOT}__pet--live`);
    if (form && live) {
      const code = root.querySelector(`${ROOT}__code`);
      const copy = root.querySelector(`${ROOT}__copy`);
      const box = root.querySelector(`${ROOT}__previewbox`);
      const label = root.querySelector(`${ROOT}__previewname`);
      const stage = live.closest(`${ROOT}__stage`);
      const read = () => {
        const f = form.elements;
        return {
          name: (f.name.value || 'Unnamed').trim().slice(0, 14),
          gender: f.gender.value,
          element: f.element.value,
          type: f.type.value,
          map: f.map.value,
          bg: f.bg.value,
          table: f.table.value,
          text: f.text.value,
        };
      };
      const update = () => {
        const cfg = read();
        mount(live, cfg);
        live.setAttribute('aria-label', `Poke ${cfg.name}`);
        stage.dataset.map = cfg.map;
        stage.style.setProperty('--ik-pet-bg', cfg.bg);
        box.style.setProperty('--ik-table', cfg.table);
        box.style.setProperty('--ik-pet-text', cfg.text);
        label.textContent = cfg.name;
        const q = new URLSearchParams(cfg).toString();
        code.value = `<iframe src="pet.html?${q}" width="220" height="180" title="${esc(cfg.name)}"></iframe>`;
        if (copy) copy.textContent = 'Copy code';
      };
      form.addEventListener('input', update);
      update();
      form.addEventListener('submit', (e) => e.preventDefault());
      if (copy) {
        copy.addEventListener('click', () => {
          const done = () => { copy.textContent = 'Copied!'; };
          const fallback = () => { code.focus(); code.select(); copy.textContent = 'Press Ctrl+C'; };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.value).then(done, fallback);
          else fallback();
        });
      }
    }

    // Wandering
    const wander = (first) => {
      pets.forEach((pet) => {
        const stage = pet.parentElement;
        if (stage) place(pet, stage, first);
      });
    };
    wander(true);
    let timer = null;
    const start = () => {
      if (timer || reduce.matches) return;
      timer = setInterval(() => wander(false), 2400);
    };
    const stop = () => { clearInterval(timer); timer = null; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    reduce.addEventListener('change', () => { if (reduce.matches) stop(); else start(); });
    start();

    // Music, only on request
    const music = root.querySelector(`${ROOT}__music`);
    if (music) {
      const NOTES = [392, 494, 587, 494, 523, 659, 784, 659, 440, 523, 659, 523, 494, 587, 698, 587];
      let ctx = null;
      let beat = null;
      let step = 0;
      const tick = () => {
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = NOTES[step % NOTES.length];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.22);
        step += 1;
      };
      music.addEventListener('click', () => {
        const on = music.getAttribute('aria-pressed') !== 'true';
        music.setAttribute('aria-pressed', on ? 'true' : 'false');
        music.textContent = on ? '\u266A music: on' : '\u266A music: off';
        if (on) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          ctx = ctx || new AC();
          if (ctx.state === 'suspended') ctx.resume();
          beat = setInterval(tick, 230);
        } else {
          clearInterval(beat);
          beat = null;
        }
      });
    }
  });
})();
