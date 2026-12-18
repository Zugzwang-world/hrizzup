(() => {
  'use strict';
  const P = 'ik-window-minimise-taskbar';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const desk = root.querySelector(`.${P}__desk`);
    const clock = root.querySelector(`.${P}__clock`);
    const wins = {};
    const tasks = {};
    root.querySelectorAll(`.${P}__win`).forEach((w) => { wins[w.dataset.ikId] = w; });
    root.querySelectorAll(`.${P}__task`).forEach((t) => { tasks[t.dataset.ikTask] = t; });
    if (!desk) return;
    let front = null;
    let z = 1;

    const render = () => {
      Object.keys(wins).forEach((id) => {
        const w = wins[id];
        const t = tasks[id];
        const closed = w.classList.contains(`${P}__win--closed`);
        const min = w.classList.contains(`${P}__win--min`);
        w.classList.toggle(`${P}__win--front`, front === id && !min && !closed);
        w.setAttribute('aria-hidden', String(min || closed));
        if (t) {
          t.hidden = closed;
          t.classList.toggle(`${P}__task--min`, min);
          t.setAttribute('aria-pressed', String(front === id && !min && !closed));
        }
      });
    };

    const aim = (id) => {
      // Point the shrink animation at the task button.
      const w = wins[id];
      const t = tasks[id];
      if (!w || !t) return;
      const dr = desk.getBoundingClientRect();
      const wr = w.getBoundingClientRect();
      const tr = t.getBoundingClientRect();
      const tx = tr.left + tr.width / 2;
      const ty = tr.top + tr.height / 2;
      w.style.setProperty('--ik-ox', `${tx - wr.left}px`);
      w.style.setProperty('--ik-oy', `${ty - wr.top}px`);
      w.style.setProperty('--ik-dx', '0px');
      w.style.setProperty('--ik-dy', '0px');
      if (dr.height === 0) return;
    };

    const focus = (id) => {
      const w = wins[id];
      if (!w) return;
      z += 1;
      w.style.zIndex = String(z);
      front = id;
      render();
    };
    const minimise = (id) => {
      aim(id);
      wins[id].classList.add(`${P}__win--min`);
      if (front === id) front = null;
      render();
    };
    const restore = (id) => {
      wins[id].classList.remove(`${P}__win--min`, `${P}__win--closed`);
      focus(id);
    };
    const close = (id) => {
      wins[id].classList.add(`${P}__win--closed`);
      wins[id].classList.remove(`${P}__win--min`);
      if (front === id) front = null;
      render();
    };

    root.addEventListener('pointerdown', (ev) => {
      const w = ev.target.closest(`.${P}__win`);
      if (w && root.contains(w) && !w.classList.contains(`${P}__win--min`)) focus(w.dataset.ikId);
    });

    root.addEventListener('click', (ev) => {
      const ctl = ev.target.closest('[data-ik-act]');
      if (ctl && root.contains(ctl)) {
        const id = ctl.closest(`.${P}__win`).dataset.ikId;
        if (ctl.dataset.ikAct === 'min') minimise(id);
        else close(id);
        return;
      }
      const task = ev.target.closest('[data-ik-task]');
      if (task && root.contains(task)) {
        const id = task.dataset.ikTask;
        const w = wins[id];
        if (w.classList.contains(`${P}__win--min`)) restore(id);
        else if (front === id) minimise(id);
        else focus(id);
        return;
      }
      const launch = ev.target.closest('[data-ik-open]');
      if (launch && root.contains(launch)) restore(launch.dataset.ikOpen);
    });

    const tick = () => {
      if (!clock) return;
      const d = new Date();
      clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    const timer = setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(timer); return; }
      tick();
    }, 20000);

    const ids = Object.keys(wins);
    ids.forEach((id, i) => { wins[id].style.zIndex = String(i + 1); });
    z = ids.length;
    front = ids[ids.length - 1];
    render();
  });
})();
