(() => {
  'use strict';

  // {{label|target}} becomes a verb link. A target is a room id.
  const ROOMS = {
    counter: (s) => `In front of you is a bowl of STEW NOODLES, steaming in a chipped blue bowl${s.chili ? ', flecked red with chili' : ''}. The cook hums behind the counter and rain taps the window. You could {{Inspect the stew|bowl}}, {{Ask the cook|cook}}${s.chili ? '' : ', {{Add chili|chili}}'} or {{Go home|home}}.`,
    bowl: (s) => `You lean in. A soft egg stares up at you like a small sun, and a fish cake shaped like a moon floats beside it.${s.token ? ' Beneath the noodles there is only broth now.' : ' Under the noodles, something metal glints.'} You could {{Eat the egg|egg}}${s.token ? '' : ', {{Dig for the glint|dig}}'} or {{Step back|counter}}.`,
    cook: () => 'The cook wipes their hands. "Seven minutes," they say. "The broth cannot be rushed, only admired." They nod at the stew as if it might nod back. You could {{Admire the broth|bowl}} or {{Say thanks|counter}}.',
    chili: () => 'You shake the little tin. A red cloud lands on the stew and the steam suddenly smells like a dare. The cook gives you a look of deep respect. {{Back to the bowl|counter}}.',
    dig: () => 'You fish about with the chopsticks and lift out a small brass token stamped with a tiny smiling moon. The cook raises an eyebrow but says nothing. You pocket it. {{Back to the bowl|counter}}.',
    egg: (s) => `You eat the egg. It is perfect, a little jammy, and for one second the whole street goes quiet. ${s.token ? 'You show the cook the moon token. They bow, and pour you a second bowl for free. THE END: a very full evening.' : 'You slurp the rest and leave a generous tip. THE END: a very full evening.'} {{Start again|restart}}.`,
    home: () => 'You pull up your collar and walk home with an empty stomach and a story about nearly eating something wonderful. THE END: a damp, hungry evening. {{Start again|restart}}.',
  };

  const START_STATE = () => ({ chili: false, token: false, egg: false });

  document.querySelectorAll('.ik-noodle-bowl-verb-adventure').forEach((root) => {
    const story = root.querySelector('.ik-noodle-bowl-verb-adventure__story');
    const inv = root.querySelector('.ik-noodle-bowl-verb-adventure__inv');
    let state = START_STATE();

    const parse = (text) => {
      const frag = document.createDocumentFragment();
      const re = /\{\{([^|]+)\|([^}]+)\}\}/g;
      let last = 0;
      let m = re.exec(text);
      while (m) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-noodle-bowl-verb-adventure__verb';
        b.textContent = m[1];
        b.dataset.ikGo = m[2];
        frag.appendChild(b);
        last = m.index + m[0].length;
        m = re.exec(text);
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      return frag;
    };

    const freezeOld = (picked) => {
      story.querySelectorAll('.ik-noodle-bowl-verb-adventure__line--now').forEach((p) => {
        p.classList.remove('ik-noodle-bowl-verb-adventure__line--now');
        p.classList.add('ik-noodle-bowl-verb-adventure__line--old');
        p.querySelectorAll('button').forEach((b) => {
          const span = document.createElement('span');
          span.textContent = b.textContent;
          if (b === picked) span.className = 'ik-noodle-bowl-verb-adventure__picked';
          b.replaceWith(span);
        });
      });
    };

    const show = (id, picked) => {
      if (id === 'chili') state.chili = true;
      if (id === 'dig') state.token = true;
      if (id === 'egg') state.egg = true;
      root.classList.toggle('is-chili', state.chili);
      root.classList.toggle('is-token', state.token);
      root.classList.toggle('is-egg', !!state.egg);
      freezeOld(picked);
      const p = document.createElement('p');
      p.className = 'ik-noodle-bowl-verb-adventure__line ik-noodle-bowl-verb-adventure__line--now';
      p.appendChild(parse(ROOMS[id](state)));
      story.appendChild(p);
      inv.textContent = state.token ? 'a brass token with a smiling moon, and lint.' : 'nothing but lint.';
      const first = p.querySelector('button');
      if (picked && first) first.focus({ preventScroll: true });
      p.scrollIntoView({ block: 'nearest' });
    };

    const restart = () => {
      state = START_STATE();
      story.textContent = '';
      show('counter', null);
    };

    story.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-ik-go]');
      if (!b) return;
      if (b.dataset.ikGo === 'restart') { restart(); return; }
      show(b.dataset.ikGo, b);
    });
    root.querySelector('.ik-noodle-bowl-verb-adventure__restart').addEventListener('click', restart);

    show('counter', null);
  });
})();
