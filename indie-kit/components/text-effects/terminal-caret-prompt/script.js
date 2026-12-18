(() => {
  'use strict';

  const FILES = ['note.txt', 'recipes/', 'old-photos/', 'modem.log'];
  const NOTE = 'Dear next visitor: the stairs creak on the fourth step, the tea is in the blue tin, and the cat is not for sale.';

  document.querySelectorAll('.ik-terminal-caret-prompt').forEach((root) => {
    const screen = root.querySelector('.ik-terminal-caret-prompt__screen');
    const log = root.querySelector('.ik-terminal-caret-prompt__log');
    const form = root.querySelector('.ik-terminal-caret-prompt__form');
    const input = root.querySelector('.ik-terminal-caret-prompt__input');
    const before = root.querySelector('.ik-terminal-caret-prompt__before');
    const caret = root.querySelector('.ik-terminal-caret-prompt__caret');
    const after = root.querySelector('.ik-terminal-caret-prompt__after');
    if (!screen || !input || !log) return;
    const prompt = root.dataset.ikPrompt || '$';
    const history = [];
    let hIndex = 0;

    // Mirror the hidden input: text before the caret, the character under it, text after.
    const draw = () => {
      const v = input.value;
      const pos = Math.min(input.selectionStart == null ? v.length : input.selectionStart, v.length);
      before.textContent = v.slice(0, pos);
      caret.textContent = pos < v.length ? v[pos] : '\u00a0';
      after.textContent = v.slice(pos + 1);
    };
    const say = (text, cls) => {
      const p = document.createElement('p');
      p.className = cls || 'ik-terminal-caret-prompt__out';
      p.textContent = text;
      log.appendChild(p);
      log.scrollTop = log.scrollHeight;
    };
    const run = (cmd) => {
      const [name, ...rest] = cmd.trim().toLowerCase().split(/\s+/);
      switch (name) {
        case '': break;
        case 'help': say('help  about  ls  date  cat <file>  echo <text>  clear'); break;
        case 'about': say('ATTIC-OS 3.1. Built from spare parts, one rainy week. Runs on 64 kilobytes and optimism.'); break;
        case 'ls': say(FILES.join('   ')); break;
        case 'date': say(new Date().toDateString() + ', give or take a decade.'); break;
        case 'cat':
          if (rest[0] === 'note.txt') say(NOTE);
          else if (rest[0] === 'modem.log') say('CONNECT 2400... screeeeech... NO CARRIER');
          else say(rest[0] ? `cat: ${rest[0]}: that is not a thing here` : 'cat: which file?');
          break;
        case 'echo': say(rest.join(' ')); break;
        case 'clear': log.textContent = ''; break;
        default: say(`${name}: command not found (the machine tried its best)`);
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const cmd = input.value;
      say(`${prompt} ${cmd}`, 'ik-terminal-caret-prompt__echo');
      if (cmd.trim()) { history.push(cmd); hIndex = history.length; }
      run(cmd);
      input.value = '';
      draw();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && history.length) {
        e.preventDefault();
        hIndex = Math.max(0, hIndex - 1);
        input.value = history[hIndex];
        input.setSelectionRange(input.value.length, input.value.length);
        draw();
      } else if (e.key === 'ArrowDown' && history.length) {
        e.preventDefault();
        hIndex = Math.min(history.length, hIndex + 1);
        input.value = history[hIndex] || '';
        draw();
      }
    });
    ['input', 'keyup', 'click', 'select', 'selectionchange'].forEach((ev) => input.addEventListener(ev, draw));
    document.addEventListener('selectionchange', () => { if (document.activeElement === input) draw(); });
    input.addEventListener('focus', () => { screen.classList.add('ik-terminal-caret-prompt--focus'); draw(); });
    input.addEventListener('blur', () => screen.classList.remove('ik-terminal-caret-prompt--focus'));
    screen.addEventListener('pointerdown', (e) => {
      if (e.target !== input) { e.preventDefault(); input.focus(); }
    });
    draw();
  });
})();
