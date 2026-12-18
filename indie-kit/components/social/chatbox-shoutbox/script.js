(() => {
  'use strict';
  const KEY = 'ik:chatbox-shoutbox';
  const P = 'ik-chatbox-shoutbox';
  const BOT = [
    'squawk! that was a good one.',
    'noted. filed under "weather".',
    'i am a bot made of three if-statements.',
    'the comets send their regards.',
    'have you tried turning the webring off and on again?',
    '*pecks keyboard approvingly*'
  ];

  document.querySelectorAll('.' + P).forEach((root) => {
    const log = root.querySelector('.' + P + '__log');
    const form = root.querySelector('.' + P + '__form');
    const nickIn = root.querySelector('.' + P + '__nickinput');
    const msgIn = root.querySelector('.' + P + '__msg');
    if (!log || !form || !nickIn || !msgIn) return;
    const max = parseInt(root.dataset.ikMax, 10) || 30;

    const stamp = () => {
      const d = new Date();
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    };
    // The same name always gets the same colour.
    const colour = (name) => {
      let h = 0;
      for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 4;
      return h + 1;
    };
    const add = (nick, text, time) => {
      const li = document.createElement('li');
      li.className = P + '__line';
      const t = document.createElement('span');
      t.className = P + '__time';
      t.textContent = time || stamp();
      const n = document.createElement('b');
      n.className = P + '__nick';
      n.dataset.n = String(colour(nick));
      n.textContent = '<' + nick + '>';
      li.appendChild(t);
      li.appendChild(document.createTextNode(' '));
      li.appendChild(n);
      li.appendChild(document.createTextNode(' ' + text));
      log.appendChild(li);
      while (log.children.length > max) log.removeChild(log.firstChild);
      log.scrollTop = log.scrollHeight;
      return li;
    };

    let saved = { nick: 'guest', lines: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && Array.isArray(raw.lines)) saved = raw;
    } catch (err) { /* ignore */ }
    if (saved.nick) nickIn.value = String(saved.nick).slice(0, 12);
    saved.lines.forEach((l) => add(l.nick, l.text, l.time));
    log.scrollTop = log.scrollHeight;

    const persist = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ nick: nickIn.value, lines: saved.lines.slice(-max) })); } catch (err) { /* storage off */ }
    };

    // Smiley buttons drop their face into the message at the caret.
    root.querySelectorAll('.' + P + '__smiley').forEach((b) => {
      b.addEventListener('click', () => {
        const face = b.dataset.ikInsert || '';
        const at = msgIn.selectionStart == null ? msgIn.value.length : msgIn.selectionStart;
        const before = msgIn.value.slice(0, at);
        const pad = before && !before.endsWith(' ') ? ' ' : '';
        const next = (before + pad + face + ' ' + msgIn.value.slice(at)).slice(0, msgIn.maxLength > 0 ? msgIn.maxLength : 100);
        msgIn.value = next;
        msgIn.focus();
        const caret = Math.min(next.length, before.length + pad.length + face.length + 1);
        msgIn.setSelectionRange(caret, caret);
      });
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nick = (nickIn.value.trim() || 'guest').replace(/[<>\s]/g, '').slice(0, 12) || 'guest';
      const text = msgIn.value.trim();
      if (!text) return;
      nickIn.value = nick;
      const time = stamp();
      add(nick, text, time);
      saved.lines.push({ nick, text, time });
      msgIn.value = '';
      msgIn.focus();
      // The resident bot answers now and then.
      if (Math.random() < 0.5) {
        setTimeout(() => {
          const reply = BOT[Math.floor(Math.random() * BOT.length)];
          add('gullbot', reply);
          saved.lines.push({ nick: 'gullbot', text: reply, time: stamp() });
          persist();
        }, 900);
      }
      persist();
    });
  });
})();
