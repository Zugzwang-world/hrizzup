(() => {
  'use strict';
  const KEY = 'ik:pixel-resource-column';

  document.querySelectorAll('.ik-pixel-resource-column').forEach((root) => {
    const read = (name) => { try { return localStorage.getItem(KEY + ':' + name); } catch (err) { return null; } };
    const write = (name, value) => { try { localStorage.setItem(KEY + ':' + name, value); } catch (err) { /* private mode */ } };

    // Visitor total: the demo adds one for each of your own visits.
    const out = root.querySelector('[data-ik-total-out]');
    const mine = root.querySelector('[data-ik-mine]');
    if (out) {
      const base = parseInt(root.dataset.ikTotal, 10) || 0;
      const visits = (parseInt(read('visits'), 10) || 0) + 1;
      write('visits', String(visits));
      out.textContent = (base + visits).toLocaleString('en-US');
      if (mine) mine.textContent = String(visits);
    }

    // Calm mode
    const calm = root.querySelector('[data-ik-calm]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (calm) {
      const setCalm = (on) => {
        root.classList.toggle('is-calm', on);
        calm.setAttribute('aria-pressed', String(on));
        calm.textContent = 'calm mode: ' + (on ? 'on' : 'off');
        write('calm', on ? '1' : '0');
      };
      calm.addEventListener('click', () => setCalm(!root.classList.contains('is-calm')));
      const saved = read('calm');
      if (saved === '1' || (saved === null && reduce.matches)) setCalm(true);
    }

    // Button wall: pick a badge, get its code
    const box = root.querySelector('.ik-pixel-resource-column__code');
    const nameOut = root.querySelector('[data-ik-code-name]');
    const copy = root.querySelector('[data-ik-copy]');
    const buttons = [...root.querySelectorAll('[data-ik-code]')];
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.toggle('is-picked', b === btn));
        const slug = btn.dataset.ikCode;
        const label = btn.textContent.trim();
        if (box) box.value = '<a href="#"><img src="buttons/' + slug + '.gif" width="88" height="31" alt="' + label + '"></a>';
        if (nameOut) nameOut.textContent = label.toLowerCase();
        if (copy) copy.textContent = 'copy it';
      });
    });
    if (copy && box) {
      copy.addEventListener('click', () => {
        box.focus();
        box.select();
        const say = (ok) => { copy.textContent = ok ? 'copied!' : 'press ctrl+c'; };
        const fallback = () => { let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; } say(ok); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(box.value).then(() => say(true), fallback);
        } else {
          fallback();
        }
      });
    }

    // Webring
    const members = (root.dataset.ikRing || '').split('|').filter(Boolean);
    const now = root.querySelector('[data-ik-ring-now]');
    let at = Math.min(members.length - 1, Math.max(0, parseInt(root.dataset.ikStartIndex, 10) || 0));
    const show = () => { if (now && members.length) now.textContent = members[at]; };
    root.querySelectorAll('[data-ik-ring-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        at = (at + Number(btn.dataset.ikRingStep) + members.length) % members.length;
        show();
      });
    });
    const rand = root.querySelector('[data-ik-ring-random]');
    if (rand) {
      rand.addEventListener('click', () => {
        if (members.length < 2) return;
        let n = at;
        while (n === at) n = Math.floor(Math.random() * members.length);
        at = n;
        show();
      });
    }
    show();
  });
})();
