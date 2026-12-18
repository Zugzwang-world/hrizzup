(() => {
  'use strict';
  const KEY = 'ik:digital-garden-status';
  const STAGES = ['seedling', 'budding', 'evergreen'];
  const LABEL = { seedling: 'Seedling', budding: 'Budding', evergreen: 'Evergreen' };
  const NS = 'http://www.w3.org/2000/svg';
  const NOTES = {
    seedling: 'A new seedling! Water it again when it has had some thought.',
    budding: 'Budding nicely. Some of this might even make sense.',
    evergreen: 'Evergreen. This note is done, or as done as anything gets.'
  };

  document.querySelectorAll('.ik-digital-garden-status').forEach((root) => {
    const notes = [...root.querySelectorAll('.ik-digital-garden-status__note')];
    const filters = [...root.querySelectorAll('[data-ik-filter]')];
    const msg = root.querySelector('.ik-digital-garden-status__msg');
    const reset = root.querySelector('.ik-digital-garden-status__reset');
    const initial = notes.map((n) => n.dataset.ikStage);
    let filter = 'all';
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === notes.length) {
        saved.forEach((s, i) => { if (STAGES.includes(s)) notes[i].dataset.ikStage = s; });
      }
    } catch (err) { /* storage unavailable: carry on */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(notes.map((n) => n.dataset.ikStage))); } catch (err) { /* ignore */ }
    };

    const icon = (stage) => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#ik-dgs-' + stage);
      svg.appendChild(use);
      return svg;
    };

    const draw = () => {
      const counts = { all: notes.length, seedling: 0, budding: 0, evergreen: 0 };
      notes.forEach((n) => {
        const stage = n.dataset.ikStage;
        counts[stage] += 1;
        n.hidden = !(filter === 'all' || filter === stage);
        const tag = n.querySelector('.ik-digital-garden-status__tag');
        tag.replaceChildren(icon(stage), document.createTextNode(LABEL[stage]));
        const title = n.querySelector('.ik-digital-garden-status__link').textContent;
        tag.setAttribute('aria-label', title + ': ' + LABEL[stage] + '. Water it to grow.');
      });
      filters.forEach((f) => {
        f.setAttribute('aria-pressed', String(f.dataset.ikFilter === filter));
        f.querySelector('.ik-digital-garden-status__n').textContent = counts[f.dataset.ikFilter];
      });
    };

    notes.forEach((n) => {
      n.querySelector('.ik-digital-garden-status__tag').addEventListener('click', () => {
        const i = STAGES.indexOf(n.dataset.ikStage);
        const next = STAGES[(i + 1) % STAGES.length];
        n.dataset.ikStage = next;
        draw();
        save();
        const tag = n.querySelector('.ik-digital-garden-status__tag');
        if (!reduce) {
          tag.classList.add('ik-digital-garden-status--grew');
          setTimeout(() => tag.classList.remove('ik-digital-garden-status--grew'), 600);
        }
        tag.focus();
        msg.textContent = NOTES[next];
      });
    });
    filters.forEach((f) => f.addEventListener('click', () => { filter = f.dataset.ikFilter; draw(); }));
    reset.addEventListener('click', () => {
      notes.forEach((n, i) => { n.dataset.ikStage = initial[i]; });
      filter = 'all';
      draw();
      save();
      msg.textContent = 'Replanted. Garden is back as it was.';
    });
    draw();
  });
})();
