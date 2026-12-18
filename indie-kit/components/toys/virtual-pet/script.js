(() => {
  'use strict';
  const KEY = 'ik:virtual-pet';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-virtual-pet').forEach((root) => {
    const name = root.dataset.ikName || 'Pal';
    const tick = Math.max(500, parseInt(root.dataset.ikTick, 10) || 2500);
    const room = root.querySelector('.ik-virtual-pet__room');
    const say = root.querySelector('.ik-virtual-pet__say');
    const days = root.querySelector('.ik-virtual-pet__days');
    const sleepBtn = root.querySelector('[data-act="sleep"]');
    const meters = {
      food: root.querySelector('[data-stat="food"]'),
      fun: root.querySelector('[data-stat="fun"]'),
      rest: root.querySelector('[data-stat="rest"]'),
    };
    const fresh = () => ({ food: 80, fun: 80, rest: 90, asleep: false, age: 0 });
    let s = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved.food === 'number') s = Object.assign(fresh(), saved);
    } catch (err) { /* private mode: start fresh */ }

    const clamp = (n) => Math.max(0, Math.min(100, n));
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) { /* ignore */ } };
    const talk = (t) => { say.textContent = t; };
    let doingTimer = 0;

    const mood = () => {
      if (s.asleep) return 'asleep';
      if (s.food < 25) return 'hungry';
      if (s.rest < 20) return 'tired';
      if (s.fun < 25) return 'bored';
      return 'happy';
    };
    const lines = {
      happy: [`${name} wiggles happily.`, `${name} hums a tiny tune.`, `${name} is thriving!`],
      hungry: [`${name}'s tummy rumbles...`, `${name} stares at the snack shelf.`],
      bored: [`${name} sighs. So bored.`, `${name} wants to play!`],
      tired: [`${name} yawns hugely.`, `${name} is wobbling sleepily.`],
      asleep: [`${name} is dreaming of snacks.`, 'Shh... snoring.'],
    };
    const render = (announce) => {
      const m = mood();
      room.dataset.mood = m;
      meters.food.style.setProperty('--ik-fill', `${s.food}%`);
      meters.fun.style.setProperty('--ik-fill', `${s.fun}%`);
      meters.rest.style.setProperty('--ik-fill', `${s.rest}%`);
      days.textContent = String(s.age);
      sleepBtn.setAttribute('aria-pressed', String(s.asleep));
      sleepBtn.textContent = s.asleep ? 'Wake' : 'Sleep';
      if (announce) {
        const set = lines[m];
        talk(set[s.age % set.length]);
      }
    };
    const doing = (what) => {
      if (reduce) return;
      room.dataset.doing = what;
      clearTimeout(doingTimer);
      doingTimer = setTimeout(() => { delete room.dataset.doing; }, 1300);
    };

    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'reset') {
        s = fresh();
        talk(`A new egg hatches! Say hello to ${name}.`);
        render(false);
      } else if (act === 'sleep') {
        s.asleep = !s.asleep;
        talk(s.asleep ? `${name} curls up. Night night.` : `${name} wakes up and stretches.`);
        render(false);
      } else if (s.asleep) {
        talk(`${name} is asleep. Press Wake first!`);
      } else if (act === 'feed') {
        if (s.food > 92) talk(`${name} is stuffed. Burp.`);
        else { s.food = clamp(s.food + 28); s.rest = clamp(s.rest - 2); talk(`Nom nom nom! ${name} loves it.`); doing('feed'); }
        render(false);
      } else if (act === 'play') {
        if (s.rest < 12) talk(`${name} is too sleepy to play.`);
        else { s.fun = clamp(s.fun + 30); s.rest = clamp(s.rest - 10); s.food = clamp(s.food - 5); talk(`${name} chases the ball. Wheee!`); doing('play'); }
        render(false);
      }
      save();
    });

    setInterval(() => {
      if (document.hidden) return;
      s.age += 1;
      if (s.asleep) {
        s.rest = clamp(s.rest + 9);
        s.food = clamp(s.food - 1);
        if (s.rest >= 100) { s.asleep = false; }
      } else {
        s.food = clamp(s.food - 3);
        s.fun = clamp(s.fun - 2.5);
        s.rest = clamp(s.rest - 1.5);
      }
      render(s.age % 3 === 0);
      save();
    }, tick);

    render(true);
  });
})();
