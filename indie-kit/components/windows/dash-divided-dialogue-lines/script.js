(() => {
  'use strict';

  // Script: nodes are lines. 'go' jumps to a node index, 'choices' offers replies.
  const NODES = [
    { who: 'Keeper', text: 'Oh. A visitor. The lamp has not had one of those in years.' },
    { who: 'Keeper', text: 'Sit, sit. Mind the cat. She is also a visitor, technically.' },
    { who: 'Keeper', text: 'Well? Ask me something. I have all evening and the tide has nowhere to be.',
      choices: [['Ask about the lamp', 3], ['Ask about the cat', 6]] },
    { who: 'You', text: 'Tell me about the lamp.', you: true },
    { who: 'Keeper', text: 'It turns once every nine seconds. I have counted. Twice.' },
    { who: 'Keeper', text: 'It does not guide ships any more. Mostly it guides me to bed.', go: 9 },
    { who: 'You', text: 'And the cat?', you: true },
    { who: 'Keeper', text: 'Marmalade Lantern the Third. The first two were also cats.' },
    { who: 'Keeper', text: 'She is not allowed on the map table. She is always on the map table.', go: 9 },
    { who: 'Keeper', text: 'Come back when the tide is out. I will have the kettle ready.' },
    { end: true },
  ];

  document.querySelectorAll('.ik-dash-divided-dialogue-lines').forEach((root) => {
    const log = root.querySelector('[data-ik-log]');
    const actions = root.querySelector('[data-ik-actions]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed = reduce ? 0 : (parseInt(getComputedStyle(root).getPropertyValue('--ik-type-speed'), 10) || 22);
    let index = 0;
    let typing = null;
    let current = null;

    const el = (tag, cls, text) => {
      const e = document.createElement(tag);
      e.className = 'ik-dash-divided-dialogue-lines__' + cls;
      if (text) e.textContent = text;
      return e;
    };
    const setActions = (nodes) => { actions.textContent = ''; nodes.forEach((n) => actions.appendChild(n)); };
    const nextBtn = (label, handler) => {
      const b = el('button', 'next');
      b.type = 'button';
      const s = document.createElement('span');
      s.textContent = '\u25BC';
      b.append(label + ' ', s);
      b.addEventListener('click', handler);
      return b;
    };

    const finish = () => {
      if (!typing) return;
      window.clearInterval(typing.timer);
      current.textContent = typing.text;
      typing = null;
      log.scrollTop = log.scrollHeight;
    };

    const say = (node) => {
      log.querySelectorAll('.ik-dash-divided-dialogue-lines__line').forEach((l) => l.classList.add('ik-dash-divided-dialogue-lines__line--old'));
      const line = el('p', 'line' + (node.you ? ' ik-dash-divided-dialogue-lines__line--you' : ''));
      line.className = 'ik-dash-divided-dialogue-lines__line' + (node.you ? ' ik-dash-divided-dialogue-lines__line--you' : '');
      const rule = el('span', 'rule');
      rule.setAttribute('aria-hidden', 'true');
      const who = el('span', 'who', node.who + ':');
      current = el('span', 'text');
      line.append(rule, who, current);
      log.appendChild(line);
      if (!speed || node.instant) {
        current.textContent = node.text;
      } else {
        let n = 0;
        typing = { text: node.text, timer: window.setInterval(() => {
          n += 1;
          current.textContent = node.text.slice(0, n);
          log.scrollTop = log.scrollHeight;
          if (n >= node.text.length) { window.clearInterval(typing.timer); typing = null; }
        }, speed) };
      }
      log.scrollTop = log.scrollHeight;
    };

    const step = () => {
      if (typing) { finish(); return; }
      const node = NODES[index];
      if (node.end) {
        setActions([nextBtn('talk again', () => { log.textContent = ''; index = 0; step(); })]);
        const line = el('p', 'line');
        line.appendChild(el('span', 'rule'));
        line.appendChild(el('span', 'text', '(the conversation ends here)'));
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
        return;
      }
      say(node);
      if (node.choices) {
        setActions(node.choices.map(([label, to]) => {
          const b = el('button', 'choice', '\u25B6 ' + label);
          b.type = 'button';
          b.addEventListener('click', () => { finish(); index = to; step(); });
          return b;
        }));
        const first = actions.querySelector('button');
        if (first) first.focus();
      } else {
        index = node.go !== undefined ? node.go : index + 1;
        const btn = nextBtn('next', step);
        setActions([btn]);
        btn.focus();
      }
    };

    // Open mid-scene: the first two lines are already said, so the panel is never empty at rest.
    const instant = (node) => { say(Object.assign({ instant: true }, node)); };
    instant(NODES[0]); index = 1;
    instant(NODES[1]); index = 2;
    step();
  });
})();
