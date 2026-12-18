(() => {
  'use strict';
  const P = 'ik-slide-projector';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const slides = [...root.querySelectorAll(`.${P}__slide`)];
    const count = root.querySelector(`.${P}__count`);
    const soundBtn = root.querySelector('[data-ik-sound]');
    if (!slides.length) return;
    let i = 0;
    let sound = false;
    let audio = null;

    // Opt-in sound: a short mechanical clunk made from two tiny oscillator blips.
    const clunk = () => {
      if (!sound) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const now = audio.currentTime;
        [[140, 0], [90, 0.07]].forEach(([freq, at]) => {
          const osc = audio.createOscillator();
          const gain = audio.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now + at);
          gain.gain.setValueAtTime(0.0001, now + at);
          gain.gain.exponentialRampToValueAtTime(0.12, now + at + 0.005);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.07);
          osc.connect(gain).connect(audio.destination);
          osc.start(now + at);
          osc.stop(now + at + 0.09);
        });
      } catch (err) { /* no audio: fine */ }
    };
    const show = (next) => {
      slides[i].hidden = true;
      i = (next + slides.length) % slides.length;
      const s = slides[i];
      s.hidden = false;
      // restart the drop-in animation
      s.style.animation = 'none';
      void s.offsetWidth;
      s.style.animation = '';
      if (count) count.textContent = `${i + 1} / ${slides.length}`;
      clunk();
    };
    root.querySelectorAll('[data-ik-go]').forEach((b) => {
      b.addEventListener('click', () => show(i + Number(b.dataset.ikGo)));
    });
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        sound = !sound;
        soundBtn.setAttribute('aria-pressed', String(sound));
        soundBtn.textContent = `sound: ${sound ? 'on' : 'off'}`;
        clunk();
      });
    }
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(i + 1);
      else if (e.key === 'ArrowLeft') show(i - 1);
    });
    root.querySelector(`.${P}__screen`).addEventListener('click', () => show(i + 1));
  });
})();
