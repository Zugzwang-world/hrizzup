(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The boot script: [delay in ms, text, class]. Edit freely.
  const LINES = [
    [250, 'QuillBIOS v4.07  Release 08/14/98', ''],
    [150, 'CPU: Quillium-ish 233MHz, 3 cores of enthusiasm', ''],
    [300, 'MEMTEST', 'mem'],
    [200, 'Detecting drives...', ''],
    [350, '  Primary Master   : HOMEWORK_BACKUP 4.3GB ........ OK', 'ok'],
    [250, '  Primary Slave    : none (it left a note)', 'dim'],
    [250, '  CD-ROM           : BURNT-MIX-VOL-3 ............... OK', 'ok'],
    [250, 'Keyboard ............ OK', 'ok'],
    [180, 'Mouse ............... OK (the ball is dusty)', 'ok'],
    [180, 'Sound card ......... humming', 'ok'],
    [350, 'Loading Cobwebs & Cassettes ...', ''],
    [450, 'Dialling modem ..... screeeeeee ... connected', 'ok'],
    [300, 'System ready.', 'ok']
  ];
  const TOTAL_KB = 65536;

  document.querySelectorAll('.ik-boot-screen-intro').forEach((root) => {
    const q = (s) => root.querySelector('.ik-boot-screen-intro__' + s);
    const out = q('text');
    const prompt = q('prompt');
    const site = q('site');
    if (!out || !prompt || !site) return;
    const speed = Math.max(0.2, Number(root.dataset.ikSpeed) || 1) * (reduced ? 20 : 1);
    let timers = [];
    let run = 0;
    let phase = 'idle';

    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms / speed)); };
    const addLine = (text, kind) => {
      const row = document.createElement('span');
      if (kind === 'ok') row.className = 'ik-boot-screen-intro__ok';
      if (kind === 'dim') row.className = 'ik-boot-screen-intro__dim';
      row.textContent = text + '\n';
      out.appendChild(row);
      return row;
    };
    const ready = () => {
      phase = 'ready';
      prompt.hidden = false;
    };
    const finishNow = () => {
      clear();
      out.textContent = '';
      LINES.forEach(([, text, kind]) => {
        if (kind === 'mem') addLine('Memory test: ' + TOTAL_KB + 'K OK', 'ok');
        else addLine(text, kind);
      });
      ready();
    };
    const enter = () => {
      phase = 'entered';
      prompt.hidden = true;
      site.hidden = false;
      root.classList.add('ik-boot-screen-intro--entered');
      const first = site.querySelector('a');
      if (first) first.focus();
    };
    const play = () => {
      clear();
      run += 1;
      phase = 'booting';
      out.textContent = '';
      prompt.hidden = true;
      site.hidden = true;
      root.classList.remove('ik-boot-screen-intro--entered');
      let at = 0;
      LINES.forEach(([delay, text, kind]) => {
        at += delay;
        if (kind === 'mem') {
          later(() => {
            const row = addLine('Memory test: 0K', '');
            const started = Date.now();
            const my = run;
            const step = () => {
              if (my !== run || phase !== 'booting') return;
              const frac = Math.min(1, (Date.now() - started) * speed / 900);
              row.textContent = 'Memory test: ' + Math.round(TOTAL_KB * frac) + 'K' + (frac >= 1 ? ' OK\n' : '\n');
              if (frac >= 1) row.className = 'ik-boot-screen-intro__ok';
              else timers.push(setTimeout(step, 40));
            };
            step();
          }, at);
          at += 900;
        } else later(() => addLine(text, kind), at);
      });
      later(ready, at + 300);
    };

    root.querySelector('[data-ik-act="skip"]').addEventListener('click', (e) => {
      e.stopPropagation();
      if (phase === 'booting') finishNow();
      else if (phase === 'ready') enter();
    });
    root.querySelector('[data-ik-act="replay"]').addEventListener('click', (e) => { e.stopPropagation(); play(); });
    root.addEventListener('click', (e) => {
      if (e.target.closest('a')) { e.preventDefault(); return; }
      if (phase === 'booting') finishNow();
      else if (phase === 'ready') enter();
    });
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('button, a')) { if (e.key !== 'Escape') return; }
      if (['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      if (phase === 'booting') finishNow();
      else if (phase === 'ready') { e.preventDefault(); enter(); }
    });
    root.tabIndex = 0;
    window.addEventListener('pagehide', clear);
    if (root.dataset.ikAutoplay === 'false') finishNow(); else play();
  });
})();
