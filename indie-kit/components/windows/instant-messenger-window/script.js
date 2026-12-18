(() => {
  'use strict';
  // Invented buddies with a few canned replies each. A real site could wire the form to a chat service.
  const BUDDIES = [
    { name: 'moth_in_the_attic', group: 'Buddies', state: 'online', says: ['omg hi!!', 'i am cataloguing my button collection rn', 'have u seen the new Marmalade Parade pics?', 'brb, the cat wants something'] },
    { name: 'quietpudding', group: 'Buddies', state: 'online', says: ['hello :)', 'i made a webring graphic. it is bad. i love it.', 'what music are u on lately', 'lol same'] },
    { name: 'glitterbyte99', group: 'Buddies', state: 'away', away: 'AWAY: gone to buy more glitter. back at 5.', says: ['(auto-reply) glitter emergency, back soon!'] },
    { name: 'DJ_Teacup', group: 'Buddies', state: 'online', says: ['yo yo!', 'new mix drops friday, 17 tracks, no skips', 'u should do a guestbook skin for it', 'ok gotta bounce, dinner!'] },
    { name: 'gran_online', group: 'Family', state: 'online', says: ['Hello dear. Is this the chat?', 'I have found the any key.', 'Did you eat today', 'Love you. Do not forget a jumper.'] },
    { name: 'cousin_wobble', group: 'Family', state: 'offline', says: [] }
  ];

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-instant-messenger-window').forEach((root) => {
    const q = (s) => root.querySelector('.ik-instant-messenger-window__' + s);
    const groupsEl = q('groups');
    const log = q('log');
    const typing = q('typing');
    const form = q('form');
    const input = q('input');
    const withEl = q('with');
    const sel = q('status');
    if (!groupsEl || !log || !form) return;
    const me = root.dataset.ikMe || 'me';
    const convos = {};
    const unread = {};
    let current = null;
    let typingTimer = 0;
    let replyTimer = 0;
    const mk = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = 'ik-instant-messenger-window__' + cls;
      if (text !== undefined) el.textContent = text;
      return el;
    };
    const time = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const add = (name, kind, who, text) => {
      (convos[name] = convos[name] || []).push({ kind, who, text, at: time() });
      if (name === current) drawLine(convos[name][convos[name].length - 1]);
    };
    const drawLine = (m) => {
      const p = mk('p', 'line ik-instant-messenger-window__line--' + m.kind);
      if (m.kind === 'note') p.textContent = m.text;
      else { p.appendChild(mk('b', '', m.who + ':')); p.appendChild(document.createTextNode(m.text)); p.title = m.at; }
      log.appendChild(p);
      log.scrollTop = log.scrollHeight;
    };

    const buttons = new Map();
    const refresh = () => {
      BUDDIES.forEach((b) => {
        const btn = buttons.get(b.name);
        btn.classList.toggle('ik-instant-messenger-window__buddy--on', b.name === current);
        const badge = btn.querySelector('.ik-instant-messenger-window__unread');
        badge.hidden = !unread[b.name];
        badge.textContent = unread[b.name] || '';
      });
    };
    const openChat = (b) => {
      current = b.name;
      unread[b.name] = 0;
      withEl.textContent = 'Instant Message with ' + b.name;
      log.textContent = '';
      typing.hidden = true;
      if (!convos[b.name]) {
        convos[b.name] = [];
        convos[b.name].push({ kind: 'note', text: b.state === 'offline' ? b.name + ' is offline. Messages will not be delivered.' : 'You are now chatting with ' + b.name + '.' });
        if (b.away) convos[b.name].push({ kind: 'note', text: b.away });
      }
      convos[b.name].forEach(drawLine);
      refresh();
      input.focus();
    };

    const groups = [...new Set(BUDDIES.map((b) => b.group))];
    groups.forEach((g) => {
      const wrap = mk('div', 'group');
      const head = mk('button', 'group-btn', g + ' (' + BUDDIES.filter((b) => b.group === g && b.state !== 'offline').length + '/' + BUDDIES.filter((b) => b.group === g).length + ')');
      head.type = 'button';
      head.setAttribute('aria-expanded', 'true');
      const list = mk('div', 'group-list');
      head.addEventListener('click', () => {
        const open = head.getAttribute('aria-expanded') === 'true';
        head.setAttribute('aria-expanded', String(!open));
        list.hidden = open;
      });
      BUDDIES.filter((b) => b.group === g).forEach((b) => {
        const btn = mk('button', 'buddy' + (b.state === 'offline' ? ' ik-instant-messenger-window__buddy--off' : ''));
        btn.type = 'button';
        btn.appendChild(mk('span', 'dot ik-instant-messenger-window__dot--' + b.state));
        btn.appendChild(mk('span', 'name', b.name));
        const badge = mk('span', 'unread', '');
        badge.hidden = true;
        btn.appendChild(badge);
        btn.addEventListener('click', () => openChat(b));
        buttons.set(b.name, btn);
        list.appendChild(btn);
      });
      wrap.appendChild(head); wrap.appendChild(list); groupsEl.appendChild(wrap);
    });

    const reply = (b) => {
      if (b.state === 'offline' || !b.says.length) return;
      clearTimeout(typingTimer); clearTimeout(replyTimer);
      typingTimer = setTimeout(() => {
        if (current === b.name) { typing.hidden = false; typing.textContent = b.name + ' is typing...'; }
      }, 500);
      replyTimer = setTimeout(() => {
        typing.hidden = true;
        const text = b.says[Math.floor(Math.random() * b.says.length)];
        add(b.name, 'you', b.name, text);
        if (current !== b.name) { unread[b.name] = (unread[b.name] || 0) + 1; refresh(); }
      }, reduced ? 900 : 1700 + Math.random() * 900);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      const b = BUDDIES.find((x) => x.name === current);
      if (!text || !b) { if (!b) { withEl.textContent = 'Pick a buddy first!'; } return; }
      input.value = '';
      add(b.name, 'me', me, text);
      if (b.state === 'offline') add(b.name, 'note', '', b.name + ' is offline and will not see this.');
      else reply(b);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    });
    sel.addEventListener('change', () => {
      if (current) add(current, 'note', '', 'You are now ' + sel.options[sel.selectedIndex].text.split(':')[0].toLowerCase() + '.');
    });

    // Start with a chat already open so the window is never empty.
    const first = BUDDIES[0];
    convos[first.name] = [{ kind: 'note', text: 'You are now chatting with ' + first.name + '.' }, { kind: 'you', who: first.name, text: 'hiii, did u finish the page??', at: '9:41 PM' }, { kind: 'me', who: me, text: 'almost!! just the guestbook left', at: '9:42 PM' }, { kind: 'you', who: first.name, text: 'ooh can i be the first signature', at: '9:42 PM' }, { kind: 'me', who: me, text: 'obviously. i saved you a blinking star', at: '9:43 PM' }, { kind: 'you', who: first.name, text: 'best. day. ever.', at: '9:43 PM' }];
    openChat(first);
    input.blur();
  });
})();
