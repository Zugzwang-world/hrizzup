(() => {
  'use strict';
  const SPECIES = [
    { n: 'Lantern Swallowtail', l: 'Papilio lucernaria', f: ['9 cm', 'May to August', 'lilac, warm stones'], t: 'Glides slowly at dusk with wings that glow like paper lamps. I spotted one on the garden gate.', c: ['#ff9a2e', '#ffd25a', '#3a2418', '#3d6ad6'] },
    { n: 'Teacup Blue', l: 'Lycaena theiformis', f: ['3 cm', 'June to September', 'clover, damp moss'], t: 'So small it could sit in a saucer. The males flash sky blue, the females pretend to be shy.', c: ['#4aa3f0', '#bfe3ff', '#1b2f4a', '#fff4c2'] },
    { n: 'Velvet Cabbage Duke', l: 'Pieris vellutina', f: ['5 cm', 'April to October', 'cabbages, nasturtium'], t: 'The gardener hates it and I adore it. Plum velvet wings, a cream trim, zero manners at the vegetable patch.', c: ['#7b3a8c', '#f3e6b0', '#241028', '#ff7aa8'] }
  ];

  document.querySelectorAll('.ik-species-spotlight-box').forEach((root) => {
    const q = (s) => root.querySelector(`.ik-species-spotlight-box__${s}`);
    const btn = q('btn');
    const dds = [...root.querySelectorAll('.ik-species-spotlight-box__facts dd')];
    const keys = ['--ik-wing-up', '--ik-wing-lo', '--ik-wing-edge', '--ik-spot'];
    let i = 0;
    btn.addEventListener('click', () => {
      i = (i + 1) % SPECIES.length;
      const s = SPECIES[i];
      q('name').textContent = s.n;
      q('latin').firstChild.textContent = `${s.l} `;
      dds.forEach((d, k) => { d.textContent = s.f[k]; });
      q('note').textContent = s.t;
      keys.forEach((k, j) => root.style.setProperty(k, s.c[j]));
      q('fly').setAttribute('aria-label', `Illustration of the ${s.n}, wings open`);
    });
  });
})();
