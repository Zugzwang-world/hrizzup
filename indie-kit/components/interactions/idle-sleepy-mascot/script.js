(() => {
  'use strict';

  const SAY = {
    awake: ['Nib is wide awake and extremely helpful.', 'Hello again! Nib was just reorganising the stars.', 'Nib is up. Nib has opinions about biscuits.'],
    drowsy: ['Nib yawns... a very tiny yawn...', 'Nib blinks slowly. Is it bedtime?'],
    asleep: ['Zzz... Nib is asleep with a nightcap on. Shh.']
  };
  const POKES = ['Boop received. Nib approves.', 'Nib wiggles an ear.', 'Nib says "mmf" and bobs happily.'];
  const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];

  document.querySelectorAll('.ik-idle-sleepy-mascot').forEach((root) => {
    const say = root.querySelector('.ik-idle-sleepy-mascot__say');
    const fill = root.querySelector('.ik-idle-sleepy-mascot__fill');
    const pet = root.querySelector('.ik-idle-sleepy-mascot__pet');
    const nap = root.querySelector('.ik-idle-sleepy-mascot__nap');
    if (!say || !fill || !pet || !nap) return;

    const limit = Math.max(2000, parseInt(root.dataset.ikIdle, 10) || 7000);
    let last = performance.now();
    let state = 'awake';
    let timer = 0;
    let pokeAt = 0;
    let line = 0;

    const setState = (next) => {
      if (next === state) return;
      state = next;
      root.dataset.state = next;
      const list = SAY[next];
      say.textContent = list[line % list.length];
      line += 1;
    };

    const tick = () => {
      const idle = performance.now() - last;
      const left = Math.max(0, 1 - idle / limit);
      fill.style.width = `${Math.round(left * 100)}%`;
      if (idle >= limit) setState('asleep');
      else if (idle >= limit * 0.6) setState('drowsy');
      if (state === 'asleep') { clearInterval(timer); timer = 0; }
    };

    const start = () => {
      if (!timer) timer = setInterval(tick, 250);
    };

    const wake = () => {
      last = performance.now();
      if (state !== 'awake') setState('awake');
      fill.style.width = '100%';
      start();
    };

    EVENTS.forEach((name) => document.addEventListener(name, wake, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearInterval(timer); timer = 0; } else wake();
    });

    pet.addEventListener('click', () => {
      wake();
      pokeAt += 1;
      say.textContent = POKES[pokeAt % POKES.length];
    });

    nap.addEventListener('click', () => {
      // Pretend a lot of time has passed; the next real input wakes Nib again.
      last = performance.now() - limit - 1;
      tick();
      fill.style.width = '0%';
    });

    start();
  });
})();
