(() => {
  'use strict';
  const KEY = 'ik:notepad-app';
  // Saving is a short debounce, not an animation, so there is nothing to reduce.
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-notepad-app').forEach((root) => {
    const q = (s) => root.querySelector('.ik-notepad-app__' + s);
    const text = q('text');
    if (!text) return;
    const store = KEY + ':' + (root.dataset.ikKey || 'default');
    const original = text.value;
    const pos = q('pos');
    const count = q('count');
    const saved = q('saved');
    const dirty = q('dirty');
    let size = 16;
    let timer = 0;

    const read = () => { try { return localStorage.getItem(store); } catch (err) { return null; } };
    const write = (v) => { try { localStorage.setItem(store, v); return true; } catch (err) { return false; } };
    const mem = read();
    if (mem !== null) text.value = mem;

    const stats = () => {
      const before = text.value.slice(0, text.selectionStart).split('\n');
      pos.textContent = 'Ln ' + before.length + ', Col ' + (before[before.length - 1].length + 1);
      count.textContent = text.value.length + ' characters';
    };
    const setSaved = (ok) => {
      saved.textContent = ok ? 'saved' : 'unsaved...';
      dirty.hidden = ok;
    };
    const save = () => {
      clearTimeout(timer);
      const ok = write(text.value);
      saved.textContent = ok ? 'saved' : 'private mode: not kept';
      dirty.hidden = true;
    };
    text.addEventListener('input', () => {
      setSaved(false);
      clearTimeout(timer);
      timer = setTimeout(save, reduced ? 200 : 600);
      stats();
    });
    ['keyup', 'click', 'select'].forEach((ev) => text.addEventListener(ev, stats));

    // Menus
    const menus = [...root.querySelectorAll('.ik-notepad-app__menu')];
    const closeMenus = () => menus.forEach((m) => {
      m.querySelector('.ik-notepad-app__drop').hidden = true;
      m.querySelector('.ik-notepad-app__menu-btn').setAttribute('aria-expanded', 'false');
    });
    menus.forEach((m) => {
      const btn = m.querySelector('.ik-notepad-app__menu-btn');
      const drop = m.querySelector('.ik-notepad-app__drop');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = drop.hidden;
        closeMenus();
        drop.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        if (open) drop.querySelector('button').focus();
      });
      drop.addEventListener('keydown', (e) => {
        const items = [...drop.querySelectorAll('button')];
        const i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { items[(i + 1) % items.length].focus(); e.preventDefault(); }
        if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length].focus(); e.preventDefault(); }
      });
    });
    document.addEventListener('click', closeMenus);
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeMenus(); text.focus(); }
    });

    const setWrap = (on) => {
      root.classList.toggle('ik-notepad-app--nowrap', !on);
      text.wrap = on ? 'soft' : 'off';
      const item = root.querySelector('[data-ik-act="wrap"]');
      if (item) item.textContent = 'Word wrap: ' + (on ? 'on' : 'off');
    };
    setWrap(root.dataset.ikWrap !== 'false');

    const actions = {
      new() { text.value = ''; save(); stats(); },
      save,
      reset() { text.value = original; save(); stats(); },
      stamp() {
        const d = new Date();
        const s = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString();
        const a = text.selectionStart;
        text.setRangeText(s, a, text.selectionEnd, 'end');
        text.dispatchEvent(new Event('input'));
      },
      all() { text.select(); },
      wrap() { setWrap(root.classList.contains('ik-notepad-app--nowrap')); },
      bigger() { size = Math.min(26, size + 2); text.style.setProperty('--ik-size', size + 'px'); },
      smaller() { size = Math.max(11, size - 2); text.style.setProperty('--ik-size', size + 'px'); }
    };
    root.querySelectorAll('[data-ik-act]').forEach((b) => b.addEventListener('click', () => {
      const fn = actions[b.dataset.ikAct];
      closeMenus();
      if (fn) fn();
      text.focus();
    }));
    stats();
  });
})();
