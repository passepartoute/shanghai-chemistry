/* =========================================================================
   视图：教学设计（#/design 或 #/design/:expId）
   - 全部 12 个实验均配齐精编「1 钩子 / 2 梯子 / 3 坑」+ 45 分钟时间线
   - 支持直接在页面编辑文字并持久化到本机 localStorage，支持一键恢复默认与打印
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.design = function (root, expId) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var exp = CHEM.expById(expId) || CHEM.experiments[0];
  var chap = CHEM.chapterById(exp.chapter);
  var mod = exp.module && CHEM.modules[exp.module];
  var editing = false;

  function getDesignData() {
    if (mod && mod.design) return mod.design;
    if (exp.design) return exp.design;
    var pitText = (chap.pitfalls && chap.pitfalls[0]) || '实验操作规范与误差分析';
    return {
      hook: {
        title: '生活化学悬念引入：' + exp.title,
        desc: '课前 3 分钟用反直觉实验现象提出冲突性问题，激发学生对《' + exp.full + '》的探究欲望。'
      },
      ladder: {
        title: '操作—现象—结论证据链拆解',
        desc: exp.desc
      },
      pit: {
        title: '当堂暴露上海中考高频扣分坑',
        desc: '重点辨析：' + pitText
      },
      timeline: [
        { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['创设生活化学情境，提出核心猜想。'] },
        { stage: '实验探究', mins: 23, color: '#2563eb', items: ['规范操作仪器，观察现象并记录实验证据。'] },
        { stage: '归纳与排坑', mins: 11, color: '#0d9488', items: ['书写化学方程式，针对高频失分点当堂辨析。'] },
        { stage: '随堂诊断', mins: 6, color: '#7c3aed', items: ['利用「边做边问」检测证据推理链掌握度。'] }
      ]
    };
  }

  var d = getDesignData();
  function fieldHtml(key, fallback) {
    var saved = CHEM.store.getDesignEdit(exp.id, key);
    return saved != null ? saved : fallback;
  }

  var totalMins = d.timeline.reduce(function (s, t) { return s + t.mins; }, 0) || 45;
  var ready = CHEM.isReady(exp);

  root.innerHTML =
    '<div class="design-head no-print">' +
      '<select id="design-select" aria-label="切换实验教学设计">' +
        CHEM.experiments.map(function (e) {
          var mark = CHEM.isReady(e) ? '⚡ ' : '📋 ';
          return '<option value="' + e.id + '"' + (e.id === exp.id ? ' selected' : '') + '>' +
            String(e.no).padStart(2, '0') + ' · ' + mark + esc(e.title) + '</option>';
        }).join('') +
      '</select>' +
      '<button class="btn" id="btn-edit-design">✏️ 在线改教案</button>' +
      '<button class="btn" id="btn-reset-design">↺ 恢复默认</button>' +
      '<button class="btn" id="btn-print-design">🖨️ 打印教案</button>' +
      '<a class="btn ' + (ready ? 'teal' : 'primary') + '" style="margin-left:auto;" href="#/exp/' + exp.id + '">' +
        (ready ? '⚡ 进入 3D 实验演示 →' : '📋 查看实验操作要点 →') + '</a>' +
    '</div>' +

    '<div class="card card-pad" id="design-doc">' +
      '<div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">' +
        '<div>' +
          '<div class="eyebrow">' + esc(ui.chapterTag(exp)) + ' · 教学设计</div>' +
          '<h1 class="page-title" style="margin:4px 0 0;">' + esc(exp.full) + '</h1>' +
        '</div>' +
        '<span class="pill blue">标准课时 ' + totalMins + ' 分钟</span>' +
      '</div>' +

      '<div class="section-title">🎯 三步上好这节化学实验课</div>' +
      '<div class="three-steps">' +
        '<div class="step-card hook">' +
          '<div class="k">1 钩子 · 课前 3 分钟抓住注意力</div>' +
          '<h4 data-edit="hook-title">' + fieldHtml('hook-title', esc(d.hook.title)) + '</h4>' +
          '<p data-edit="hook-desc">' + fieldHtml('hook-desc', esc(d.hook.desc)) + '</p>' +
        '</div>' +
        '<div class="step-card ladder">' +
          '<div class="k">2 梯子 · 把宏微证据链拆成台阶</div>' +
          '<h4 data-edit="ladder-title">' + fieldHtml('ladder-title', esc(d.ladder.title)) + '</h4>' +
          '<p data-edit="ladder-desc">' + fieldHtml('ladder-desc', esc(d.ladder.desc)) + '</p>' +
        '</div>' +
        '<div class="step-card pit">' +
          '<div class="k">3 坑 · 让学生当场踩坑再反转</div>' +
          '<h4 data-edit="pit-title">' + fieldHtml('pit-title', esc(d.pit.title)) + '</h4>' +
          '<p data-edit="pit-desc">' + fieldHtml('pit-desc', esc(d.pit.desc)) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-title" style="margin-top:22px;">⏱️ 45 分钟课堂时间线</div>' +
      '<div class="timeline-bar">' +
        d.timeline.map(function (t) {
          var pct = (t.mins / totalMins * 100).toFixed(1);
          return '<div style="width:' + pct + '%;background:' + t.color + ';">' + esc(t.stage) + ' ' + t.mins + '′</div>';
        }).join('') +
      '</div>' +

      '<div class="tl-steps">' +
        d.timeline.map(function (t, idx) {
          var key = 'tl-' + idx;
          var inner = '<ul>' + t.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>';
          return '<div class="tl-step">' +
            '<div>' +
              '<div class="when" style="color:' + t.color + ';">' + esc(t.stage) + '</div>' +
              '<div class="muted" style="font-size:12px;margin-top:2px;">约 ' + t.mins + ' 分钟</div>' +
            '</div>' +
            '<div data-edit="' + key + '">' + fieldHtml(key, inner) + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';

  root.querySelector('#design-select').addEventListener('change', function (e) {
    location.hash = '#/design/' + e.target.value;
  });

  var btnEdit = root.querySelector('#btn-edit-design');
  var editables = root.querySelectorAll('[data-edit]');
  btnEdit.addEventListener('click', function () {
    editing = !editing;
    editables.forEach(function (el) {
      el.contentEditable = editing ? 'true' : 'false';
      if (!editing) CHEM.store.setDesignEdit(exp.id, el.dataset.edit, el.innerHTML);
    });
    btnEdit.classList.toggle('primary', editing);
    btnEdit.textContent = editing ? '✓ 完成保存' : '✏️ 在线改教案';
    ui.toast(editing ? '已进入编辑模式，直接点击教案文字即可修改' : '教案修改已保存到本机浏览器');
  });

  root.querySelector('#btn-reset-design').addEventListener('click', function () {
    CHEM.store.clearDesignEdits(exp.id);
    ui.toast('已恢复默认教案');
    CHEM.views.design(root, exp.id);
  });

  root.querySelector('#btn-print-design').addEventListener('click', function () {
    window.print();
  });
};
