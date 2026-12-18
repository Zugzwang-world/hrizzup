(() => {
  'use strict';
  const KEY = 'ik:hotel-lobby-chatbox';
  const GUESTS = [
    ['Room 212', 'Does anyone know if the vending machine on 4 takes coins or just hopes?'],
    ['Night Desk', 'Reminder: the rooftop bath closes at midnight. Towels are not optional.'],
    ['Room 508', 'The view from here is a very large, very calm car park. 10/10.'],
    ['Room 118', 'I left a umbrella in the lift. It is blue. It is sorry.'],
    ['Room 401', 'Breakfast was a boiled egg and a tiny fish. Perfect.'],
    ['Night Desk', 'Lost item found: one glove, left hand, pleased about it.']
  ];
  const SEED = [
    ['Room 307', 'Good evening, lobby. The lift hums a little tune between floors 2 and 3.'],
    ['Room 615', 'It is the same tune every time. I have started humming back.'],
    ['Night Desk', 'Kettles are in the cupboard by the koi tank. Please do not feed the koi crisps.'],
    ['Room 220', 'Who keeps leaving tiny paper cranes on the stairs? I love them. Please continue.'],
    ['Room 409', 'Rain on the window, slippers on, tea on. Best night of the trip so far.']
  ];
  const WELCOME = 'Welcome to the lobby. Ring the bell to say something. Rooms answer when they feel like it.';

  document.querySelectorAll('.ik-hotel-lobby-chatbox').forEach((root) => {
    const log = root.querySelector('.ik-hotel-lobby-chatbox__log');
    const form = root.querySelector('.ik-hotel-lobby-chatbox__form');
    const nameIn = root.querySelector('.ik-hotel-lobby-chatbox__name');
    const textIn = root.querySelector('.ik-hotel-lobby-chatbox__text');
    if (!log || !form) return;
    const delay = Math.max(1500, parseInt(root.dataset.ikDelay, 10) || 4500);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let history = [];
    let bot = 0;
    let timer = 0;

    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(s)) history = s.slice(-30);
    } catch (err) { history = []; }

    const add = (who, text, kind, remember) => {
      const li = document.createElement('li');
      li.className = 'ik-hotel-lobby-chatbox__msg' + (kind ? ' ik-hotel-lobby-chatbox__msg--' + kind : '');
      if (kind !== 'desk') {
        const w = document.createElement('span');
        w.className = 'ik-hotel-lobby-chatbox__who';
        w.textContent = who;
        li.appendChild(w);
      }
      li.appendChild(document.createTextNode(text));
      log.appendChild(li);
      log.scrollTop = log.scrollHeight;
      if (remember) {
        history.push([who, text, kind || '']);
        history = history.slice(-30);
        try { localStorage.setItem(KEY, JSON.stringify(history)); } catch (err) { /* ignore */ }
      }
    };

    add('', WELCOME, 'desk', false);
    SEED.forEach((g) => add(g[0], g[1], '', false));
    history.forEach((h) => add(h[0], h[1], h[2], false));

    const guestSpeaks = () => {
      const g = GUESTS[bot % GUESTS.length];
      bot += 1;
      add(g[0], g[1], '', true);
    };
    const schedule = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      timer = setTimeout(() => { guestSpeaks(); schedule(); }, (delay + (bot % 3) * 1500) * (reduce ? 2 : 1));
    };
    document.addEventListener('visibilitychange', schedule);
    if (!history.length) {
      guestSpeaks();
    }
    schedule();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = textIn.value.trim();
      if (!text) { textIn.focus(); return; }
      add(nameIn.value.trim() || 'Guest', text, 'me', true);
      textIn.value = '';
      textIn.focus();
      clearTimeout(timer);
      setTimeout(() => add('Front Desk', 'Thank you. Your message has been placed on the good tray.', '', true), 900);
      schedule();
    });
  });
})();
