(() => {
  'use strict';
  const VERSIONS = {
    1: { cap: 'v1, 2001: the Grey Box', note: 'Typed by hand in a text editor. One column, default blue links, and a counter that never worked.' },
    2: { cap: 'v2, 2003: Frames & Neon', note: 'Black background, a spinning-everything phase and a sidebar that was, regrettably, a frame.' },
    3: { cap: 'v3, 2006: Glassy Blue', note: 'Gradients on everything, a reflection under the logo and rounded boxes. Peak shiny.' },
    4: { cap: 'v4, 2012: Flat Orange', note: 'The shine was removed in one weekend. Big type, one bright colour, loads of white.' },
    5: { cap: 'v5, 2020: Quiet Paper', note: 'The current look. Paper tones, a serif, and room to breathe. Probably not the last.' }
  };

  document.querySelectorAll('.ik-past-layouts-archive').forEach((root) => {
    const links = [...root.querySelectorAll('[data-v]')];
    const mini = root.querySelector('.ik-past-layouts-archive__mini');
    const cap = root.querySelector('[data-field="cap"]');
    const note = root.querySelector('[data-field="note"]');
    const steps = [...root.querySelectorAll('[data-step]')];
    const total = links.length;
    let cur = total;

    const render = () => {
      for (let i = 1; i <= total; i++) mini.classList.toggle('ik-past-layouts-archive__mini--v' + i, i === cur);
      links.forEach((a) => {
        if (Number(a.dataset.v) === cur) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      cap.textContent = VERSIONS[cur].cap;
      note.textContent = VERSIONS[cur].note;
      steps.forEach((b) => { b.disabled = cur + Number(b.dataset.step) < 1 || cur + Number(b.dataset.step) > total; });
    };
    links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); cur = Number(a.dataset.v); render(); }));
    steps.forEach((b) => b.addEventListener('click', () => { cur += Number(b.dataset.step); render(); }));
    render();
  });
})();
