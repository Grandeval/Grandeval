(function () {
  var menuToggle = document.getElementById('menuToggle');
  var navLinks = document.getElementById('navLinks');
  var dropdownToggle = document.getElementById('dropdownToggle');
  var dropdownService = document.getElementById('dropdownService');

  if (!menuToggle || !navLinks) return;

  function setIcon(open) {
    var icon = menuToggle.querySelector('i');
    if (icon) icon.className = open ? 'fas fa-xmark' : 'fas fa-bars';
  }

  function closeDropdown() {
    if (dropdownService) dropdownService.classList.remove('active');
    if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'false');
  }

  function closeMenu() {
    navLinks.classList.remove('active');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    setIcon(false);
    closeDropdown();
  }

  function openMenu() {
    navLinks.classList.add('active');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    setIcon(true);
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    if (target.closest('#menuToggle')) {
      e.preventDefault();
      e.stopPropagation();
      if (navLinks.classList.contains('active')) {
        closeMenu();
      } else {
        closeDropdown();
        openMenu();
      }
      return;
    }

    if (target.closest('#dropdownToggle')) {
      e.preventDefault();
      e.stopPropagation();
      var touch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
      if (navLinks.classList.contains('active') || window.innerWidth <= 768 || touch) {
        var open = !dropdownService || !dropdownService.classList.contains('active');
        closeDropdown();
        if (open && dropdownService) {
          dropdownService.classList.add('active');
          if (dropdownToggle) dropdownToggle.setAttribute('aria-expanded', 'true');
        }
      }
      return;
    }

    if (target.closest('#navLinks a')) {
      e.stopPropagation();
      if (navLinks.classList.contains('active')) closeMenu();
      return;
    }

    if (!target.closest('.navbar') && navLinks.classList.contains('active')) {
      closeMenu();
    }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('active')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 768) closeMenu();
  });

  closeMenu();
})();
