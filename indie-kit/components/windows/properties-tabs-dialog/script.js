(() => {
  'use strict';
  const KEY = 'ik:properties-tabs-dialog';

  document.querySelectorAll('.ik-properties-tabs-dialog').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const boxes = [...root.querySelectorAll('input[type="checkbox"]')];
    const apply = root.querySelector('[data-ik-act="apply"]');
    const msg = root.querySelector('.ik-properties-tabs-dialog__msg');
    if (!tabs.length) return;
    root.querySelectorAll('[data-ik-fill]').forEach((b) => b.style.setProperty('--ik-fill', Math.min(100, Math.max(0, Number(b.dataset.ikFill) || 0)) + '%'));
    const store = KEY + ':' + (root.dataset.ikKey || 'default');

    const panelOf = (t) => root.querySelector('#' + t.getAttribute('aria-controls'));
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        panelOf(x).hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t, false));
      t.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); select(tabs[n], true); }
      });
    });

    // Remember ticked interests only after Apply, like a real settings dialog.
    const read = () => { try { return JSON.parse(localStorage.getItem(store) || 'null'); } catch (err) { return null; } };
    const snapshot = () => boxes.map((b) => b.checked);
    let applied = read();
    if (Array.isArray(applied) && applied.length === boxes.length) boxes.forEach((b, i) => { b.checked = !!applied[i]; });
    applied = snapshot();
    const said = (t) => { msg.textContent = t; };
    const dirty = () => {
      const now = snapshot();
      apply.disabled = now.every((v, i) => v === applied[i]);
    };
    boxes.forEach((b) => b.addEventListener('change', () => { dirty(); said(''); }));

    const commit = () => {
      applied = snapshot();
      try { localStorage.setItem(store, JSON.stringify(applied)); said('Settings applied.'); } catch (err) { said('Applied (not remembered: storage is off).'); }
      dirty();
    };
    apply.addEventListener('click', commit);
    root.querySelector('[data-ik-act="ok"]').addEventListener('click', () => { if (!apply.disabled) commit(); else said('Nothing to change. All good.'); });
    root.querySelector('[data-ik-act="cancel"]').addEventListener('click', () => {
      boxes.forEach((b, i) => { b.checked = applied[i]; });
      dirty();
      said('Changes undone.');
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') root.querySelector('[data-ik-act="cancel"]').click();
    });
    dirty();
  });
})();
