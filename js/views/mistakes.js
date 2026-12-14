/* =========================================================================
   视图：错题集（#/mistakes）
   汇总 12 大实验精编易错点 + 20 大知识模块上海高频失分点 + 随堂自定义错题记录
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.mistakes = function (root) {
  var ui = CHEM.ui;
  var esc = ui.esc;

  var activeTab = 'builtin';
  var activeDomain = 'all';
  var domainKeys = ['base', 'exp', 'matter', 'micro', 'change', 'sol', 'acid', 'ctrl', 'soc', 'exam'];

  function collectBuiltins() {
    var list = [];
    // 1) 来自 12 个实验模块/数据的高频操作错点
    CHEM.experiments.forEach(function (e) {
      var mod = e.module && CHEM.modules[e.module];
      var pits = (mod && mod.pitfalls) || e.pitfalls || [];
      pits.forEach(function (p) {
        list.push({
          groupKey: 'exp-' + e.id,
          groupTitle: '🧪 实验 #' + String(e.no).padStart(2, '0') + ' ' + e.title,
          groupSub: ui.chapterTag(e),
          href: '#/exp/' + e.id,
          domain: e.domain,
          wrong: p.wrong,
          why: p.why
        });
      });
    });

    // 2) 来自 20 个教材知识模块的概念与计算错点
    CHEM.chapters.forEach(function (c) {
      (c.pitfalls || []).forEach(function (raw) {
        var idx = raw.indexOf('——');
        var wrongPart = idx > 0 ? raw.slice(0, idx) : raw;
        var whyPart = idx > 0 ? raw.slice(idx + 2) : ('对照核心要点：' + (c.formulas && c.formulas.length ? c.formulas.join('；') : c.keyPoints[0]));
        list.push({
          groupKey: 'chap-' + c.id,
          groupTitle: '📘 ' + c.bookTag + '《' + c.title + '》',
          groupSub: CHEM.domains[c.domain].name,
          href: '#/map/' + c.id,
          domain: c.domain,
          wrong: wrongPart,
          why: whyPart
        });
      });
    });
    return list;
  }

  var builtins = collectBuiltins();

  function render() {
    var notes = CHEM.store.notes();
    root.innerHTML =
      '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">概念边界排雷 · 实验规范纠偏 · 考前打印讲评</div>' +
          '<h1 class="page-title">2026 上海初中化学高频错题与易错点库</h1>' +
          '<p class="page-sub">内置全学段 <strong>' + builtins.length + ' 条</strong>高频失分陷阱（覆盖概念边界、实验先后顺序、量筒仰俯视、气体检验除杂），并支持随堂记录专属错题。</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;" class="no-print">' +
          '<button class="btn primary" id="btn-add-note">+ 记一道错题</button>' +
          '<button class="btn" id="btn-print-mistakes">🖨️ 打印本页</button>' +
        '</div>' +
      '</div>' +

      '<div class="lab-head no-print">' +
        '<div class="seg" id="mistake-tabs">' +
          '<button class="' + (activeTab === 'builtin' ? 'active' : '') + '" data-t="builtin">内置高频易错点 ' + builtins.length + '</button>' +
          '<button class="' + (activeTab === 'mine' ? 'active' : '') + '" data-t="mine">我记的错题 ' + notes.length + '</button>' +
        '</div>' +
        (activeTab === 'builtin'
          ? '<div class="pill-row" id="m-domains">' +
              '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部</button>' +
              domainKeys.map(function (d) {
                return '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' + esc(CHEM.domains[d].name) + '</button>';
              }).join('') +
            '</div>'
          : '') +
      '</div>' +

      '<div id="mistake-content"></div>';

    var contentEl = root.querySelector('#mistake-content');

    if (activeTab === 'builtin') {
      var filtered = builtins.filter(function (b) { return activeDomain === 'all' || b.domain === activeDomain; });
      var groups = [], gMap = {};
      filtered.forEach(function (item) {
        if (!gMap[item.groupKey]) {
          gMap[item.groupKey] = { title: item.groupTitle, sub: item.groupSub, href: item.href, items: [] };
          groups.push(gMap[item.groupKey]);
        }
        gMap[item.groupKey].items.push(item);
      });

      contentEl.innerHTML = groups.map(function (g) {
        return '<section style="margin-bottom:22px;">' +
          '<div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px;gap:8px;flex-wrap:wrap;">' +
            '<h3 style="margin:0;font-size:16px;">' + esc(g.title) + ' <small class="muted" style="font-weight:500;">' + esc(g.sub) + '</small></h3>' +
            '<a class="no-print" style="font-size:13px;font-weight:700;" href="' + g.href + '">定位模块 / 实验 →</a>' +
          '</div>' +
          '<div class="mistake-grid">' +
            g.items.map(function (m) {
              return '<div class="card mistake">' +
                '<div class="wrong">✗ 典型误区：' + esc(m.wrong) + '</div>' +
                '<div class="why"><b>纠偏依据：</b>' + esc(m.why) + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>';
      }).join('') || '<div class="card card-pad muted">该分类下暂无记录。</div>';
    } else {
      if (!notes.length) {
        contentEl.innerHTML = '<div class="card card-pad" style="text-align:center;padding:42px;">' +
          '<p class="muted" style="margin:0 0 12px;">还没有自定义记录的错题。可在 3D 实验台右上角点「老师工具 → 记一道随堂错题」，或点击下方立即记录。</p>' +
          '<button class="btn primary" id="btn-add-empty">+ 记第一道错题</button>' +
        '</div>';
        contentEl.querySelector('#btn-add-empty').addEventListener('click', openAddModal);
      } else {
        contentEl.innerHTML = '<div class="mistake-grid">' +
          notes.map(function (n) {
            var e = CHEM.expById(n.exp);
            return '<div class="card mistake">' +
              '<div class="wrong" style="color:var(--text);">📝 ' + esc(n.text) + '</div>' +
              '<div class="meta">' +
                '<span>' + (e ? '<a href="#/exp/' + e.id + '">' + e.icon + ' ' + esc(e.title) + '</a>' : '综合错题') + ' · ' + esc(n.time) + '</span>' +
                '<button class="btn small no-print" data-del="' + n.id + '">删除</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';

        contentEl.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            CHEM.store.removeNote(+btn.dataset.del);
            ui.toast('已删除该条记录');
            render();
          });
        });
      }
    }

    root.querySelectorAll('#mistake-tabs button').forEach(function (btn) {
      btn.addEventListener('click', function () { activeTab = btn.dataset.t; render(); });
    });
    root.querySelectorAll('#m-domains .chip').forEach(function (btn) {
      btn.addEventListener('click', function () { activeDomain = btn.dataset.d; render(); });
    });
    root.querySelector('#btn-add-note').addEventListener('click', openAddModal);
    root.querySelector('#btn-print-mistakes').addEventListener('click', function () { window.print(); });
  }

  function openAddModal() {
    var options = '<option value="">通用概念/计算（不绑定单个实验）</option>' +
      CHEM.experiments.map(function (e) {
        return '<option value="' + e.id + '">#' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</option>';
      }).join('');
    ui.modal({
      title: '📝 记录一道化学错题',
      body:
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;font-weight:600;">关联实验（可选）</label>' +
        '<select id="m-exp">' + options + '</select>' +
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;font-weight:600;">错因与订正依据</label>' +
        '<textarea id="m-txt" placeholder="例如：除 CO₂ 中的 HCl 误选了 NaOH 溶液，把主体 CO₂ 也一并吸收了，应选饱和 NaHCO₃ 溶液。"></textarea>',
      okText: '保存错题',
      onOk: function (mask) {
        var txt = mask.querySelector('#m-txt').value.trim();
        if (!txt) { ui.toast('请先填写错题内容'); return false; }
        CHEM.store.addNote(mask.querySelector('#m-exp').value, txt);
        activeTab = 'mine';
        ui.toast('已保存到错题集');
        render();
      }
    });
  }

  render();
};
