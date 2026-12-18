(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-sparkle-enter-splash').forEach(function (root) {
    var door = root.querySelector('[data-ik-door]');
    var inside = root.querySelector('[data-ik-inside]');
    var enter = root.querySelector('[data-ik-enter]');
    var back = root.querySelector('[data-ik-back]');
    if (!door || !inside || !enter) return;

    function swapTime() {
      if (still) return 0;
      var raw = getComputedStyle(root).getPropertyValue('--ik-swap-time').trim();
      var n = parseFloat(raw) || 0;
      return /ms$/.test(raw) ? n : n * 1000;
    }

    function swap(show, hide, focusTarget) {
      root.classList.add('ik-sparkle-enter-splash--leaving');
      setTimeout(function () {
        hide.hidden = true;
        show.hidden = false;
        root.classList.remove('ik-sparkle-enter-splash--leaving');
        focusTarget.focus();
      }, swapTime());
    }

    enter.addEventListener('click', function () { swap(inside, door, inside); });
    if (back) back.addEventListener('click', function () { swap(door, inside, enter); });
  });
})();
