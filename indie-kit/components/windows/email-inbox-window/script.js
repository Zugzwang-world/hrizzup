(() => {
  'use strict';
  const KEY = 'ik:email-inbox-window';

  // Starting mail, all invented. A real site would render its own updates or guest messages here.
  const SEED = [
    { id: 1, folder: 'inbox', from: 'The Kettle Club', subject: 'Meeting moved to Thursday', date: '12 Nov', unread: true, body: ['Hello Tilda,', 'This week the Kettle Club meets on Thursday instead, because the church hall has a jumble sale. Bring one mug and one opinion about biscuits.', 'Yours in steam, Bernard'] },
    { id: 2, folder: 'inbox', from: 'Site update #31', subject: 'New: the pressed-flowers page is live', date: '10 Nov', unread: true, body: ['Fresh on the website: 14 pressed flowers, each with a small story about where I found it.', 'Also fixed: the guestbook no longer eats apostrophes. Sorry to everyone who has been "dont-ing" for months.'] },
    { id: 3, folder: 'inbox', from: 'pip_and_the_pigeons', subject: 'your webring button is crooked (lovingly)', date: '8 Nov', unread: false, body: ['Hiya! Just flagging that your ring button leans 2 degrees left on my site. I think it is the border. I kind of like it though?', 'Anyway. Love the new header. - Pip'] },
    { id: 4, folder: 'inbox', from: 'Grandpa Alder', subject: 'RE: how do I send a photograph', date: '2 Nov', unread: false, body: ['Dear Tilda, I pressed the paperclip like you said and now there are four photographs of my thumb. Is this correct?', 'Love, Grandpa'] },
    { id: 5, folder: 'inbox', from: 'Marmalade Parade fan mail', subject: 'You won the lyrics quiz!', date: '29 Oct', unread: false, body: ['Congratulations! You got all 9 questions right, including the trick one about the second verse.', 'Your prize is a virtual sticker and eternal bragging rights.'] },
    { id: 6, folder: 'sent', from: 'To: Pip', subject: 'ring button fix coming!', date: '9 Nov', unread: false, body: ['Thanks Pip, I will straighten it this weekend. Or leave it. Undecided.'] }
  ];

  document.querySelectorAll('.ik-email-inbox-window').forEach((root) => {
    const q = (s) => root.querySelector('.ik-email-inbox-window__' + s);
    const foldersEl = q('folders');
    const listEl = q('list');
    const msgEl = q('message');
    const compose = q('compose');
    const countEl = q('count');
    const btn = (a) => root.querySelector('[data-ik-act="' + a + '"]');
    if (!foldersEl || !listEl || !msgEl) return;

    const owner = root.dataset.ikOwner || 'me';
    let mail = SEED.map((m) => Object.assign({}, m));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved)) mail = saved;
    } catch (err) { /* storage unavailable: use the starting mail */ }
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(mail)); } catch (err) { /* ignore */ } };

    const FOLDERS = [['inbox', 'Inbox'], ['sent', 'Sent'], ['trash', 'Trash']];
    let folder = 'inbox';
    let openId = null;
    const mk = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = 'ik-email-inbox-window__' + cls;
      if (text !== undefined) el.textContent = text;
      return el;
    };
    const inFolder = (f) => mail.filter((m) => (m.trashed ? 'trash' : m.folder) === f);

    const drawFolders = () => {
      foldersEl.textContent = '';
      FOLDERS.forEach(([id, label]) => {
        const b = mk('button', 'folder');
        b.type = 'button';
        b.appendChild(document.createTextNode(label));
        const n = inFolder(id).filter((m) => m.unread).length;
        if (n) b.appendChild(mk('span', 'badge', String(n)));
        if (id === folder) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => { folder = id; openId = null; hideCompose(); draw(); });
        foldersEl.appendChild(b);
      });
    };
    const drawList = () => {
      listEl.textContent = '';
      const items = inFolder(folder);
      if (!items.length) listEl.appendChild(mk('p', 'empty', 'Nothing in here. Dust bunnies only.'));
      items.forEach((m) => {
        const r = mk('button', 'row' + (m.unread ? ' ik-email-inbox-window__row--unread' : ''));
        r.type = 'button';
        r.setAttribute('role', 'option');
        r.setAttribute('aria-selected', String(m.id === openId));
        r.appendChild(mk('span', 'pip'));
        r.appendChild(mk('span', 'from', m.from));
        r.appendChild(mk('span', 'date', m.date));
        r.appendChild(mk('span', 'subject', m.subject));
        r.addEventListener('click', () => { openId = m.id; m.unread = false; persist(); hideCompose(); draw(); });
        listEl.appendChild(r);
      });
    };
    const drawMessage = () => {
      msgEl.textContent = '';
      const m = mail.find((x) => x.id === openId);
      if (!m) { msgEl.appendChild(mk('p', 'empty', 'Pick a message to read it. Or write one to ' + owner + '.')); return; }
      msgEl.appendChild(mk('h2', '', m.subject));
      msgEl.appendChild(mk('p', 'meta', (m.folder === 'sent' ? m.from : 'From: ' + m.from + '   To: ' + owner) + '   Date: ' + m.date));
      const t = mk('div', 'text');
      m.body.forEach((line) => t.appendChild(mk('p', '', line)));
      msgEl.appendChild(t);
    };
    const drawButtons = () => {
      const m = mail.find((x) => x.id === openId);
      btn('toggle-read').disabled = !m;
      btn('toggle-read').textContent = m && m.unread ? 'Mark read' : 'Mark unread';
      btn('delete').disabled = !m;
      btn('delete').textContent = m && m.trashed ? 'Restore' : 'Delete';
    };
    const drawCount = () => {
      const all = inFolder(folder);
      countEl.textContent = all.length + ' messages, ' + all.filter((m) => m.unread).length + ' unread';
    };
    const draw = () => { drawFolders(); drawList(); drawMessage(); drawButtons(); drawCount(); };
    const hideCompose = () => { compose.hidden = true; msgEl.hidden = false; };

    btn('toggle-read').addEventListener('click', () => {
      const m = mail.find((x) => x.id === openId);
      if (m) { m.unread = !m.unread; persist(); draw(); }
    });
    btn('delete').addEventListener('click', () => {
      const m = mail.find((x) => x.id === openId);
      if (!m) return;
      m.trashed = !m.trashed;
      openId = null;
      persist(); draw();
    });
    btn('compose').addEventListener('click', () => {
      compose.hidden = false; msgEl.hidden = true;
      compose.querySelector('input').focus();
    });
    btn('cancel').addEventListener('click', () => { hideCompose(); draw(); });
    compose.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(compose);
      const d = new Date();
      const id = Date.now();
      mail.push({
        id, folder: 'sent', from: 'To: ' + owner + ' (from ' + String(f.get('name')).trim() + ')',
        subject: String(f.get('subject')).trim(), date: d.getDate() + ' ' + d.toLocaleString([], { month: 'short' }),
        unread: false, body: String(f.get('body')).split(/\n+/).filter(Boolean)
      });
      compose.reset();
      folder = 'sent'; openId = id;
      persist(); hideCompose(); draw();
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !compose.hidden) { hideCompose(); draw(); }
    });

    openId = 1;
    mail[0].unread = false;
    draw();
  });
})();
