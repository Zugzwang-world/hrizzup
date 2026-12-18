(() => {
  'use strict';
  const CLS = 'ik-button-builder-workbench';
  const KEY = 'ik:button-builder-workbench';

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  // One function makes the CSS for a button, for both the preview and the exported code.
  function buttonCss(s) {
    const a = `${s.accent}55`;
    const bgs = {
      bar: `linear-gradient(${s.accent},${s.accent}) bottom/100% 4px no-repeat,${s.bg}`,
      solid: s.bg,
      stripes: `repeating-linear-gradient(45deg,${a} 0 4px,transparent 4px 8px),${s.bg}`,
      checker: `conic-gradient(${a} 25%,transparent 0 50%,${a} 0 75%,transparent 0) 0 0/8px 8px,${s.bg}`,
      dots: `radial-gradient(${a} 1.5px,transparent 2px) 0 0/6px 6px,${s.bg}`,
      fade: `linear-gradient(90deg,${s.bg},${s.accent})`
    };
    const borders = {
      bevel: `2px solid;border-color:#ffffffaa #000000aa #000000aa #ffffffaa`,
      flat: `1px solid ${s.accent}`,
      double: `3px double ${s.accent}`,
      none: '0 none'
    };
    return `display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:88px;height:31px;box-sizing:border-box;overflow:hidden;text-align:center;text-decoration:none;font:bold 11px/1.05 Verdana,sans-serif;color:${s.fg};background:${bgs[s.pattern] || bgs.bar};border:${borders[s.border] || borders.bevel}`;
  }
  const buttonHtml = (s) => `<a href="#" title="${esc(s.text)}" style="${buttonCss(s)}">${esc(s.text)}<span style="font:9px/1 Verdana,sans-serif">${esc(s.sub)}</span></a>`;

  function buildButton(s, scale) {
    const wrap = document.createElement('span');
    wrap.className = `${CLS}__btnwrap`;
    const a = document.createElement('a');
    a.href = '#';
    a.setAttribute('style', buttonCss(s));
    a.textContent = s.text;
    const sub = document.createElement('span');
    sub.setAttribute('style', 'font:9px/1 Verdana,sans-serif');
    sub.textContent = s.sub;
    a.appendChild(sub);
    a.addEventListener('click', (e) => e.preventDefault());
    if (scale > 1) a.style.zoom = String(scale);
    wrap.appendChild(a);
    return wrap;
  }

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const $ = (sel) => root.querySelector(sel);
    const forms = {
      maker: $('[data-ik-form="maker"]'),
      box: $('[data-ik-form="box"]'),
      blog: $('[data-ik-form="blog"]')
    };
    const codes = {
      maker: $('[data-ik-code="maker"]'),
      box: $('[data-ik-code="box"]'),
      blog: $('[data-ik-code="blog"]')
    };
    let shelf = [
      { text: 'tea club', sub: 'steep.html', bg: '#7d1230', fg: '#fff0f3', accent: '#ffd0e2', pattern: 'dots', border: 'bevel' },
      { text: 'moon mail', sub: 'night.html', bg: '#1d1044', fg: '#ffe9a8', accent: '#9fb4ff', pattern: 'stripes', border: 'flat' }
    ];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) shelf = saved.slice(0, 40);
    } catch (err) { /* keep the default shelf */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(shelf)); } catch (err) { /* ignore */ } };

    const read = (form) => Object.fromEntries(new FormData(form).entries());

    function renderMaker() {
      const s = read(forms.maker);
      s.text = s.text || ' ';
      s.sub = s.sub || ' ';
      root.querySelectorAll('[data-ik-preview]').forEach((box) => {
        box.textContent = '';
        box.appendChild(buildButton(s, Number(box.dataset.ikPreview)));
      });
      const r = ratio(s.bg, s.fg);
      const note = $('[data-ik-contrast]');
      note.textContent = `text contrast ${r.toFixed(1)} to 1: ${r >= 4.5 ? 'easy to read' : 'hard to read, try lighter or darker text'}`;
      note.classList.toggle(`${CLS}__contrast--bad`, r < 4.5);
      codes.maker.value = buttonHtml(s);
    }

    function renderBox() {
      const f = read(forms.box);
      const cols = Number(f.cols) || 3;
      const host = $('[data-ik-boxpreview]');
      host.textContent = '';
      const box = document.createElement('div');
      box.className = `${CLS}__box`;
      box.setAttribute('style', `width:${cols * 92 + 14}px`);
      const h = document.createElement('div');
      h.className = `${CLS}__boxtitle`;
      h.textContent = f.title;
      const grid = document.createElement('div');
      grid.className = `${CLS}__boxgrid`;
      grid.setAttribute('style', `max-height:${f.rows}px;grid-template-columns:repeat(${cols},88px)`);
      grid.tabIndex = 0;
      grid.setAttribute('aria-label', 'Saved buttons');
      shelf.forEach((s) => grid.appendChild(buildButton(s, 1)));
      if (!shelf.length) {
        const empty = document.createElement('p');
        empty.className = `${CLS}__empty`;
        empty.textContent = 'The shelf is empty. Make a button in tool 1 and add it.';
        grid.appendChild(empty);
      }
      box.append(h, grid);
      host.appendChild(box);
      const inner = shelf.map((s) => `  ${buttonHtml(s)}`).join('\n');
      codes.box.value = `<div style="width:${cols * 92 + 14}px;border:2px solid #444;background:#eee;font:bold 12px Verdana,sans-serif">\n<div style="background:#444;color:#fff;padding:2px 6px">${esc(f.title)}</div>\n<div style="display:grid;grid-template-columns:repeat(${cols},88px);gap:4px;padding:4px;max-height:${f.rows}px;overflow:auto">\n${inner}\n</div>\n</div>`;
    }

    function renderBlog() {
      const f = read(forms.blog);
      const lines = f.entries.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const i = l.indexOf('|');
        return i > -1 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['', l];
      });
      const host = $('[data-ik-blogpreview]');
      host.textContent = '';
      const box = document.createElement('div');
      box.className = `${CLS}__blog`;
      box.setAttribute('style', `border-color:${f.accent}`);
      const h = document.createElement('div');
      h.className = `${CLS}__blogtitle`;
      h.setAttribute('style', `background:${f.accent}`);
      h.textContent = f.title;
      const body = document.createElement('div');
      body.className = `${CLS}__blogbody`;
      body.tabIndex = 0;
      body.setAttribute('aria-label', 'Blogbox entries');
      lines.forEach(([d, t]) => {
        const p = document.createElement('p');
        const b = document.createElement('b');
        b.textContent = d ? `${d} ` : '';
        p.append(b, document.createTextNode(t));
        body.appendChild(p);
      });
      box.append(h, body);
      host.appendChild(box);
      const items = lines.map(([d, t]) => `<p style="margin:0 0 6px"><b>${esc(d)}</b> ${esc(t)}</p>`).join('\n');
      codes.blog.value = `<div style="width:260px;border:2px solid ${f.accent};font:12px Verdana,sans-serif">\n<div style="background:${f.accent};color:#fff;padding:3px 6px;font-weight:bold">${esc(f.title)}</div>\n<div style="height:120px;overflow:auto;padding:6px">\n${items}\n</div>\n</div>`;
    }

    Object.entries({ maker: renderMaker, box: renderBox, blog: renderBlog }).forEach(([k, fn]) => {
      forms[k].addEventListener('input', fn);
      forms[k].addEventListener('change', fn);
    });

    $('[data-ik-add]').addEventListener('click', () => {
      shelf.push(read(forms.maker));
      if (shelf.length > 40) shelf.shift();
      save();
      renderBox();
      const btn = $('[data-ik-add]');
      btn.textContent = `added! (${shelf.length} on shelf)`;
      setTimeout(() => { btn.textContent = 'add to my shelf'; }, 1500);
    });
    $('[data-ik-clear]').addEventListener('click', () => { shelf = []; save(); renderBox(); });

    root.querySelectorAll('[data-ik-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const area = codes[btn.dataset.ikCopy];
        area.focus();
        area.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        if (!ok && navigator.clipboard) navigator.clipboard.writeText(area.value).catch(() => {});
        const was = btn.textContent;
        btn.textContent = 'copied (or selected)';
        setTimeout(() => { btn.textContent = was; }, 1400);
      });
    });

    // Tabs: arrow keys move between them.
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (i, focus) => {
      tabs.forEach((t, n) => {
        const on = n === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        root.querySelector('#' + CSS.escape(t.getAttribute('aria-controls'))).hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (i === 1) renderBox();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + tabs.length - 1) % tabs.length, true); }
        if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });

    renderMaker();
    renderBox();
    renderBlog();
  });
})();
