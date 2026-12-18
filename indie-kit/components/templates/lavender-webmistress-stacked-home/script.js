(() => {
  'use strict';
  const KEY = 'ik:lavender-webmistress-stacked-home';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const NAMES = { v4: 'layout v4: Lilac Hour', v3: 'layout v3: Strawberry Milk', v2: 'layout v2: Mint Static', v1: 'layout v1: Plain Tan' };
  const SEED = [
    ['Juniper', 'love the new lilac look!!'],
    ['kettlebell', 'joined the gel pen ring, thanks for the tip'],
    ['Odd', 'ps the canal photo log is gorgeous']
  ];

  document.querySelectorAll('.ik-lavender-webmistress-stacked-home').forEach((root) => {
    const q = (s) => root.querySelector(s);

    // At the moment: live date and time.
    const dateEl = q('[data-ik-date]');
    const timeEl = q('[data-ik-time]');
    const tick = () => {
      const d = new Date();
      if (dateEl) dateEl.textContent = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      if (timeEl) timeEl.textContent = d.toTimeString().slice(0, 5);
    };
    tick();
    setInterval(tick, 30000);

    // Calendar: current month, one day crossed out, click to circle.
    const cal = q('[data-ik-cal]');
    const title = q('[data-ik-cal-title]');
    if (cal) {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth();
      if (title) title.textContent = `${MONTHS[m]} ${y}`;
      const first = new Date(y, m, 1).getDay();
      const days = new Date(y, m + 1, 0).getDate();
      const missing = Math.min(13, days);
      let html = '<thead><tr>' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<th scope="col">${d}</th>`).join('') + '</tr></thead><tbody><tr>';
      for (let i = 0; i < first; i += 1) html += '<td></td>';
      for (let d = 1; d <= days; d += 1) {
        if ((first + d - 1) % 7 === 0 && d > 1) html += '</tr><tr>';
        const cls = d === missing ? ' class="ik-lavender-webmistress-stacked-home__missing"' : '';
        const label = d === missing ? ` aria-label="${d}, missed update"` : '';
        html += `<td><button type="button"${cls}${label} aria-pressed="${d === now.getDate()}">${d}</button></td>`;
      }
      html += '</tr></tbody>';
      cal.innerHTML = html;
      cal.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b || b.classList.contains('ik-lavender-webmistress-stacked-home__missing')) return;
        cal.querySelectorAll('button[aria-pressed="true"]').forEach((o) => o.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
      });
    }

    // Past layouts: swap the token set.
    const label = q('[data-ik-version]');
    const skins = [...root.querySelectorAll('[data-ik-skin]')];
    skins.forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.ikSkin;
      root.dataset.ikLayout = v;
      skins.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      if (label) label.textContent = NAMES[v];
    }));

    // Chatbox: stored only in this browser.
    const list = q('[data-ik-messages]');
    const form = q('[data-ik-form]');
    let msgs = SEED.slice();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved)) msgs = saved;
    } catch (err) { /* keep seed */ }
    const draw = () => {
      if (!list) return;
      list.textContent = '';
      msgs.forEach(([who, text]) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = `${who}: `;
        li.append(b, document.createTextNode(text));
        list.appendChild(li);
      });
      list.scrollTop = list.scrollHeight;
    };
    draw();
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const who = form.elements.who.value.trim();
        const text = form.elements.msg.value.trim();
        if (!who || !text) return;
        msgs.push([who, text]);
        msgs = msgs.slice(-30);
        try { localStorage.setItem(KEY, JSON.stringify(msgs)); } catch (err) { /* private mode */ }
        form.elements.msg.value = '';
        draw();
      });
    }
  });
})();
