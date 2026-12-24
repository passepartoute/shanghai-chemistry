/* =========================================================================
   视图：化学互动实验工作台 & 自主探究导学台（#/exp/:id）
   面向学生自学建构：
   - 情况 A（探究导学自检台）：把核心必做实验拆成「① 先想一想认知冲突 → ② 证据链推演与上海操作考逐项打卡 → ③ 易错判断翻卡排雷」，无缝衔接概念建构课与专项闯关！
   - 情况 B（Three.js 3D 沉浸实验台）：360° 仪器操作 + 右上角实时读数/传感器曲线窗 + 「学习工具」菜单 + 底栏「边做边想 · 探究自检」！
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.exp = function (root, id) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;
  var exp = CHEM.expById(id) || CHEM.experiments[0];
  var chap = CHEM.chapterById(exp.chapter);
  var mod = exp.module && CHEM.modules[exp.module];
  var mappedLesson = (CHEM.chapterLessonMap && CHEM.chapterLessonMap[chap.id]) || 'formula';

  /* ---------- 情况 A：学生探究导学 & 操作考步骤自检工作台 ---------- */
  if (!mod) {
    var readyExps = CHEM.experiments.filter(CHEM.isReady);
    var pitfalls = exp.pitfalls || [];
    var inq = exp.design || {};
    var revealedPits = {};

    function renderGuidedBench() {
      var pts = exp.examPoints || [];
      var checkedCount = pts.filter(function (_, i) { return CHEM.store.isExpChecked(exp.id, i); }).length;

      root.innerHTML =
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap;">' +
          '<a class="btn small" href="#/lab">← 返回实验库</a>' +
          '<a class="btn small" href="#/map/' + chap.id + '">🗺️ 在知识地图中溯源</a>' +
          '<a class="btn small teal" href="#/learn/' + mappedLesson + '">🧠 去关联概念建构课</a>' +
          '<a class="btn small primary" style="margin-left:auto;" href="#/quiz/exp-' + exp.id + '">🎯 测一测本实验真题 →</a>' +
        '</div>' +

        '<div class="card card-pad" style="max-width:960px;margin:0 auto;">' +
          '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">' +
            '<div style="font-size:48px;width:78px;height:78px;border-radius:16px;background:var(--teal-soft);display:grid;place-items:center;">' + exp.icon + '</div>' +
            '<div style="flex:1;min-width:240px;">' +
              '<div class="pill-row">' +
                '<span class="pill blue">实验 #' + String(exp.no).padStart(2, '0') + ' · ' + esc(exp.type) + '</span>' +
                '<span class="pill teal">操作规范已自检 ' + checkedCount + ' / ' + pts.length + ' 项</span>' +
              '</div>' +
              '<h2 style="margin:6px 0 4px;font-size:22px;">' + esc(exp.full) + '</h2>' +
              '<div class="muted" style="font-size:13px;">' + esc(ui.chapterTag(exp)) + '</div>' +
            '</div>' +
          '</div>' +

          '<p style="margin:14px 0;line-height:1.8;font-size:14.5px;color:#334155;">' + chem(exp.desc) + '</p>' +

          /* 三步建构导学卡（由原悬念/证据链/排坑转化为学生第一视角思考卡） */
          (inq.hook && inq.ladder
            ? '<div class="three-steps" style="margin:16px 0;">' +
                '<div class="step-card hook">' +
                  '<div class="k">1 先想一想 · 核心追问</div>' +
                  '<h4>' + chem(inq.hook.title) + '</h4>' +
                  '<p>' + chem(inq.hook.desc) + '</p>' +
                '</div>' +
                '<div class="step-card ladder">' +
                  '<div class="k">2 证据链拆解 · 操作 → 现象 → 结论</div>' +
                  '<h4>' + chem(inq.ladder.title) + '</h4>' +
                  '<p>' + chem(inq.ladder.desc) + '</p>' +
                '</div>' +
                (inq.pit
                  ? '<div class="step-card pit">' +
                      '<div class="k">3 考场避坑 · 最易扣分点</div>' +
                      '<h4>' + chem(inq.pit.title) + '</h4>' +
                      '<p>' + chem(inq.pit.desc) + '</p>' +
                    '</div>'
                  : '') +
              '</div>'
            : '') +

          /* 可交互勾选的上海实验操作考规范自检清单 */
          (pts.length
            ? '<div style="margin-top:16px;">' +
                '<h4 style="margin:0 0 8px;font-size:15px;">✅ 上海实验操作考规范步骤自检（点击逐项复盘打卡）</h4>' +
                '<div class="exp-checklist-grid">' +
                  pts.map(function (pt, idx) {
                    var done = CHEM.store.isExpChecked(exp.id, idx);
                    return '<button type="button" class="exp-selfcheck-item ' + (done ? 'is-done' : '') + '" data-exp-chk="' + idx + '">' +
                      '<span class="chk-box">' + (done ? '✓' : (idx + 1)) + '</span>' +
                      '<span>' + chem(pt) + '</span>' +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +

          ((exp.formulas || chap.formulas) && (exp.formulas || chap.formulas).length
            ? '<div style="margin-top:16px;">' +
                '<h4 style="margin:0 0 8px;font-size:15px;">🧪 核心化学反应方程式 / 定量原理</h4>' +
                (exp.formulas || chap.formulas).map(function (f) { return '<code class="formula-tag">' + chem(f) + '</code>'; }).join('') +
              '</div>'
            : '') +

          (pitfalls.length
            ? '<div style="margin-top:16px;">' +
                '<h4 style="margin:0 0 8px;font-size:15px;color:var(--red);">⚡ 易错病句自测（先自己挑错，再点击翻看解析）</h4>' +
                '<div class="mistake-grid">' +
                  pitfalls.map(function (p, pi) {
                    var open = !!revealedPits[pi];
                    var starKey = 'exp-' + exp.id + '-' + pi;
                    var starred = CHEM.store.isPitfallStarred(starKey);
                    return '<div class="card mistake">' +
                      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
                        '<div class="wrong" style="flex:1;">✗ 找出这句哪里错了：' + chem(p.wrong) + '</div>' +
                        '<button type="button" class="btn small ' + (starred ? 'primary' : '') + '" data-star-exp-pit="' + starKey + '">' + (starred ? '★ 已收藏' : '☆ 收藏') + '</button>' +
                      '</div>' +
                      (open
                        ? '<div class="why" style="margin-top:8px;"><b>排雷解析：</b>' + chem(p.why) + '</div>'
                        : '<button type="button" class="pit-reveal-btn" data-open-pit="' + pi + '">🤔 我想好了 → 点击核对排雷解析</button>') +
                    '</div>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +

          '<div class="callout teal" style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
            '<span>🎯 <strong>学完本实验要点了？</strong>马上去刷几道关联真题检验自己能不能避开陷阱！</span>' +
            '<div class="pill-row">' +
              '<a class="btn small teal" href="#/quiz/exp-' + exp.id + '">开始本实验专项自测 →</a>' +
              '<a class="btn small" href="#/learn/' + mappedLesson + '">去 2D 概念建构课推导</a>' +
            '</div>' +
          '</div>' +

          (readyExps.length
            ? '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">' +
                '<div class="muted" style="font-size:13px;font-weight:700;margin-bottom:8px;">⚡ 亲手操作 4 大 Three.js 3D 化学沉浸实验台：</div>' +
                '<div class="pill-row">' +
                  readyExps.map(function (r) {
                    return '<a class="btn teal small" href="#/exp/' + r.id + '">' + r.icon + ' #' + String(r.no).padStart(2, '0') + ' ' + esc(r.title) + ' →</a>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +
        '</div>';

      root.querySelectorAll('[data-exp-chk]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          CHEM.store.toggleExpCheck(exp.id, +btn.getAttribute('data-exp-chk'));
          renderGuidedBench();
        });
      });
      root.querySelectorAll('[data-open-pit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          revealedPits[+btn.getAttribute('data-open-pit')] = true;
          renderGuidedBench();
        });
      });
      root.querySelectorAll('[data-star-exp-pit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var on = CHEM.store.togglePitfallStar(btn.getAttribute('data-star-exp-pit'));
          ui.toast(on ? '已收藏到「我的错题本 → 重点关注」' : '已取消重点关注');
          renderGuidedBench();
        });
      });
    }

    renderGuidedBench();
    return;
  }

  /* ---------- 情况 B：完整 Three.js 3D 化学沉浸实验台 ---------- */
  root.classList.add('full');
  var questions = mod.questions || [];
  var qIdx = 0;
  var showAns = false;

  root.innerHTML =
    '<div class="exp-page" id="exp-page">' +
      '<div class="card exp-topbar">' +
        '<a class="btn small" href="#/lab" title="返回实验库">← 实验库</a>' +
        '<span class="code">实验 #' + String(exp.no).padStart(2, '0') + '</span>' +
        '<div>' +
          '<div class="t">' + esc(exp.full) + '</div>' +
          '<div class="src">' + esc(ui.chapterTag(exp)) + '</div>' +
        '</div>' +
        '<div class="readouts" id="exp-readouts"></div>' +
        '<button class="btn small" id="btn-exp-toolbox" title="随时查阅酸碱盐溶解性表与特征沉淀颜色">🧰 速查箱</button>' +
        '<a class="btn small teal" href="#/quiz/exp-' + exp.id + '">🎯 测一测考点</a>' +
        '<button class="btn small" id="btn-fullscreen">⛶ 全屏沉浸</button>' +
        '<div class="dropdown">' +
          '<button class="btn small" id="btn-tools">学习工具 ▾</button>' +
          '<div class="dropdown-menu hidden" id="tools-menu">' +
            '<button data-act="toolbox">🧰 打开溶解性 &amp; 颜色速查箱</button>' +
            '<button data-act="note">📝 记入我的错题本</button>' +
            '<button data-act="learn">🧠 去关联概念建构课</button>' +
            '<button data-act="quiz">🎯 刷本实验专项题</button>' +
            '<button data-act="side">◧ 隐藏 / 显示右侧操作栏</button>' +
            '<button data-act="reset-cam">🎥 恢复默认 3D 视角</button>' +
            '<button data-act="map">🗺️ 在知识全景图中溯源</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="exp-main">' +
        '<div class="card stage-card">' +
          '<div class="stage" id="exp-stage">' +
            '<div class="scene-switch" id="exp-scenes"></div>' +
            '<div class="inset hidden" id="exp-inset">' +
              '<div class="inset-title">' +
                '<span id="inset-title-text">精密观测窗</span>' +
                '<span id="inset-title-sub" class="inset-sub"></span>' +
                '<button class="inset-toggle" id="btn-inset-toggle" title="收起或展开观测框">收起</button>' +
              '</div>' +
              '<canvas id="inset-canvas" width="240" height="178"></canvas>' +
            '</div>' +
          '</div>' +
          '<div class="stage-hint" id="exp-hint">拖动空白处 360° 旋转视角 · 滚轮缩放 · 右键或按住 Shift 平移</div>' +
        '</div>' +

        '<aside class="card side">' +
          '<div class="side-tabs">' +
            '<button class="active" data-tab="lab">操作台</button>' +
            '<button data-tab="triad">宏·微·符 <span id="quest-badge" class="pill teal hidden" style="padding:1px 6px;font-size:10.5px;">0/0</span></button>' +
            '<button data-tab="data">记录 <span id="data-count" class="muted" style="font-weight:600;">(0)</span></button>' +
          '</div>' +
          '<div class="side-body" id="side-lab-wrap">' +
            '<div id="side-quest-strip" class="hidden"></div>' +
            '<div id="side-lab"></div>' +
            '<div id="side-triad-inline" class="hidden"></div>' +
          '</div>' +
          '<div class="side-body hidden" id="side-triad-full"></div>' +
          '<div class="side-body hidden" id="side-data"></div>' +
        '</aside>' +
      '</div>' +

      '<div class="card ask-bar" id="ask-bar">' +
        '<span class="ask-tag">边做边想</span>' +
        '<span class="ask-no" id="ask-no">01 / 01</span>' +
        '<div class="ask-q">' +
          '<div id="ask-q-text"></div>' +
          '<div class="ask-a hidden" id="ask-a-text"></div>' +
        '</div>' +
        '<div class="ask-actions">' +
          '<button class="btn small" id="btn-reset-exp">↺ 仪器复原</button>' +
          '<button class="btn small" id="btn-ans">查看解析</button>' +
          '<button class="btn small" id="btn-prev-q">上一问</button>' +
          '<button class="btn small primary" id="btn-next-q">下一问</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var pageEl = root.querySelector('#exp-page');
  var stageEl = root.querySelector('#exp-stage');
  var readoutsEl = root.querySelector('#exp-readouts');
  var scenesEl = root.querySelector('#exp-scenes');
  var insetEl = root.querySelector('#exp-inset');
  var insetCanvas = root.querySelector('#inset-canvas');
  var insetTitleText = root.querySelector('#inset-title-text');
  var insetTitleSub = root.querySelector('#inset-title-sub');
  var btnInsetToggle = root.querySelector('#btn-inset-toggle');
  var hintEl = root.querySelector('#exp-hint');
  var sideLabWrapEl = root.querySelector('#side-lab-wrap');
  var sideLabEl = root.querySelector('#side-lab');
  var sideQuestStripEl = root.querySelector('#side-quest-strip');
  var sideTriadInlineEl = root.querySelector('#side-triad-inline');
  var sideTriadFullEl = root.querySelector('#side-triad-full');
  var questBadgeEl = root.querySelector('#quest-badge');
  var sideDataEl = root.querySelector('#side-data');
  var dataCountEl = root.querySelector('#data-count');

  var questDefs = [];
  var triadData = null;
  var inlineTriadTab = 'micro';

  function switchSideTab(tabName) {
    root.querySelectorAll('.side-tabs button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    sideLabWrapEl.classList.toggle('hidden', tabName !== 'lab');
    sideTriadFullEl.classList.toggle('hidden', tabName !== 'triad');
    sideDataEl.classList.toggle('hidden', tabName !== 'data');
  }

  root.querySelectorAll('.side-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () { switchSideTab(btn.dataset.tab); });
  });

  function renderTriadAndQuests() {
    var doneCount = questDefs.filter(function (q) { return CHEM.store.isQuestDone(exp.id, q.id); }).length;

    if (questDefs.length) {
      questBadgeEl.textContent = doneCount + '/' + questDefs.length;
      questBadgeEl.classList.remove('hidden');

      sideQuestStripEl.classList.remove('hidden');
      sideQuestStripEl.innerHTML =
        '<div class="quest-mini-card ' + (doneCount === questDefs.length ? 'all-done' : '') + '">' +
          '<div class="qm-head">' +
            '<span>🎯 探索证据打卡 <strong>' + doneCount + ' / ' + questDefs.length + '</strong></span>' +
            '<button type="button" class="qm-link" id="btn-jump-triad">' + (doneCount === questDefs.length ? '✅ 已点亮掌握 · 详情' : '查看清单 →') + '</button>' +
          '</div>' +
          '<div class="qm-pills">' +
            questDefs.map(function (q, idx) {
              var d = CHEM.store.isQuestDone(exp.id, q.id);
              return '<span class="qm-pill ' + (d ? 'done' : '') + '" title="' + esc(q.label) + '">' + (d ? '✓' : (idx + 1)) + ' ' + esc(q.short || q.label) + '</span>';
            }).join('') +
          '</div>' +
        '</div>';

      var jumpBtn = sideQuestStripEl.querySelector('#btn-jump-triad');
      if (jumpBtn) jumpBtn.addEventListener('click', function () { switchSideTab('triad'); });
    }

    if (triadData) {
      sideTriadInlineEl.classList.remove('hidden');
      var curTxt = inlineTriadTab === 'macro' ? triadData.macro : inlineTriadTab === 'micro' ? triadData.micro : triadData.symbol;
      sideTriadInlineEl.innerHTML =
        '<div class="panel-sec triad-inline-card">' +
          '<div class="triad-mini-tabs">' +
            '<button type="button" class="' + (inlineTriadTab === 'macro' ? 'active' : '') + '" data-itt="macro">① 宏观现象</button>' +
            '<button type="button" class="' + (inlineTriadTab === 'micro' ? 'active' : '') + '" data-itt="micro">② 微观实质</button>' +
            '<button type="button" class="' + (inlineTriadTab === 'symbol' ? 'active' : '') + '" data-itt="symbol">③ 符号/定量</button>' +
          '</div>' +
          '<div class="triad-mini-body">' + chem(curTxt || '') + '</div>' +
        '</div>';
      sideTriadInlineEl.querySelectorAll('[data-itt]').forEach(function (b) {
        b.addEventListener('click', function () {
          inlineTriadTab = b.dataset.itt;
          renderTriadAndQuests();
        });
      });
    }

    /* 完整「宏·微·符 & 探索打卡」专页标签内容 */
    sideTriadFullEl.innerHTML =
      (questDefs.length
        ? '<div class="panel-sec">' +
            '<h5><span>🎯 本实验关键证据打卡</span><span class="pill ' + (doneCount === questDefs.length ? 'teal' : 'blue') + '">' + doneCount + ' / ' + questDefs.length + '</span></h5>' +
            '<p class="muted" style="font-size:11.8px;margin:0 0 8px;">在左侧实验台亲手触发以下关键实验现象/对照情境即可自动点亮；全部集齐后自动标记《' + esc(chap.short) + '》为已掌握！</p>' +
            '<div class="check-list">' +
              questDefs.map(function (q) {
                var d = CHEM.store.isQuestDone(exp.id, q.id);
                return '<div class="check ' + (d ? 'ok' : 'info') + '">' + (d ? '✅ ' : '⬜ ') + chem(q.label) + '</div>';
              }).join('') +
            '</div>' +
          '</div>'
        : '') +
      (triadData
        ? '<div class="panel-sec">' +
            '<h5>🔬 化学三重表征实时联动</h5>' +
            '<div class="triad-stack">' +
              '<div class="triad-item macro"><strong>① 宏观现象（肉眼所见）</strong><p>' + chem(triadData.macro || '') + '</p></div>' +
              '<div class="triad-item micro"><strong>② 微观粒子（本质机理）</strong><p>' + chem(triadData.micro || '') + '</p></div>' +
              '<div class="triad-item symbol"><strong>③ 符号与定量表达</strong><p>' + chem(triadData.symbol || '') + '</p></div>' +
            '</div>' +
          '</div>'
        : '<div class="muted" style="font-size:12.5px;padding:12px;">操作实验台控件即可实时查看宏观、微观与符号三重表征解读。</div>') +
      '<button type="button" class="btn small block" id="btn-back-to-lab">← 返回实验操作控件</button>';

    var backBtn = sideTriadFullEl.querySelector('#btn-back-to-lab');
    if (backBtn) backBtn.addEventListener('click', function () { switchSideTab('lab'); });
  }

  btnInsetToggle.addEventListener('click', function () {
    var col = insetEl.classList.toggle('collapsed');
    btnInsetToggle.textContent = col ? '展开' : '收起';
  });

  root.querySelector('#btn-exp-toolbox').addEventListener('click', function () {
    ui.openToolbox('sol');
  });

  function renderAsk() {
    if (!questions.length) {
      root.querySelector('#ask-bar').classList.add('hidden');
      return;
    }
    var q = questions[qIdx];
    root.querySelector('#ask-no').textContent =
      String(qIdx + 1).padStart(2, '0') + ' / ' + String(questions.length).padStart(2, '0');
    root.querySelector('#ask-q-text').innerHTML = chem(q.q);
    var aEl = root.querySelector('#ask-a-text');
    aEl.innerHTML = '💡 思路解析：' + chem(q.a);
    aEl.classList.toggle('hidden', !showAns);
    root.querySelector('#btn-ans').textContent = showAns ? '收起解析' : '查看解析';
    root.querySelector('#btn-prev-q').disabled = qIdx === 0;
    root.querySelector('#btn-next-q').disabled = qIdx === questions.length - 1;
  }
  renderAsk();

  root.querySelector('#btn-ans').addEventListener('click', function () { showAns = !showAns; renderAsk(); });
  root.querySelector('#btn-prev-q').addEventListener('click', function () { if (qIdx > 0) { qIdx--; showAns = false; renderAsk(); } });
  root.querySelector('#btn-next-q').addEventListener('click', function () { if (qIdx < questions.length - 1) { qIdx++; showAns = false; renderAsk(); } });

  var btnFs = root.querySelector('#btn-fullscreen');
  function syncFsLabel() {
    var fs = document.fullscreenElement === pageEl || pageEl.classList.contains('presenting');
    btnFs.textContent = fs ? '✕ 退出全屏' : '⛶ 全屏沉浸';
  }
  btnFs.addEventListener('click', function () {
    if (document.fullscreenElement === pageEl) {
      document.exitFullscreen && document.exitFullscreen();
      pageEl.classList.remove('presenting');
    } else if (pageEl.requestFullscreen) {
      pageEl.requestFullscreen().catch(function () {
        pageEl.classList.toggle('presenting');
        syncFsLabel();
      });
    } else {
      pageEl.classList.toggle('presenting');
    }
    syncFsLabel();
  });
  function onFsChange() {
    pageEl.classList.toggle('presenting', document.fullscreenElement === pageEl);
    syncFsLabel();
  }
  document.addEventListener('fullscreenchange', onFsChange);

  var toolsBtn = root.querySelector('#btn-tools');
  var toolsMenu = root.querySelector('#tools-menu');
  toolsBtn.addEventListener('click', function (e) { e.stopPropagation(); toolsMenu.classList.toggle('hidden'); });
  function closeMenu() { toolsMenu.classList.add('hidden'); }
  document.addEventListener('click', closeMenu);

  var ctx = {
    exp: exp,
    stageEl: stageEl,
    sideLabEl: sideLabEl,
    sideDataEl: sideDataEl,
    scenesEl: scenesEl,
    setHint: function (text) { hintEl.textContent = text; },
    setReadouts: function (items) {
      readoutsEl.innerHTML = items.map(function (it) {
        return '<div class="readout">' + esc(it.label) + '<b>' + esc(it.value) + '</b></div>';
      }).join('');
    },
    useInset: function (title, sub) {
      insetEl.classList.remove('hidden');
      insetTitleText.textContent = title || '局部放大';
      insetTitleSub.textContent = sub || '';
      return insetCanvas;
    },
    setInsetTitle: function (title, sub) {
      if (title != null) insetTitleText.textContent = title;
      if (sub != null) insetTitleSub.textContent = sub;
    },
    setDataCount: function (n) { dataCountEl.textContent = '(' + n + ')'; },
    initQuests: function (defs) {
      questDefs = Array.isArray(defs) ? defs : [];
      renderTriadAndQuests();
    },
    completeQuest: function (qid) {
      var newlyDone = CHEM.store.completeQuest(exp.id, qid);
      if (newlyDone) {
        renderTriadAndQuests();
        var allDone = questDefs.length > 0 && questDefs.every(function (q) { return CHEM.store.isQuestDone(exp.id, q.id); });
        if (allDone) {
          CHEM.store.setMastered(chap.id, true);
          ui.updateProgress();
          ui.toast('🎉 已集齐本实验全部探索证据！自动点亮《' + chap.short + '》掌握进度！');
        } else {
          var qObj = questDefs.find(function (x) { return x.id === qid; });
          if (qObj) ui.toast('✓ 已解锁实验证据：' + (qObj.short || qObj.label));
        }
      }
    },
    setTriad: function (data) {
      triadData = data;
      renderTriadAndQuests();
    },
    toast: ui.toast
  };

  var instance = mod.mount(ctx) || {};

  root.querySelector('#btn-reset-exp').addEventListener('click', function () {
    instance.reset && instance.reset();
    ui.toast('仪器与试剂已复原到初始状态');
  });

  toolsMenu.addEventListener('click', function (e) {
    var act = e.target.dataset.act;
    if (!act) return;
    closeMenu();
    if (act === 'toolbox') ui.openToolbox('sol');
    if (act === 'side') pageEl.classList.toggle('no-side');
    if (act === 'reset-cam') instance.resetCamera && instance.resetCamera();
    if (act === 'learn') location.hash = '#/learn/' + mappedLesson;
    if (act === 'quiz') location.hash = '#/quiz/exp-' + exp.id;
    if (act === 'map') location.hash = '#/map/' + chap.id;
    if (act === 'note') {
      ui.modal({
        title: '📝 记入我的错题本 · ' + exp.title,
        body: '<p class="muted" style="font-size:13px;margin:0 0 8px;">记下你刚才操作实验或做自检题时发现的易错细节，自动保存到「我的错题本」。</p>' +
              '<textarea id="note-text" placeholder="例如：验满二氧化碳时不能把燃着的木条伸进瓶内，必须平放在集气瓶口！"></textarea>',
        okText: '保存到错题本',
        onOk: function (mask) {
          var val = mask.querySelector('#note-text').value.trim();
          if (!val) { ui.toast('请先输入笔记内容'); return false; }
          CHEM.store.addNote(exp.id, val);
          ui.toast('已保存到我的错题本');
        }
      });
    }
  });

  return function cleanup() {
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('click', closeMenu);
    root.classList.remove('full');
    if (instance && instance.dispose) instance.dispose();
  };
};
