(() => {
  'use strict';

  const WORDS = [
    ['glimmerwick', 'GLIM-er-wik', 'noun', 'The one small lamp left burning in a house after everyone has gone to bed.', 'I left a glimmerwick on for the cat.'],
    ['sundrowse', 'SUN-drowz', 'verb', 'To doze in a patch of sunlight that slowly moves, and follow it across the floor.', 'She sundrowsed from the sofa to the rug.'],
    ['postbrim', 'POHST-brim', 'adjective', 'Full of unread letters; said of a mailbox, or of a person who has been away.', 'Back from the coast, the flat felt postbrim.'],
    ['quillow', 'KWIL-oh', 'noun', 'A pillow you only use for reading in bed, never for sleeping.', 'Pass me the quillow, chapter nine awaits.'],
    ['nettlecrown', 'NET-ul-krown', 'noun', 'The bold, slightly smug feeling after fixing something yourself.', 'He wore his nettlecrown all through dinner.'],
    ['tidemark', 'TIDE-mark', 'noun', 'The faint ring a teacup leaves on a favourite book.', 'Her diary had a decade of tidemarks.'],
    ['hushbloom', 'HUSH-bloom', 'noun', 'A sudden quiet that falls on a room when a good song starts.', 'A hushbloom spread over the whole bus.'],
    ['mapwander', 'MAP-won-der', 'verb', 'To travel somewhere only with your finger, over a paper map.', 'We mapwandered to the islands all Sunday.'],
    ['copperlight', 'KOP-er-lite', 'noun', 'The warm orange minute just before the street lamps decide to switch on.', 'Hurry, the copperlight will not wait.'],
    ['bramblefond', 'BRAM-bul-fond', 'adjective', 'Oddly fond of things that are slightly tangled or unfinished.', 'My bramblefond heart keeps every half-knit scarf.'],
    ['pennywhistle', 'PEN-ee-WIS-ul', 'verb', 'To whistle badly on purpose to cheer up someone nearby.', 'He pennywhistled until she laughed.'],
    ['lanternmoth', 'LAN-tern-moth', 'noun', 'A friend who always turns up wherever the party is brightest.', 'Every gig has a lanternmoth by the front.']
  ];
  const FACTS = [
    ['1987', 'A village in the hills held the first Great Jam-Jar Lantern Parade. Eleven jars, one very windy night.'],
    ['1994', 'The Little Teapot Observatory opened its dome for the first time and promptly discovered a cloud.'],
    ['1999', 'A guestbook somewhere logged its ten-thousandth hello, and the owner baked a cake to celebrate.'],
    ['2002', 'Somebody finally got the marquee on their homepage to scroll the right way round.'],
    ['1976', 'A ferry captain taught a seagull to ring the harbour bell. It still demands crackers.'],
    ['2005', 'The first webring of cat photographs closed its loop. Nobody has been lost since.'],
    ['1983', 'A librarian invented the bookmark that smells of rain. It was not a commercial success.'],
    ['2009', 'The last fax machine on Marlow Street was retired with a small, tearful ceremony and a cheese plate.']
  ];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  document.querySelectorAll('.ik-on-this-day').forEach((root) => {
    const q = (s) => root.querySelector('.ik-on-this-day__' + s);
    const head = q('head'), meta = q('meta'), text = q('text'), extra = q('extra');
    const kicker = q('kicker'), dow = q('dow'), dom = q('dom');
    const tabs = [...root.querySelectorAll('[data-ik-tab]')];
    let mode = root.dataset.ikMode === 'fact' ? 'fact' : 'word';
    let offset = 0;

    const dayNumber = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

    const render = () => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const list = mode === 'word' ? WORDS : FACTS;
      const item = list[((dayNumber(d) % list.length) + list.length) % list.length];
      dow.textContent = DAYS[d.getDay()];
      dom.textContent = d.getDate() + ' ' + MONTHS[d.getMonth()];
      root.classList.toggle('ik-on-this-day--fact', mode === 'fact');
      if (mode === 'word') {
        kicker.textContent = 'word of the day';
        head.textContent = item[0];
        meta.textContent = '';
        const ph = document.createElement('span');
        ph.className = 'ik-on-this-day__phon';
        ph.textContent = '/ ' + item[1] + ' / ';
        const pos = document.createElement('em');
        pos.className = 'ik-on-this-day__pos';
        pos.textContent = item[2];
        meta.append(ph, pos);
        text.textContent = item[3];
        extra.textContent = '\u201C' + item[4] + '\u201D';
      } else {
        kicker.textContent = 'on this day, in ' + item[0];
        head.textContent = 'Did you know?';
        meta.textContent = '';
        text.textContent = item[1];
        extra.textContent = offset === 0 ? 'Come back tomorrow for another.' : '';
      }
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.ikTab === mode)));
      const body = q('body');
      if (body) { body.style.animation = 'none'; void body.offsetWidth; body.style.animation = ''; }
    };

    tabs.forEach((t) => t.addEventListener('click', () => { mode = t.dataset.ikTab; render(); }));
    root.querySelectorAll('[data-ik-nav]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.ikNav;
      offset = k === 'prev' ? offset - 1 : k === 'next' ? offset + 1 : 0;
      render();
    }));
    render();
  });
})();
