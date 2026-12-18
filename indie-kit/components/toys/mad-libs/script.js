(() => {
  'use strict';
  const KEY = 'ik:mad-libs';

  // Each story: a title, eight blanks (label + a few words for Surprise me), and text with {0}..{7}.
  const STORIES = [
    {
      title: 'The Day the Bakery Escaped',
      blanks: [
        ['A silly name', ['Gordo', 'Mimsy', 'Professor Plum', 'Big Doris']], ['Verb (past tense)', ['galloped', 'tiptoed', 'cartwheeled', 'sneezed']],
        ['Adjective', ['sticky', 'glittery', 'suspicious', 'enormous']], ['Plural noun', ['pigeons', 'umbrellas', 'meatballs', 'trumpets']],
        ['A place', ['the lake', 'Mars', 'Aunt Pru\'s garage', 'the car wash']], ['A food', ['porridge', 'pickles', 'jelly', 'noodles']],
        ['A number', ['7', '42', '1,000', '3']], ['An exclamation', ['Yikes', 'Hooray', 'Great galloping goats', 'Oh dear']],
      ],
      text: 'Yesterday, {0} the baker woke up to find the whole bakery had {1} away in the night. All that remained was a {2} trail of {3} leading toward {4}. By noon, cries of "{7}!" had spread through town. "Follow the {5}!" shouted the mayor, who had counted {6} suspicious crumbs. Whether the bakery ever came home is still a mystery, but the bread, they say, is warm.',
    },
    {
      title: 'Field Trip Report: Room 9',
      blanks: [
        ['A teacher\'s name', ['Mr. Bumble', 'Ms. Quill', 'Coach Fig', 'Miss Pennywhistle']], ['An animal', ['llama', 'hedgehog', 'goose', 'octopus']],
        ['Adjective', ['wobbly', 'fancy', 'damp', 'legendary']], ['Verb ending in -ing', ['juggling', 'yodelling', 'moonwalking', 'whistling']],
        ['A body part', ['elbow', 'ear', 'knee', 'eyebrow']], ['A silly sound', ['boing', 'splorp', 'honk', 'zzzap']],
        ['A number', ['12', '99', '4', '600']], ['A snack', ['crackers', 'toast', 'popcorn', 'cheese cubes']],
      ],
      text: 'Our class trip to the museum was the best ever. {0} brought a {2} {1} on a lead, and it spent the whole bus ride {3}. When we arrived, I banged my {4} on a display and it went "{5}!" so loud that {6} visitors turned round. At lunch, we shared {7} with the security guard, who turns out to be a fantastic dancer. Eleven out of ten, would go again.',
    },
    {
      title: 'Postcard from Space Camp',
      blanks: [
        ['A planet name', ['Blorbo', 'Zephyria', 'Planet Gus', 'Neptoon']], ['Adjective', ['squishy', 'shiny', 'sleepy', 'purple']],
        ['A thing (noun)', ['sandwich', 'trampoline', 'bicycle', 'lighthouse']], ['A verb', ['bounce', 'hum', 'tango', 'whisper']],
        ['Plural noun', ['socks', 'comets', 'penguins', 'pancakes']], ['A colour', ['teal', 'orange', 'magenta', 'beige']],
        ['A friend\'s name', ['Taz', 'Wilhelmina', 'Pip', 'Dev']], ['A made-up word', ['flibbertigibbet', 'snorgle', 'wumpus', 'blargh']],
      ],
      text: 'Dear {6}, greetings from {0}! The food is {1} and the beds are shaped like a {2}. Every morning we {3} around the base while the {4} orbit overhead. Yesterday I wore a {5} spacesuit and was told, quite rudely, that I looked like a "{7}". Please feed my fish and do not tell Mum about the rocket. Love, your astronaut.',
    },
  ];

  document.querySelectorAll('.ik-mad-libs').forEach((root, inst) => {
    const q = (c) => root.querySelector('.ik-mad-libs__' + c);
    const fieldsEl = q('fields'); const storyEl = q('story'); const titleEl = q('title'); const countEl = q('count');
    let idx = 0; let inputs = [];
    try { const s = parseInt(localStorage.getItem(KEY), 10); if (s >= 0 && s < STORIES.length) idx = s; } catch (err) { idx = 0; }

    const renderStory = () => {
      const s = STORIES[idx]; storyEl.textContent = ''; let filled = 0;
      s.text.split(/\{(\d)\}/).forEach((part, i) => {
        if (i % 2 === 0) { storyEl.appendChild(document.createTextNode(part)); return; }
        const n = Number(part); const v = inputs[n] ? inputs[n].value.trim() : '';
        const el = document.createElement(v ? 'mark' : 'span');
        if (v) { el.textContent = v; filled += 1; } else { el.className = 'ik-mad-libs__blank'; el.textContent = '(' + s.blanks[n][0].toLowerCase() + ')'; }
        storyEl.appendChild(el);
      });
      countEl.textContent = filled + ' of ' + s.blanks.length + ' blanks filled';
    };
    const build = () => {
      const s = STORIES[idx]; fieldsEl.textContent = ''; inputs = []; titleEl.textContent = s.title;
      s.blanks.forEach((b, i) => {
        const wrap = document.createElement('div'); wrap.className = 'ik-mad-libs__field';
        const label = document.createElement('label'); label.className = 'ik-mad-libs__label'; label.textContent = (i + 1) + '. ' + b[0];
        const input = document.createElement('input'); input.className = 'ik-mad-libs__input'; input.type = 'text'; input.maxLength = 28;
        input.id = 'ik-mad-libs-' + inst + '-' + i; label.htmlFor = input.id; input.addEventListener('input', renderStory);
        wrap.appendChild(label); wrap.appendChild(input); fieldsEl.appendChild(wrap); inputs.push(input);
      });
      renderStory();
    };

    q('form').addEventListener('submit', (e) => e.preventDefault());
    q('surprise').addEventListener('click', () => {
      STORIES[idx].blanks.forEach((b, i) => { inputs[i].value = b[1][Math.floor(Math.random() * b[1].length)]; });
      renderStory();
    });
    q('clear').addEventListener('click', () => { inputs.forEach((i) => { i.value = ''; }); renderStory(); inputs[0].focus(); });
    q('next').addEventListener('click', () => {
      idx = (idx + 1) % STORIES.length; try { localStorage.setItem(KEY, String(idx)); } catch (err) { /* ignore */ }
      build();
    });
    build();
    // show a finished page in the first view so the demo reads as a story
    STORIES[idx].blanks.forEach((b, i) => { inputs[i].value = b[1][0]; });
    renderStory();
  });
})();
