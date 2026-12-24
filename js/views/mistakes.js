/* =========================================================================
   视图：我的错题本 & 高频易错自查卡（#/mistakes）
   面向学生自主复盘与考前冲刺，形成完整闭环：
   1) 待攻克错题：闯关自测做错自动收入，支持一键「错题再练」答对自动消项
   2) 上海高频易错自查卡（92 条）：先自己判断错在哪 → 点击揭晓排雷依据 + 标记重点关注
   3) 我的自建笔记：记录平时学校作业或模考踩过的坑，支持一键打印复习卷
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.mistakes = function (root) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;

  var activeTab = CHEM.store.wrongCount() > 0 ? 'wrong' : 'builtin';
  var activeDomain = 'all';
  var onlyStarred = false;
  var revealAll = false;
  var revealedKeys = {};
  var domainKeys = ['base', 'exp', 'matter', 'micro', 'change', 'sol', 'acid', 'ctrl', 'soc', 'exam'];

  function collectBuiltins() {
    var list = [];
    CHEM.experiments.forEach(function (e) {
      var mod = e.module && CHEM.modules[e.module];
      var pits = (mod && mod.pitfalls) || e.pitfalls || [];
      pits.forEach(function (p, pi) {
        list.push({
          key: 'exp-' + e.id + '-' + pi,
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

    CHEM.chapters.forEach(function (c) {
      (c.pitfalls || []).forEach(function (raw, ci) {
        var idx = raw.indexOf('——');
        var wrongPart = idx > 0 ? raw.slice(0, idx) : raw;
        var whyPart = idx > 0 ? raw.slice(idx + 2) : ('对照核心规律：' + (c.formulas && c.formulas.length ? c.formulas.join('；') : c.keyPoints[0]));
        list.push({
          key: 'chap-' + c.id + '-' + ci,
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
    var wrongIds = CHEM.store.wrongQuestionIds();
    var wrongQs = CHEM.quizzes.filter(function (q) { return wrongIds.indexOf(q.id) >= 0; });
    var starredCount = CHEM.store.starredPitfallCount();

    root.innerHTML =
      '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">闯关错题自动归集 · 92 条上海高频陷阱自测翻卡 · 考前打印冲刺单</div>' +
          '<h1 class="page-title">我的化学错题本 &amp; 高频易错排雷库</h1>' +
          '<p class="page-sub">在「闯关练习」里做错的题会自动收进<strong>待攻克错题</strong>；你也可以用内置 <strong>' + builtins.length + ' 张自查卡</strong>先想错因再翻看解析，或记下平时作业模考的专属错题。</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">' +
          (wrongQs.length ? '<a class="btn teal" href="#/quiz/wrong">🎯 立即重练 ' + wrongQs.length + ' 道错题 →</a>' : '<a class="btn teal" href="#/quiz">🎯 去闯关检测盲区 →</a>') +
          '<button class="btn primary" id="btn-add-note">+ 记一道我的错题</button>' +
          '<button class="btn" id="btn-backup-mistakes" title="导出备份 JSON 或跨设备恢复学习进度">💾 备份/恢复</button>' +
          '<button class="btn" id="btn-print-mistakes">🖨️ 打印复习单</button>' +
        '</div>' +
      '</div>' +

      '<div class="lab-head no-print">' +
        '<div class="seg" id="mistake-tabs">' +
          '<button class="' + (activeTab === 'wrong' ? 'active' : '') + '" data-t="wrong">📕 待攻克错题 ' + wrongQs.length + '</button>' +
          '<button class="' + (activeTab === 'builtin' ? 'active' : '') + '" data-t="builtin">⚡ 高频易错自查卡 ' + builtins.length + '</button>' +
          '<button class="' + (activeTab === 'mine' ? 'active' : '') + '" data-t="mine">📝 我记的笔记 ' + notes.length + '</button>' +
        '</div>' +
        (activeTab === 'builtin'
          ? '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
              '<button type="button" class="btn small ' + (onlyStarred ? 'primary' : '') + '" id="btn-filter-star">⭐ 只看重点关注 (' + starredCount + ')</button>' +
              '<button type="button" class="btn small" id="btn-toggle-reveal">' + (revealAll ? '🙈 折叠全部解析（自测模式）' : '👁️ 展开全部解析（速读/打印）') + '</button>' +
            '</div>'
          : '') +
      '</div>' +

      (activeTab === 'builtin'
        ? '<div class="pill-row no-print" id="m-domains" style="margin-bottom:14px;">' +
            '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部主题</button>' +
            domainKeys.map(function (d) {
              return '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' + esc(CHEM.domains[d].name) + '</button>';
            }).join('') +
          '</div>'
        : '') +

      '<div id="mistake-content"></div>';

    var contentEl = root.querySelector('#mistake-content');

    /* ---------- Tab 1: 闯关自动收集的待攻克错题 ---------- */
    if (activeTab === 'wrong') {
      if (!wrongQs.length) {
        contentEl.innerHTML =
          '<div class="card card-pad" style="text-align:center;padding:42px 20px;">' +
            '<div style="font-size:40px;margin-bottom:8px;">✨</div>' +
            '<h3 style="margin:0 0 6px;">太棒了，你的待攻克错题池目前是空的！</h3>' +
            '<p class="muted" style="margin:0 0 16px;">去「闯关练习」刷一轮题，遇到答错的题目会自动汇总到这里，方便你考前集中火力清零。</p>' +
            '<a class="btn primary" href="#/quiz">🎯 去闯关练习自测 →</a>' +
          '</div>';
      } else {
        var LETTERS = ['A', 'B', 'C', 'D'];
        contentEl.innerHTML =
          '<div class="callout" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
            '<span>💡 共有 <strong>' + wrongQs.length + ' 道</strong>错题待消项。建议点击右上角「立即重练」，不看提示独立答对即可自动移出列表！</span>' +
            '<a class="btn small primary" href="#/quiz/wrong">开始错题再练 →</a>' +
          '</div>' +
          '<div class="mistake-grid">' +
            wrongQs.map(function (q) {
              var meta = CHEM.store.wrongQuestionMeta(q.id) || { count: 1, time: '' };
              var chap = CHEM.chapterById(q.chapter);
              return '<div class="card mistake">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
                  '<span class="pill red">答错 ' + meta.count + ' 次</span>' +
                  (chap ? '<a class="pill" href="#/map/' + chap.id + '">' + esc(chap.bookTag + ' · ' + chap.short) + '</a>' : '') +
                '</div>' +
                '<div style="font-weight:800;font-size:14px;line-height:1.6;margin-bottom:8px;">' + chem(q.stem) + '</div>' +
                '<div style="font-size:13px;color:var(--teal);font-weight:700;margin-bottom:6px;">✓ 正确答案：' + LETTERS[q.ans] + '. ' + chem(q.options[q.ans]) + '</div>' +
                '<div class="why"><b>深度解析：</b>' + chem(q.explain) + '</div>' +
                '<div class="meta no-print" style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border);display:flex;justify-content:space-between;align-items:center;">' +
                  '<span class="muted" style="font-size:11.5px;">最近记录：' + esc(meta.time) + '</span>' +
                  '<button type="button" class="btn small" data-resolve-q="' + q.id + '">✓ 我已搞懂，移出列表</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>';

        contentEl.querySelectorAll('[data-resolve-q]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            CHEM.store.resolveWrongQuestion(btn.getAttribute('data-resolve-q'));
            ui.updateProgress();
            ui.toast('已从待攻克错题中移出！');
            render();
          });
        });
      }
    } else if (activeTab === 'builtin') {
      /* ---------- Tab 2: 92 条上海高频易错互动自查翻卡 ---------- */
      var filtered = builtins.filter(function (b) {
        if (activeDomain !== 'all' && b.domain !== activeDomain) return false;
        if (onlyStarred && !CHEM.store.isPitfallStarred(b.key)) return false;
        return true;
      });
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
            '<a class="no-print" style="font-size:13px;font-weight:700;" href="' + g.href + '">回看对应知识点 / 实验 →</a>' +
          '</div>' +
          '<div class="mistake-grid">' +
            g.items.map(function (m) {
              var isOpen = revealAll || !!revealedKeys[m.key];
              var starred = CHEM.store.isPitfallStarred(m.key);
              return '<div class="card mistake">' +
                '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
                  '<div class="wrong" style="flex:1;">✗ 判断排雷：' + chem(m.wrong) + '</div>' +
                  '<button type="button" class="btn small no-print ' + (starred ? 'primary' : '') + '" data-star-pit="' + m.key + '" title="标记为我的重点关注">' + (starred ? '★ 已关注' : '☆ 关注') + '</button>' +
                '</div>' +
                (isOpen
                  ? '<div class="why" style="margin-top:8px;"><b>纠偏依据：</b>' + chem(m.why) + '</div>'
                  : '<button type="button" class="pit-reveal-btn no-print" data-rev-pit="' + m.key + '">🤔 先自己想一想错在哪 → 点击揭晓排雷解析</button>') +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>';
      }).join('') || '<div class="card card-pad muted" style="text-align:center;padding:34px;">当前筛选下暂无卡片（可点击卡片右上角“☆ 关注”收藏你常踩的坑）。</div>';

      contentEl.querySelectorAll('[data-rev-pit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          revealedKeys[btn.getAttribute('data-rev-pit')] = true;
          render();
        });
      });
      contentEl.querySelectorAll('[data-star-pit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nowStar = CHEM.store.togglePitfallStar(btn.getAttribute('data-star-pit'));
          ui.toast(nowStar ? '已加入重点关注易错卡' : '已取消重点关注');
          render();
        });
      });
    } else {
      /* ---------- Tab 3: 学生自建错题与反思笔记 ---------- */
      if (!notes.length) {
        contentEl.innerHTML = '<div class="card card-pad" style="text-align:center;padding:42px;">' +
          '<p class="muted" style="margin:0 0 12px;">还没有记录个人错题笔记。你可以把平时学校作业、单元测或模考里踩过的坑记在这里，考前一键打印复盘！</p>' +
          '<button class="btn primary" id="btn-add-empty">+ 记下我的第一条错题笔记</button>' +
        '</div>';
        contentEl.querySelector('#btn-add-empty').addEventListener('click', openAddModal);
      } else {
        contentEl.innerHTML = '<div class="mistake-grid">' +
          notes.map(function (n) {
            var e = CHEM.expById(n.exp);
            return '<div class="card mistake">' +
              '<div class="wrong" style="color:var(--text);">📝 ' + chem(n.text) + '</div>' +
              '<div class="meta">' +
                '<span>' + (e ? '<a href="#/exp/' + e.id + '">' + e.icon + ' ' + esc(e.title) + '</a>' : '综合知识点笔记') + ' · ' + esc(n.time) + '</span>' +
                '<button class="btn small no-print" data-del="' + n.id + '">删除</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';

        contentEl.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            CHEM.store.removeNote(+btn.dataset.del);
            ui.toast('已删除该条笔记');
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
    var starFilterBtn = root.querySelector('#btn-filter-star');
    if (starFilterBtn) {
      starFilterBtn.addEventListener('click', function () { onlyStarred = !onlyStarred; render(); });
    }
    var revToggleBtn = root.querySelector('#btn-toggle-reveal');
    if (revToggleBtn) {
      revToggleBtn.addEventListener('click', function () { revealAll = !revealAll; render(); });
    }
    root.querySelector('#btn-add-note').addEventListener('click', openAddModal);
    root.querySelector('#btn-backup-mistakes').addEventListener('click', function () {
      ui.openBackupModal(function () { render(); });
    });
    root.querySelector('#btn-print-mistakes').addEventListener('click', function () {
      revealAll = true;
      render();
      setTimeout(function () { window.print(); }, 60);
    });
  }

  function openAddModal() {
    var options = '<option value="">综合概念 / 计算 / 推断题（不绑定单个实验）</option>' +
      CHEM.experiments.map(function (e) {
        return '<option value="' + e.id + '">#' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</option>';
      }).join('');
    ui.modal({
      title: '📝 记入我的化学错题本',
      body:
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;font-weight:600;">关联实验（可选）</label>' +
        '<select id="m-exp">' + options + '</select>' +
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;font-weight:600;">我踩的坑 &amp; 正确思路</label>' +
        '<textarea id="m-txt" placeholder="例如：除 CO₂ 中的 HCl 时我误选了 NaOH 溶液，把主角 CO₂ 也吸收掉了！以后记住用饱和 NaHCO₃ 溶液。"></textarea>',
      okText: '保存到错题本',
      onOk: function (mask) {
        var txt = mask.querySelector('#m-txt').value.trim();
        if (!txt) { ui.toast('请先填写错题反思内容'); return false; }
        CHEM.store.addNote(mask.querySelector('#m-exp').value, txt);
        activeTab = 'mine';
        ui.toast('已保存到我的错题本');
        render();
      }
    });
  }

  render();
};
