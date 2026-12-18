(() => {
  'use strict';
  const KEY = 'ik:scrapbook-crt-settings-panels';
  const P = 'ik-scrapbook-crt-settings-panels';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const LOGS = [
    ['devlog 4: why the boats sink', 'turns out i gave every boat the weight of a small moon. fixed. they float, but now they bob like they are thinking about something.'],
    ['devlog 3: the farm has a fence', 'added a fence, then a gate, then a goat that opens the gate. the goat has no scripts. i do not know how.'],
    ['devlog 2: sounds!', 'recorded a spoon on a mug for the collect noise. it is perfect and also the dishwasher noise at 3am.'],
    ['devlog 1: hello, mud', 'the first build is a brown square. you can walk. that is all. i am extremely proud.']
  ];

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const state = load();

    // views
    const views = new Map([...root.querySelectorAll('[data-ik-view]')].map((v) => [v.dataset.ikView, v]));
    const pageLinks = [...root.querySelectorAll('[data-ik-page]')];
    const go = (name) => {
      views.forEach((v, k) => { v.hidden = k !== name; });
      root.querySelectorAll('.' + P + '__nav a').forEach((a) => {
        if (a.dataset.ikPage === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    };
    pageLinks.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); go(a.dataset.ikPage); }));

    // settings toggles
    const SETTINGS = {
      still: { cls: 'is-still', label: (on) => 'pause flashing: ' + (on ? 'on' : 'off') },
      nocrt: { cls: 'is-no-crt', label: (on) => 'crt effect: ' + (on ? 'off' : 'on') },
      calm: { cls: 'is-calm', label: (on) => 'sidebar screens and rainbow text: ' + (on ? 'hidden' : 'shown') }
    };
    const paintSetting = (btn) => {
      const def = SETTINGS[btn.dataset.ikSetting];
      const on = state[btn.dataset.ikSetting] === true;
      root.classList.toggle(def.cls, on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = def.label(on);
    };
    if (state.still === undefined && reduce.matches) state.still = true;
    root.querySelectorAll('[data-ik-setting]').forEach((btn) => {
      paintSetting(btn);
      btn.addEventListener('click', () => {
        state[btn.dataset.ikSetting] = state[btn.dataset.ikSetting] !== true;
        save(state);
        paintSetting(btn);
      });
    });

    // lights out
    const lights = root.querySelector('[data-ik-lights]');
    if (lights) {
      const paintLights = () => {
        root.classList.toggle('is-dark', state.dark === true);
        lights.setAttribute('aria-pressed', state.dark === true ? 'true' : 'false');
        lights.textContent = state.dark === true ? 'lights on' : 'lights out';
      };
      paintLights();
      lights.addEventListener('click', () => { state.dark = state.dark !== true; save(state); paintLights(); });
    }

    // mood
    const face = root.querySelector('[data-ik-face]');
    const moodBtn = root.querySelector('[data-ik-mood]');
    const moods = ['sleepy', 'giddy', 'grumpy', 'content'];
    let mood = moods.includes(state.mood) ? state.mood : 'sleepy';
    const paintMood = () => {
      if (face) face.dataset.mood = mood;
      if (moodBtn) moodBtn.setAttribute('aria-label', 'Mood: ' + mood + '. Press to change.');
    };
    paintMood();
    if (moodBtn) moodBtn.addEventListener('click', () => {
      mood = moods[(moods.indexOf(mood) + 1) % moods.length];
      state.mood = mood;
      save(state);
      paintMood();
    });

    // tabs with a loading placeholder
    const tabs = [...root.querySelectorAll('[data-ik-tab]')];
    const panel = root.querySelector('[data-ik-panel]');
    const loading = root.querySelector('[data-ik-loading]');
    const contents = [...root.querySelectorAll('[data-ik-content]')];
    let loadTimer = 0;
    const openTab = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
      contents.forEach((c) => { c.hidden = true; });
      if (loading) loading.hidden = false;
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => {
        if (loading) loading.hidden = true;
        contents.forEach((c) => { c.hidden = c.dataset.ikContent !== tab.dataset.ikTab; });
      }, reduce.matches ? 0 : 650);
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => openTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); openTab(tabs[n], true); }
      });
    });

    // devlog carousel
    const art = root.querySelector('[data-ik-dev]');
    const prev = root.querySelector('[data-ik-dev-prev]');
    const next = root.querySelector('[data-ik-dev-next]');
    const count = root.querySelector('[data-ik-dev-count]');
    let at = 0;
    const paintLog = () => {
      if (!art) return;
      art.querySelector('h3').textContent = LOGS[at][0];
      art.querySelector('p').textContent = LOGS[at][1];
      if (count) count.textContent = (at + 1) + ' of ' + LOGS.length;
      if (prev) prev.disabled = at === 0;
      if (next) next.disabled = at === LOGS.length - 1;
    };
    paintLog();
    if (prev) prev.addEventListener('click', () => { at = Math.max(0, at - 1); paintLog(); });
    if (next) next.addEventListener('click', () => { at = Math.min(LOGS.length - 1, at + 1); paintLog(); });

    // random site
    const rand = root.querySelector('[data-ik-random]');
    const out = root.querySelector('[data-ik-random-out]');
    const SITES = ['the tiny toast pages', 'moth.example/lamp', 'grandma-modem.example', 'a map of every bench', 'snail mail club'];
    if (rand && out) rand.addEventListener('click', (e) => {
      e.preventDefault();
      out.textContent = 'the ring sends you to: ' + SITES[Math.floor(Math.random() * SITES.length)];
    });
  });
})();
