(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-visual-novel-textbox').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const storyEl = q('.ik-visual-novel-textbox__story');
    const nameEl = q('[data-ik-name]');
    const textEl = q('[data-ik-text]');
    const srEl = q('[data-ik-sr]');
    const moreEl = q('[data-ik-more]');
    const choicesEl = q('[data-ik-choices]');
    const cover = q('[data-ik-advance]');
    const sprite = q('.ik-visual-novel-textbox__sprite');
    const logEl = q('[data-ik-log]');
    const logList = q('[data-ik-loglist]');
    const autoBtn = q('[data-ik-toggle-auto]');
    const logBtn = q('[data-ik-toggle-log]');
    if (!storyEl || !textEl || !cover) return;

    let story;
    try { story = JSON.parse(storyEl.textContent); } catch (err) { return; }
    const speed = parseInt(root.dataset.ikSpeed, 10) || 24;
    const autoDelay = parseInt(root.dataset.ikAuto, 10) || 2200;
    let node = null;
    let shown = 0;
    let timer = 0;
    let autoTimer = 0;
    let auto = false;
    let skipping = false;

    const typing = () => timer !== 0;
    const clearTimers = () => { clearInterval(timer); timer = 0; clearTimeout(autoTimer); };

    const finish = () => {
      clearInterval(timer); timer = 0;
      textEl.textContent = node.text;
      if (node.choices) {
        moreEl.hidden = true;
        choicesEl.hidden = false;
        choicesEl.innerHTML = '';
        node.choices.forEach(([label, target]) => {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ik-visual-novel-textbox__choice';
          b.textContent = label;
          b.addEventListener('click', () => go(target, label));
          li.appendChild(b);
          choicesEl.appendChild(li);
        });
        choicesEl.querySelector('button').focus();
      } else if (node.end) {
        moreEl.hidden = true;
      } else {
        moreEl.hidden = false;
        if (auto) autoTimer = setTimeout(advance, autoDelay);
      }
    };

    function go(id, chosen) {
      clearTimers();
      if (chosen && logList) {
        const c = document.createElement('li');
        c.textContent = `> ${chosen}`;
        logList.appendChild(c);
      }
      node = story.nodes[id];
      if (!node) return;
      if (logList) {
        const li = document.createElement('li');
        const who = document.createElement('b');
        who.textContent = node.who ? `${node.who}: ` : '';
        li.appendChild(who);
        li.appendChild(document.createTextNode(node.text));
        logList.appendChild(li);
        if (logEl) logEl.scrollTop = logEl.scrollHeight;
      }
      nameEl.textContent = node.who || '';
      root.classList.toggle('ik-visual-novel-textbox--narration', !node.who);
      if (sprite) sprite.dataset.ikMood = node.mood || sprite.dataset.ikMood || 'smile';
      if (srEl) srEl.textContent = `${node.who ? `${node.who}: ` : ''}${node.text}`;
      choicesEl.hidden = true;
      moreEl.hidden = true;
      shown = 0;
      textEl.textContent = '';
      if (reduce || skipping) { finish(); return; }
      timer = setInterval(() => {
        shown += 1;
        textEl.textContent = node.text.slice(0, shown);
        if (shown >= node.text.length) finish();
      }, speed);
    }

    function advance() {
      if (typing()) { finish(); return; }
      if (node.choices) return;
      if (node.end) return;
      go(node.next);
    }

    const restart = () => {
      auto = false; skipping = false;
      autoBtn.setAttribute('aria-pressed', 'false');
      if (logList) logList.innerHTML = '';
      go(story.start);
    };

    cover.addEventListener('click', advance);
    autoBtn.addEventListener('click', () => {
      auto = !auto;
      autoBtn.setAttribute('aria-pressed', String(auto));
      if (auto && !typing() && !node.choices && !node.end) autoTimer = setTimeout(advance, autoDelay);
      if (!auto) clearTimeout(autoTimer);
    });
    q('[data-ik-skip]').addEventListener('click', () => {
      // Skip reads on to the next choice or the end, with no typing.
      skipping = true;
      let guard = 0;
      if (typing()) finish();
      while (!node.choices && !node.end && guard < 50) { go(node.next); guard += 1; }
      skipping = false;
    });
    logBtn.addEventListener('click', () => {
      logEl.hidden = !logEl.hidden;
      logBtn.setAttribute('aria-pressed', String(!logEl.hidden));
    });
    q('[data-ik-restart]').addEventListener('click', restart);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(autoTimer); });
    go(story.start);
  });
})();
