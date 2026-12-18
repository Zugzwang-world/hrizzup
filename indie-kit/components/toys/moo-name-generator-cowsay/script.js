(() => {
  'use strict';
  const KEY = 'ik:moo-name-generator-cowsay';
  const FIRST = ['Buttercup', 'Clover', 'Marigold', 'Bramble', 'Dumpling', 'Pickle', 'Biscuit', 'Moonpie', 'Nettle', 'Truffle', 'Hazel', 'Gravy', 'Meringue', 'Thistle', 'Custard', 'Parsnip'];
  const TITLE = ['', '', 'Lady ', 'Sir ', 'Madame ', 'Captain ', 'Doctor ', 'Baron '];
  const LAST = ['von Haystack', 'McFlap', 'of the Lower Field', 'the Magnificent', 'Longfellow', 'Moosworth', 'the Unbothered', 'Cudchewer', 'Fluffington', 'the Third', 'Muddyboots', 'Daisychain'];
  const SAYS = ['I regret nothing about the fence.', 'Is it Friday? It feels like Friday.', 'The grass is greener, but I have checked, and it is the same.', 'Moo, but politely.', 'Please do not tell the sheep.', 'I contain three stomachs and zero plans.', 'Hay there!', 'Cud-dly weather today.'];

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const bubble = (text) => {
    const words = text.split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((w) => {
      if ((line + ' ' + w).trim().length > 26) { lines.push(line); line = w; } else { line = (line + ' ' + w).trim(); }
    });
    if (line) lines.push(line);
    const width = Math.max(...lines.map((l) => l.length));
    const rows = lines.map((l) => `| ${l.padEnd(width)} |`);
    return [` ${'_'.repeat(width + 2)} `, ...rows, ` ${'-'.repeat(width + 2)} `].join('\n');
  };

  const cow = (eyes) => [
    ' \\      ,_         _,',
    '  \\      \\\\_______//',
    `   \\   __/ (${eyes[0]}) (${eyes[1]}) \\__`,
    '      (___         ___)',
    '         |  .---.  |',
    '         | ( o o ) |',
    "          \\ '---' /",
    "           '-----'",
  ].join('\n');

  document.querySelectorAll('.ik-moo-name-generator-cowsay').forEach((root) => {
    const nameEl = root.querySelector('.ik-moo-name-generator-cowsay__name');
    const speech = root.querySelector('.ik-moo-name-generator-cowsay__speech');
    const herdEl = root.querySelector('.ik-moo-name-generator-cowsay__herd');
    const input = root.querySelector('.ik-moo-name-generator-cowsay__input');
    const soundBox = root.querySelector('.ik-moo-name-generator-cowsay__soundbox');
    let herd = [];
    let ctx = null;

    try { herd = JSON.parse(localStorage.getItem(KEY) || '[]').slice(0, 8); } catch (err) { herd = []; }

    const mood = () => (root.querySelector('input[name="ik-moo-mood"]:checked') || { value: 'oo' }).value;

    const draw = (name, said) => {
      speech.textContent = `${bubble(said || `Call me ${name}.`)}\n${cow(mood())}`;
    };

    const renderHerd = () => {
      herdEl.textContent = '';
      herd.forEach((n) => {
        const li = document.createElement('li');
        li.textContent = n;
        herdEl.appendChild(li);
      });
    };

    const moo = () => {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!soundBox.checked || !Ctor) return;
      if (!ctx) ctx = new Ctor();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.linearRampToValueAtTime(190, t + 0.25);
      osc.frequency.linearRampToValueAtTime(95, t + 1.1);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, t);
      filter.frequency.linearRampToValueAtTime(1100, t + 0.4);
      filter.frequency.linearRampToValueAtTime(300, t + 1.1);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.25);
    };

    const generate = () => {
      const name = `${pick(TITLE)}${pick(FIRST)} ${pick(LAST)}`;
      const said = input.value.trim() || pick(SAYS);
      nameEl.textContent = name;
      draw(name, said);
      herd = [name, ...herd].slice(0, 8);
      try { localStorage.setItem(KEY, JSON.stringify(herd)); } catch (err) { /* ignore */ }
      renderHerd();
      moo();
    };

    root.querySelector('.ik-moo-name-generator-cowsay__moo').addEventListener('click', generate);
    root.querySelectorAll('input[name="ik-moo-mood"]').forEach((r) => r.addEventListener('change', () => {
      const current = herd[0];
      if (current) draw(current, input.value.trim() || `Call me ${current}.`);
      else speech.textContent = cow(mood());
    }));
    root.querySelector('.ik-moo-name-generator-cowsay__clear').addEventListener('click', () => {
      herd = [];
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      renderHerd();
      nameEl.textContent = 'The field is quiet. Press the button, farmer.';
      speech.textContent = cow(mood());
    });

    speech.textContent = `${bubble('Name me, please.')}\n${cow(mood())}`;
    renderHerd();
  });
})();
