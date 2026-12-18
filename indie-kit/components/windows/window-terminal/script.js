(() => {
  'use strict';

  const FILES = {
    'readme.txt': 'welcome to my corner of the net.\nnothing here is useful. everything here is true.\ntry: help, ls, cat links.txt, fortune, theme',
    'links.txt': 'friends/ moth-lamp.example (this very machine)\nfriends/ the-tea-cupboard\nfriends/ slow-radio-club\n(all links are imaginary. like most links.)',
    'todo.txt': '[x] water the plant\n[x] back up the backups\n[ ] learn to say no to new hobbies\n[ ] reply to Jo',
  };
  const FORTUNES = [
    'a small script saves an hour. an hour saves a week. a week saves nothing. write the script anyway.',
    'the best bug is the one that makes a cat noise.',
    'you will soon find a tab you forgot you opened. it is fine.',
    'today is a good day to rename a folder.',
  ];

  document.querySelectorAll('.ik-window-terminal').forEach((root) => {
    const out = root.querySelector('.ik-window-terminal__out');
    const form = root.querySelector('.ik-window-terminal__form');
    const input = root.querySelector('.ik-window-terminal__input');
    const screen = root.querySelector('.ik-window-terminal__screen');
    const prompt = root.querySelector('.ik-window-terminal__prompt');
    if (!out || !form || !input || !screen) return;

    const user = root.dataset.ikUser || 'guest';
    const host = root.dataset.ikHost || 'localhost';
    const ps1 = `${user}@${host}:~$`;
    if (prompt) prompt.textContent = ps1;
    const history = [];
    let cursor = 0;
    let fortuneAt = 0;

    const print = (text, kind) => {
      const p = document.createElement('p');
      p.className = 'ik-window-terminal__line' + (kind ? ` ik-window-terminal__line--${kind}` : '');
      p.textContent = text;
      out.appendChild(p);
    };
    const scroll = () => { screen.scrollTop = screen.scrollHeight; };

    const commands = {
      help: () => 'commands: help  ls  cat <file>  echo <text>  date  whoami  fortune  theme  clear',
      ls: () => Object.keys(FILES).join('   '),
      whoami: () => `${user}, a pleasant stranger`,
      date: () => new Date().toString(),
      echo: (args) => args.join(' '),
      fortune: () => FORTUNES[fortuneAt++ % FORTUNES.length],
      theme: () => {
        const on = root.classList.toggle('ik-window-terminal--green');
        return `phosphor set to ${on ? 'green' : 'amber'}.`;
      },
      cat: (args) => {
        if (!args[0]) return 'cat: which file? try ls';
        return FILES[args[0]] || `cat: ${args[0]}: no such file`;
      },
      clear: () => { out.textContent = ''; return null; },
    };

    const run = (line) => {
      print(`${ps1} ${line}`, 'cmd');
      const parts = line.trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return;
      const fn = Object.prototype.hasOwnProperty.call(commands, parts[0]) ? commands[parts[0]] : null;
      const result = fn ? fn(parts.slice(1)) : `${parts[0]}: command not found. (try help)`;
      if (result) print(result);
    };

    const ART = [
      String.raw`   .-.     .-.`,
      String.raw`  (   '. .'   )     m o t h - l a m p`,
      String.raw`   '-._ Y _.-'      ~~~~~~~~~~~~~~~~~`,
      String.raw`   .-'  |  '-.      a tiny shell for a tiny site`,
      String.raw`  (___.' '.___)     (the moth is friendly)`,
    ].join('\n');
    print(ART, 'art');
    print(`${host} terminal v0.9  -  best viewed in a dark room, with tea`, 'dim');
    print('last login: a rainy tuesday, from the kitchen table\n', 'dim');
    run('cat readme.txt');
    run('ls');
    print(' ');

    root.querySelectorAll('[data-ik-cmd]').forEach((key) => {
      key.addEventListener('click', () => {
        const line = key.dataset.ikCmd;
        history.push(line);
        cursor = history.length;
        run(line);
        scroll();
      });
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const line = input.value;
      if (line.trim()) { history.push(line); cursor = history.length; }
      run(line);
      input.value = '';
      scroll();
    });

    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowUp' && history.length) {
        ev.preventDefault();
        cursor = Math.max(0, cursor - 1);
        input.value = history[cursor];
      } else if (ev.key === 'ArrowDown' && history.length) {
        ev.preventDefault();
        cursor = Math.min(history.length, cursor + 1);
        input.value = history[cursor] || '';
      } else if (ev.key === 'Tab') {
        const word = input.value.trim();
        if (!word || word.includes(' ')) return;
        const hit = Object.keys(commands).filter((c) => c.startsWith(word));
        if (hit.length === 1) { ev.preventDefault(); input.value = hit[0]; }
      } else if (ev.key === 'l' && ev.ctrlKey) {
        ev.preventDefault();
        out.textContent = '';
      }
    });

    screen.addEventListener('click', () => {
      if (!window.getSelection || window.getSelection().toString() === '') input.focus();
    });
  });
})();
