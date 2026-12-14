/* =========================================================================
   视图：3D 化学互动实验工作台外壳（#/exp/:id）
   参考 passepartoute/shanghai-physics：
   - 顶栏：实验编号、标题、教材章节坐标、实时动态读数条、全屏投屏、老师工具下拉菜单
   - 左侧 3D 舞台：Three.js 渲染区 + 左上情境/反应模式切换器 + 右上 2D 放大读数/传感器曲线窗 + 底部操作提示
   - 右侧控制栏：「实验台」参数操作与规范自检 + 「数据」自动/手动实验记录表
   - 底栏：「边做边问」课堂投屏引导提问（放大题目、仪器复原、显隐答案、上下问）
   - 若为预留扩展实验（planned），展示详实的上海操作考评分要点、易错点、关联方程式与 3 步接入指引！
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.exp = function (root, id) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var exp = CHEM.expById(id) || CHEM.experiments[0];
  var chap = CHEM.chapterById(exp.chapter);
  var mod = exp.module && CHEM.modules[exp.module];

  /* ---------- 情况 A：标准扩展占位页（含完整操作考评分点 + 易错点 + 接入指引） ---------- */
  if (!mod) {
    var readyExps = CHEM.experiments.filter(CHEM.isReady);
    var pitfalls = exp.pitfalls || [];
    root.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap;">' +
        '<a class="btn small" href="#/lab">← 返回实验库</a>' +
        '<a class="btn small" href="#/map/' + chap.id + '">🗺️ 在知识全景图中溯源</a>' +
        '<a class="btn small primary" href="#/design/' + exp.id + '">📖 查看本课 45 分钟教学设计</a>' +
      '</div>' +

      '<div class="card card-pad" style="max-width:920px;margin:0 auto;">' +
        '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">' +
          '<div style="font-size:48px;width:78px;height:78px;border-radius:16px;background:var(--blue-soft);display:grid;place-items:center;">' + exp.icon + '</div>' +
          '<div style="flex:1;min-width:240px;">' +
            '<div class="pill-row">' +
              '<span class="pill blue">实验 #' + String(exp.no).padStart(2, '0') + ' · ' + esc(exp.type) + '</span>' +
              '<span class="pill">标准框架已就绪 · 待嵌入 3D 舞台</span>' +
            '</div>' +
            '<h2 style="margin:6px 0 4px;font-size:22px;">' + esc(exp.full) + '</h2>' +
            '<div class="muted" style="font-size:13px;">' + esc(ui.chapterTag(exp)) + '</div>' +
          '</div>' +
        '</div>' +

        '<p style="margin:14px 0;line-height:1.8;font-size:14.5px;color:#334155;">' + esc(exp.desc) + '</p>' +

        (exp.examPoints && exp.examPoints.length
          ? '<div style="margin-top:14px;">' +
              '<h4 style="margin:0 0 8px;font-size:15px;">🎯 上海实验操作考核心评分要点 &amp; 规范步骤</h4>' +
              '<ul style="margin:0;padding-left:18px;line-height:1.85;font-size:13.5px;">' +
                exp.examPoints.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') +
              '</ul>' +
            '</div>'
          : '') +

        (chap.formulas && chap.formulas.length
          ? '<div style="margin-top:14px;">' +
              '<h4 style="margin:0 0 8px;font-size:15px;">🧪 核心化学反应方程式 / 定量原理</h4>' +
              chap.formulas.map(function (f) { return '<code class="formula-tag">' + esc(f) + '</code>'; }).join('') +
            '</div>'
          : '') +

        (pitfalls.length
          ? '<div style="margin-top:14px;">' +
              '<h4 style="margin:0 0 8px;font-size:15px;color:var(--red);">⚠️ 本实验高频扣分易错点</h4>' +
              '<div class="mistake-grid">' +
                pitfalls.map(function (p) {
                  return '<div class="card mistake">' +
                    '<div class="wrong">✗ 常见错法：' + esc(p.wrong) + '</div>' +
                    '<div class="why"><b>规范解析：</b>' + esc(p.why) + '</div>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>'
          : '') +

        '<div class="callout blue" style="margin-top:16px;">' +
          '<strong>🧩 标准 3D 模块热插拔接入说明：</strong><br>' +
          '1. 新建 <code>js/experiments/' + esc(exp.id) + '.js</code>，调用 <code>CHEM.registerExperiment(\'' + esc(exp.id) + '\', { questions, design, pitfalls, mount(ctx) })</code>；<br>' +
          '2. 在 <code>js/data/experiments.js</code> 将本项标记为 <code>status: \'ready\', module: \'' + esc(exp.id) + '\'</code>；<br>' +
          '3. 在 <code>index.html</code> 引入脚本，即可自动继承全屏投屏、右上角传感器/读数窗、边做边问与随堂记错题。' +
        '</div>' +

        (readyExps.length
          ? '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">' +
              '<div class="muted" style="font-size:13px;font-weight:700;margin-bottom:8px;">⚡ 立即体验已上线的 4 大核心 3D 化学互动实验台：</div>' +
              '<div class="pill-row">' +
                readyExps.map(function (r) {
                  return '<a class="btn teal small" href="#/exp/' + r.id + '">' + r.icon + ' #' + String(r.no).padStart(2, '0') + ' ' + esc(r.title) + ' →</a>';
                }).join('') +
              '</div>' +
            '</div>'
          : '') +
      '</div>';
    return;
  }

  /* ---------- 情况 B：完整 Three.js 3D 化学实验工作台 ---------- */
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
        '<button class="btn small" id="btn-fullscreen">⛶ 全屏演示</button>' +
        '<div class="dropdown">' +
          '<button class="btn small" id="btn-tools">老师工具 ▾</button>' +
          '<div class="dropdown-menu hidden" id="tools-menu">' +
            '<button data-act="note">📝 记一道随堂错题</button>' +
            '<button data-act="side">◧ 隐藏 / 显示右侧栏</button>' +
            '<button data-act="reset-cam">🎥 恢复默认 3D 视角</button>' +
            '<button data-act="design">📖 查看本课教学设计</button>' +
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
            '<button class="active" data-tab="lab">实验操作台</button>' +
            '<button data-tab="data">实验记录 <span id="data-count" class="muted" style="font-weight:600;">(0)</span></button>' +
          '</div>' +
          '<div class="side-body" id="side-lab"></div>' +
          '<div class="side-body hidden" id="side-data"></div>' +
        '</aside>' +
      '</div>' +

      '<div class="card ask-bar" id="ask-bar">' +
        '<span class="ask-tag">边做边问</span>' +
        '<span class="ask-no" id="ask-no">01 / 01</span>' +
        '<div class="ask-q">' +
          '<div id="ask-q-text"></div>' +
          '<div class="ask-a hidden" id="ask-a-text"></div>' +
        '</div>' +
        '<div class="ask-actions">' +
          '<button class="btn small" id="btn-big-q">放大题目</button>' +
          '<button class="btn small" id="btn-reset-exp">仪器复原</button>' +
          '<button class="btn small" id="btn-ans">答案</button>' +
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
  var sideLabEl = root.querySelector('#side-lab');
  var sideDataEl = root.querySelector('#side-data');
  var dataCountEl = root.querySelector('#data-count');

  btnInsetToggle.addEventListener('click', function () {
    var col = insetEl.classList.toggle('collapsed');
    btnInsetToggle.textContent = col ? '展开' : '收起';
  });

  root.querySelectorAll('.side-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('.side-tabs button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var isLab = btn.dataset.tab === 'lab';
      sideLabEl.classList.toggle('hidden', !isLab);
      sideDataEl.classList.toggle('hidden', isLab);
    });
  });

  function renderAsk() {
    if (!questions.length) {
      root.querySelector('#ask-bar').classList.add('hidden');
      return;
    }
    var q = questions[qIdx];
    root.querySelector('#ask-no').textContent =
      String(qIdx + 1).padStart(2, '0') + ' / ' + String(questions.length).padStart(2, '0');
    root.querySelector('#ask-q-text').textContent = q.q;
    var aEl = root.querySelector('#ask-a-text');
    aEl.textContent = '参考答案：' + q.a;
    aEl.classList.toggle('hidden', !showAns);
    root.querySelector('#btn-ans').textContent = showAns ? '隐藏答案' : '答案';
    root.querySelector('#btn-prev-q').disabled = qIdx === 0;
    root.querySelector('#btn-next-q').disabled = qIdx === questions.length - 1;
  }
  renderAsk();

  root.querySelector('#btn-ans').addEventListener('click', function () { showAns = !showAns; renderAsk(); });
  root.querySelector('#btn-prev-q').addEventListener('click', function () { if (qIdx > 0) { qIdx--; showAns = false; renderAsk(); } });
  root.querySelector('#btn-next-q').addEventListener('click', function () { if (qIdx < questions.length - 1) { qIdx++; showAns = false; renderAsk(); } });

  var btnBigQ = root.querySelector('#btn-big-q');
  btnBigQ.addEventListener('click', function () {
    var on = pageEl.classList.toggle('big-question');
    btnBigQ.textContent = on ? '恢复题目' : '放大题目';
  });

  var btnFs = root.querySelector('#btn-fullscreen');
  function syncFsLabel() {
    var fs = document.fullscreenElement === pageEl || pageEl.classList.contains('presenting');
    btnFs.textContent = fs ? '✕ 退出全屏' : '⛶ 全屏演示';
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
    if (act === 'side') pageEl.classList.toggle('no-side');
    if (act === 'reset-cam') instance.resetCamera && instance.resetCamera();
    if (act === 'design') location.hash = '#/design/' + exp.id;
    if (act === 'map') location.hash = '#/map/' + chap.id;
    if (act === 'note') {
      ui.modal({
        title: '📝 随堂记错题 · ' + exp.title,
        body: '<p class="muted" style="font-size:13px;margin:0 0 8px;">写下学生刚才答错的说法或操作失误，自动归档到「错题集 → 我记的」。</p>' +
              '<textarea id="note-text" placeholder="例如：学生验满二氧化碳时把燃着的木条伸进了集气瓶内部。"></textarea>',
        okText: '记入错题集',
        onOk: function (mask) {
          var val = mask.querySelector('#note-text').value.trim();
          if (!val) { ui.toast('请先输入错题内容'); return false; }
          CHEM.store.addNote(exp.id, val);
          ui.toast('已归档至错题集');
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
