(() => {
  'use strict';
  const KEY = 'ik:chatbox-tracker-blocked-note';
  const SEED = [
    ['21:02', 'moth_lamp', 'is the porch light on? i can see it from the lane'],
    ['21:04', 'pim', 'new banner is so good, stealing the colours (kidding)'],
    ['21:09', 'moth_lamp', 'pim you said that about the last banner too'],
    ['21:11', 'pim', 'and i meant it both times'],
    ['22:30', 'wrenfeather', 'tried to say hi yesterday and the box was blank. turned my shield off for this page and now it works!'],
    ['22:31', 'wrenfeather', 'anyway hello. nice porch. where do i wipe my feet'],
    ['23:47', 'quill', 'the tea emoji button doesn\'t exist and i miss it every time'],
    ['02:58', 'hollyhock', 'anyone else up at 3am refreshing this page'],
    ['03:01', 'moth_lamp', 'always. the light stays on'],
  ];

  document.querySelectorAll('.ik-chatbox-tracker-blocked-note').forEach((root) => {
    const log = root.querySelector('.ik-chatbox-tracker-blocked-note__log');
    const sorry = root.querySelector('.ik-chatbox-tracker-blocked-note__sorry');
    const form = root.querySelector('.ik-chatbox-tracker-blocked-note__form');
    const toggle = root.querySelector('.ik-chatbox-tracker-blocked-note__toggle');
    if (!log || !form) return;
    const max = Math.max(5, parseInt(root.dataset.ikMax, 10) || 40);

    let messages = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved)) messages = saved.slice(-max);
    } catch (err) { messages = []; }
    if (!messages.length) messages = SEED.map(([t, who, text]) => ({ who, text, t, me: false }));

    const draw = () => {
      log.textContent = '';
      messages.forEach((m) => {
        const li = document.createElement('li');
        li.className = 'ik-chatbox-tracker-blocked-note__msg' + (m.me ? ' ik-chatbox-tracker-blocked-note__msg--me' : '');
        const time = document.createElement('span');
        time.className = 'ik-chatbox-tracker-blocked-note__time';
        time.textContent = m.t;
        const who = document.createElement('span');
        who.className = 'ik-chatbox-tracker-blocked-note__who';
        who.textContent = m.who + ':';
        li.append(time, who, document.createTextNode(m.text));
        log.appendChild(li);
      });
      log.scrollTop = log.scrollHeight;
    };
    draw();

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = form.elements.name.value.trim() || 'anon';
      const text = form.elements.text.value.trim();
      if (!text) return;
      const d = new Date();
      const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      messages.push({ who: name, text, t, me: true });
      messages = messages.slice(-max);
      try { localStorage.setItem(KEY, JSON.stringify(messages)); } catch (err) { /* private mode */ }
      form.elements.text.value = '';
      draw();
      form.elements.text.focus();
    });

    if (toggle && sorry) {
      toggle.addEventListener('click', () => {
        const on = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', String(on));
        toggle.textContent = on ? 'turn the shield off again' : 'pretend my shield is on';
        sorry.hidden = !on;
        root.classList.toggle('ik-chatbox-tracker-blocked-note--blocked', on);
      });
    }
  });
})();
