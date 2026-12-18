(() => {
  'use strict';
  const P = 'ik-popup-cascade';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const stage = root.querySelector(`.${P}__stage`);
    const door = root.querySelector(`.${P}__door`);
    const enter = root.querySelector(`.${P}__enter`);
    const status = root.querySelector(`.${P}__status`);
    const closeAll = root.querySelector(`.${P}__closeall`);
    const items = [...root.querySelectorAll(`.${P}__pool > li`)];
    if (!stage || !door || !enter || !items.length) return;

    const delay = Math.max(150, parseInt(root.dataset.ikDelay, 10) || 450);
    const first = Math.max(1, parseInt(root.dataset.ikFirst, 10) || 3);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers = new Set();
    let made = 0;
    let end = null;

    const live = () => stage.querySelectorAll(`.${P}__pop`).length;
    const say = () => {
      if (!status) return;
      const n = live();
      status.textContent = n ? `Pop-ups open: ${n}` : 'Nothing is open.';
    };
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };

    const finish = () => {
      if (end || live() > 0 || made < items.length) return;
      end = document.createElement('div');
      end.className = `${P}__end`;
      const msg = document.createElement('p');
      msg.textContent = 'All gone. You are free. Enjoy the quiet. \u263A';
      const again = document.createElement('button');
      again.type = 'button';
      again.className = `${P}__enter`;
      again.textContent = 'DO IT AGAIN';
      again.addEventListener('click', () => { end.remove(); end = null; made = 0; start(); });
      end.append(msg, again);
      stage.appendChild(end);
      again.focus();
      if (closeAll) closeAll.hidden = true;
    };

    const remove = (pop, quiet) => {
      if (!pop.isConnected || pop.classList.contains(`${P}__pop--leaving`)) return;
      const done = () => { pop.remove(); say(); if (!quiet) finish(); };
      if (calm.matches || quiet) { done(); return; }
      pop.classList.add(`${P}__pop--leaving`);
      later(done, 250);
    };

    const spawn = () => {
      if (made >= items.length) return;
      const src = items[made];
      const pop = document.createElement('div');
      const theme = src.dataset.ikTheme || 'a';
      pop.className = `${P}__pop ${P}__pop--${theme}`;
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', src.dataset.ikTitle || 'Pop-up');

      const bar = document.createElement('div');
      bar.className = `${P}__poptitle`;
      const t = document.createElement('span');
      t.className = `${P}__poptext`;
      t.textContent = src.dataset.ikTitle || '';
      const x = document.createElement('button');
      x.type = 'button';
      x.className = `${P}__x`;
      x.setAttribute('aria-label', 'Close this pop-up');
      x.textContent = '\u00D7';
      bar.append(t, x);

      const body = document.createElement('div');
      body.className = `${P}__popbody`;
      const p = document.createElement('p');
      p.textContent = src.textContent;
      const ok = document.createElement('button');
      ok.type = 'button';
      ok.className = `${P}__ok`;
      ok.textContent = 'OK!';
      body.append(p, ok);
      pop.append(bar, body);

      const n = made;
      made += 1;
      const w = stage.clientWidth;
      const left = Math.min(10 + (n % 7) * 26 + Math.floor(n / 7) * 60, Math.max(0, w - 160));
      const top = 8 + (n % 7) * 30;
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
      pop.style.zIndex = String(n + 1);
      stage.appendChild(pop);
      say();

      const dismiss = () => {
        remove(pop, false);
        if (made < items.length) later(spawn, Math.max(250, delay - 150));
      };
      x.addEventListener('click', dismiss);
      ok.addEventListener('click', dismiss);
    };

    const start = () => {
      door.hidden = true;
      if (closeAll) closeAll.hidden = false;
      for (let i = 0; i < first; i += 1) later(spawn, i * delay);
      enter.blur();
    };

    enter.addEventListener('click', start);

    if (closeAll) {
      closeAll.addEventListener('click', () => {
        timers.forEach(clearTimeout);
        timers.clear();
        stage.querySelectorAll(`.${P}__pop`).forEach((p) => p.remove());
        made = items.length;
        say();
        finish();
      });
    }

    root.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      const pops = stage.querySelectorAll(`.${P}__pop`);
      const topPop = pops[pops.length - 1];
      if (topPop) {
        const b = topPop.querySelector(`.${P}__x`);
        if (b) b.click();
      }
    });
  });
})();
