(() => {
  'use strict';
  const KEY = 'ik:status-mood-widget';
  const P = 'ik-status-mood-widget';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ago = (then) => {
    const s = Math.max(0, Math.round((Date.now() - then) / 1000));
    if (s < 45) return 'just now';
    const m = Math.round(s / 60);
    if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    const h = Math.round(m / 60);
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    const d = Math.round(h / 24);
    return d + (d === 1 ? ' day ago' : ' days ago');
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (n) => root.querySelector('.' + P + '__' + n);
    const emojiEl = q('emoji');
    const moodEl = q('mood');
    const textEl = q('text');
    const agoEl = q('ago');
    const clockEl = q('clock');
    const form = q('form');
    const input = q('input');
    const logEl = q('log');
    if (!emojiEl || !moodEl || !textEl || !form || !input) return;

    let state = { mood: moodEl.textContent, emoji: emojiEl.textContent, text: textEl.textContent, at: Date.now() - 3 * 3600 * 1000 };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw.text === 'string') state = raw;
    } catch (err) { /* ignore */ }

    // Earlier statuses: seeded from the markup, newest first, four at most.
    let log = logEl ? [...logEl.querySelectorAll('li')].map((li) => ({
      emoji: (li.querySelector('span') || {}).textContent || '',
      mood: (li.querySelector('b') || {}).textContent || '',
      text: li.textContent.replace(/^[^:]*:\s*/, ''),
    })) : [];
    if (Array.isArray(state.log)) log = state.log.slice(0, 4);
    const drawLog = () => {
      if (!logEl) return;
      logEl.textContent = '';
      log.forEach((item) => {
        const li = document.createElement('li');
        const e = document.createElement('span');
        e.setAttribute('aria-hidden', 'true');
        e.textContent = item.emoji;
        const b = document.createElement('b');
        b.textContent = item.mood;
        li.append(e, ' ', b, ': ' + item.text);
        logEl.appendChild(li);
      });
    };

    const render = (pop) => {
      emojiEl.textContent = state.emoji;
      moodEl.textContent = state.mood;
      textEl.textContent = state.text;
      if (agoEl) agoEl.textContent = ago(state.at);
      const radio = form.querySelector('input[value="' + state.mood + '"]');
      if (radio) radio.checked = true;
      if (pop && !calm.matches) {
        emojiEl.classList.remove(P + '__emoji--pop');
        void emojiEl.offsetWidth;
        emojiEl.classList.add(P + '__emoji--pop');
      }
    };
    const clock = () => {
      if (!clockEl) return;
      const d = new Date();
      clockEl.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      if (agoEl) agoEl.textContent = ago(state.at);
    };

    render(false);
    drawLog();
    clock();
    const timer = setInterval(() => { if (!document.hidden) clock(); }, 30000);
    window.addEventListener('pagehide', () => clearInterval(timer));

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = input.value.trim();
      const picked = form.querySelector('input[name="mood"]:checked');
      if (!text || !picked) return;
      log = [{ emoji: state.emoji, mood: state.mood, text: state.text }].concat(log).slice(0, 4);
      state = { mood: picked.value, emoji: picked.dataset.e || '', text: text.slice(0, 80), at: Date.now(), log };
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* storage off */ }
      render(true);
      drawLog();
      input.value = '';
    });
  });
})();
