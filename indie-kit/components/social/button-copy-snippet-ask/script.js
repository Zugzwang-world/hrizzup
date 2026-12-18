(() => {
  'use strict';
  const KEY = 'ik:button-copy-snippet-ask';

  document.querySelectorAll('.ik-button-copy-snippet-ask').forEach((root) => {
    const code = root.querySelector('.ik-button-copy-snippet-ask__code');
    const copy = root.querySelector('.ik-button-copy-snippet-ask__copy');
    const copied = root.querySelector('.ik-button-copy-snippet-ask__copied');
    const form = root.querySelector('.ik-button-copy-snippet-ask__ask');
    const wild = root.querySelector('.ik-button-copy-snippet-ask__wild');
    let sites = [];
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(s)) sites = s.slice(-6);
    } catch (err) { sites = []; }

    const draw = () => {
      if (!wild) return;
      wild.textContent = '';
      sites.forEach((s) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = s[0];
        li.append(b, document.createTextNode(s[1] ? ': ' + s[1] : ''));
        wild.appendChild(li);
      });
    };
    draw();

    if (copy && code) {
      copy.addEventListener('click', () => {
        const text = code.textContent;
        const done = (ok) => { if (copied) copied.textContent = ok ? 'Copied!' : 'Select the code and press Ctrl+C.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
        } else {
          const r = document.createRange();
          r.selectNodeContents(code);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
          let ok = false;
          try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
          done(ok);
        }
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const site = form.elements.site.value.trim();
        if (!site) return;
        sites.push([site, form.elements.note.value.trim()]);
        sites = sites.slice(-6);
        try { localStorage.setItem(KEY, JSON.stringify(sites)); } catch (err) { /* ignore */ }
        form.reset();
        draw();
        if (copied) copied.textContent = 'Thanks! You are on the list below.';
      });
    }
  });
})();
