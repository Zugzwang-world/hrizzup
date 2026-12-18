(() => {
  'use strict';

  document.querySelectorAll('.ik-ten-second-forwarding-slip').forEach((root) => {
    const P = 'ik-ten-second-forwarding-slip__';
    const q = (s) => root.querySelector(s);
    const total = Math.max(1, parseInt(root.dataset.ikSeconds, 10) || 10);
    const href = root.dataset.ikHref || '#';
    const count = q('[data-ik-count]');
    const status = q('[data-ik-status]');
    const dots = q('[data-ik-dots]');
    const toggle = q('[data-ik-toggle]');
    const unit = q('[data-ik-unit]');
    const label = q('[data-ik-label]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let left = total;
    let timer = 0;
    let paused = false;
    let done = false;

    for (let i = 0; i < total; i += 1) {
      const d = document.createElement('span');
      d.className = P + 'dot';
      dots.appendChild(d);
    }
    const draw = () => {
      count.textContent = String(left);
      unit.textContent = left === 1 ? 'second' : 'seconds';
      [...dots.children].forEach((d, i) => d.classList.toggle(P + 'dot--off', i >= left));
      if (!reduce.matches) {
        count.classList.remove(P + 'count--hit');
        void count.offsetWidth;
        count.classList.add(P + 'count--hit');
      }
    };
    const arrive = () => {
      done = true;
      clearInterval(timer);
      count.textContent = '\u2713';
      label.textContent = 'delivered';
      unit.textContent = '';
      toggle.textContent = 'Replay';
      status.textContent = href === '#' ? 'Delivered! (Demo only: a real notice would now jump to the new address.)' : 'Sending you across now...';
      if (href !== '#') window.location.assign(href);
    };
    const tick = () => {
      left -= 1;
      if (left <= 0) { left = 0; [...dots.children].forEach((d) => d.classList.add(P + 'dot--off')); arrive(); return; }
      draw();
    };
    const start = () => {
      clearInterval(timer);
      timer = setInterval(tick, 1000);
    };
    toggle.addEventListener('click', () => {
      if (done) {
        done = false; paused = false; left = total;
        label.textContent = 'moving you in';
        toggle.textContent = 'Pause';
        status.textContent = 'Counting down...';
        draw(); start();
        return;
      }
      paused = !paused;
      if (paused) { clearInterval(timer); toggle.textContent = 'Resume'; status.textContent = 'Paused. Take your time.'; } else { toggle.textContent = 'Pause'; status.textContent = 'Counting down...'; start(); }
    });
    q('[data-ik-go]').addEventListener('click', (e) => {
      if (href === '#') { e.preventDefault(); left = 0; arrive(); }
    });
    draw();
    start();
  });
})();
