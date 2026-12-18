(() => {
  'use strict';
  const KEY = 'ik:loader-dialog-panel-stack';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const write = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };
  const fmt = (iso) => iso.split('-').reverse().join('.');

  document.querySelectorAll('.ik-loader-dialog-panel-stack').forEach((root) => {
    const saved = read();

    // mood
    const select = root.querySelector('[data-ik-mood-select]');
    const text = root.querySelector('[data-ik-mood-text]');
    const orb = root.querySelector('[data-ik-orb]');
    const setMood = () => {
      const [label, colour] = select.value.split('|');
      text.textContent = label;
      orb.style.setProperty('--ik-orb', colour);
    };
    select.addEventListener('change', setMood);
    setMood();

    // copy snippet
    const code = root.querySelector('[data-ik-code]');
    const said = root.querySelector('[data-ik-copied]');
    root.querySelector('[data-ik-copy]').addEventListener('click', () => {
      code.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      said.textContent = ok ? 'copied!' : 'selected: press ctrl+c';
    });

    // dismissable panels
    const panels = [...root.querySelectorAll('.ik-loader-dialog-panel-stack__panel')];
    const gone = new Set(saved.gone || []);
    panels.forEach((panel, i) => {
      panel.hidden = gone.has(i);
      panel.querySelector('[data-ik-dismiss]').addEventListener('click', () => {
        panel.hidden = true;
        gone.add(i);
        write({ ...read(), gone: [...gone] });
        root.querySelector('[data-ik-restore]').focus();
      });
    });
    root.querySelector('[data-ik-restore]').addEventListener('click', () => {
      gone.clear();
      panels.forEach((p) => { p.hidden = false; });
      write({ ...read(), gone: [] });
    });

    // moving background switch
    const motion = root.querySelector('[data-ik-motion]');
    const label = root.querySelector('[data-ik-motion-label]');
    const apply = () => {
      motion.checked ? root.removeAttribute('data-ik-still') : root.setAttribute('data-ik-still', '');
      label.textContent = motion.checked ? 'ON' : 'OFF';
    };
    motion.checked = reduce ? false : saved.motion !== false;
    motion.addEventListener('change', () => { apply(); write({ ...read(), motion: motion.checked }); });
    apply();

    // LED counter: your own visits
    const led = root.querySelector('[data-ik-led]');
    let n = Number(saved.visits || led.dataset.ikStart || 0) + 1;
    write({ ...read(), visits: n });
    led.textContent = String(n).padStart(6, '0');

    // site age
    const created = root.dataset.ikCreated;
    const updated = root.dataset.ikUpdated;
    root.querySelector('[data-ik-created-text]').textContent = fmt(created);
    root.querySelector('[data-ik-updated-text]').textContent = fmt(updated);
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(created)) / 86400000));
    root.querySelector('[data-ik-uptime]').textContent = `${days} days`;
  });
})();
