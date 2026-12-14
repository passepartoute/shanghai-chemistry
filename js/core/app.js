/* =========================================================================
   应用入口与 Hash 路由控制器
   支持路由：
     #/map 或 #/map/:chapterId
     #/lab 或 #/lab/:searchKeyword
     #/exp/:expId
     #/design 或 #/design/:expId
     #/mistakes
     #/help
   ========================================================================= */
(function () {
  var viewEl = document.getElementById('view');
  var navLinks = document.querySelectorAll('#nav-tabs a');
  var searchEl = document.getElementById('global-search');
  var activeCleanup = null;

  function route() {
    if (activeCleanup) {
      try { activeCleanup(); } catch (e) { /* ignore */ }
      activeCleanup = null;
    }

    var raw = (location.hash || '#/map').replace(/^#\/?/, '');
    var parts = raw.split('/');
    var name = parts[0] || 'map';
    var param = parts.slice(1).join('/');

    if (!CHEM.views[name]) name = 'map';

    var navName = name === 'exp' ? 'lab' : name;
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.dataset.nav === navName);
    });

    viewEl.classList.remove('full');
    viewEl.innerHTML = '';
    window.scrollTo(0, 0);

    var ret = CHEM.views[name](viewEl, param);
    if (typeof ret === 'function') activeCleanup = ret;
    CHEM.ui.updateProgress();
  }

  if (searchEl) {
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var q = searchEl.value.trim();
        location.hash = q ? '#/lab/' + encodeURIComponent(q) : '#/lab';
      }
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();
