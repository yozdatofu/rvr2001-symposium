/* Mobile navigation toggle */
(function () {
  var btn = document.querySelector('.menu-btn');
  var list = document.getElementById('nav-links');
  if (!btn || !list) return;

  function setOpen(open) {
    list.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? 'Close' : 'Menu';
  }

  btn.addEventListener('click', function () {
    setOpen(!list.classList.contains('open'));
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && list.classList.contains('open')) {
      setOpen(false);
      btn.focus();
    }
  });
})();
