(function () {
  function syncTheme() {
    var root = document.documentElement;
    var body = document.body;
    if (!body) return;
    var light = body.classList.contains('light-theme') || root.getAttribute('data-theme') === 'light';
    if (light !== body.classList.contains('light-theme')) {
      body.classList.toggle('light-theme', light);
    }
    var attr = light ? 'light' : 'dark';
    if (root.getAttribute('data-theme') !== attr) {
      root.setAttribute('data-theme', attr);
    }
  }

  document.addEventListener('DOMContentLoaded', syncTheme);
  if (window.MutationObserver) {
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    document.addEventListener('DOMContentLoaded', function () {
      new MutationObserver(syncTheme).observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
      });
    });
  }
})();
