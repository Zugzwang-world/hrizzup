(() => {
  'use strict';
  const KEY = 'ik:click-burst-particles';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_BITS = 180;

  document.querySelectorAll('.ik-click-burst-particles').forEach((root) => {
    const field = root.querySelector('.ik-click-burst-particles__field');
    const scoreEl = root.querySelector('.ik-click-burst-particles__score');
    const youEl = root.querySelector('.ik-click-burst-particles__you');
    const comboEl = root.querySelector('.ik-click-burst-particles__combo');
    const bigButton = root.querySelector('.ik-click-burst-particles__button');
    const soundBtn = root.querySelector('[data-ik-sound]');
    const resetBtn = root.querySelector('[data-ik-reset]');
    if (!field) return;

    const colors = (root.dataset.ikColors || '#ff3b6b,#ffd23f,#3bf5ff').split(',').map((c) => c.trim()).filter(Boolean);
    const baseCount = Math.max(4, Number(root.dataset.ikCount) || 18);
    let pops = 0;
    let combo = 0;
    let lastPop = 0;
    let comboTimer = 0;
    let sound = false;
    let audio = null;

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) pops = saved;
    } catch (err) { /* ignore */ }

    const pad = (n) => String(Math.min(n, 9999)).padStart(4, '0');
    const show = () => {
      if (scoreEl) scoreEl.textContent = pad(pops);
      if (youEl) youEl.textContent = pad(pops);
    };

    const save = () => {
      try { localStorage.setItem(KEY, String(pops)); } catch (err) { /* ignore */ }
    };

    const blip = (level) => {
      if (!sound) return;
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        const t = audio.currentTime;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(260 + level * 55, t);
        osc.frequency.exponentialRampToValueAtTime(90, t + 0.16);
        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      } catch (err) { /* sound is a bonus */ }
    };

    const ring = (x, y, color) => {
      const el = document.createElement('span');
      el.className = 'ik-click-burst-particles__ring';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty('--c', color);
      el.addEventListener('animationend', () => el.remove());
      setTimeout(() => el.remove(), 1500);
      field.appendChild(el);
    };

    const burst = (x, y) => {
      const now = performance.now();
      combo = now - lastPop < 650 ? Math.min(combo + 1, 9) : 0;
      lastPop = now;
      pops += 1;
      show();
      save();
      if (comboEl) {
        comboEl.textContent = combo > 0 ? `x${combo + 1} COMBO!` : '';
        clearTimeout(comboTimer);
        comboTimer = setTimeout(() => { comboEl.textContent = ''; }, 900);
      }
      blip(combo);
      ring(x, y, colors[Math.floor(Math.random() * colors.length)]);
      if (reduced.matches) return;
      const n = baseCount + combo * 3;
      for (let i = 0; i < n; i += 1) {
        while (field.childElementCount >= MAX_BITS) field.firstElementChild.remove();
        const bit = document.createElement('span');
        bit.className = 'ik-click-burst-particles__bit';
        const size = 5 + Math.floor(Math.random() * 3) * 3;
        const angle = (Math.PI * 2 * i) / n + Math.random() * 0.5;
        const dist = 50 + Math.random() * (90 + combo * 10);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        bit.style.setProperty('--c', colors[Math.floor(Math.random() * colors.length)]);
        bit.style.width = `${size}px`;
        bit.style.height = `${size}px`;
        bit.style.left = `${x - size / 2}px`;
        bit.style.top = `${y - size / 2}px`;
        field.appendChild(bit);
        const spin = (Math.random() - 0.5) * 360;
        const anim = bit.animate([
          { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${spin / 2}deg) scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx * 1.15}px, ${dy * 1.15 + 70}px) rotate(${spin}deg) scale(0.2)`, opacity: 0 }
        ], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' });
        anim.onfinish = () => bit.remove();
        setTimeout(() => bit.remove(), 2000);
      }
    };

    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('[data-ik-sound], [data-ik-reset]')) return;
      const r = root.getBoundingClientRect();
      burst(e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop);
    });

    // A real click (detail > 0) was already handled on pointerdown; this covers Enter and Space.
    if (bigButton) {
      bigButton.addEventListener('click', (e) => {
        if (e.detail !== 0) return;
        const r = root.getBoundingClientRect();
        const b = bigButton.getBoundingClientRect();
        burst(b.left - r.left + b.width / 2, b.top - r.top + b.height / 2);
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        sound = !sound;
        soundBtn.setAttribute('aria-pressed', String(sound));
        soundBtn.textContent = sound ? 'sound: on' : 'sound: off';
        if (sound) blip(3);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        pops = 0;
        combo = 0;
        show();
        save();
        if (comboEl) comboEl.textContent = '';
      });
    }

    show();
  });
})();
