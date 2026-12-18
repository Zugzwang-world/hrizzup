(() => {
  'use strict';

  document.querySelectorAll('.ik-flip-phone-frame').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const flip = q('[data-ik-flip]');
    const lcd = q('[data-ik-lcd]');
    const base = q('[data-ik-keys]');
    const title = q('[data-ik-title]');
    const list = q('[data-ik-list]');
    const msgFrom = q('[data-ik-msgfrom]');
    const msgBody = q('[data-ik-msgbody]');
    const dialEl = q('[data-ik-dial]');
    const softl = q('[data-ik-softl]');
    const softr = q('[data-ik-softr]');
    if (!flip || !list || !lcd) return;

    const items = [...list.children];
    const views = { inbox: q('[data-ik-view="inbox"]'), message: q('[data-ik-view="message"]'), dial: q('[data-ik-view="dial"]') };
    const labels = { inbox: ['Read', 'Dial', 'INBOX'], message: ['Back', 'Next', 'MESSAGE'], dial: ['Clear', 'Back', 'DIAL'] };
    let view = 'inbox';
    let sel = 0;
    let number = '';

    const setSel = (n) => {
      sel = (n + items.length) % items.length;
      items.forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
    };
    const showMsg = () => {
      msgFrom.textContent = `From: ${items[sel].dataset.ikFrom}`;
      msgBody.textContent = items[sel].dataset.ikBody;
    };
    const setView = (v) => {
      view = v;
      Object.entries(views).forEach(([k, el]) => { el.hidden = k !== v; });
      [softl.textContent, softr.textContent, title.textContent] = labels[v];
      if (v === 'message') showMsg();
      if (v === 'dial') dialEl.textContent = number || '_';
    };

    const press = (k) => {
      if (/^[0-9*#]$/.test(k)) {
        if (view !== 'dial') setView('dial');
        if (number.length < 14) number += k;
        dialEl.textContent = number;
        return;
      }
      if (k === 'up' || k === 'down') {
        if (view === 'inbox') setSel(sel + (k === 'down' ? 1 : -1));
        else if (view === 'message') { setSel(sel + (k === 'down' ? 1 : -1)); showMsg(); }
      } else if (k === 'ok') {
        if (view === 'inbox') setView('message');
        else if (view === 'message') setView('inbox');
      } else if (k === 'softl') {
        if (view === 'inbox') setView('message');
        else if (view === 'message') setView('inbox');
        else { number = number.slice(0, -1); dialEl.textContent = number || '_'; }
      } else if (k === 'softr') {
        if (view === 'inbox') setView('dial');
        else if (view === 'message') { setSel(sel + 1); showMsg(); }
        else setView('inbox');
      } else if (k === 'call') {
        if (view !== 'dial') setView('dial');
        else dialEl.textContent = number ? 'Calling... (just kidding)' : 'Enter a number first';
      } else if (k === 'end') {
        number = '';
        setView('inbox');
      }
    };

    base.querySelectorAll('[data-ik-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.ikKey)));

    const setOpen = (open) => {
      root.dataset.ikOpen = String(open);
      flip.setAttribute('aria-pressed', String(open));
      flip.textContent = open ? 'Close the phone' : 'Open the phone';
      // A closed phone has nothing to read or press.
      lcd.inert = !open;
      base.inert = !open;
    };
    flip.addEventListener('click', () => setOpen(root.dataset.ikOpen !== 'true'));
    const outer = q('.ik-flip-phone-frame__back');
    if (outer) outer.addEventListener('click', () => setOpen(true));

    setSel(0);
    setView('inbox');
    setOpen(root.dataset.ikOpen !== 'false');
  });
})();
