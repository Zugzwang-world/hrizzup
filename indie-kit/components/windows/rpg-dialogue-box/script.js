(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-rpg-dialogue-box').forEach((root) => {
    const lines = [...root.querySelectorAll('.ik-rpg-dialogue-box__script > li')];
    const nameEl = root.querySelector('[data-ik-name]');
    const textEl = root.querySelector('[data-ik-text]');
    const srEl = root.querySelector('[data-ik-sr]');
    const choicesEl = root.querySelector('[data-ik-choices]');
    const nextBtn = root.querySelector('[data-ik-next]');
    const box = root.querySelector('.ik-rpg-dialogue-box__box');
    if (!lines.length || !textEl || !nextBtn) return;

    const speed = parseInt(root.dataset.ikSpeed, 10) || 26;
    let index = 0;
    let full = '';
    let shown = 0;
    let timer = 0;

    const talking = (on) => root.classList.toggle('ik-rpg-dialogue-box--talking', on && !reduce);
    const stopTyping = () => { clearInterval(timer); timer = 0; talking(false); };
    const typing = () => timer !== 0;

    const finishLine = () => {
      stopTyping();
      textEl.textContent = full;
      const line = lines[index];
      if (line.dataset.ikOptions) {
        nextBtn.hidden = true;
        choicesEl.hidden = false;
        choicesEl.innerHTML = '';
        line.dataset.ikOptions.split('|').forEach((opt) => {
          const [label, target] = opt.split(':');
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ik-rpg-dialogue-box__choice';
          b.textContent = label;
          b.addEventListener('click', () => show(parseInt(target, 10)));
          li.appendChild(b);
          choicesEl.appendChild(li);
        });
        choicesEl.querySelector('button').focus();
      } else {
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
      }
    };

    function show(i) {
      stopTyping();
      index = i;
      const line = lines[i];
      full = line.textContent.trim();
      shown = 0;
      if (nameEl) nameEl.textContent = line.dataset.ikWho || '';
      if (srEl) srEl.textContent = `${line.dataset.ikWho || ''}: ${full}`;
      choicesEl.hidden = true;
      nextBtn.hidden = true;
      textEl.textContent = '';
      if (reduce) { finishLine(); return; }
      talking(true);
      timer = setInterval(() => {
        shown += 1;
        textEl.textContent = full.slice(0, shown);
        if (shown >= full.length) finishLine();
      }, speed);
    }

    const advance = () => {
      if (typing()) { finishLine(); return; }
      const line = lines[index];
      if (line.dataset.ikOptions) return;
      if (line.dataset.ikGoto) show(parseInt(line.dataset.ikGoto, 10));
      else if (index + 1 < lines.length && !line.dataset.ikEnd) show(index + 1);
      else show(0);
    };

    nextBtn.addEventListener('click', advance);
    box.addEventListener('click', (e) => { if (!e.target.closest('button') && typing()) finishLine(); });
    root.addEventListener('keydown', (e) => {
      if (!choicesEl.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        const bs = [...choicesEl.querySelectorAll('button')];
        const i = bs.indexOf(document.activeElement);
        e.preventDefault();
        bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
      }
    });
    // The last line ends the talk; going on loops back to the greeting.
    lines[lines.length - 1].dataset.ikEnd = '1';
    document.addEventListener('visibilitychange', () => { if (document.hidden && typing()) finishLine(); });
    show(0);
  });
})();
