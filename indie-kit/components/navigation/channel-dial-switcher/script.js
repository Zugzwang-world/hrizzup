(() => {
  'use strict';

  document.querySelectorAll('.ik-channel-dial-switcher').forEach((root) => {
    const knob = root.querySelector('.ik-channel-dial-switcher__knob');
    const marks = root.querySelector('.ik-channel-dial-switcher__marks');
    const dialbox = root.querySelector('.ik-channel-dial-switcher__dialbox');
    const osd = root.querySelector('.ik-channel-dial-switcher__osd');
    const shows = [...root.querySelectorAll('.ik-channel-dial-switcher__show')];
    if (!knob || !marks || !shows.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const n = shows.length;
    const span = 200; // degrees the dial can turn
    const angleOf = (i) => (n === 1 ? 0 : -span / 2 + (span / (n - 1)) * i);
    const buttons = [];
    let index = 0;
    let tuneTimer = 0;

    shows.forEach((s, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-channel-dial-switcher__mark';
      b.textContent = String(i + 1);
      b.tabIndex = -1; // the knob itself is the keyboard control
      b.setAttribute('aria-label', 'Channel ' + (i + 1) + ', ' + s.dataset.ikName);
      b.style.setProperty('--ik-a', angleOf(i) + 'deg');
      b.addEventListener('click', () => set(i, true));
      li.appendChild(b);
      marks.appendChild(li);
      buttons.push(b);
    });
    knob.setAttribute('aria-valuemax', String(n));

    function set(i, withStatic) {
      const next = Math.max(0, Math.min(n - 1, i));
      knob.style.setProperty('--ik-angle', angleOf(next) + 'deg');
      if (next === index && !withStatic) return;
      const changed = next !== index;
      index = next;
      shows.forEach((s, k) => { s.hidden = k !== index; });
      buttons.forEach((b, k) => {
        if (k === index) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      knob.setAttribute('aria-valuenow', String(index + 1));
      knob.setAttribute('aria-valuetext', 'Channel ' + (index + 1) + ', ' + shows[index].dataset.ikName);
      if (osd) osd.textContent = 'CH ' + (index + 1);
      if (changed && !reduce.matches) {
        root.classList.remove('ik-channel-dial-switcher--tuning');
        void root.offsetWidth;
        root.classList.add('ik-channel-dial-switcher--tuning');
        window.clearTimeout(tuneTimer);
        tuneTimer = window.setTimeout(() => root.classList.remove('ik-channel-dial-switcher--tuning'), 400);
      }
    }
    set(0, false);

    knob.addEventListener('keydown', (e) => {
      let to = index;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') to = index + 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') to = index - 1;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = n - 1;
      else if (e.key >= '1' && e.key <= String(Math.min(n, 9))) to = Number(e.key) - 1;
      else return;
      e.preventDefault();
      set(to, false);
    });

    // drag: turn the knob towards the pointer, snapping to the nearest channel
    const nearest = (e) => {
      const r = dialbox.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      let deg = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = straight up
      deg = Math.max(-span / 2, Math.min(span / 2, deg));
      return Math.round(((deg + span / 2) / span) * (n - 1));
    };
    let dragging = false;
    knob.addEventListener('pointerdown', (e) => {
      dragging = true;
      knob.setPointerCapture(e.pointerId);
      root.classList.add('ik-channel-dial-switcher--dragging');
      knob.focus({ preventScroll: true });
    });
    knob.addEventListener('pointermove', (e) => {
      if (dragging) set(nearest(e), false);
    });
    const stop = () => {
      dragging = false;
      root.classList.remove('ik-channel-dial-switcher--dragging');
    };
    knob.addEventListener('pointerup', stop);
    knob.addEventListener('pointercancel', stop);
  });
})();
