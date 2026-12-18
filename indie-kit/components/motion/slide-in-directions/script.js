(() => {
  'use strict';
  // Demo only: the motion itself is pure CSS. Replay swaps each animated element for a
  // fresh copy of itself, which restarts every animation (pseudo-elements included).
  const SEL = '.ik-slide-in-directions';
  const replay = () => {
    document.querySelectorAll(SEL).forEach((el) => {
      el.replaceWith(el.cloneNode(true));
    });
  };
  document.querySelectorAll('.ik-demo__replay').forEach((btn) => {
    btn.addEventListener('click', replay);
  });
})();
