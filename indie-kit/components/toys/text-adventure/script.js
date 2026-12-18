(() => {
  'use strict';
  const KEY = 'ik:text-adventure';

  // Story data: edit this object to write your own adventure.
  // Each scene has text, optional give (an item picked up on entry), end (true for the finish) and choices.
  // A choice is [label, targetScene, optional item it needs, optional line shown when taken].
  // where and art fill the little location monitor in the side panel.
  const SCENES = {
    start: {
      where: 'Outside the arcade',
      art: ` ._____________________.
 |  STARLIGHT  ARCADE  |
 |_____________________|
 | [==]  _____  [==]   |
 |      | o o |   /\\_/\\|
_|______|_____|__( o.o)|_`,
      text: "2:07 a.m. You are the night cleaner at the Starlight Arcade, and the door is already open. Inside, a blue glow pulses. Beside the bins sits a raccoon wearing a bow tie. He is holding something shiny.",
      choices: [['Walk into the arcade', 'lobby'], ['Say hello to the raccoon', 'raccoon']],
    },
    raccoon: {
      where: 'By the bins',
      art: `     /\\_______/\\
    /  .-. .-.  \\
   |  ( o | o )  |
    \\  '-'v'-'  /
     '._ >o< _.'
        '---'`,
      text: "\"Evening,\" says the raccoon, which is surprising, but you let it go. He presses a brass token into your hand. It has tiny tooth marks. \"For Moon Mop. Machine four. Don't ask.\"",
      give: 'brass token',
      choices: [['Head inside', 'lobby']],
    },
    lobby: {
      where: 'The arcade floor',
      art: `  _____   _____   _____
 |#####| |#####| |MOON |
 |# : #| |# : #| | MOP |
 | o o | | o o | | o o |
 |_____| |_____| |_____|
   zzz     zzz     (4)`,
      text: "Rows of cabinets hum like sleepy bees. Machine four, MOON MOP, glows in the corner. Behind the prize counter hangs a sign: \"THE GOLDEN JOYSTICK HAS VANISHED. LOOK WHERE THE LIGHTS NEVER GO.\" A door marked BASEMENT sits under a burnt-out bulb.",
      choices: [['Play Moon Mop (machine four)', 'moon', 'brass token', 'You drop the token in the slot.'], ['Search the prize counter', 'counter'], ['Open the basement door', 'basement'], ['Go back outside', 'start']],
    },
    counter: {
      where: 'Prize counter',
      art: ` ___________________
| PRIZES  * * * * * |
|___________________|
|  /\\   [====]  ()  |
| /==\\  tix x 400   |
|_||_|______________|`,
      text: "Under a pile of tickets you find a flashlight shaped like a rocket ship. It works, mostly. You also find 400 unused tickets, which feels like a small fortune but is worth one pencil.",
      give: 'rocket flashlight',
      choices: [['Back to the floor', 'lobby']],
    },
    moon: {
      where: 'Machine four',
      art: ` .---------------------.
 |  *   MOON  MOP   *  |
 |    .-.        __    |
 |   (   )  ~~  /__\\   |
 |    '-'   HI  417    |
 '---------------------'`,
      text: "You mop the moon for six glorious minutes. The high-score screen flashes an initials code: \"R.C.N. - 4 1 7\". Somebody has scratched the numbers into the cabinet with a tooth. You scribble them on your hand.",
      give: 'code 417',
      choices: [['Step away from the cabinet', 'lobby']],
    },
    basement: {
      where: 'Basement stairs',
      art: `   ____________
  |  BASEMENT  |   ( )
  |   .----.   |   ...
  |   |    |   | *cough*
  |   |  o |   |
  |___|____|___|`,
      text: "The stairs swallow all light. Without a torch you can only hear dripping and something that might be a very small ghost doing a very small cough. You decide against it for now.",
      choices: [['Go down with the flashlight', 'cellar', 'rocket flashlight', 'You click on the rocket beam.'], ['Back up the stairs', 'lobby']],
    },
    cellar: {
      where: 'The cellar',
      art: `  +-------------+
  |   [ SAFE ]  |
  |   1  2  3   |
  |   4  5  6   |  [o.o]
  |   7  8  9   |  MGR OF
  +-------------+  THE YR`,
      text: "Your beam finds a tiny safe bolted to the wall, a keypad glowing under a layer of dust. Taped above it: a photo of the raccoon, labelled \"MANAGER OF THE YEAR\".",
      choices: [['Type the code 4 1 7', 'win', 'code 417', 'Beep, beep, beep.'], ['Mash random buttons', 'oops'], ['Climb back up', 'lobby']],
    },
    oops: {
      where: 'The cellar',
      art: `  .-------------------.
  |  G A M E  O V E R |
  '-------------------'
         \\    /
     (sad trombone)
      wah  wah  waaah`,
      text: "BZZZT. The keypad plays a sad trombone. Upstairs, every machine says \"GAME OVER\" at once. Nothing is broken, but the raccoon will hear about this.",
      choices: [['Try again, slower', 'cellar']],
    },
    win: {
      where: 'The cellar, victorious',
      art: `        \\   |   /
      -=   (@)   =-
        /   ||  \\
      ______||______
     |   GOLDEN     |
     |   JOYSTICK   |`,
      text: "The safe swings open. Inside, on a velvet cushion: the GOLDEN JOYSTICK, gleaming. The raccoon appears at your elbow. \"Took you long enough,\" he says, and tips his bow tie. THE END. (Raccoon: 1, Mystery: 0.)",
      give: 'golden joystick',
      end: true,
      choices: [],
    },
  };

  document.querySelectorAll('.ik-text-adventure').forEach((root) => {
    const q = (c) => root.querySelector('.ik-text-adventure__' + c);
    const screen = q('screen'); const inv = q('inv'); const choicesEl = q('choices');
    const whereEl = q('where'); const artEl = q('art'); const movesEl = q('moves');
    let scene = 'start'; let items = []; let log = [];

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ scene, items, log: log.slice(-12) })); } catch (err) { /* ignore */ } };
    const load = () => {
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (s && SCENES[s.scene] && Array.isArray(s.items) && Array.isArray(s.log)) { scene = s.scene; items = s.items; log = s.log; return true; }
      } catch (err) { /* ignore */ }
      return false;
    };

    const renderLog = () => {
      screen.textContent = '';
      log.forEach((e, i) => {
        const p = document.createElement('p');
        p.className = 'ik-text-adventure__entry' + (e.you ? ' ik-text-adventure__entry--you' : (i < log.length - 1 ? ' ik-text-adventure__entry--old' : '')) + (e.end ? ' ik-text-adventure__entry--end' : '');
        p.textContent = e.t; screen.appendChild(p);
      });
      const cur = document.createElement('span'); cur.className = 'ik-text-adventure__cursor'; cur.setAttribute('aria-hidden', 'true');
      screen.lastChild.appendChild(document.createTextNode(' ')); screen.lastChild.appendChild(cur);
      screen.scrollTop = screen.scrollHeight;
    };
    const renderPlace = () => {
      const s = SCENES[scene];
      if (whereEl) whereEl.textContent = s.where || '';
      if (artEl) { artEl.textContent = s.art || ''; artEl.setAttribute('aria-label', 'Picture: ' + (s.where || 'somewhere')); }
      if (movesEl) {
        const n = log.filter((e) => e.you).length;
        movesEl.textContent = n === 0 ? 'None yet. Tap a choice or press its number key.' : n + (n === 1 ? ' move' : ' moves') + ' so far. ' + (items.length ? 'Pockets getting heavy.' : 'Still just lint.');
      }
    };
    const renderInv = () => {
      inv.textContent = '';
      if (!items.length) { const li = document.createElement('li'); li.className = 'ik-text-adventure__empty'; li.textContent = 'just lint'; inv.appendChild(li); }
      items.forEach((it) => { const li = document.createElement('li'); li.textContent = it; inv.appendChild(li); });
    };
    const renderChoices = () => {
      choicesEl.textContent = '';
      SCENES[scene].choices.forEach((c, i) => {
        const li = document.createElement('li'); const b = document.createElement('button');
        b.type = 'button'; b.className = 'ik-text-adventure__choice';
        const need = c[2]; const locked = need && !items.includes(need);
        b.innerHTML = '<b>' + (i + 1) + '.</b> '; b.appendChild(document.createTextNode(c[0] + (locked ? ' (you need: ' + need + ')' : '')));
        b.disabled = !!locked;
        b.addEventListener('click', () => go(i));
        li.appendChild(b); choicesEl.appendChild(li);
      });
      if (SCENES[scene].end) { const li = document.createElement('li'); li.textContent = 'You finished! Press Restart to play again.'; choicesEl.appendChild(li); }
    };
    const enter = (id) => {
      scene = id; const s = SCENES[id];
      log.push({ t: s.text, end: !!s.end });
      if (s.give && !items.includes(s.give)) { items.push(s.give); log.push({ t: '[ You got: ' + s.give + ' ]', you: false }); }
      renderLog(); renderInv(); renderChoices(); renderPlace(); save();
    };
    function go(i) {
      const c = SCENES[scene].choices[i];
      if (!c || (c[2] && !items.includes(c[2]))) return;
      log.push({ t: c[3] || c[0], you: true });
      enter(c[1]);
    }
    const restart = () => { try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } scene = 'start'; items = []; log = []; enter('start'); };

    q('restart').addEventListener('click', restart);
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) go(n - 1);
    });
    if (load()) { renderLog(); renderInv(); renderChoices(); renderPlace(); } else enter('start');
  });
})();
