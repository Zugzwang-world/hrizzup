(() => {
  'use strict';

  // exits: direction -> [scene, link text]. "enter" also answers to "up", "out" to "south"/"down" only where written.
  const SCENES = {
    porch: {
      name: 'Front porch', sky: '#7fc0e8', ground: '#8a5a32', props: '🏠🌻', orb: '#ffe27a',
      desc: 'Salt wind rattles the porch boards. The keeper left years ago, but a locked front door still waits, and past the garden the lighthouse stands dark.',
      exits: { west: ['orchard', 'a path west, into the orchard'], east: ['dunes', 'a trail east, over the dunes'], south: ['meadow', 'tall grass south, running to the meadow'], enter: ['hall', 'the front door (it looks locked)'] }
    },
    orchard: {
      name: 'Orchard', sky: '#9fd9a0', ground: '#4d7a3a', props: '🌳🍎🌳', orb: '#fff3a8',
      desc: 'Crooked apple trees lean together. Something metal glints among the branches of the oldest one.',
      item: ['key', 'a rusty key hooked on a branch', 'You hop, you grab, you have the key.'],
      exits: { east: ['porch', 'back east to the porch'], south: ['pond', 'a muddy track south to the pond'] }
    },
    pond: {
      name: 'Frog pond', sky: '#7ec4cf', ground: '#2f6b6a', props: '🐸🌿🌾', orb: '#f5f5d0',
      desc: 'A round pond, green with duckweed. On a flat rock sits a dented tin that rattles when you nudge it.',
      item: ['matches', 'a tin of dry matches', 'Six matches, all dry. Lucky frogs.'],
      exits: { north: ['orchard', 'north, back to the orchard'], east: ['meadow', 'east through the reeds to the meadow'] }
    },
    meadow: {
      name: 'Windy meadow', sky: '#b8dcf5', ground: '#9ab04a', props: '🌾🌾🦋🌾', orb: '#fffbd0',
      desc: 'The grass hisses around your knees. Half hidden in it lies a small can with a long spout.',
      item: ['oil', 'a can of lamp oil in the grass', 'The can sloshes, mostly full.'],
      exits: { north: ['porch', 'north, back to the porch'], west: ['pond', 'west to the sound of frogs'], east: ['dunes', 'east, up onto the dunes'] }
    },
    dunes: {
      name: 'Sand dunes', sky: '#f2c88a', ground: '#d9b073', props: '🌾⛵🌾', orb: '#fff0c0',
      desc: 'Pale dunes roll down to the sea. The lighthouse towers here, its door stuck open a hand-width.',
      exits: { west: ['porch', 'west along the trail to the porch'], south: ['meadow', 'south into the meadow'], enter: ['tower', 'the lighthouse door, then up the stairs'] }
    },
    hall: {
      name: 'Cottage hall', sky: '#4a3a30', ground: '#6b4a2a', props: '🪑🕯️🧥', orb: '#ffcf7a', dark: true,
      desc: 'Dust, and a coat that has been waiting longer than you have. A brass lantern sits on the hall table.',
      item: ['lantern', 'a brass lantern with a cold wick', 'Heavy, cold, and exactly what you came for.'],
      exits: { south: ['porch', 'south, out to the porch'] }
    },
    tower: {
      name: 'Top of the lighthouse', sky: '#243a73', ground: '#555e73', props: '🌊⭐🌊', orb: '#e8ecff', dark: true,
      desc: 'Ninety-one steps later you reach the great glass room. In the middle waits an empty iron cradle for a light.',
      exits: { south: ['dunes', 'the stairs, back down to the dunes'] }
    }
  };
  const NEED = ['lantern', 'oil', 'matches'];
  const ALIAS = { up: 'enter', out: 'south' };

  document.querySelectorAll('.ik-compass-text-adventure').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const scene = q('.ik-compass-text-adventure__scene');
    const place = q('.ik-compass-text-adventure__place');
    const desc = q('.ik-compass-text-adventure__desc');
    const msg = q('.ik-compass-text-adventure__msg');
    const exits = q('.ik-compass-text-adventure__exits');
    const bag = q('.ik-compass-text-adventure__bag');
    const props = q('.ik-compass-text-adventure__props');
    const compass = [...root.querySelectorAll('[data-dir]')];

    let here;
    let got;
    let taken;
    let won;
    let note;

    const go = (dir) => {
      const d = ALIAS[dir] && !SCENES[here].exits[dir] ? ALIAS[dir] : dir;
      const e = SCENES[here].exits[d];
      if (!e) { note = 'You cannot go that way.'; render(); return; }
      if (here === 'porch' && d === 'enter' && !got.includes('key')) { note = 'The door is locked. Maybe a key is hanging about somewhere.'; render(); return; }
      here = e[0];
      note = '';
      render();
    };

    function render() {
      const s = SCENES[here];
      scene.style.setProperty('--ik-sky', s.sky);
      scene.style.setProperty('--ik-ground', s.ground);
      scene.style.setProperty('--ik-orb', s.orb);
      props.textContent = s.props;
      scene.classList.toggle('ik-compass-text-adventure__scene--dark', !!s.dark);
      place.textContent = s.name;
      desc.textContent = won ? 'The beacon blazes. Ships out on the black water turn toward you, and somewhere a very old keeper smiles. THE END.' : s.desc;
      msg.textContent = note || '';
      exits.textContent = '';

      const add = (label, handler, prefix) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        if (prefix) { const b = document.createElement('b'); b.textContent = prefix + ' '; a.append(b); }
        a.append(document.createTextNode(label));
        a.addEventListener('click', (e) => { e.preventDefault(); handler(); });
        li.appendChild(a);
        exits.appendChild(li);
      };
      if (!won) {
        if (s.item && !taken.includes(s.item[0])) add(s.item[1], () => { taken.push(s.item[0]); got.push(s.item[0]); note = s.item[2]; render(); }, 'take');
        if (here === 'tower') {
          if (NEED.every((n) => got.includes(n))) add('the lantern, the oil and a match: light the beacon', () => { won = true; note = ''; render(); }, 'light');
          else add('the cradle (you still need ' + NEED.filter((n) => !got.includes(n)).join(', ') + ')', () => { note = 'Not yet. You need a lantern, lamp oil and matches.'; render(); }, 'look at');
        }
        Object.keys(s.exits).forEach((d) => add(s.exits[d][1], () => go(d), d === 'enter' ? 'enter' : d + ':'));
      } else {
        add('play again', () => start(), 'restart');
      }

      bag.textContent = '';
      if (!got.length) { const li = document.createElement('li'); li.textContent = 'nothing yet'; bag.appendChild(li); }
      got.forEach((g) => { const li = document.createElement('li'); li.textContent = g; bag.appendChild(li); });
      compass.forEach((b) => {
        const d = b.dataset.dir;
        b.disabled = won || !(s.exits[d] || (d === 'enter' && s.exits.enter));
      });
    }

    function start() { here = 'porch'; got = []; taken = []; won = false; note = ''; render(); }

    compass.forEach((b) => b.addEventListener('click', () => go(b.dataset.dir)));
    q('.ik-compass-text-adventure__reset').addEventListener('click', start);
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('button, a')) { /* let focused controls handle Enter */ }
      const map = { ArrowUp: 'north', ArrowDown: 'south', ArrowLeft: 'west', ArrowRight: 'east' };
      if (map[e.key] && !e.altKey && !e.ctrlKey && !e.metaKey) {
        const d = map[e.key];
        if (!won && SCENES[here].exits[d]) { e.preventDefault(); go(d); }
      }
    });
    start();
  });
})();
