(() => {
  'use strict';
  const P = 'ik-keypad-numbered-nav';

  document.querySelectorAll('.ik-keypad-numbered-nav').forEach((root) => {
    const keys = [...root.querySelectorAll(`.${P}__pad button`)];
    const lcd = root.querySelector(`.${P}__lcd`);
    const lcdKey = root.querySelector(`.${P}__lcd-key`);
    const title = root.querySelector(`.${P}__lcd-title`);
    const text = root.querySelector(`.${P}__lcd-text`);
    const sheet = root.querySelector(`.${P}__sheet-list`);
    const pages = keys.filter((b) => /^[0-9]$/.test(b.dataset.ikKey) && b.dataset.ikText);
    const byKey = {};
    keys.forEach((b) => { byKey[b.dataset.ikKey] = b; });
    const history = [];
    let current = byKey['1'];

    // The printed sheet is the same list in plain links, built from the keys.
    const sheetLinks = [];
    if (sheet) {
      keys.forEach((b) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        const num = document.createElement('b');
        num.textContent = b.dataset.ikKey;
        a.append(num, document.createTextNode(b.dataset.ikLabel));
        a.addEventListener('click', (ev) => { ev.preventDefault(); press(b.dataset.ikKey); });
        li.appendChild(a);
        sheet.appendChild(li);
        sheetLinks.push([b.dataset.ikKey, a]);
      });
    }

    function mark(k) {
      keys.forEach((b) => b.removeAttribute('aria-current'));
      sheetLinks.forEach(([, a]) => a.removeAttribute('aria-current'));
      const b = byKey[k];
      if (b && /^[0-9]$/.test(k)) b.setAttribute('aria-current', 'true');
      sheetLinks.forEach(([key, a]) => { if (key === k && /^[0-9]$/.test(k)) a.setAttribute('aria-current', 'true'); });
    }

    function show(b) {
      const old = lcd.querySelector(`.${P}__lcd-list`);
      if (old) old.remove();
      text.hidden = false;
      lcdKey.textContent = b.dataset.ikKey;
      title.textContent = b.dataset.ikLabel;
      text.textContent = b.dataset.ikText;
      mark(b.dataset.ikKey);
      current = b;
    }

    function go(b) {
      if (current && current !== b) history.push(current);
      show(b);
    }

    function press(k) {
      const b = byKey[k];
      if (!b) return;
      b.classList.add('is-down');
      setTimeout(() => b.classList.remove('is-down'), 120);
      if (k === '*') {
        const prev = history.pop();
        if (prev) show(prev);
        else { title.textContent = 'back'; text.textContent = 'Nowhere to go back to yet. Try a number.'; }
      } else if (k === '0') {
        const others = pages.filter((p) => p !== current);
        go(others[Math.floor(Math.random() * others.length)]);
      } else if (k === '#') {
        lcdKey.textContent = '#';
        title.textContent = 'all pages';
        text.hidden = true;
        const old = lcd.querySelector(`.${P}__lcd-list`);
        if (old) old.remove();
        const ul = document.createElement('ul');
        ul.className = `${P}__lcd-list`;
        pages.forEach((p) => {
          const li = document.createElement('li');
          li.textContent = `${p.dataset.ikKey} ${p.dataset.ikLabel}`;
          ul.appendChild(li);
        });
        lcd.appendChild(ul);
      } else {
        go(b);
      }
    }

    keys.forEach((b) => b.addEventListener('click', () => press(b.dataset.ikKey)));
    document.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (ev.key.length === 1 && byKey[ev.key]) press(ev.key);
    });

    mark('1');
  });
})();
