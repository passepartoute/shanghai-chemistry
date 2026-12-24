/* =========================================================================
   视图：2026 上海初中化学知识依赖全景图（#/map 或 #/map/:chapterId）
   面向学生自主建构学习：
   - 5阶×4行对称20节点知识依赖图谱、新旧教材变革避坑对比、移动端五阶抽屉
   - 三栏因果桥梁溯源详情卡（靠谁打底 / 通往哪里），一键联动「概念建构课」「3D实验台」与「章节闯关」
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.map = function (root, param) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;

  // 默认选中节点：c07《氧气与二氧化碳的制备》（既有丰富上下游依赖，又有已上线双气体 3D 实验台！）
  var selectedId = (param && CHEM.chapterById(param)) ? param : 'c07';
  var traceDeep = true;
  var activeSpine = 'all';
  var roadmapOpen = false;
  var roadmapTab = 'topics';
  var mobileStage = CHEM.chapterById(selectedId).stage;
  var mobileShowSvg = false;

  var NODE_W = 186, NODE_H = 74;
  var stageX = {};
  CHEM.stages.forEach(function (s) { stageX[s.id] = s.x; });

  var pos = {};
  CHEM.chapters.forEach(function (c) {
    pos[c.id] = { x: stageX[c.stage], y: c.y };
  });

  var directPre = {}, directPost = {};
  CHEM.chapters.forEach(function (c) { directPre[c.id] = []; directPost[c.id] = []; });
  CHEM.deps.forEach(function (d) {
    directPre[d[1]].push({ id: d[0], why: d[2] });
    directPost[d[0]].push({ id: d[1], why: d[2] });
  });

  function collectAncestors(startId, adj) {
    var visited = {};
    var q = [startId];
    while (q.length) {
      var cur = q.shift();
      (adj[cur] || []).forEach(function (item) {
        if (!visited[item.id] && item.id !== startId) {
          visited[item.id] = true;
          q.push(item.id);
        }
      });
    }
    return visited;
  }

  function matchSpine(c) {
    if (activeSpine === 'all') return true;
    if (activeSpine === 'ready') return CHEM.expsOfChapter(c.id).some(CHEM.isReady);
    if (activeSpine === 'has-exp') return CHEM.expsOfChapter(c.id).length > 0;
    return (c.spines || []).indexOf(activeSpine) >= 0;
  }

  var readyExpsCount = CHEM.experiments.filter(CHEM.isReady).length;
  var chg = CHEM.curriculumChanges;

  root.innerHTML =
    '<div class="page-head">' +
      '<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">对标 2024—2026 最新沪科技版（五·四学制）上海初中化学 · 学生自学导航图</div>' +
          '<h1 class="page-title">2026 上海初中化学知识依赖全景图：先学谁、靠什么、通往哪，一图看穿</h1>' +
          '<p class="page-sub">覆盖八年级 6 大专题 + 九年级 4 大专题 + 上海中考综合压轴（共 <strong>20 个核心模块 × ' + CHEM.deps.length + ' 条因果逻辑链</strong>）。卡壳时单击节点看 <strong style="color:var(--orange)">🟠 需先补哪块地基</strong> 与 <strong style="color:var(--teal)">🟢 学完能解锁什么</strong>，联动 <strong>' + (CHEM.lessonsMeta ? CHEM.lessonsMeta.length : 10) + ' 节 2D 概念推导课</strong>、<strong>' + readyExpsCount + ' 大 3D 实验台</strong>与 <strong>' + CHEM.quizzes.length + ' 题闯关自测</strong>。</p>' +
        '</div>' +
        '<div class="pill-row">' +
          '<button type="button" class="btn" id="btn-open-toolbox">🧰 溶解性 &amp; 颜色速查箱</button>' +
          '<a class="btn teal" href="#/learn">🧠 先去概念建构课看反应 →</a>' +
          '<button type="button" class="btn" id="btn-toggle-roadmap">📚 2026 新旧教材对比 &amp; 十大专题 ▾</button>' +
        '</div>' +
      '</div>' +
    '</div>' +

    /* 可折叠：2024—2026 上海新旧教材对比与十大专题导航（承袭 geometry-lab） */
    '<section class="card card-pad roadmap-panel hidden" id="roadmap-panel">' +
      '<div class="roadmap-header">' +
        '<div class="seg" id="roadmap-tabs">' +
          '<button type="button" class="active" data-rtab="topics">📚 沪科技版八、九年级 10 大专题路线</button>' +
          '<button type="button" data-rtab="changes">⚡ 2024—2026 新旧教材变革 &amp; 刷旧卷避坑表</button>' +
        '</div>' +
        '<span class="muted" style="font-size:12px;font-weight:600;">核对依据：上海科学技术出版社 八全(2024秋) / 九全(2025秋 · 2026届起适用)</span>' +
      '</div>' +

      '<div id="rm-pane-topics">' +
        '<div class="roadmap-grid">' +
          '<div class="roadmap-col">' +
            '<h4>📘 八年级全一册（上）· 专题 1~3</h4>' +
            '<p>• <strong>专题1 化学使生活更美好</strong>：变化判据、元素符号起步<br>• <strong>专题2 体验化学实验探究</strong>：仪器规范、蜡烛燃烧探究<br>• <strong>专题3 空气、氧气、二氧化碳</strong>：红磷测氧、O₂/CO₂性质与制备</p>' +
            '<div class="pill-row" style="margin-top:8px;">' +
              '<button class="btn small" data-focus-node="c01">变化 →</button>' +
              '<button class="btn small" data-focus-node="c03">实验操作 →</button>' +
              '<button class="btn small teal" data-focus-node="c07">⚡ O₂/CO₂制备 →</button>' +
            '</div>' +
          '</div>' +
          '<div class="roadmap-col">' +
            '<h4>📘 八年级全一册（下）· 专题 4~6</h4>' +
            '<p>• <strong>专题4 水的性质与组成</strong>：过滤净化、电解水正氧负氢<br>• <strong>专题5 物质的微观构成</strong>：分子原子离子、元素化合价、碳与CO<br>• <strong>专题6 化学变化及其表示</strong>：质量守恒定律、化学方程式计算</p>' +
            '<div class="pill-row" style="margin-top:8px;">' +
              '<button class="btn small" data-focus-node="c08">水的组成 →</button>' +
              '<button class="btn small" data-focus-node="c10">化合价化学式 →</button>' +
              '<button class="btn small" data-focus-node="c12">质量守恒 →</button>' +
            '</div>' +
          '</div>' +
          '<div class="roadmap-col">' +
            '<h4>📕 九年级全一册（上）· 专题 7~8</h4>' +
            '<p>• <strong>专题7 溶液</strong>：饱和状态、溶解度曲线结晶、粗盐提纯、溶质质量分数与溶液配制<br>• <strong>专题8 酸、碱、盐</strong>：指示剂与pH、浓酸烧碱、中和滴定、复分解反应与化肥</p>' +
            '<div class="pill-row" style="margin-top:8px;">' +
              '<button class="btn small teal" data-focus-node="c13">⚡ 溶解度/粗盐 →</button>' +
              '<button class="btn small teal" data-focus-node="c14">⚡ 溶液配制 →</button>' +
              '<button class="btn small teal" data-focus-node="c16">⚡ 酸碱盐/中和 →</button>' +
            '</div>' +
          '</div>' +
          '<div class="roadmap-col">' +
            '<h4>📕 九年级全一册（下）· 专题 9~10 &amp; 中考</h4>' +
            '<p>• <strong>专题9 化学反应的调控</strong>：燃烧三条件、反应速率调控、金属活动性与防锈<br>• <strong>专题10 化学与人类社会进步</strong>：氢能、营养健康、合成与复合材料<br>• <strong>上海中考综合</strong>：气体检验除杂顺序、化工流程推断</p>' +
            '<div class="pill-row" style="margin-top:8px;">' +
              '<button class="btn small" data-focus-node="c17">燃烧调控 →</button>' +
              '<button class="btn small" data-focus-node="c18">金属防锈 →</button>' +
              '<button class="btn small primary" data-focus-node="c20">🔥 中考压轴 →</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div id="rm-pane-changes" class="hidden">' +
        '<div class="callout" style="margin-bottom:12px;">' +
          '<strong>' + chg.headline + '</strong>' +
          '<ul style="margin:6px 0 0;padding-left:18px;">' +
            chg.highlights.map(function (h) { return '<li>' + h + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        '<div style="overflow-x:auto;">' +
          '<table class="compare-table">' +
            '<thead><tr><th style="width:165px;">对比维度</th><th>旧版上海九年级化学（上、下册）</th><th>2024—2026 沪科技版（五四学制 · 八全 + 九全）</th></tr></thead>' +
            '<tbody>' +
              chg.comparisonRows.map(function (r) {
                return '<tr><td><strong>' + esc(r.dim) + '</strong></td><td>' + r.oldVer + '</td><td>' + r.newVer + '</td></tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
    '</section>' +

    /* 主图谱卡片 */
    '<section class="card map-card" id="map-card">' +
      '<div class="map-toolbar">' +
        '<span class="label">主干滤镜：</span>' +
        '<div class="pill-row" id="spine-filters">' +
          '<button class="chip active" data-s="all">🌐 全部 20 模块</button>' +
          '<button class="chip" data-s="micro">🔬 微观与元素</button>' +
          '<button class="chip" data-s="calc">⚖️ 定量与溶液</button>' +
          '<button class="chip" data-s="exp">🧪 实验探究主线</button>' +
          '<button class="chip" data-s="exam">🔥 上海中考压轴溯源</button>' +
          '<button class="chip" data-s="ready">⚡ 已上线 3D 实验 (' + readyExpsCount + ')</button>' +
        '</div>' +
        '<div style="margin-left:auto;display:flex;gap:8px;align-items:center;">' +
          '<button class="btn small" id="btn-trace-deep">🔗 整链溯源：开</button>' +
          '<button class="btn small" id="btn-reset-master">↺ 重置掌握</button>' +
        '</div>' +
      '</div>' +

      /* 移动端五阶分栏抽屉 */
      '<div class="fw-mobile-deck" id="fw-mobile-deck"></div>' +

      /* 桌面端 5阶×4行 对称依赖图谱 */
      '<div class="map-svg-wrap">' +
        '<svg class="map-svg" id="map-svg" viewBox="0 0 1120 492" aria-label="2026上海初中化学20节点知识依赖全景图"></svg>' +
      '</div>' +

      '<div class="map-legend">' +
        '<span><i style="background:var(--blue)"></i>当前选中模块</span>' +
        '<span><i style="background:var(--orange)"></i>前置基础（实线=直接依赖 / 虚线=底层根基）</span>' +
        '<span><i style="background:var(--teal)"></i>后续进阶（实线=直接解锁 / 虚线=远期辐射）</span>' +
        '<span style="margin-left:auto;">💡 单击节点溯源因果链 · 双击含实验节点直达互动实验台</span>' +
      '</div>' +
    '</section>' +

    /* 三栏因果溯源详情面板（融合 geometry-lab 三栏 + physics 公式/易错点/实验卡片） */
    '<section class="card card-pad inspector-card" id="inspector-mount" aria-live="polite"></section>' +

    /* 底部全学段 20 模块文字速查总表 */
    '<details class="card summary-drawer" open>' +
      '<summary>' +
        '<span>📋 2026 上海初中化学 20 大核心模块“前置基础 ↔ 后续解锁 ↔ 关联必做实验”速查总表</span>' +
        '<span class="pill blue">点击收起 / 展开</span>' +
      '</summary>' +
      '<div style="overflow-x:auto;padding:0 14px 14px;">' +
        '<table class="summary-table">' +
          '<thead><tr><th style="width:215px;">教材坐标与模块</th><th>🧱 直接前置基础（靠谁打底）</th><th>🚀 直接解锁进阶（通往哪里）</th><th style="width:245px;">🧪 关联实验 &amp; 快捷操作</th></tr></thead>' +
          '<tbody id="matrix-tbody"></tbody>' +
        '</table>' +
      '</div>' +
    '</details>';

  var svg = root.querySelector('#map-svg');
  var mobileDeckEl = root.querySelector('#fw-mobile-deck');
  var mapCardEl = root.querySelector('#map-card');
  var inspectorEl = root.querySelector('#inspector-mount');
  var matrixTbody = root.querySelector('#matrix-tbody');

  /* ---------------- 1. 渲染 5 阶对称 SVG 图谱 ---------------- */
  function renderGraph() {
    var dPreMap = {}, dPostMap = {};
    (directPre[selectedId] || []).forEach(function (x) { dPreMap[x.id] = true; });
    (directPost[selectedId] || []).forEach(function (x) { dPostMap[x.id] = true; });
    var allPre = traceDeep ? collectAncestors(selectedId, directPre) : dPreMap;
    var allPost = traceDeep ? collectAncestors(selectedId, directPost) : dPostMap;
    var spineFiltering = activeSpine !== 'all';

    var parts = [];
    parts.push(
      '<defs>' +
        '<marker id="chem-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#cbd5e1"/></marker>' +
        '<marker id="chem-arr-pre" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#ea7a12"/></marker>' +
        '<marker id="chem-arr-post" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0d9488"/></marker>' +
      '</defs>'
    );

    // 5 大进阶泳道立柱背景
    CHEM.stages.forEach(function (s, idx) {
      var colW = 204;
      var cx = s.x - colW / 2;
      parts.push(
        '<rect class="stage-col-bg ' + (idx % 2 === 1 ? 'even' : '') + '" x="' + cx + '" y="10" width="' + colW + '" height="472" rx="12"/>' +
        '<text class="stage-col-title" x="' + s.x + '" y="31" text-anchor="middle">' + esc(s.title) + '</text>' +
        '<text class="stage-col-sub" x="' + s.x + '" y="47" text-anchor="middle">' + esc(s.sub) + '</text>'
      );
    });

    // 八年级 / 九年级分界标尺线（位于第3阶与第4阶之间 x = 670.5）
    parts.push('<line x1="670.5" y1="12" x2="670.5" y2="480" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="5 5" opacity="0.65"/>');

    // 绘制 48 条因果依赖连线
    parts.push('<g id="chem-edges">');
    CHEM.deps.forEach(function (d) {
      var u = d[0], v = d[1];
      var a = pos[u], b = pos[v];
      var cu = CHEM.chapterById(u), cv = CHEM.chapterById(v);
      var path;
      if (b.x > a.x + 10) {
        var x1 = a.x + NODE_W / 2;
        var y1 = a.y;
        var x2 = b.x - NODE_W / 2;
        var y2 = b.y;
        var dx = Math.max(38, (x2 - x1) * 0.45);
        path = 'M' + x1 + ',' + y1 + ' C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
      } else {
        // 同阶上下依赖：沿右侧弧线或上下缘平滑连接
        var sy = b.y > a.y ? a.y + NODE_H / 2 : a.y - NODE_H / 2;
        var ty = b.y > a.y ? b.y - NODE_H / 2 : b.y + NODE_H / 2;
        if (Math.abs(b.y - a.y) > 130) {
          // 跨行同列：向右微弯绕过中间节点
          var sideX = a.x + NODE_W / 2;
          var bulge = a.x + NODE_W / 2 + 18;
          path = 'M' + sideX + ',' + a.y + ' C' + bulge + ',' + a.y + ' ' + bulge + ',' + b.y + ' ' + sideX + ',' + b.y;
        } else {
          var my = (sy + ty) / 2;
          path = 'M' + a.x + ',' + sy + ' C' + a.x + ',' + my + ' ' + b.x + ',' + my + ' ' + b.x + ',' + ty;
        }
      }

      var cls = 'fw-edge';
      var marker = 'url(#chem-arr)';
      var edgeInSpine = matchSpine(cu) && matchSpine(cv);

      if (spineFiltering && !edgeInSpine) {
        cls += ' dim';
      } else if (v === selectedId) {
        cls += ' pre-direct';
        marker = 'url(#chem-arr-pre)';
      } else if (u === selectedId) {
        cls += ' post-direct';
        marker = 'url(#chem-arr-post)';
      } else if (traceDeep && allPre[u] && allPre[v]) {
        cls += ' pre-deep';
        marker = 'url(#chem-arr-pre)';
      } else if (traceDeep && allPost[u] && allPost[v]) {
        cls += ' post-deep';
        marker = 'url(#chem-arr-post)';
      } else if (!spineFiltering) {
        cls += ' dim';
      }

      parts.push('<path class="' + cls + '" d="' + path + '" marker-end="' + marker + '"/>');
    });
    parts.push('</g>');

    // 绘制 20 个模块节点
    parts.push('<g id="chem-nodes">');
    CHEM.chapters.forEach(function (c) {
      var p = pos[c.id];
      var nx = p.x - NODE_W / 2;
      var ny = p.y - NODE_H / 2;
      var dom = CHEM.domains[c.domain];
      var exps = CHEM.expsOfChapter(c.id);
      var hasReady = exps.some(CHEM.isReady);
      var mastered = CHEM.store.isMastered(c.id);

      var isSel = c.id === selectedId;
      var isPreD = !!dPreMap[c.id];
      var isPostD = !!dPostMap[c.id];
      var isPreDeep = !isPreD && !!allPre[c.id];
      var isPostDeep = !isPostD && !!allPost[c.id];

      var roleCls = '';
      if (isSel) roleCls = 'is-selected';
      else if (isPreD) roleCls = 'is-pre-direct';
      else if (isPostD) roleCls = 'is-next-direct';
      else if (isPreDeep) roleCls = 'is-pre-deep';
      else if (isPostDeep) roleCls = 'is-next-deep';
      else if (!spineFiltering) roleCls = 'is-dim';

      if (spineFiltering && !matchSpine(c) && !isSel) {
        roleCls = 'is-dim';
      }

      var relLabel = isSel ? '当前焦点'
        : isPreD ? '直接前置'
        : isPostD ? '直接解锁'
        : isPreDeep ? '底层根基'
        : isPostDeep ? '远期进阶'
        : '';

      var subBadge = hasReady
        ? ('⚡ 3D实验已上线' + (mastered ? ' · ✓' : ''))
        : exps.length
        ? ('🧪 含必做实验(' + exps.length + ')' + (mastered ? ' · ✓' : ''))
        : (mastered ? '✅ 已标记掌握' : '📘 核心知识模块');

      parts.push(
        '<g class="fw-node ' + roleCls + (hasReady ? ' has-ready' : '') + '" data-cid="' + c.id + '" role="button" tabindex="0" aria-label="' + esc(c.bookTag + ' ' + c.title) + '">' +
          '<rect class="fw-node-rect" x="' + nx + '" y="' + ny + '" width="' + NODE_W + '" height="' + NODE_H + '" rx="11"/>' +
          '<rect x="' + nx + '" y="' + (ny + 3) + '" width="5" height="' + (NODE_H - 6) + '" rx="2.5" fill="' + dom.hex + '"/>' +
          (relLabel
            ? '<rect class="fw-rel-pill" x="' + (nx + NODE_W - 62) + '" y="' + (ny - 9) + '" width="56" height="18" rx="9"/>' +
              '<text class="fw-rel-text" x="' + (nx + NODE_W - 34) + '" y="' + (ny + 3.5) + '" text-anchor="middle">' + relLabel + '</text>'
            : '') +
          '<text class="fw-node-book" x="' + (nx + 13) + '" y="' + (ny + 19) + '" fill="' + dom.hex + '">' + esc(c.bookTag) + '</text>' +
          (mastered && !relLabel ? '<text x="' + (nx + NODE_W - 10) + '" y="' + (ny + 19) + '" text-anchor="end" font-size="12" font-weight="800" fill="#0d9488">✓</text>' : '') +
          '<text class="fw-node-title" x="' + (nx + 13) + '" y="' + (ny + 42) + '">' + esc(c.short || c.title) + '</text>' +
          '<text class="fw-node-sub" x="' + (nx + 13) + '" y="' + (ny + 61) + '">' + esc(subBadge) + '</text>' +
        '</g>'
      );
    });
    parts.push('</g>');

    svg.innerHTML = parts.join('');

    svg.querySelectorAll('[data-cid]').forEach(function (g) {
      var cid = g.getAttribute('data-cid');
      g.addEventListener('click', function () {
        selectedId = cid;
        mobileStage = CHEM.chapterById(cid).stage;
        renderAll();
      });
      g.addEventListener('dblclick', function () {
        var exps = CHEM.expsOfChapter(cid);
        var readyExp = exps.find(CHEM.isReady) || exps[0];
        if (readyExp) {
          location.hash = '#/exp/' + readyExp.id;
        } else {
          ui.toast('该模块为理论核心章，可在下方点击关联前置/后续实验');
        }
      });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectedId = cid;
          mobileStage = CHEM.chapterById(cid).stage;
          renderAll();
        }
      });
    });
  }

  /* ---------------- 2. 渲染移动端五阶抽屉 ---------------- */
  function renderMobileDeck() {
    var dPreMap = {}, dPostMap = {};
    (directPre[selectedId] || []).forEach(function (x) { dPreMap[x.id] = true; });
    (directPost[selectedId] || []).forEach(function (x) { dPostMap[x.id] = true; });

    var tabsHtml = CHEM.stages.map(function (s) {
      var active = s.id === mobileStage;
      return '<button type="button" class="fw-m-tab ' + (active ? 'is-active' : '') + '" data-mstage="' + s.id + '">' + s.id + '阶·' + esc(s.short) + '</button>';
    }).join('');

    var cardsHtml = CHEM.chapters.filter(function (c) { return c.stage === mobileStage; }).map(function (c) {
      var cls = c.id === selectedId ? 'is-selected' : dPreMap[c.id] ? 'is-pre' : dPostMap[c.id] ? 'is-next' : '';
      var badge = c.id === selectedId ? '<span class="fw-m-badge sel">当前</span>'
        : dPreMap[c.id] ? '<span class="fw-m-badge pre">直接前置</span>'
        : dPostMap[c.id] ? '<span class="fw-m-badge next">直接解锁</span>' : '';
      var exps = CHEM.expsOfChapter(c.id);
      var readyExp = exps.find(CHEM.isReady);
      return '<div class="fw-m-card ' + cls + '" data-mcid="' + c.id + '">' +
        '<div class="fw-m-top"><span>' + esc(c.bookTag) + (CHEM.store.isMastered(c.id) ? ' ✓' : '') + '</span>' + badge + '</div>' +
        '<div style="font-weight:800;font-size:14px;margin:4px 0 2px;">' + esc(c.title) + '</div>' +
        '<div class="muted" style="font-size:12px;">' + (readyExp ? '⚡ 3D实验：' + esc(readyExp.title) : (exps.length ? '🧪 必做实验：' + esc(exps[0].title) : '📘 核心知识模块')) + '</div>' +
      '</div>';
    }).join('');

    mobileDeckEl.innerHTML =
      '<div class="fw-m-head">' +
        '<div class="fw-m-tabs">' + tabsHtml + '</div>' +
        '<button type="button" class="btn small" id="btn-m-svg">' + (mobileShowSvg ? '收起大图' : '🗺️ 全景大图') + '</button>' +
      '</div>' +
      '<div class="fw-m-grid">' + cardsHtml + '</div>';

    mapCardEl.classList.toggle('show-mobile-svg', mobileShowSvg);

    mobileDeckEl.querySelectorAll('[data-mstage]').forEach(function (b) {
      b.addEventListener('click', function () {
        mobileStage = +b.getAttribute('data-mstage');
        renderMobileDeck();
      });
    });
    mobileDeckEl.querySelector('#btn-m-svg').addEventListener('click', function () {
      mobileShowSvg = !mobileShowSvg;
      renderMobileDeck();
    });
    mobileDeckEl.querySelectorAll('[data-mcid]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedId = el.getAttribute('data-mcid');
        renderAll();
      });
    });
  }

  /* ---------------- 3. 渲染三栏因果桥梁溯源详情卡 ---------------- */
  function renderInspector() {
    var c = CHEM.chapterById(selectedId);
    if (!c) return;
    var dom = CHEM.domains[c.domain];
    var preList = directPre[c.id] || [];
    var postList = directPost[c.id] || [];
    var allPreCount = Object.keys(collectAncestors(c.id, directPre)).length;
    var allPostCount = Object.keys(collectAncestors(c.id, directPost)).length;
    var mastered = CHEM.store.isMastered(c.id);
    var unmasteredPre = preList.filter(function (item) { return !CHEM.store.isMastered(item.id); });
    var exps = CHEM.expsOfChapter(c.id);

    var readyBanner = mastered
      ? '<div class="callout teal">✅ 已标记<strong>已掌握</strong>！可点右侧「直接解锁进阶」继续向下游推进。</div>'
      : unmasteredPre.length === 0
      ? '<div class="callout teal">🟢 <strong>前置条件已齐备！</strong>可直接学习本模块并开展实验探究。</div>'
      : '<div class="callout">💡 建议先巩固直接前置：<strong>' + unmasteredPre.map(function (x) { return esc(CHEM.chapterById(x.id).short); }).join('、') + '</strong>（共 ' + unmasteredPre.length + ' 项未标记掌握）</div>';

    var mappedLesson = (CHEM.chapterLessonMap && CHEM.chapterLessonMap[c.id]) || '';
    var selfStudyActions =
      '<div class="pill-row" style="margin-top:10px;">' +
        (mappedLesson
          ? '<a class="btn small teal" href="#/learn/' + mappedLesson + '">🧠 进互动概念课亲手推导 →</a>'
          : '<a class="btn small" href="#/learn/summary">📋 查写反应四步法 &amp; 溶解性表</a>') +
        '<a class="btn small primary" href="#/quiz/chap-' + c.id + '">🎯 测一测本章真题 →</a>' +
      '</div>';

    var expCardsHtml = exps.length
      ? '<div style="margin-top:12px;">' +
          '<div style="font-size:12.5px;font-weight:800;color:var(--muted);margin-bottom:6px;">🧪 本模块关联课标必做 / 上海操作考实验</div>' +
          exps.map(function (e) {
            var rdy = CHEM.isReady(e);
            return '<div class="exp-inline-card ' + (rdy ? 'is-ready' : '') + '">' +
              '<div>' +
                '<div style="font-weight:800;font-size:13.5px;">' + e.icon + ' #' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</div>' +
                '<div class="muted" style="font-size:11.5px;">' + (rdy ? '⚡ 3D 沉浸实验台 · 支持亲手操作与边做边想' : '🧭 含三步证据链推演 · 操作考自检清单 · 易错排雷') + '</div>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-shrink:0;">' +
                '<a class="btn small" href="#/quiz/exp-' + e.id + '">自测</a>' +
                '<a class="btn small ' + (rdy ? 'teal' : 'primary') + '" href="#/exp/' + e.id + '">' + (rdy ? '⚡ 动手做实验 →' : '探究导学 →') + '</a>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>'
      : '';

    var preCardsHtml = preList.length
      ? preList.map(function (item) {
          var fn = CHEM.chapterById(item.id);
          var done = CHEM.store.isMastered(fn.id);
          var fnExps = CHEM.expsOfChapter(fn.id);
          var tag = fnExps.some(CHEM.isReady) ? '⚡ 有3D实验' : (fnExps.length ? '🧪 含实验' : '溯源 →');
          return '<button type="button" class="dep-card is-pre" data-jump-cid="' + fn.id + '">' +
            '<div class="dep-card-head">' +
              '<strong>' + (done ? '✅ ' : '🧱 ') + esc(fn.bookTag) + ' · ' + esc(fn.title) + '</strong>' +
              '<span class="dep-card-tag">' + tag + '</span>' +
            '</div>' +
            '<div class="dep-card-why">' + esc(item.why) + '</div>' +
          '</button>';
        }).join('')
      : '<div class="callout teal">🌱 这是整个上海初中化学知识体系的<strong>起始基石模块</strong>，无需前置化学章节，从生活现象直接出发！</div>';

    var postCardsHtml = postList.length
      ? postList.map(function (item) {
          var tn = CHEM.chapterById(item.id);
          var tnExps = CHEM.expsOfChapter(tn.id);
          var tag = tnExps.some(CHEM.isReady) ? '⚡ 有3D实验' : (tnExps.length ? '🧪 含实验' : '进阶 →');
          return '<button type="button" class="dep-card is-next" data-jump-cid="' + tn.id + '">' +
            '<div class="dep-card-head">' +
              '<strong>🚀 ' + esc(tn.bookTag) + ' · ' + esc(tn.title) + '</strong>' +
              '<span class="dep-card-tag">' + tag + '</span>' +
            '</div>' +
            '<div class="dep-card-why">' + esc(item.why) + '</div>' +
          '</button>';
        }).join('')
      : '<div class="callout blue">🏆 这是上海中考化学与跨学科综合测试的<strong>终极压轴收束出口</strong>，统合全学段气体、溶液、酸碱盐与定量推理！</div>';

    inspectorEl.innerHTML =
      '<div class="inspector-grid">' +
        /* 左栏：当前模块考点、化学方程式、易错点与实验直达 */
        '<div class="insp-col">' +
          '<div class="insp-head">' +
            '<div>' +
              '<div class="pill-row">' +
                '<span class="pill" style="background:' + dom.hex + '18;color:' + dom.hex + ';">' + esc(dom.name) + '</span>' +
                '<span class="pill">' + esc(c.bookTag) + '</span>' +
              '</div>' +
              '<h3>' + esc(c.title) + '</h3>' +
              '<div class="muted" style="font-size:12px;">对应教材：' + c.sections.map(esc).join(' ｜ ') + '</div>' +
            '</div>' +
            '<button type="button" class="btn small ' + (mastered ? 'teal' : '') + '" id="btn-toggle-master">' +
              (mastered ? '✅ 已掌握' : '⬜ 标记掌握') +
            '</button>' +
          '</div>' +

          '<p style="margin:6px 0 10px;font-size:13.5px;line-height:1.68;color:#334155;">' + esc(c.summary) + '</p>' +

          '<div class="kpi-strip">' +
            '<div class="kpi-box"><span class="muted">直接前置 / 底层根基</span><strong>' + preList.length + ' / ' + allPreCount + ' 模块</strong></div>' +
            '<div class="kpi-box"><span class="muted">直接解锁 / 远期辐射</span><strong>' + postList.length + ' / ' + allPostCount + ' 模块</strong></div>' +
          '</div>' +

          readyBanner +
          selfStudyActions +
          expCardsHtml +

          '<div style="margin-top:14px;">' +
            '<div style="font-size:13px;font-weight:800;margin-bottom:6px;">🔑 核心考点清单</div>' +
            '<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.75;">' +
              c.keyPoints.map(function (kp) { return '<li>' + chem(kp) + '</li>'; }).join('') +
            '</ul>' +
          '</div>' +

          (c.formulas && c.formulas.length
            ? '<div style="margin-top:12px;">' +
                '<div style="font-size:13px;font-weight:800;margin-bottom:6px;">🧪 必备方程式 / 定量关系</div>' +
                c.formulas.map(function (f) { return '<code class="formula-tag">' + chem(f) + '</code>'; }).join('') +
              '</div>'
            : '') +

          (c.pitfalls && c.pitfalls.length
            ? '<div style="margin-top:12px;">' +
                '<div style="font-size:13px;font-weight:800;color:var(--red);margin-bottom:6px;">⚠️ 上海高频失分易错坑</div>' +
                '<ul style="margin:0;padding-left:18px;font-size:12.8px;line-height:1.72;color:#7f1d1d;">' +
                  c.pitfalls.map(function (p) { return '<li>' + chem(p) + '</li>'; }).join('') +
                '</ul>' +
              '</div>'
            : '') +
        '</div>' +

        /* 中栏：直接前置基础（靠谁打底） */
        '<div class="insp-col">' +
          '<div class="dep-col-title is-pre"><span>🧱 直接前置基础（靠谁打底？）</span><span>' + preList.length + ' 项</span></div>' +
          preCardsHtml +
        '</div>' +

        /* 右栏：直接解锁进阶（通往哪里） */
        '<div class="insp-col">' +
          '<div class="dep-col-title is-next"><span>🚀 直接解锁进阶（通往哪里？）</span><span>' + postList.length + ' 项</span></div>' +
          postCardsHtml +
        '</div>' +
      '</div>';

    inspectorEl.querySelector('#btn-toggle-master').addEventListener('click', function () {
      CHEM.store.toggleMastered(c.id);
      ui.updateProgress();
      renderAll();
    });

    inspectorEl.querySelectorAll('[data-jump-cid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedId = btn.getAttribute('data-jump-cid');
        mobileStage = CHEM.chapterById(selectedId).stage;
        renderAll();
      });
    });
  }

  /* ---------------- 4. 渲染底部 20 模块速查总表 ---------------- */
  function renderMatrix() {
    matrixTbody.innerHTML = CHEM.chapters.map(function (c) {
      var pres = (directPre[c.id] || []).map(function (x) { return CHEM.chapterById(x.id).short; });
      var posts = (directPost[c.id] || []).map(function (x) { return CHEM.chapterById(x.id).short; });
      var exps = CHEM.expsOfChapter(c.id);
      var expHtml = exps.length
        ? exps.map(function (e) {
            var rdy = CHEM.isReady(e);
            return '<a class="btn small ' + (rdy ? 'teal' : '') + '" style="margin:0 4px 4px 0;" href="#/exp/' + e.id + '">' +
              (rdy ? '⚡ ' : '🧪 ') + esc(e.title) + '</a>';
          }).join('')
        : '<button type="button" class="btn small" data-table-focus="' + c.id + '">🔍 图谱定位</button>';

      return '<tr>' +
        '<td><strong>' + esc(c.bookTag) + '</strong><br>' + esc(c.title) + '</td>' +
        '<td>' + (pres.length ? esc(pres.join('、')) : '<em class="muted">起始基石模块</em>') + '</td>' +
        '<td>' + (posts.length ? esc(posts.join('、')) : '<em class="muted">上海中考终极压轴出口</em>') + '</td>' +
        '<td>' + expHtml + '</td>' +
      '</tr>';
    }).join('');

    matrixTbody.querySelectorAll('[data-table-focus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedId = btn.getAttribute('data-table-focus');
        mobileStage = CHEM.chapterById(selectedId).stage;
        renderAll();
        mapCardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderAll() {
    renderGraph();
    renderMobileDeck();
    renderInspector();
  }

  /* ---------------- 交互事件绑定 ---------------- */
  var btnToolbox = root.querySelector('#btn-open-toolbox');
  if (btnToolbox) {
    btnToolbox.addEventListener('click', function () { ui.openToolbox('sol'); });
  }
  var roadmapPanel = root.querySelector('#roadmap-panel');
  var btnRoadmap = root.querySelector('#btn-toggle-roadmap');
  btnRoadmap.addEventListener('click', function () {
    roadmapOpen = !roadmapOpen;
    roadmapPanel.classList.toggle('hidden', !roadmapOpen);
    btnRoadmap.classList.toggle('primary', roadmapOpen);
  });

  root.querySelectorAll('#roadmap-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      roadmapTab = btn.getAttribute('data-rtab');
      root.querySelectorAll('#roadmap-tabs button').forEach(function (b) { b.classList.toggle('active', b === btn); });
      root.querySelector('#rm-pane-topics').classList.toggle('hidden', roadmapTab !== 'topics');
      root.querySelector('#rm-pane-changes').classList.toggle('hidden', roadmapTab !== 'changes');
    });
  });

  root.querySelectorAll('[data-focus-node]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedId = btn.getAttribute('data-focus-node');
      mobileStage = CHEM.chapterById(selectedId).stage;
      renderAll();
      inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  root.querySelectorAll('#spine-filters .chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeSpine = btn.getAttribute('data-s');
      root.querySelectorAll('#spine-filters .chip').forEach(function (b) { b.classList.toggle('active', b === btn); });
      if (activeSpine === 'micro') selectedId = 'c10';
      else if (activeSpine === 'calc') selectedId = 'c14';
      else if (activeSpine === 'exp') selectedId = 'c07';
      else if (activeSpine === 'exam') selectedId = 'c20';
      else if (activeSpine === 'ready') selectedId = 'c07';
      mobileStage = CHEM.chapterById(selectedId).stage;
      renderAll();
    });
  });

  var btnDeep = root.querySelector('#btn-trace-deep');
  btnDeep.addEventListener('click', function () {
    traceDeep = !traceDeep;
    btnDeep.textContent = traceDeep ? '🔗 整链溯源：开' : '🔗 整链溯源：关';
    renderAll();
  });

  root.querySelector('#btn-reset-master').addEventListener('click', function () {
    CHEM.store.resetMastered();
    ui.updateProgress();
    ui.toast('已重置掌握进度（保留起始第1课）');
    renderAll();
  });

  renderMatrix();
  renderAll();
};
