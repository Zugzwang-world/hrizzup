// Indie kit library: the gallery page's script.
// Loads data/index.json, draws only the cards near the screen, and opens a detail panel that fetches
// the component's code chunk (data/code-<n>.json) on demand and runs it in a sandboxed iframe.
'use strict';

(function () {
  var SHEET_COLS = 6;
  var SHEET_ROWS = 8;
  var CARD_MIN = 230;      // smallest card width in px before a column is dropped
  var GAP_X = 20;
  var GAP_Y = 28;
  var TEXT_H = 66;         // height of the text under a thumbnail
  var BUFFER_ROWS = 3;     // rows drawn above and below the screen

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    grid: $('grid'), empty: $('empty'), status: $('status'), cats: $('cats'), catPick: $('cat-pick'),
    q: $('q'), origin: $('origin'), hasJs: $('has-js'), counts: $('counts'), themeBtn: $('theme-btn'),
    page: $('page'), detail: $('detail'), panel: $('detail-panel'), scrim: $('detail-scrim'), close: $('d-close'),
    dCat: $('d-cat'), dTitle: $('d-title'), dSummary: $('d-summary'), dPattern: $('d-pattern'), dOrigin: $('d-origin'),
    dTags: $('d-tags'), dLook: $('d-look'), dSeen: $('d-seen'), stage: $('d-stage'), thumb: $('d-thumb'),
    frame: $('d-frame'), note: $('d-note'), wDesktop: $('w-desktop'), wPhone: $('w-phone'), reload: $('d-reload')
  };

  var all = [];
  var shown = [];
  var category = '';
  var categories = [];
  var codeCache = {};       // chunk number -> Promise of {id: code}
  var current = null;       // the open component
  var lastCard = null;      // element to return focus to
  var previewMode = 'desktop';
  var layout = { cols: 1, cardW: 0, cardH: 0 };
  var rendered = new Map(); // index in `shown` -> li

  // ---------- small helpers ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function thumbStyle(node, r) {
    if (!r || !r.thumb) { node.style.backgroundImage = 'none'; return; }
    var col = r.pos % SHEET_COLS;
    var row = Math.floor(r.pos / SHEET_COLS);
    node.style.backgroundImage = 'url("thumbs/sheet-' + r.sheet + '.jpg")';
    node.style.backgroundPosition = (col / (SHEET_COLS - 1) * 100) + '% ' + (row / (SHEET_ROWS - 1) * 100) + '%';
  }
  function safeHref(url) { return /^https:\/\//.test(url) ? url : null; }
  function label(cat) { return cat.charAt(0).toUpperCase() + cat.slice(1).replace(/-/g, ' '); }
  function plural(n, word) { return n.toLocaleString('en') + ' ' + word + (n === 1 ? '' : 's'); }

  // ---------- theme (remembered when storage works; fine without it) ----------
  var THEMES = ['auto', 'light', 'dark'];
  var theme = 'auto';
  try { theme = localStorage.getItem('ik-theme') || 'auto'; } catch (e) { theme = 'auto'; }
  if (THEMES.indexOf(theme) < 0) theme = 'auto';
  function applyTheme() {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    els.themeBtn.textContent = 'Theme: ' + theme;
    els.themeBtn.setAttribute('aria-label', 'Colour theme: ' + (theme === 'auto' ? 'automatic' : theme) + '. Change');
  }
  els.themeBtn.addEventListener('click', function () {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    try { localStorage.setItem('ik-theme', theme); } catch (e) { /* storage unavailable */ }
    applyTheme();
  });
  applyTheme();

  // ---------- loading ----------
  fetch('data/index.json')
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (data) {
      all = data.map(function (r) {
        r.hay = [r.name, r.summary, r.pattern, r.category, (r.tags || []).join(' '), (r.aesthetics || []).join(' '),
          (r.sources || []).map(function (s) { return s.site; }).join(' ')].join(' ').toLowerCase();
        return r;
      });
      var counts = {};
      var sites = {};
      all.forEach(function (r) {
        counts[r.category] = (counts[r.category] || 0) + 1;
        (r.sources || []).forEach(function (s) { sites[s.site] = 1; });
      });
      categories = Object.keys(counts).sort();
      els.counts.textContent = plural(all.length, 'component') + ', ' + categories.length + (categories.length === 1 ? ' category' : ' categories')
        + ', ' + plural(Object.keys(sites).length, 'source site');
      buildCategories(counts);
      readHash();
      apply();
    })
    .catch(function () {
      els.status.textContent = 'The library could not be loaded. Reload the page to try again.';
    });

  function buildCategories(counts) {
    var frag = document.createDocumentFragment();
    var opts = document.createDocumentFragment();
    [''].concat(categories).forEach(function (cat) {
      var li = el('li');
      var b = el('button', 'chip');
      b.type = 'button';
      b.dataset.cat = cat;
      b.appendChild(document.createTextNode(cat ? label(cat) : 'All'));
      b.appendChild(el('span', 'cats__count', String(cat ? counts[cat] : all.length)));
      b.addEventListener('click', function () { setCategory(cat); });
      li.appendChild(b);
      frag.appendChild(li);
      var o = el('option', null, (cat ? label(cat) : 'All categories') + ' (' + (cat ? counts[cat] : all.length) + ')');
      o.value = cat;
      opts.appendChild(o);
    });
    els.cats.appendChild(frag);
    els.catPick.appendChild(opts);
    els.catPick.addEventListener('change', function () { setCategory(els.catPick.value); });
  }

  // ---------- category in the address: a plain #audio hash ----------
  function readHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    category = /^[a-z0-9-]+$/.test(h) && categories.indexOf(h) >= 0 ? h : '';
  }
  function setCategory(cat) {
    if (cat === category) return;
    category = cat;
    if (cat) location.hash = cat;
    else {
      // Clear the hash without adding a history entry; fall back to an empty hash where the frame refuses.
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
    apply();
    var y = els.grid.getBoundingClientRect().top + window.scrollY - 160;
    if (window.scrollY > y) window.scrollTo(0, Math.max(0, y));
  }
  window.addEventListener('hashchange', function () { readHash(); apply(); });

  // ---------- filtering ----------
  var searchTimer = 0;
  els.q.addEventListener('input', function () { clearTimeout(searchTimer); searchTimer = setTimeout(apply, 90); });
  els.origin.addEventListener('change', apply);
  els.hasJs.addEventListener('change', apply);

  function apply() {
    var words = els.q.value.toLowerCase().split(/\s+/).filter(Boolean);
    var origin = els.origin.value;
    var needJs = els.hasJs.checked;
    shown = all.filter(function (r) {
      if (category && r.category !== category) return false;
      if (origin && r.provenance !== origin) return false;
      if (needJs && !r.js) return false;
      for (var i = 0; i < words.length; i++) if (r.hay.indexOf(words[i]) < 0) return false;
      return true;
    });
    els.cats.querySelectorAll('.chip').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.cat === category ? 'true' : 'false');
    });
    els.catPick.value = category;
    var where = category ? ' in ' + label(category) : '';
    els.status.textContent = shown.length === all.length
      ? 'Showing all ' + plural(all.length, 'component')
      : 'Showing ' + shown.length.toLocaleString('en') + ' of ' + plural(all.length, 'component') + where;
    els.empty.hidden = shown.length > 0;
    rendered.forEach(function (li) { li.remove(); });
    rendered.clear();
    measure();
    render();
  }

  // ---------- the virtual grid ----------
  function measure() {
    var w = els.grid.clientWidth || els.page.clientWidth;
    var cols = Math.max(1, Math.floor((w + GAP_X) / (CARD_MIN + GAP_X)));
    if (w < 560) cols = 1;
    var cardW = (w - GAP_X * (cols - 1)) / cols;
    layout = { cols: cols, cardW: cardW, cardH: Math.round(cardW * 2 / 3) + TEXT_H, width: w };
    var rows = Math.ceil(shown.length / cols);
    els.grid.style.height = (rows ? rows * (layout.cardH + GAP_Y) - GAP_Y : 0) + 'px';
  }

  function makeCard(r, i) {
    var li = el('li');
    li.dataset.i = i;
    var b = el('button', 'card');
    b.type = 'button';
    var t = el('span', 'card__thumb');
    thumbStyle(t, r);
    var text = el('span', 'card__text');
    text.appendChild(el('span', 'card__name', r.name));
    var line = el('span', 'card__line');
    line.appendChild(el('span', 'card__cat', r.category));
    if (r.provenance === 'observed') line.appendChild(el('span', 'card__badge', 'from a real site'));
    text.appendChild(line);
    text.appendChild(el('span', 'card__summary', r.summary));
    b.appendChild(t);
    b.appendChild(text);
    b.addEventListener('click', function () { open(r, b); });
    li.appendChild(b);
    return li;
  }

  function place(li, i) {
    var col = i % layout.cols;
    var row = Math.floor(i / layout.cols);
    li.style.width = layout.cardW + 'px';
    li.style.height = layout.cardH + 'px';
    li.style.transform = 'translate(' + (col * (layout.cardW + GAP_X)) + 'px,' + (row * (layout.cardH + GAP_Y)) + 'px)';
  }

  function render() {
    if (!shown.length) return;
    var top = els.grid.getBoundingClientRect().top;
    var rowH = layout.cardH + GAP_Y;
    var first = Math.max(0, Math.floor(-top / rowH) - BUFFER_ROWS);
    var last = Math.floor((window.innerHeight - top) / rowH) + BUFFER_ROWS;
    var from = first * layout.cols;
    var to = Math.min(shown.length - 1, (last + 1) * layout.cols - 1);
    rendered.forEach(function (li, i) {
      if (i < from || i > to) {
        if (li.contains(document.activeElement)) return; // keep the focused card
        li.remove();
        rendered.delete(i);
      }
    });
    // Insert new cards in index order so the tab order follows the grid.
    var prev = null;
    for (var i = from; i <= to; i++) {
      var li = rendered.get(i);
      if (!li) {
        li = makeCard(shown[i], i);
        place(li, i);
        rendered.set(i, li);
        els.grid.insertBefore(li, prev ? prev.nextSibling : els.grid.firstChild);
      }
      prev = li;
    }
  }

  var frame = 0;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(function () { frame = 0; render(); });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () {
    var w = els.grid.clientWidth;
    if (w !== layout.width) {
      measure();
      rendered.forEach(function (li, i) { place(li, i); });
    }
    schedule();
    if (current) sizePreview();
  });

  // ---------- claude:export: the rows that match the filters ----------
  window.addEventListener('claude:export', function (e) {
    var rows = shown.map(function (r) {
      return {
        Name: r.name,
        Category: r.category,
        Summary: r.summary,
        Tags: (r.tags || []).join(', '),
        'Source links': (r.sources || []).map(function (s) { return s.url; }).join(' ')
      };
    });
    if (e.detail && typeof e.detail.setRows === 'function') e.detail.setRows('#grid', rows);
  });

  // ---------- detail panel ----------
  function loadCode(r) {
    if (!codeCache[r.code]) {
      codeCache[r.code] = fetch('data/code-' + r.code + '.json')
        .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then(function (list) {
          var map = {};
          list.forEach(function (c) { map[c.id] = c; });
          return map;
        })
        .catch(function (err) { delete codeCache[r.code]; throw err; });
    }
    return codeCache[r.code].then(function (map) { return map[r.id] || null; });
  }

  function open(r, fromEl) {
    current = r;
    lastCard = fromEl || null;
    els.dCat.textContent = r.category;
    els.dTitle.textContent = r.name;
    els.dSummary.textContent = r.summary;
    els.dPattern.textContent = r.pattern || 'none';
    els.dOrigin.textContent = r.provenance === 'observed' ? 'Rebuilt from a real site' : 'Common indie-web pattern';
    els.dLook.textContent = (r.aesthetics || []).join(', ') || 'none';
    els.dTags.textContent = '';
    (r.tags || []).forEach(function (t) { els.dTags.appendChild(el('li', null, t)); });
    els.dSeen.textContent = '';
    var srcs = (r.sources || []).filter(function (s) { return safeHref(s.url); });
    if (srcs.length) {
      srcs.forEach(function (s) {
        var li = el('li');
        var a = el('a', null, s.site);
        a.href = safeHref(s.url);
        a.rel = 'noopener noreferrer';
        li.appendChild(a);
        els.dSeen.appendChild(li);
      });
    } else {
      els.dSeen.appendChild(el('li', null, 'Common indie-web pattern; no single source.'));
    }
    thumbStyle(els.thumb, r);
    els.thumb.setAttribute('aria-label', 'Screenshot of ' + r.name);
    setCode(null);
    selectTab('html', false);
    els.frame.textContent = '';
    els.frame.classList.remove('is-ready');
    els.note.textContent = 'Loading the live demo';

    els.detail.hidden = false;
    document.documentElement.classList.add('is-locked');
    els.page.inert = true;
    els.panel.querySelector('.detail__body').scrollTop = 0;
    sizePreview();
    els.close.focus();

    loadCode(r).then(function (code) {
      if (current !== r) return;
      if (!code) throw new Error('missing');
      setCode(code);
      runPreview(code);
    }).catch(function () {
      if (current !== r) return;
      els.note.textContent = 'The code could not be loaded, so the screenshot is shown instead.';
      setCode({ html: 'The code could not be loaded. Check the connection and open the component again.', css: '', js: '' });
    });
  }

  function closeDetail() {
    if (els.detail.hidden) return;
    current = null;
    els.frame.textContent = '';
    els.detail.hidden = true;
    document.documentElement.classList.remove('is-locked');
    els.page.inert = false;
    if (lastCard && document.contains(lastCard)) lastCard.focus();
  }
  els.close.addEventListener('click', closeDetail);
  els.scrim.addEventListener('click', closeDetail);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !els.detail.hidden) { e.preventDefault(); closeDetail(); }
    if (e.key === 'Tab' && !els.detail.hidden) trapFocus(e);
  });
  function trapFocus(e) {
    var f = Array.prototype.filter.call(
      els.panel.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"], iframe'),
      function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var firstEl = f[0];
    var lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
  }

  // ---------- live preview ----------
  var CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; '
    + 'script-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:">';
  // The sandbox gives the demo an opaque origin, where storage throws: lend it an in-memory stand-in.
  var STORAGE_SHIM = '<script>(function(){function mem(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},'
    + 'setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},'
    + 'get length(){return Object.keys(d).length}}}["localStorage","sessionStorage"].forEach(function(n){try{window[n].getItem("x")}catch(e){'
    + 'try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}})})();<\/script>';

  function assemble(code) {
    var html = code.html || '';
    var css = (code.css || '').replace(/<\/style/gi, '<\\/style');
    var js = (code.js || '').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
    var styled = false;
    html = html.replace(/<link\b[^>]*\bhref\s*=\s*["']?(\.\/)?style\.css["']?[^>]*>/i, function () {
      styled = true;
      return '<style>\n' + css + '\n</style>';
    });
    html = html.replace(/<script\b[^>]*\bsrc\s*=\s*["']?(\.\/)?script\.js["']?[^>]*>\s*<\/script>/i, function () {
      return js ? '<script>\n' + js + '\n</script>' : '';
    });
    var head = CSP + STORAGE_SHIM + (styled ? '' : '<style>\n' + css + '\n</style>');
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (m) { return m + head; });
    else html = head + html;
    return html;
  }

  function runPreview(code) {
    els.frame.textContent = '';
    els.frame.classList.remove('is-ready');
    var doc;
    try { doc = assemble(code); } catch (e) {
      els.note.textContent = 'This demo could not be started, so the screenshot is shown instead.';
      return;
    }
    var iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('title', 'Live demo of ' + current.name);
    iframe.setAttribute('loading', 'eager');
    var timer = setTimeout(function () {
      els.note.textContent = 'The live demo is slow to start; the screenshot is shown meanwhile.';
    }, 6000);
    iframe.addEventListener('load', function () {
      clearTimeout(timer);
      els.frame.classList.add('is-ready');
      els.note.textContent = 'Live demo, running in a sandbox. ' + (previewMode === 'phone' ? 'Phone width, 390 px.' : 'Desktop width, 900 px.');
    });
    els.frame.appendChild(iframe);
    iframe.srcdoc = doc;
    sizePreview();
  }

  function sizePreview() {
    var w = els.stage.clientWidth || 300;
    var natW = previewMode === 'phone' ? 390 : 900;
    var natH = previewMode === 'phone' ? 720 : 600;
    var scale = Math.min(1, w / natW);
    els.frame.style.width = natW + 'px';
    els.frame.style.height = natH + 'px';
    els.frame.style.transform = 'translateX(' + (-natW * scale / 2) + 'px) scale(' + scale + ')';
    var thumbH = Math.min(w, 900) * 2 / 3;
    els.stage.style.height = Math.max(natH * scale, previewMode === 'phone' ? 0 : thumbH) + 'px';
  }

  function setMode(mode) {
    previewMode = mode;
    els.wDesktop.setAttribute('aria-pressed', mode === 'desktop' ? 'true' : 'false');
    els.wPhone.setAttribute('aria-pressed', mode === 'phone' ? 'true' : 'false');
    sizePreview();
    if (current) els.reload.click();
  }
  els.wDesktop.addEventListener('click', function () { setMode('desktop'); });
  els.wPhone.addEventListener('click', function () { setMode('phone'); });
  els.reload.addEventListener('click', function () {
    var r = current;
    if (!r) return;
    loadCode(r).then(function (code) { if (current === r && code) runPreview(code); }).catch(function () { /* note already shown */ });
  });

  // ---------- code tabs and copy ----------
  var KINDS = ['html', 'css', 'js'];
  var codeText = { html: '', css: '', js: '' };
  function setCode(code) {
    KINDS.forEach(function (k) {
      var text = code ? (code[k] || '') : 'Loading';
      codeText[k] = code ? text : '';
      $('pre-' + k).firstChild.textContent = code && !text && k === 'js' ? 'This component has no script.' : text;
      $('copy-' + k).disabled = !codeText[k];
    });
    $('tab-js').disabled = Boolean(code) && !codeText.js;
  }
  function selectTab(kind, focus) {
    KINDS.forEach(function (k) {
      var on = k === kind;
      var tab = $('tab-' + k);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      $('panel-' + k).hidden = !on;
      if (on && focus) tab.focus();
    });
  }
  KINDS.forEach(function (k, i) {
    var tab = $('tab-' + k);
    tab.addEventListener('click', function () { selectTab(k, false); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var step = e.key === 'ArrowRight' ? 1 : -1;
      for (var n = 1; n <= KINDS.length; n++) {
        var next = KINDS[(i + step * n + KINDS.length * 3) % KINDS.length];
        if (!$('tab-' + next).disabled) { selectTab(next, true); return; }
      }
    });
    var btn = $('copy-' + k);
    btn.addEventListener('click', function () {
      var text = codeText[k];
      var pre = $('pre-' + k);
      function selectIt() {
        var range = document.createRange();
        range.selectNodeContents(pre);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        flash(btn, 'Selected, press copy');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { flash(btn, 'Copied'); }).catch(selectIt);
      } else {
        selectIt();
      }
    });
  });
  function flash(btn, text) {
    btn.textContent = text;
    btn.classList.add('is-copied');
    setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-copied'); }, 1800);
  }
})();
