/* =========================================================================
   应用入口与 Hash 路由控制器（学生自学建构版）
   支持路由：
     #/map 或 #/map/:chapterId      — 20 节点知识依赖全景图
     #/learn 或 #/learn/:lessonId   — 10 节概念建构 2D 互动微课
     #/lab 或 #/lab/:searchKeyword  — 12 大核心 Three.js 3D 实验库
     #/exp/:expId                   — 3D 沉浸实验台（含宏微符与探索打卡）
     #/quiz 或 #/quiz/:mode         — 80 题带提示闯关与错题再练
     #/mistakes                     — 我的错题本 & 92 条高频易错翻卡
     #/help                         — 四步自学建构指南 & 进度备份
   （兼容旧链接 #/design，自动平滑跳转至 #/learn）
   ========================================================================= */
(function () {
  var viewEl = document.getElementById('view');
  var navLinks = document.querySelectorAll('#nav-tabs a');
  var searchEl = document.getElementById('global-search');
  var mobileSearchBtn = document.getElementById('btn-mobile-search');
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
    searchEl.addEventListener('click', function () {
      CHEM.ui.openSearch(searchEl.value.trim());
      searchEl.blur();
    });
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || (e.key.length === 1 && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        var initVal = e.key === 'Enter' ? searchEl.value.trim() : (searchEl.value + e.key);
        searchEl.value = '';
        searchEl.blur();
        CHEM.ui.openSearch(initVal);
      }
    });
  }

  if (mobileSearchBtn) {
    mobileSearchBtn.addEventListener('click', function () {
      CHEM.ui.openSearch('');
    });
  }

  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      CHEM.ui.openSearch('');
    }
  });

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
