(() => {
  'use strict';

  const STEPS = [
    'Unpacking tiny cogs...',
    'Teaching the sprockets to bloom...',
    'Watering the registry...',
    'Polishing the final pixel...',
  ];

  document.querySelectorAll('.ik-spinner-dotted-loader-dialog').forEach((root) => {
    const go = root.querySelector('[data-ik-go]');
    const cancel = root.querySelector('[data-ik-cancel]');
    const head = root.querySelector('[data-ik-head]');
    const sub = root.querySelector('[data-ik-sub]');
    const pct = root.querySelector('[data-ik-pct]');
    const fill = root.querySelector('.ik-spinner-dotted-loader-dialog__fill');
    const meter = root.querySelector('[role="progressbar"]');
    const items = [...root.querySelectorAll('[data-ik-item]')];
    const dots = [...root.querySelectorAll('.ik-spinner-dotted-loader-dialog__dots i')];
    const stepMs = parseInt(root.dataset.ikStepMs, 10) || 900;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    let step = 0;

    const paint = (percent) => {
      fill.style.width = `${percent}%`;
      pct.textContent = `${percent}%`;
      meter.setAttribute('aria-valuenow', String(percent));
      const lit = Math.round((percent / 100) * dots.length);
      dots.forEach((d, i) => d.classList.toggle('is-on', i < lit));
    };

    const mark = (busy) => {
      items.forEach((it, i) => {
        it.classList.toggle('is-done', busy < 0 ? false : i < busy);
        it.classList.toggle('is-busy', i === busy);
      });
    };

    const reset = () => {
      window.clearInterval(timer);
      root.dataset.state = 'idle';
      step = 0;
      paint(0);
      mark(-1);
      head.textContent = 'Ready to plant 4 sprockets.';
      sub.textContent = 'Press Install. It takes about as long as a yawn.';
      go.textContent = 'Install';
      go.disabled = false;
      cancel.textContent = 'Cancel';
    };

    const run = () => {
      root.dataset.state = 'running';
      go.disabled = true;
      cancel.textContent = 'Stop';
      head.textContent = 'Installing...';
      sub.textContent = STEPS[0];
      paint(5);
      mark(0);
      timer = window.setInterval(() => {
        step += 1;
        if (step >= STEPS.length) {
          window.clearInterval(timer);
          root.dataset.state = 'done';
          paint(100);
          mark(items.length);
          head.textContent = 'All done!';
          sub.textContent = 'Your sprocket garden is in bloom. Nothing was harmed.';
          go.textContent = 'Again';
          go.disabled = false;
          cancel.textContent = 'Close';
          return;
        }
        sub.textContent = STEPS[step];
        paint(Math.round((step / STEPS.length) * 100));
        mark(step);
      }, reduce.matches ? Math.min(stepMs, 600) : stepMs);
    };

    go.addEventListener('click', () => { if (root.dataset.state === 'done') reset(); run(); });
    cancel.addEventListener('click', () => { reset(); });
    reset();
  });
})();
