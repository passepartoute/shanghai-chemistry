/* =========================================================================
   应用入口与 Hash 路由控制器（学生自学建构版）
   支持路由：
     #/map 或 #/map/:chapterId      — 20 节点知识依赖全景图
     #/learn 或 #/learn/:lessonId   — 7 节概念建构 2D 互动微课
     #/lab 或 #/lab/:searchKeyword  — 12 大核心实验库
     #/exp/:expId                   — 3D 实验台 / 探究导学自检台
     #/quiz 或 #/quiz/:mode         — 48 题带提示闯关与错题再练
     #/mistakes                     — 我的错题本 & 92 条高频易错翻卡
     #/help                         — 四步自学建构指南
   （兼容旧链接 #/design，自动平滑跳转至 #/learn）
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

    if (name === 'design') {
      name = 'learn';
      param = '';
    }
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

  var headerEl = document.querySelector('.topnav');
  function syncTopnavHeight() {
    if (headerEl) {
      document.documentElement.style.setProperty('--topnav-h', headerEl.offsetHeight + 'px');
    }
  }
  syncTopnavHeight();
  window.addEventListener('resize', syncTopnavHeight);
  if (window.ResizeObserver && headerEl) {
    new ResizeObserver(syncTopnavHeight).observe(headerEl);
  }

  window.addEventListener('hashchange', route);
  route();
})();
