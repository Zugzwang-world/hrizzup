(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-terminal-fullscreen').forEach((root) => {
    const screen = root.querySelector('.ik-terminal-fullscreen__screen');
    const form = root.querySelector('.ik-terminal-fullscreen__form');
    const input = root.querySelector('.ik-terminal-fullscreen__input');
    const prompt = root.querySelector('.ik-terminal-fullscreen__ps1');
    if (!screen || !form || !input) return;
    let typing = 0;

    const templates = {};
    root.querySelectorAll('template[data-ik-cmd]').forEach((t) => { templates[t.dataset.ikCmd] = t; });

    const print = (cmd) => {
      const echo = document.createElement('p');
      echo.className = 'ik-terminal-fullscreen__line';
      const ps = document.createElement('span');
      ps.className = 'ik-terminal-fullscreen__ps1';
      ps.textContent = prompt ? prompt.textContent : '$';
      echo.append(ps, ` ${cmd}`);
      screen.appendChild(echo);
      const key = cmd.trim().toLowerCase().split(/\s+/)[0];
      if (key === 'clear') {
        screen.querySelectorAll('p, pre').forEach((el) => el.remove());
        return;
      }
      if (key === 'date') {
        const p = document.createElement('p');
        p.textContent = new Date().toDateString();
        screen.appendChild(p);
      } else if (key && templates[key]) {
        screen.appendChild(templates[key].content.cloneNode(true));
      } else if (key) {
        const p = document.createElement('p');
        p.textContent = `command not found: ${cmd.trim()}. try "help".`;
        screen.appendChild(p);
      }
      screen.scrollTop = screen.scrollHeight;
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value;
      input.value = '';
      print(value);
    });

    root.querySelectorAll('[data-ik-run]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.dataset.ikRun;
        window.clearInterval(typing);
        if (reduce.matches) { print(cmd); return; }
        input.value = '';
        let i = 0;
        typing = window.setInterval(() => {
          i += 1;
          input.value = cmd.slice(0, i);
          if (i >= cmd.length) {
            window.clearInterval(typing);
            window.setTimeout(() => { input.value = ''; print(cmd); }, 160);
          }
        }, 55);
      });
    });
  });
})();
