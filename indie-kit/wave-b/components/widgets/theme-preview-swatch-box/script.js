(function () {
  document.querySelectorAll('.ik-theme-preview-swatch-box').forEach(function (root) {
    var box = root.querySelector('.ik-theme-preview-swatch-box__preview');
    var pname = root.querySelector('.ik-theme-preview-swatch-box__pname');
    var status = root.querySelector('.ik-theme-preview-swatch-box__status');
    var opts = root.querySelectorAll('.ik-theme-preview-swatch-box__opt:not([disabled])');
    function show(b) {
      box.style.setProperty('--ik-pv-bg', b.dataset.ikBg);
      box.style.setProperty('--ik-pv-text', b.dataset.ikText);
      box.style.setProperty('--ik-pv-accent', b.dataset.ikAccent);
      pname.textContent = b.textContent;
      box.classList.add('is-lit');
    }
    function dim() { box.classList.remove('is-lit'); pname.textContent = 'hover a theme'; }
    opts.forEach(function (b) {
      b.addEventListener('mouseenter', function () { show(b); });
      b.addEventListener('focus', function () { show(b); });
      b.addEventListener('mouseleave', dim);
      b.addEventListener('blur', dim);
      b.addEventListener('click', function () {
        opts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        root.style.setProperty('--ik-bg', b.dataset.ikBg);
        root.style.setProperty('--ik-text', b.dataset.ikText);
        root.style.setProperty('--ik-accent', b.dataset.ikAccent);
        status.textContent = 'Theme set: ' + b.textContent;
      });
    });
  });
})();
