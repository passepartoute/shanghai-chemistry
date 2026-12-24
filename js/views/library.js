/* =========================================================================
   视图：互动实验台目录（#/lab 或 #/lab/:searchQuery）
   面向学生自主实验操作实训与证据链探究（对标 2022 课标必做实验 + 2026 上海 15 分钟化学操作考）
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.lab = function (root, param) {
  var ui = CHEM.ui;
  var esc = ui.esc;

  var sortMode = 'domain'; // 'domain' | 'book' | 'ready-first'
  var activeDomain = 'all';
  var query = param ? decodeURIComponent(param) : '';

  var domainOrder = ['exp', 'matter', 'change', 'sol', 'acid', 'ctrl'];
  var domainDesc = {
    exp:    '气体发生（固液控速 / 固固加热 / 多孔隔板随开随停）、收集与检验验满基本功',
    matter: '空气含氧量测定、CO₂ 性质紫石蕊四花对照与霍夫曼电解水组成验证',
    change: '密闭 vs 敞口容器对照验证质量守恒定律，衔接微观原子守恒',
    sol:    '上海操作考王牌：粗盐提纯（溶解·过滤·蒸发）与一定溶质质量分数 NaCl 溶液配制',
    acid:   '指示剂与 pH 试纸规范测定、酸碱中和实时 pH/温度滴定曲线、碳酸盐与铵态氮肥鉴别',
    ctrl:   '白磷红磷燃烧三条件控制变量对照、金属活动性排序与铁钉生锈三试管对照'
  };

  var readyCount = CHEM.experiments.filter(CHEM.isReady).length;

  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">对标 2022 义务教育化学课标必做实验 · 2026 上海中考 15 分钟化学实验操作考试</div>' +
      '<h1 class="page-title">上海初中化学 ' + CHEM.experiments.length + ' 大核心实验自主探究台</h1>' +
      '<p class="page-sub">包含 <strong>' + readyCount + ' 个 Three.js 3D 沉浸实验台</strong>（O₂/CO₂ 制取检验、粗盐提纯全流程、NaCl 溶液定量配制、酸碱中和 pH/温度双传感器滴定）与 <strong>8 个证据链探究自检台</strong>，每个实验均配有上海操作考规范打卡清单、边做边想自测与易错排雷。</p>' +
      '<div class="pill-row" style="margin-top:10px;">' +
        '<span class="pill teal">⚡ 3D 沉浸实验台 ' + readyCount + ' 个</span>' +
        '<span class="pill blue">🧭 12 套操作考步骤自检 &amp; 证据链推演</span>' +
        '<span class="pill orange">🎯 配套真题闯关 + 错题本联动</span>' +
        '<a class="pill" style="color:var(--teal);border-color:#99f6e4;background:var(--teal-soft);" href="#/learn">🧠 想先练化学式/离子微观？去概念建构课 →</a>' +
      '</div>' +
    '</div>' +

    '<div class="lab-head">' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
        '<div class="seg" id="sort-seg">' +
          '<button class="active" data-s="domain">按知识主题</button>' +
          '<button data-s="book">按八/九年级教材顺序</button>' +
          '<button data-s="ready-first">⚡ 3D 实验台优先</button>' +
        '</div>' +
        '<div class="pill-row" id="domain-filters"></div>' +
      '</div>' +
      '<div id="search-banner"></div>' +
    '</div>' +

    '<div id="lab-list"></div>';

  var filtersEl = root.querySelector('#domain-filters');
  var listEl = root.querySelector('#lab-list');
  var searchBanner = root.querySelector('#search-banner');

  function renderFilters() {
    var counts = { all: CHEM.experiments.length };
    domainOrder.forEach(function (d) { counts[d] = 0; });
    CHEM.experiments.forEach(function (e) { counts[e.domain] = (counts[e.domain] || 0) + 1; });

    var html = '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部<span class="count">' + counts.all + '</span></button>';
    domainOrder.forEach(function (d) {
      var dom = CHEM.domains[d];
      html += '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' +
        esc(dom.name) + '<span class="count">' + counts[d] + '</span></button>';
    });
    filtersEl.innerHTML = html;
    filtersEl.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDomain = btn.dataset.d;
        renderFilters();
        renderList();
      });
    });
  }

  function cardHtml(e) {
    var dom = CHEM.domains[e.domain];
    var ready = CHEM.isReady(e);
    var c = CHEM.chapterById(e.chapter);
    var noStr = String(e.no).padStart(2, '0');
    return '<article class="card exp-card ' + (ready ? 'is-ready' : '') + '">' +
      '<a href="#/exp/' + e.id + '" class="exp-thumb" style="color:inherit;">' +
        '<span class="badge-no">#' + noStr + ' · ' + esc(e.type) + '</span>' +
        '<span class="badge-status pill ' + (ready ? 'teal' : 'blue') + '">' + (ready ? '⚡ 3D 沉浸实验台' : '🧭 探究导学自检台') + '</span>' +
        '<span aria-hidden="true">' + e.icon + '</span>' +
      '</a>' +
      '<div class="exp-body">' +
        '<div class="exp-meta">' +
          '<span class="dot" style="background:' + dom.hex + '"></span>' +
          '<span>' + esc(c.grade) + ' · ' + esc(e.section) + '《' + esc(c.short) + '》</span>' +
        '</div>' +
        '<h3 class="exp-title">' + esc(e.full) + '</h3>' +
        '<p class="exp-desc">' + esc(e.desc) + '</p>' +
      '</div>' +
      '<div class="exp-foot">' +
        '<span class="muted" style="font-size:12px;font-weight:600;">' + (ready ? '● 3D 自由操控 + 实时传感器/读数窗' : '○ 三步证据链推演 + 操作考勾选自检') + '</span>' +
        '<div class="links">' +
          '<a href="#/quiz/exp-' + e.id + '">考点自测</a>' +
          '<a href="#/exp/' + e.id + '" style="color:' + (ready ? 'var(--teal)' : 'var(--blue)') + ';">' + (ready ? '动手做实验 →' : '开始探究 →') + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderList() {
    var q = query.trim().toLowerCase();
    searchBanner.innerHTML = q
      ? '<span class="pill blue">搜索：“' + esc(query) + '” <button id="clear-q" style="border:0;background:none;color:inherit;cursor:pointer;font-weight:800;margin-left:4px;">✕</button></span>'
      : '';
    var clr = searchBanner.querySelector('#clear-q');
    if (clr) {
      clr.addEventListener('click', function () {
        query = '';
        var inp = document.getElementById('global-search');
        if (inp) inp.value = '';
        location.hash = '#/lab';
      });
    }

    var items = CHEM.experiments.filter(function (e) {
      if (activeDomain !== 'all' && e.domain !== activeDomain) return false;
      if (!q) return true;
      var c = CHEM.chapterById(e.chapter);
      return (e.title + e.full + e.desc + e.type + c.title + c.bookTag + e.section).toLowerCase().indexOf(q) >= 0;
    });

    if (!items.length) {
      listEl.innerHTML = '<div class="card card-pad muted" style="text-align:center;padding:42px;">没有匹配到实验或知识点，换个关键词（如“氧气”“溶液”“中和”“过滤”）试试吧。</div>';
      return;
    }

    if (sortMode === 'ready-first') {
      var readyGroup = items.filter(CHEM.isReady);
      var plannedGroup = items.filter(function (e) { return !CHEM.isReady(e); });
      var htmlR = '';
      if (readyGroup.length) {
        htmlR += '<h2 class="group-title">⚡ 3D 沉浸互动实验台<small>支持 360° 视角操控、误差情境实测（如仰俯视/未冷却）、传感器曲线与边做边想自检</small></h2>' +
          '<div class="exp-grid">' + readyGroup.map(cardHtml).join('') + '</div>';
      }
      if (plannedGroup.length) {
        htmlR += '<h2 class="group-title">🧭 课标必做实验探究导学自检台<small>三步证据链推演 · 上海操作考评分细则逐项勾选 · 易错说法翻卡排雷</small></h2>' +
          '<div class="exp-grid">' + plannedGroup.map(cardHtml).join('') + '</div>';
      }
      listEl.innerHTML = htmlR;
    } else if (sortMode === 'book') {
      var sorted = items.slice().sort(function (a, b) {
        var ca = CHEM.chapterById(a.chapter).no, cb = CHEM.chapterById(b.chapter).no;
        return ca !== cb ? ca - cb : a.no - b.no;
      });
      var byGrade = { '八年级': [], '九年级': [] };
      sorted.forEach(function (e) { byGrade[CHEM.chapterById(e.chapter).grade].push(e); });
      var htmlB = '';
      ['八年级', '九年级'].forEach(function (g) {
        if (!byGrade[g].length) return;
        htmlB += '<h2 class="group-title">沪科技版（五四学制）' + g + '全一册<small>按专题先后顺序排列 · 共 ' + byGrade[g].length + ' 个实验</small></h2>' +
          '<div class="exp-grid">' + byGrade[g].map(cardHtml).join('') + '</div>';
      });
      listEl.innerHTML = htmlB;
    } else {
      var htmlD = '';
      domainOrder.forEach(function (d) {
        var group = items.filter(function (e) { return e.domain === d; });
        if (!group.length) return;
        htmlD += '<h2 class="group-title">' + esc(CHEM.domains[d].name) + '<small>' + esc(domainDesc[d]) + '</small></h2>' +
          '<div class="exp-grid">' + group.map(cardHtml).join('') + '</div>';
      });
      listEl.innerHTML = htmlD;
    }
  }

  root.querySelectorAll('#sort-seg button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('#sort-seg button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      sortMode = btn.dataset.s;
      renderList();
    });
  });

  renderFilters();
  renderList();
};
