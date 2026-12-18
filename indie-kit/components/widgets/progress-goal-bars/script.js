(() => {
  'use strict';
  const KEY = 'ik:progress-goal-bars';

  document.querySelectorAll('.ik-progress-goal-bars').forEach((root) => {
    const goals = [...root.querySelectorAll('[data-ik-goal]')];
    const overall = root.querySelector('[data-ik-overall]');
    const log = root.querySelector('[data-ik-log]');
    const defaults = goals.map((g) => parseInt(g.dataset.ikValue, 10) || 0);
    let values = defaults.slice();
    let uid = 0;

    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(s) && s.length === goals.length) values = s.map((v, i) => Math.max(0, Math.min(parseInt(goals[i].dataset.ikMax, 10), Number(v) || 0)));
    } catch (err) { /* defaults */ }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(values)); } catch (err) { /* ignore */ } };
    const segs = parseInt(getComputedStyle(root).getPropertyValue('--ik-segments'), 10) || 25;

    const parts = goals.map((g, i) => {
      const max = parseInt(g.dataset.ikMax, 10) || 1;
      const step = parseInt(g.dataset.ikStep, 10) || 1;
      const name = g.dataset.ikName;
      const unit = g.dataset.ikUnit || '';
      const id = 'ik-goal-bar-' + (uid += 1) + '-' + i;
      g.innerHTML = '<div class="ik-progress-goal-bars__row"><span class="ik-progress-goal-bars__name" id="' + id + '"></span><span class="ik-progress-goal-bars__count"></span></div>' +
        '<div class="ik-progress-goal-bars__bar" role="progressbar" aria-labelledby="' + id + '" aria-valuemin="0"><div class="ik-progress-goal-bars__fill"></div></div>' +
        '<div class="ik-progress-goal-bars__btns"><button class="ik-progress-goal-bars__btn" type="button" data-ik-dec></button><button class="ik-progress-goal-bars__btn" type="button" data-ik-inc></button></div>';
      const nameEl = g.querySelector('.ik-progress-goal-bars__name');
      nameEl.textContent = name;
      const dec = g.querySelector('[data-ik-dec]');
      const inc = g.querySelector('[data-ik-inc]');
      dec.textContent = '-' + step;
      inc.textContent = '+' + step;
      dec.setAttribute('aria-label', 'Remove ' + step + ' ' + unit + ' from ' + name);
      inc.setAttribute('aria-label', 'Add ' + step + ' ' + unit + ' to ' + name);
      const change = (d) => {
        const before = values[i];
        values[i] = Math.max(0, Math.min(max, values[i] + d));
        if (values[i] === before) { log.textContent = name + ': nothing to change_'; return; }
        save();
        paint();
        log.textContent = values[i] >= max ? name + ': goal reached! _' : name + ' ' + (d > 0 ? '+' : '') + d + ' ' + unit + '_';
      };
      dec.addEventListener('click', () => change(-step));
      inc.addEventListener('click', () => change(step));
      return { g, max, unit };
    });

    const paint = () => {
      let sum = 0;
      parts.forEach((p, i) => {
        const ratio = values[i] / p.max;
        sum += ratio;
        const bar = p.g.querySelector('[role="progressbar"]');
        const fill = p.g.querySelector('.ik-progress-goal-bars__fill');
        const shown = Math.round(ratio * segs) / segs;
        fill.style.width = (shown * 100) + '%';
        fill.style.setProperty('--ik-fill-ratio', String(shown || 1));
        bar.setAttribute('aria-valuemax', String(p.max));
        bar.setAttribute('aria-valuenow', String(values[i]));
        bar.setAttribute('aria-valuetext', values[i] + ' of ' + p.max + ' ' + p.unit);
        p.g.querySelector('.ik-progress-goal-bars__count').textContent = values[i] + ' / ' + p.max + ' ' + p.unit + '  (' + Math.round(ratio * 100) + '%)';
        p.g.classList.toggle('is-done', values[i] >= p.max);
      });
      overall.textContent = Math.round(sum / parts.length * 100) + '%';
    };

    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      values = defaults.slice();
      save();
      paint();
      log.textContent = 'all goals back to the sample numbers_';
    });
    paint();
  });
})();
