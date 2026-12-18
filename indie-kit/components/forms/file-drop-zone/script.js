(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SAMPLES = [
    { name: 'penny-cat-in-hat.png', size: 184320 },
    { name: 'mixtape-cover-final-v3.jpg', size: 912384 },
    { name: 'zine-page-07.pdf', size: 2411724 }
  ];

  const fmt = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  document.querySelectorAll('.ik-file-drop-zone').forEach((root) => {
    const hatch = root.querySelector('.ik-file-drop-zone__hatch');
    const input = root.querySelector('.ik-file-drop-zone__input');
    const list = root.querySelector('.ik-file-drop-zone__list');
    const status = root.querySelector('.ik-file-drop-zone__status');
    const max = parseInt(root.dataset.ikMax, 10) || 6;
    const speed = parseInt(root.dataset.ikSpeed, 10) || 20; // percent per tick
    const timers = new Set();
    let count = 0;

    const say = (text) => { status.textContent = text; };

    const update = () => {
      const n = list.children.length;
      const done = list.querySelectorAll('.is-done').length;
      if (!n) say('Hatch is empty. The mail carrier is bored.');
      else if (done === n) say(`${n} parcel${n === 1 ? '' : 's'} delivered. Thank you!`);
      else say(`Sorting ${n - done} of ${n} parcels...`);
    };

    const addFile = (file) => {
      if (list.children.length >= max) { say(`Hatch is full (${max} parcels). Empty it first.`); return; }
      const ext = (file.name.split('.').pop() || 'file').slice(0, 4);
      const li = document.createElement('li');
      li.className = 'ik-file-drop-zone__item';
      const badge = document.createElement('span');
      badge.className = 'ik-file-drop-zone__badge';
      badge.textContent = ext;
      const name = document.createElement('span');
      name.className = 'ik-file-drop-zone__name';
      name.textContent = file.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ik-file-drop-zone__remove';
      remove.textContent = 'x';
      remove.setAttribute('aria-label', `Remove ${file.name}`);
      const bar = document.createElement('span');
      bar.className = 'ik-file-drop-zone__bar';
      const fill = document.createElement('span');
      fill.className = 'ik-file-drop-zone__fill';
      bar.appendChild(fill);
      li.append(badge, name, remove, bar);
      name.title = file.name;
      name.textContent = `${file.name} - ${fmt(file.size)}`;
      list.appendChild(li);

      // Fake upload: no network, just a pretend progress bar.
      let pct = 0;
      const finish = () => { fill.style.width = '100%'; li.classList.add('is-done'); update(); };
      if (reduced.matches) { finish(); } else {
        const id = setInterval(() => {
          pct = Math.min(100, pct + speed * (0.4 + Math.random()));
          fill.style.width = `${pct}%`;
          if (pct >= 100) { clearInterval(id); timers.delete(id); li.classList.add('is-done'); update(); }
        }, 160);
        timers.add(id);
      }
      remove.addEventListener('click', () => { li.remove(); update(); hatch.focus(); });
      count += 1;
    };

    const take = (files) => {
      [...files].forEach(addFile);
      update();
    };

    hatch.addEventListener('click', () => input.click());
    hatch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    input.addEventListener('change', () => { take(input.files); input.value = ''; });

    ['dragenter', 'dragover'].forEach((t) => hatch.addEventListener(t, (e) => { e.preventDefault(); hatch.classList.add('is-over'); }));
    ['dragleave', 'dragend'].forEach((t) => hatch.addEventListener(t, () => hatch.classList.remove('is-over')));
    hatch.addEventListener('drop', (e) => {
      e.preventDefault();
      hatch.classList.remove('is-over');
      if (e.dataTransfer && e.dataTransfer.files) take(e.dataTransfer.files);
    });

    root.querySelector('[data-ik-sample]').addEventListener('click', () => take(SAMPLES.map((s) => ({ name: s.name, size: s.size }))));
    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      timers.forEach((id) => clearInterval(id));
      timers.clear();
      list.textContent = '';
      count = 0;
      update();
    });
  });
})();
