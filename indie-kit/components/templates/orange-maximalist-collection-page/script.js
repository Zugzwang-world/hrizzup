(() => {
  'use strict';
  const SLUG = 'ik:orange-maximalist-collection-page';
  const STICKERS = ['\u2600', '\u2602', '\u2605', '\u2618', '\u263A', '\u266B', '\u2708', '\u2764', '\u2741', '\u272A', '\u2744', '\u2615'];
  const ISLES = ['Jam Cove', 'Crumb Bay', 'Lamp Isle', 'Toast Reef', 'Bus Stop', 'Moth Rock', 'Fig Key', 'Tea Spit', 'Mango Nook', 'Dune', 'Pie Hill', 'Lost Sock'];
  const ANSWERS = ['Signs point to jam.', 'Ask after toast.', 'Very doubtful, sorry.', 'Yes, obviously.', 'The moth says no.', 'Outlook orange.', 'Try again later.', 'Absolutely not.', 'Without a doubt!', 'Cannot say, snacking.'];
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(SLUG + ':' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(SLUG + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  document.querySelectorAll('.ik-orange-maximalist-collection-page').forEach((root) => {
    const q = (s) => root.querySelector('.ik-orange-maximalist-collection-page__' + s);
    // sticker hunt
    const map = q('map'), slots = q('slots'), count = q('count'), book = q('book');
    let got = store.get('got') || [];
    const draw = () => {
      slots.textContent = '';
      STICKERS.forEach((s, i) => {
        const d = document.createElement('span');
        d.className = 'ik-orange-maximalist-collection-page__slot' + (got.includes(i) ? ' ik-orange-maximalist-collection-page__slot--got' : '');
        d.textContent = got.includes(i) ? s : '?';
        slots.appendChild(d);
      });
      count.textContent = got.length + '/12';
      map.querySelectorAll('button').forEach((b, i) => {
        b.setAttribute('aria-pressed', got.includes(i) ? 'true' : 'false');
      });
    };
    ISLES.forEach((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-orange-maximalist-collection-page__isle';
      b.textContent = n;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (!got.includes(i)) { got.push(i); store.set('got', got); }
        draw();
      });
      map.appendChild(b);
    });
    root.querySelectorAll('.ik-orange-maximalist-collection-page__finish').forEach((b) => {
      b.addEventListener('click', () => {
        book.className = 'ik-orange-maximalist-collection-page__book ik-orange-maximalist-collection-page__book--' + b.dataset.finish;
        root.querySelectorAll('.ik-orange-maximalist-collection-page__finish').forEach((o) => o.setAttribute('aria-pressed', o === b ? 'true' : 'false'));
      });
    });
    q('reset').addEventListener('click', () => { got = []; store.set('got', got); draw(); });
    draw();
    // 8 ball
    const ball = q('ball'), win = q('window'), ans = q('answer');
    ball.addEventListener('click', () => {
      ball.classList.remove('ik-orange-maximalist-collection-page__ball--shake');
      void ball.offsetWidth;
      ball.classList.add('ik-orange-maximalist-collection-page__ball--shake');
      const a = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
      win.textContent = a.split(' ')[0];
      ans.textContent = a;
    });
    // chat
    const form = q('form'), msgs = q('msgs');
    const saved = store.get('chat') || [];
    const add = (n, m) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = n + ': ';
      li.appendChild(b);
      li.appendChild(document.createTextNode(m));
      msgs.appendChild(li);
      msgs.scrollTop = msgs.scrollHeight;
    };
    saved.forEach((x) => add(x[0], x[1]));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = form.elements.n.value.trim() || 'guest';
      const m = form.elements.m.value.trim();
      if (!m) return;
      add(n, m);
      saved.push([n, m]);
      store.set('chat', saved.slice(-20));
      form.elements.m.value = '';
    });
    // calendars
    const cals = q('cals');
    const links = { 3: 1, 9: 1, 14: 1, 21: 1, 27: 1 };
    [root.dataset.ikMonthA, root.dataset.ikMonthB].forEach((ym) => {
      const [y, m] = ym.split('-').map(Number);
      const first = new Date(y, m - 1, 1);
      const days = new Date(y, m, 0).getDate();
      const t = document.createElement('table');
      t.className = 'ik-orange-maximalist-collection-page__cal';
      const cap = document.createElement('caption');
      cap.textContent = first.toLocaleString('en', { month: 'long' }) + ' ' + y;
      t.appendChild(cap);
      let tr = document.createElement('tr');
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d) => { const th = document.createElement('th'); th.textContent = d; tr.appendChild(th); });
      t.appendChild(tr);
      tr = document.createElement('tr');
      for (let i = 0; i < first.getDay(); i++) tr.appendChild(document.createElement('td'));
      for (let d = 1; d <= days; d++) {
        if (tr.children.length === 7) { t.appendChild(tr); tr = document.createElement('tr'); }
        const td = document.createElement('td');
        if (links[d]) { const a = document.createElement('a'); a.href = '#'; a.textContent = d; td.appendChild(a); } else td.textContent = d;
        tr.appendChild(td);
      }
      t.appendChild(tr);
      cals.appendChild(t);
    });
    // tip jar
    q('tip').addEventListener('click', () => {
      const v = root.querySelector('input[name="drink"]:checked');
      q('thanks').textContent = 'Clink! The moth is delighted with ' + (v ? v.value : 'a drink') + '. (Pretend jar, nothing charged.)';
    });
  });
})();
