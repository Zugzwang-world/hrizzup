(() => {
  'use strict';
  const KEY = 'ik:image-viewer-toolbar-mock';

  document.querySelectorAll('.ik-image-viewer-toolbar-mock').forEach((root) => {
    const q = (r) => root.querySelector(`[data-ik-role="${r}"]`);
    const btn = { back: q('back'), forward: q('forward'), tab: q('tab'), copy: q('copy'), save: q('save') };
    const search = q('search'), addr = q('addr'), tabsEl = q('tabs'), index = q('index'), single = q('single');
    const big = q('big'), title = q('title'), grid = q('grid'), empty = q('empty'), toast = q('toast');
    if (!grid || !index || !single) return;
    const thumbs = [...grid.querySelectorAll('[data-ik-pic]')];

    let history = ['i'];
    let pos = 0;
    let tabs = [];
    let toastTimer = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) tabs = saved.filter((n) => Number.isInteger(n) && n >= 0 && n < thumbs.length).slice(0, 4);
    } catch (err) { /* ignore */ }

    const say = (msg) => {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.remove('is-on');
      void toast.offsetWidth;
      toast.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2300);
    };
    const current = () => history[pos];
    const nameOf = (i) => thumbs[i].closest('li').dataset.ikName;
    const fileOf = (i) => thumbs[i].dataset.ikFile;

    const renderTabs = () => {
      tabsEl.textContent = '';
      const make = (label, view) => {
        const t = document.createElement('button');
        t.type = 'button';
        t.className = 'ik-image-viewer-toolbar-mock__tab';
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(current() === view));
        t.textContent = label;
        t.addEventListener('click', () => go(view));
        tabsEl.appendChild(t);
      };
      make('The Shoebox', 'i');
      tabs.forEach((n) => make(nameOf(n), n));
    };

    const render = () => {
      const v = current();
      const isPic = v !== 'i';
      index.hidden = isPic;
      single.hidden = !isPic;
      if (isPic) {
        big.textContent = '';
        big.appendChild(thumbs[v].querySelector('svg').cloneNode(true));
        title.textContent = nameOf(v);
        addr.textContent = `shoebox://${fileOf(v)}`;
      } else {
        addr.textContent = search.value ? `shoebox://find?${encodeURIComponent(search.value)}` : 'shoebox://all';
      }
      btn.back.disabled = pos === 0;
      btn.forward.disabled = pos >= history.length - 1;
      btn.tab.disabled = !isPic || tabs.includes(v) || tabs.length >= 4;
      btn.copy.disabled = !isPic;
      btn.save.disabled = !isPic;
      renderTabs();
    };
    const go = (view) => {
      if (view === current()) return;
      history = history.slice(0, pos + 1);
      history.push(view);
      pos += 1;
      render();
    };

    thumbs.forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); go(Number(a.dataset.ikPic)); }));
    btn.back.addEventListener('click', () => { if (pos > 0) { pos -= 1; render(); } });
    btn.forward.addEventListener('click', () => { if (pos < history.length - 1) { pos += 1; render(); } });
    btn.tab.addEventListener('click', () => {
      const v = current();
      if (v === 'i' || tabs.includes(v) || tabs.length >= 4) return;
      tabs.push(v);
      try { localStorage.setItem(KEY, JSON.stringify(tabs)); } catch (err) { /* ignore */ }
      render();
      say('Opened in a new tab');
    });
    btn.copy.addEventListener('click', async () => {
      const v = current();
      if (v === 'i') return;
      const text = `shoebox://${fileOf(v)}`;
      try {
        await navigator.clipboard.writeText(text);
        say('Address copied');
      } catch (err) {
        say('Copy blocked here; the address is in the bar');
      }
    });
    btn.save.addEventListener('click', () => {
      const v = current();
      if (v === 'i') return;
      try {
        const svg = thumbs[v].querySelector('svg').cloneNode(true);
        svg.removeAttribute('role');
        svg.setAttribute('width', '640');
        svg.setAttribute('height', '400');
        const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileOf(v);
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        say(`Saved ${fileOf(v)}`);
      } catch (err) {
        say('Could not save that one');
      }
    });
    search.addEventListener('input', () => {
      const term = search.value.trim().toLowerCase();
      if (current() !== 'i') go('i');
      let shown = 0;
      thumbs.forEach((a) => {
        const li = a.closest('li');
        const hit = !term || li.dataset.ikName.toLowerCase().includes(term);
        li.hidden = !hit;
        if (hit) shown += 1;
      });
      empty.hidden = shown > 0;
      render();
    });
    render();
  });
})();
