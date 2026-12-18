(() => {
  'use strict';
  const KEY = 'ik:streamer-status-chat-wip-blocks:mood';
  document.querySelectorAll('.ik-streamer-status-chat-wip-blocks').forEach((root) => {
    const list = root.querySelector('.ik-streamer-status-chat-wip-blocks__messages');
    const form = root.querySelector('.ik-streamer-status-chat-wip-blocks__form');
    const input = root.querySelector('.ik-streamer-status-chat-wip-blocks__input');
    if (form && list && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        const li = document.createElement('li');
        const name = document.createElement('b');
        name.className = 'ik-streamer-status-chat-wip-blocks__u4';
        name.textContent = 'you';
        li.append(name, document.createTextNode(text));
        list.appendChild(li);
        while (list.children.length > 30) list.removeChild(list.firstChild);
        list.scrollTop = list.scrollHeight;
        input.value = '';
      });
    }

    const feeling = root.querySelector('.ik-streamer-status-chat-wip-blocks__feeling');
    const moods = root.querySelectorAll('.ik-streamer-status-chat-wip-blocks__mood button');
    const setMood = (m, save) => {
      moods.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === m)));
      if (feeling) feeling.textContent = m;
      if (save) { try { localStorage.setItem(KEY, m); } catch (err) { /* ignore */ } }
    };
    moods.forEach((b) => b.addEventListener('click', () => setMood(b.dataset.mood, true)));
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setMood(saved, false);
    } catch (err) { /* ignore */ }

    const copy = root.querySelector('.ik-streamer-status-chat-wip-blocks__copy');
    const code = root.querySelector('.ik-streamer-status-chat-wip-blocks__code');
    const done = root.querySelector('.ik-streamer-status-chat-wip-blocks__copied');
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        const say = (ok) => { if (done) done.textContent = ok ? 'copied!' : 'selected - press ctrl+c'; };
        const fallback = () => { let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; } say(ok); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => say(true), fallback);
        } else { fallback(); }
      });
    }
  });
})();
