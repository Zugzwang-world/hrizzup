(() => {
  'use strict';
  const P = 'ik-sprite-animation-viewer';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const cell = root.querySelector('.' + P + '__cell');
    const sheet = root.querySelector('.' + P + '__sheet');
    const readout = root.querySelector('.' + P + '__readout');
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const speed = root.querySelector('.' + P + '__speed input');
    const speedOut = root.querySelector('.' + P + '__speed output');
    const playBtn = root.querySelector('[data-act="play"]');
    const backBtn = root.querySelector('[data-act="back"]');
    const fwdBtn = root.querySelector('[data-act="fwd"]');
    const library = [...root.querySelectorAll('.' + P + '__library svg')];
    if (!cell || !sheet || !library.length) return;

    let frames = 4;
    let frame = 0;
    let playing = !reduce.matches;

    const sync = () => {
      root.classList.toggle(P + '--paused', !playing);
      root.style.setProperty('--ik-frame', String(frame));
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.innerHTML = playing ? '&#10074;&#10074; pause' : '&#9654; play';
      backBtn.disabled = playing;
      fwdBtn.disabled = playing;
      readout.textContent = playing ? 'playing' : 'frame ' + (frame + 1) + ' of ' + frames;
    };

    const load = (name) => {
      const src = library.find((s) => s.dataset.anim === name) || library[0];
      frames = parseInt(src.dataset.frames, 10) || 1;
      frame = 0;
      root.style.setProperty('--ik-frames', String(frames));
      cell.textContent = '';
      sheet.textContent = '';
      const a = src.cloneNode(true);
      const b = src.cloneNode(true);
      // the clones carry duplicate ids: only the first walk sheet defines the body shape
      [a, b].forEach((s) => s.setAttribute('aria-hidden', 'true'));
      cell.appendChild(a);
      sheet.appendChild(b);
      const marker = document.createElement('span');
      marker.className = P + '__marker';
      sheet.appendChild(marker);
      sync();
    };

    const setFps = () => {
      root.style.setProperty('--ik-fps', speed.value);
      speedOut.textContent = speed.value + ' fps';
    };

    radios.forEach((r) => r.addEventListener('change', () => { if (r.checked) load(r.value); }));
    speed.addEventListener('input', setFps);
    playBtn.addEventListener('click', () => { playing = !playing; sync(); });
    backBtn.addEventListener('click', () => { frame = (frame - 1 + frames) % frames; sync(); });
    fwdBtn.addEventListener('click', () => { frame = (frame + 1) % frames; sync(); });

    speed.value = String(parseInt(root.dataset.ikFps, 10) || 8);
    root.style.setProperty('--ik-zoom', String(parseInt(root.dataset.ikZoom, 10) || 9));
    setFps();
    load((radios.find((r) => r.checked) || radios[0]).value);
  });
})();
