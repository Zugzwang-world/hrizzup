(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FILES = [
    'bees\\worker-bee-01.spr', 'bees\\worker-bee-02.spr', 'bees\\queen.spr', 'flowers\\daisy.bmp', 'flowers\\clover.bmp',
    'flowers\\tulip-but-sad.bmp', 'sound\\buzz-low.wav', 'sound\\buzz-high.wav', 'hive\\honeycomb-tiles.dat', 'hive\\wax-config.ini',
    'readme\\please-read.txt', 'readme\\you-did-not-read-it.txt', 'registry\\bee-keys.reg', 'fonts\\honey-sans.fnt'
  ];
  const TIPS = [
    'Did you know? A bee visits about 50 flowers per trip. Setup visits about 50 files.',
    'Fun fact: honey never spoils. Progress bars sometimes do.',
    'Tip: setup works best if you do not stare at it.',
    'The queen is installing herself. Please do not disturb.'
  ];

  document.querySelectorAll('.ik-loading-install-dialog').forEach((root) => {
    const q = (s) => root.querySelector('.ik-loading-install-dialog__' + s);
    const steps = {};
    root.querySelectorAll('[data-ik-step]').forEach((s) => { steps[s.dataset.ikStep] = s; });
    const primary = root.querySelector('[data-ik-act="primary"]');
    const cancel = root.querySelector('[data-ik-act="cancel"]');
    const accept = q('accept-box');
    const track = q('track');
    const fileEl = q('file');
    const pctEl = q('pct');
    const etaEl = q('eta');
    const tipEl = q('tip');
    const msg = q('msg');
    if (!primary || !cancel || !track) return;

    const speed = Math.max(0.2, Number(root.dataset.ikSpeed) || 1) * (reduced ? 2 : 1);
    let state = 'licence';
    let pct = 0;
    let timer = 0;
    let confirming = false;

    const show = (name) => {
      state = name;
      Object.keys(steps).forEach((k) => { steps[k].hidden = k !== name; });
      root.classList.toggle('ik-loading-install-dialog--busy', name === 'progress' && !reduced);
      confirming = false;
      msg.textContent = '';
      if (name === 'licence') { primary.textContent = 'Install'; primary.disabled = !accept.checked; cancel.textContent = 'Cancel'; cancel.disabled = false; }
      if (name === 'progress') { primary.textContent = 'Install'; primary.disabled = true; cancel.textContent = 'Cancel'; cancel.disabled = false; }
      if (name === 'done') { primary.textContent = 'Finish'; primary.disabled = false; cancel.textContent = 'Install again'; cancel.disabled = false; }
      if (name === 'cancelled') { primary.textContent = 'Close'; primary.disabled = false; cancel.textContent = 'Try again'; cancel.disabled = false; }
    };
    const setPct = (p) => {
      pct = Math.min(100, p);
      root.style.setProperty('--ik-pct', pct.toFixed(1) + '%');
      track.setAttribute('aria-valuenow', String(Math.round(pct)));
      pctEl.textContent = Math.round(pct) + '%';
      const left = Math.max(1, Math.round((100 - pct) * 0.45 / speed));
      etaEl.textContent = pct >= 100 ? 'finishing up' : 'about ' + left + ' second' + (left === 1 ? '' : 's') + ' left';
    };
    const stop = () => { clearInterval(timer); timer = 0; };
    const begin = () => {
      stop();
      setPct(0);
      show('progress');
      tipEl.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
      let stall = 0;
      timer = setInterval(() => {
        if (document.hidden) return;
        if (stall > 0) { stall -= 1; return; }
        if (confirming) return;
        // Real installers stall now and then; so does this one.
        if (pct > 20 && pct < 90 && Math.random() < 0.06) stall = 4;
        setPct(pct + (0.5 + Math.random() * 1.8) * speed);
        fileEl.textContent = 'Copying ' + FILES[Math.min(FILES.length - 1, Math.floor(pct / 100 * FILES.length))];
        if (pct >= 100) { stop(); fileEl.textContent = 'Done.'; setTimeout(() => { if (state === 'progress') show('done'); }, 450); }
      }, 120);
    };

    accept.addEventListener('change', () => { if (state === 'licence') primary.disabled = !accept.checked; });
    primary.addEventListener('click', () => {
      if (state === 'licence') begin();
      else if (state === 'done' || state === 'cancelled') { msg.textContent = 'Setup closed. (This is a demo, so it stays on the page.)'; }
    });
    cancel.addEventListener('click', () => {
      if (state === 'progress') {
        if (!confirming) { confirming = true; msg.textContent = 'Really cancel? Press Cancel again to confirm.'; return; }
        stop(); show('cancelled');
      } else if (state === 'licence') { show('cancelled'); }
      else { accept.checked = false; setPct(0); show('licence'); }
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state === 'progress' && !confirming) cancel.click();
    });
    window.addEventListener('pagehide', stop);
    show('licence');
    if (root.dataset.ikAutostart === 'true') { accept.checked = true; begin(); }
  });
})();
