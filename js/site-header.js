/* Shared header: sub-menus, mobile menu and current-page marker. */
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var toggle = header.querySelector('.sh-toggle');
  var drops = Array.prototype.slice.call(header.querySelectorAll('button.sh-link'));

  function closeDrops(except) {
    drops.forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  }
  function setOpen(open) {
    header.classList.toggle('sh-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) closeDrops();
  }
  toggle.addEventListener('click', function () { setOpen(!header.classList.contains('sh-open')); });
  drops.forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      closeDrops(b);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) setOpen(false); });
  header.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = header.querySelector('button.sh-link[aria-expanded="true"]');
    if (open) { closeDrops(); open.focus(); } else if (header.classList.contains('sh-open')) { setOpen(false); toggle.focus(); }
  });

  var path = location.pathname.replace(/\/$/, '/index.html');
  Array.prototype.forEach.call(header.querySelectorAll('.sh-nav a:not(.sh-cta)'), function (a) {
    if (a.getAttribute('href') !== path) return;
    a.setAttribute('aria-current', 'page');
    var g = a.closest('.sh-group');
    if (g) g.classList.add('is-current');
  });
})();
