// indie-kit gallery: the browsing page's script. Inlined by tools/build-gallery.mjs.
// Two modes, from <body data-mode>:
//   "disk": data from window.IK_DATA (gallery/data.js); previews are ../components/<id>/preview.jpg
//           and the live demo loads ../components/<id>/index.html.
//   "dist": data from the embedded JSON blob; every demo is a sandboxed srcdoc iframe.
(() => {
  'use strict';

  const MODE = document.body.dataset.mode === 'dist' ? 'dist' : 'disk';
  const MAX_LIVE = 16;      // most thumbnail iframes alive at once
  const CHUNK = 60;         // cards built per frame
  const $ = (sel, root = document) => root.querySelector(sel);

  function el(tag, props, ...kids) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k in node && typeof v !== 'string') node[k] = v;
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
    return node;
  }

  // ---------- data ----------
  let data;
  try {
    data = MODE === 'dist' ? JSON.parse($('#ik-blob').textContent) : window.IK_DATA;
  } catch (err) {
    data = null;
  }
  if (!data || !Array.isArray(data.components)) {
    $('#status').textContent = MODE === 'dist'
      ? 'The embedded component data could not be read.'
      : 'No data: run "node tools/build-index.mjs" and "node tools/build-gallery.mjs", then reload.';
    return;
  }
  const items = data.components.map((c, i) => {
    const list = (v) => (Array.isArray(v) ? v.map(String) : []);
    const tags = list(c.tags);
    const aesthetics = list(c.aesthetics);
    return {
      c, i, tags, aesthetics,
      name: String(c.name || c.id),
      category: String(c.category || ''),
      hay: [c.name, c.summary, tags.join(' '), aesthetics.join(' '), c.id, c.pattern].join(' ').toLowerCase(),
      card: null, thumb: null, frame: null,
    };
  });
  const byId = new Map(items.map((it) => [it.c.id, it]));
  const counts = {};
  for (const it of items) counts[it.category] = (counts[it.category] || 0) + 1;
  const catNames = Object.keys(counts).sort();

  $('#counts').textContent = `${items.length} component${items.length === 1 ? '' : 's'} in ${catNames.length} categor${catNames.length === 1 ? 'y' : 'ies'}`;

  // ---------- filtering ----------
  const state = { cat: '', words: [] };
  const matches = (it) => (!state.cat || it.category === state.cat) && state.words.every((w) => it.hay.includes(w));

  const catList = $('#cats');
  const catButtons = [];
  function addCatButton(label, value, n) {
    const b = el('button', { class: 'btn', type: 'button', 'aria-pressed': String(value === state.cat), text: `${label} (${n})` });
    b.addEventListener('click', () => { state.cat = value; applyFilter(); });
    b.dataset.value = value;
    catButtons.push(b);
    catList.append(el('li', null, b));
  }
  addCatButton('All', '', items.length);
  for (const name of catNames) addCatButton(name, name, counts[name]);

  const status = $('#status');
  const empty = $('#empty');
  function applyFilter() {
    let shown = 0;
    for (const it of items) {
      const ok = matches(it);
      if (ok) shown++;
      if (it.card) {
        it.card.hidden = !ok;
        if (!ok) unmount(it);
      }
    }
    for (const b of catButtons) b.setAttribute('aria-pressed', String(b.dataset.value === state.cat));
    status.textContent = `Showing ${shown} of ${items.length}${state.cat ? ` in ${state.cat}` : ''}${state.words.length ? ` matching "${state.words.join(' ')}"` : ''}.`;
    empty.hidden = shown !== 0;
    requestAnimationFrame(updateScale);
  }
  let searchTimer = 0;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
      applyFilter();
    }, 90);
  });

  // ---------- cards, built in chunks ----------
  const grid = $('#grid');
  function buildCard(it) {
    const c = it.c;
    const thumb = el('div', { class: 'thumb', 'aria-hidden': 'true' });
    if (MODE === 'disk') {
      if (c.has_preview) {
        const img = el('img', { alt: '', loading: 'lazy', decoding: 'async', width: '900', height: '600', src: `../components/${c.id}/preview.jpg` });
        img.addEventListener('error', () => { img.replaceWith(el('span', { class: 'thumb__none', text: 'preview missing' })); });
        thumb.append(img);
      } else {
        thumb.append(el('span', { class: 'thumb__none', text: 'no preview yet: run tools/shots.cjs' }));
      }
    } else {
      thumb.append(el('span', { class: 'thumb__none', text: 'loading demo…' }));
    }
    const open = el('button', { class: 'card__open', type: 'button', text: it.name });
    open.addEventListener('click', () => openDetail(it));
    const card = el('li', { class: 'card', hidden: !matches(it) },
      thumb,
      el('div', { class: 'card__body' },
        el('h2', null, open),
        el('p', { class: 'card__cat', text: `${it.category}${c.pattern && c.pattern !== c.id.split('/')[1] ? ` · ${c.pattern}` : ''}` }),
        el('ul', { class: 'tags', 'aria-label': 'tags' }, it.tags.slice(0, 8).map((t) => el('li', { text: t })))));
    card.dataset.index = String(it.i);
    it.card = card;
    it.thumb = thumb;
    if (MODE === 'dist') { nearObserver.observe(card); farObserver.observe(card); }
    return card;
  }
  let built = 0;
  function buildChunk() {
    const frag = document.createDocumentFragment();
    const stop = Math.min(items.length, built + CHUNK);
    for (; built < stop; built++) frag.append(buildCard(items[built]));
    grid.append(frag);
    if (built === stop && built === CHUNK) updateScale();
    if (built < items.length) requestAnimationFrame(buildChunk);
    else applyFilter();
  }

  // Thumbnail iframes are 900x600, scaled to the card width.
  function updateScale() {
    const first = items.find((it) => it.card && !it.card.hidden);
    if (!first) return;
    const w = first.thumb.clientWidth;
    if (w > 0) grid.style.setProperty('--thumb-scale', String(w / 900));
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => updateScale()).observe(grid);

  // ---------- live thumbnails (dist only) ----------
  const live = new Set();
  function srcdocFor(c) { return c.doc || ''; }
  function mount(it) {
    if (it.frame || !it.card || it.card.hidden) return;
    if (live.size >= MAX_LIVE) {
      // Drop the live thumbnail farthest from the middle of the screen.
      const mid = window.innerHeight / 2;
      let worst = null;
      let worstD = -1;
      for (const other of live) {
        const r = other.card.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - mid);
        if (d > worstD) { worstD = d; worst = other; }
      }
      if (worst) unmount(worst);
    }
    const frame = el('iframe', {
      title: `${it.name} preview`, tabindex: '-1', sandbox: 'allow-scripts', referrerpolicy: 'no-referrer',
    });
    frame.srcdoc = srcdocFor(it.c);
    it.thumb.textContent = '';
    it.thumb.append(frame);
    it.frame = frame;
    live.add(it);
  }
  function unmount(it) {
    if (!it.frame) return;
    it.frame.remove();
    it.frame = null;
    live.delete(it);
    if (it.thumb) it.thumb.replaceChildren(el('span', { class: 'thumb__none', text: 'loading demo…' }));
  }
  const ioOK = 'IntersectionObserver' in window;
  const nearObserver = ioOK && MODE === 'dist' ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) mount(items[Number(e.target.dataset.index)]);
  }, { rootMargin: '150px 0px' }) : { observe() {} };
  const farObserver = ioOK && MODE === 'dist' ? new IntersectionObserver((entries) => {
    for (const e of entries) if (!e.isIntersecting) unmount(items[Number(e.target.dataset.index)]);
  }, { rootMargin: '900px 0px' }) : { observe() {} };

  // ---------- markdown, minimal and safe ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function inline(text) {
    return String(text).split(/(`[^`]+`)/).map((part) => {
      if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
      let s = esc(part);
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => (/^(https?:|#)/i.test(url)
        ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : label));
      s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
      return s;
    }).join('');
  }
  function markdown(src) {
    const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [];
    const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
    const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((x) => x.trim().replace(/\\\|/g, '|'));
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^```/.test(line)) {
        flush();
        const code = [];
        while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i]);
        out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
        continue;
      }
      const h = /^(#{1,6})\s+(.*)$/.exec(line);
      if (h) { flush(); const n = Math.min(6, h[1].length + 1); out.push(`<h${n}>${inline(h[2])}</h${n}>`); continue; }
      if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        flush();
        const head = cells(line);
        i++;
        const rows = [];
        while (i + 1 < lines.length && /^\s*\|/.test(lines[i + 1])) rows.push(cells(lines[++i]));
        out.push(`<div class="scroll-x"><table><thead><tr>${head.map((x) => `<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>${
          rows.map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      const li = /^\s*([-*+]|\d+\.)\s+(.*)$/.exec(line);
      if (li) {
        flush();
        const ordered = /\d/.test(li[1]);
        const entries = [li[2]];
        while (i + 1 < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i + 1])) entries.push(lines[++i].replace(/^\s*([-*+]|\d+\.)\s+/, ''));
        const tag = ordered ? 'ol' : 'ul';
        out.push(`<${tag}>${entries.map((x) => `<li>${inline(x)}</li>`).join('')}</${tag}>`);
        continue;
      }
      if (!line.trim()) { flush(); continue; }
      para.push(line.trim());
    }
    flush();
    return out.join('\n');
  }

  // ---------- copying ----------
  function unescapeInline(s) { return s.replace(/<\\\/(style|script)/gi, '</$1').replace(/<\\!--/g, '<' + '!--'); }
  function slice(c, range) { return Array.isArray(range) ? (c.doc || '').slice(range[0], range[1]) : ''; }
  const copyHTML = (c) => slice(c, c.snip).replace(/^\s*\n/, '').replace(/\s+$/, '\n');
  const copyCSS = (c) => unescapeInline(slice(c, c.css));
  const copyJS = (c) => unescapeInline(slice(c, c.js));
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (err) { /* fall back below */ }
    const area = el('textarea', { readonly: true, style: 'position:fixed;top:0;left:-9999px' });
    area.value = text;
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  // ---------- detail view ----------
  const dialog = $('#detail');
  let current = null;
  function tokenTable(c) {
    const tokens = c.tokens && typeof c.tokens === 'object' ? Object.entries(c.tokens) : [];
    if (!tokens.length) return el('p', { text: 'No tokens listed in meta.json.' });
    const values = c.token_values || {};
    return el('div', { class: 'scroll-x' }, el('table', null,
      el('thead', null, el('tr', null, el('th', { text: 'Token' }), values && Object.keys(values).length ? el('th', { text: 'Default' }) : null, el('th', { text: 'Controls' }))),
      el('tbody', null, tokens.map(([name, desc]) => {
        const v = values[name];
        let valueCell = null;
        if (Object.keys(values).length) {
          valueCell = el('td');
          if (v !== undefined) {
            if (/^(#[0-9a-f]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/i.test(v.trim())) {
              const sw = el('span', { class: 'swatch', 'aria-hidden': 'true' });
              sw.style.background = v.trim();
              valueCell.append(sw);
            }
            valueCell.append(el('code', { text: v }));
          }
        }
        return el('tr', null, el('td', null, el('code', { text: name })), valueCell, el('td', { text: String(desc) }));
      }))));
  }
  function linkList(entries) {
    return el('ul', null, entries.map((s) => {
      const url = String(s.url || '');
      const safe = /^https?:\/\//i.test(url);
      return el('li', null,
        safe ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', text: String(s.site || url) }) : el('span', { text: String(s.site || url) }),
        s.note ? ` - ${s.note}` : '');
    }));
  }
  function sourcesPanel(c) {
    const box = el('div');
    const sources = Array.isArray(c.sources) ? c.sources : [];
    const seen = Array.isArray(c.seen_on) ? c.seen_on : [];
    box.append(el('h3', { text: c.provenance === 'observed' ? 'Built from an observation on' : 'Sources' }));
    box.append(sources.length ? linkList(sources) : el('p', { text: 'Common indie-web pattern; no single source.' }));
    box.append(el('h3', { text: 'Seen on (from the research catalogue)' }));
    box.append(seen.length ? linkList(seen) : el('p', { text: 'No research observation of this pattern yet.' }));
    return box;
  }
  function infoPanel(c) {
    const base = `../components/${c.id}/`;
    const files = Array.isArray(c.files) ? c.files : ['index.html', 'style.css', 'README.md', 'meta.json'];
    return el('div', null,
      el('h3', { text: 'Files' }),
      el('ul', { class: 'files' },
        el('li', null, el('a', { href: base, text: `components/${c.id}/` }), ' (folder)'),
        files.filter((f) => f !== 'preview.jpg').map((f) => el('li', null, el('a', { href: base + f, text: f })))),
      el('h3', { text: 'Slots' }),
      Array.isArray(c.slots) && c.slots.length ? el('ul', null, c.slots.map((s) => el('li', { text: String(s) }))) : el('p', { text: 'None listed.' }),
      el('h3', { text: 'Accessibility' }),
      el('p', { text: String(c.a11y || 'Not described.') }));
  }

  function openDetail(it) {
    const c = it.c;
    current = it;
    $('#d-title').textContent = it.name;
    $('#d-summary').textContent = String(c.summary || '');
    $('#d-meta').textContent = [
      `${it.category} / ${c.pattern || ''}`,
      c.provenance ? `provenance: ${c.provenance}` : '',
      c.motion ? `motion: ${c.motion}` : '',
      it.aesthetics.length ? `aesthetics: ${it.aesthetics.join(', ')}` : '',
      it.tags.length ? `tags: ${it.tags.join(', ')}` : '',
    ].filter(Boolean).join(' · ');

    const tabs = MODE === 'dist'
      ? [['Demo', () => demoPanel(c)], ['README', () => { const d = el('div', { class: 'readme' }); d.innerHTML = markdown(c.readme || 'No README.'); return d; }], ['Tokens', () => tokenTable(c)], ['Sources', () => sourcesPanel(c)]]
      : [['Demo', () => demoPanel(c)], ['Files and notes', () => infoPanel(c)], ['Tokens', () => tokenTable(c)], ['Sources', () => sourcesPanel(c)]];
    const tablist = $('#d-tabs');
    const panel = $('#d-panel');
    tablist.replaceChildren();
    const select = (idx) => {
      [...tablist.children].forEach((b, n) => { b.setAttribute('aria-selected', String(n === idx)); b.tabIndex = n === idx ? 0 : -1; });
      panel.replaceChildren(tabs[idx][1]());
      panel.setAttribute('aria-labelledby', `d-tab-${idx}`);
    };
    tabs.forEach(([label], idx) => {
      const b = el('button', { class: 'btn', type: 'button', role: 'tab', id: `d-tab-${idx}`, 'aria-controls': 'd-panel', text: label });
      b.addEventListener('click', () => select(idx));
      b.addEventListener('keydown', (e) => {
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        const n = (idx + dir + tabs.length) % tabs.length;
        select(n);
        tablist.children[n].focus();
      });
      tablist.append(b);
    });
    select(0);

    const copyRow = $('#d-copy');
    copyRow.replaceChildren();
    const note = el('span', { class: 'copied', role: 'status' });
    if (MODE === 'dist') {
      [['Copy HTML snippet', copyHTML(c)], ['Copy CSS', copyCSS(c)], ['Copy JS', copyJS(c)]].forEach(([label, text]) => {
        const b = el('button', { class: 'btn', type: 'button', text: label, disabled: !text });
        b.addEventListener('click', async () => { note.textContent = (await copyText(text)) ? `${label.replace('Copy ', '')} copied.` : 'Copy failed: select the text by hand.'; });
        copyRow.append(b);
      });
    } else {
      const base = `../components/${c.id}/`;
      copyRow.append(el('a', { class: 'btn', href: `${base}index.html`, target: '_blank', rel: 'noopener', text: 'Open demo' }),
        el('a', { class: 'btn', href: `${base}README.md`, text: 'README.md' }),
        el('a', { class: 'btn', href: base, text: 'Folder' }));
    }
    copyRow.append(note);
    if (location.hash.slice(1) !== c.id) history.replaceState(null, '', `#${c.id}`);
    if (!dialog.open) dialog.showModal();
    $('#d-close').focus();
  }
  function demoPanel(c) {
    if (MODE === 'dist') {
      const f = el('iframe', { class: 'demo', title: `${c.name} live demo`, sandbox: 'allow-scripts', referrerpolicy: 'no-referrer' });
      f.srcdoc = c.doc || '';
      return f;
    }
    return el('iframe', { class: 'demo', title: `${c.name} live demo`, src: `../components/${c.id}/index.html` });
  }
  $('#d-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    $('#d-panel').replaceChildren(); // stops the live demo and any sound
    history.replaceState(null, '', location.pathname + location.search);
    if (current && current.card) { const b = $('.card__open', current.card); if (b) b.focus(); }
    current = null;
  });

  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const it = byId.get(id);
    if (it) openDetail(it);
  }
  window.addEventListener('hashchange', openFromHash);

  requestAnimationFrame(buildChunk);
  if (location.hash.length > 1) setTimeout(openFromHash, 0);
})();
