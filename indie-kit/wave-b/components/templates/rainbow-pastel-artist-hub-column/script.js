(() => {
  'use strict';
  const ROOT = '.ik-rainbow-pastel-artist-hub-column';
  const P = 'ik-rainbow-pastel-artist-hub-column__';

  const read = (key) => {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  };
  const write = (key, value) => {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage blocked: keep going */ }
  };

  document.querySelectorAll(ROOT).forEach((root, i) => {
    // Wave counter: one wave per visitor, remembered on this device.
    const button = root.querySelector('.' + P + 'wave');
    const num = root.querySelector('.' + P + 'wavenum');
    if (button && num) {
      const key = 'ik:rainbow-pastel-artist-hub-column:' + (root.id || i);
      const start = parseInt(root.getAttribute('data-ik-wave-start') || '0', 10) || 0;
      let waved = read(key) === '1';
      const render = () => {
        num.textContent = String(start + (waved ? 1 : 0));
        button.setAttribute('aria-pressed', waved ? 'true' : 'false');
        button.lastChild.textContent = waved ? ' waved, thank you!' : ' wave back';
      };
      button.addEventListener('click', () => {
        waved = !waved;
        write(key, waved ? '1' : '0');
        render();
      });
      render();
    }

    // Construction progress: worked out from the to-do list.
    const items = root.querySelectorAll('.' + P + 'todo li');
    const percent = root.querySelector('.' + P + 'percent');
    if (items.length && percent) {
      let done = 0;
      items.forEach((li) => { if (li.getAttribute('data-ik-done') === 'true') done += 1; });
      percent.textContent = Math.round((done / items.length) * 100) + '%';
    }
  });
})();
