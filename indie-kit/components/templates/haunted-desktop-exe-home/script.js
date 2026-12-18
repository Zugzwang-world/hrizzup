(() => {
  'use strict';
  const P = 'ik-haunted-desktop-exe-home';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const pop = $('popup'), msg = $('popmsg');
    let last = null;

    const show = (text, from) => {
      last = from || null;
      msg.textContent = text;
      pop.hidden = false;
      pop.querySelector('.' + P + '__ok').focus();
    };
    const close = () => { pop.hidden = true; if (last) last.focus(); };
    root.querySelectorAll('.' + P + '__icon').forEach((b) => b.addEventListener('click', () => show(b.dataset.msg, b)));
    pop.querySelectorAll('.' + P + '__ok').forEach((b) => b.addEventListener('click', () => {
      // The second OK is a liar: it only brings the message back once, then gives in.
      if (b.classList.contains(P + '__ok--also') && !pop.dataset.lied) { pop.dataset.lied = '1'; msg.textContent = 'You pressed the other one. It is the same one.'; return; }
      pop.dataset.lied = '';
      close();
    }));
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    // Entrance: four numbered frames, the eye opens, then the desktop is "entered".
    const eye = $('eye'), frame = $('frame'), enter = $('enter');
    let running = false;
    enter.addEventListener('click', () => {
      if (running) return;
      if (enter.dataset.done) { eye.dataset.frame = '1'; frame.textContent = 'frame 1 of 4'; enter.textContent = 'ENTER'; delete enter.dataset.done; return; }
      running = true;
      let n = 1;
      const step = () => {
        eye.dataset.frame = String(n);
        frame.textContent = 'frame ' + n + ' of 4';
        if (n >= 4) {
          running = false; enter.dataset.done = '1'; enter.textContent = 'LEAVE';
          show('You are inside now. Please keep your hands where the cursor can see them.', enter);
          return;
        }
        n += 1;
        setTimeout(step, reduce ? 60 : 450);
      };
      step();
    });
  });
})();
