/* =========================================================================
   视图：闯关自测与专项练习（#/quiz 或 #/quiz/:mode）
   - 支持模式：全学段随机 10 题综合闯关、6 大专题专项训练、待攻克错题再练（wrong）、
               以及从章节（chap-c10）或实验（exp-gas-prep）跳转的定制自测
   - 建构式学习体验：「💡 给我一点提示」思维脚手架 → 即时判题与温和反馈 →
                     答错自动收进错题本 / 错题再练答对自动消项 → SVG 正确率圆环复盘
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.quiz = function (root, param) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;

  var activeMode = param || 'all';
  var deck = [];
  var idx = 0;
  var score = 0;
  var showHint = false;
  var picked = null; // null | 0..3
  var finished = false;
  var missedInRound = [];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildDeck(mode) {
    activeMode = mode || 'all';
    idx = 0;
    score = 0;
    showHint = false;
    picked = null;
    finished = false;
    missedInRound = [];

    if (activeMode === 'wrong') {
      var wIds = CHEM.store.wrongQuestionIds();
      deck = CHEM.quizzes.filter(function (q) { return wIds.indexOf(q.id) >= 0; });
      return;
    }

    if (activeMode.indexOf('chap-') === 0) {
      var cid = activeMode.slice(5);
      var exactChap = CHEM.quizzes.filter(function (q) { return q.chapter === cid; });
      if (exactChap.length >= 2) {
        deck = exactChap.slice();
        return;
      }
      activeMode = CHEM.chapterQuizMap[cid] || 'all';
    } else if (activeMode.indexOf('exp-') === 0) {
      var eid = activeMode.slice(4);
      var expObj = CHEM.expById(eid);
      var directExp = CHEM.quizzes.filter(function (q) { return q.exp === eid; });
      if (directExp.length >= 2) {
        deck = directExp.slice();
        return;
      }
      var exactExp = CHEM.quizzes.filter(function (q) {
        return q.exp === eid || (expObj && q.chapter === expObj.chapter);
      });
      if (exactExp.length >= 2) {
        deck = exactExp.slice();
        return;
      }
      activeMode = (expObj && CHEM.chapterQuizMap[expObj.chapter]) || 'all';
    }

    var mDef = CHEM.quizModes.find(function (m) { return m.id === activeMode; });
    if (!mDef || activeMode === 'all') {
      activeMode = 'all';
      deck = shuffle(CHEM.quizzes).slice(0, 10);
    } else {
      deck = CHEM.quizzes.filter(function (q) { return q.mode === activeMode; });
    }
  }

  function modeTitle() {
    if (activeMode === 'wrong') return '📕 错题再练（答对自动移出待攻克列表）';
    if (activeMode.indexOf('chap-') === 0) {
      var c = CHEM.chapterById(activeMode.slice(5));
      return c ? ('🎯 章节自测 · ' + c.bookTag + '《' + c.title + '》') : '章节专项自测';
    }
    if (activeMode.indexOf('exp-') === 0) {
      var e = CHEM.expById(activeMode.slice(4));
      return e ? ('🧪 实验考点自测 · ' + e.title) : '实验考点自测';
    }
    var m = CHEM.quizModes.find(function (x) { return x.id === activeMode; });
    return m ? m.title : '🔥 全学段综合闯关';
  }

  function render() {
    var wrongCount = CHEM.store.wrongCount();
    var modeChipsHtml =
      '<div class="quiz-modes-bar">' +
        CHEM.quizModes.map(function (m) {
          var best = CHEM.store.bestScore(m.id);
          return '<button type="button" class="chip ' + (activeMode === m.id ? 'active' : '') + '" data-qmode="' + m.id + '">' +
            esc(m.title) + (best ? '<span class="count">最佳 ' + best.score + '/' + best.total + '</span>' : '') +
          '</button>';
        }).join('') +
        '<button type="button" class="chip ' + (activeMode === 'wrong' ? 'active' : '') + '" data-qmode="wrong" style="' + (wrongCount && activeMode !== 'wrong' ? 'border-color:#fda4af;color:var(--red);background:var(--red-soft);' : '') + '">' +
          '📕 错题再练 <span class="count">(' + wrongCount + ')</span>' +
        '</button>' +
      '</div>';

    var bodyHtml = '';

    /* 情况 A：错题再练模式下当前已无待攻克错题 */
    if (!deck.length) {
      bodyHtml =
        '<div class="card card-pad" style="text-align:center;padding:44px 20px;max-width:760px;margin:0 auto;">' +
          '<div style="font-size:46px;margin-bottom:8px;">🎉</div>' +
          '<h2 style="margin:0 0 8px;">目前没有待攻克的闯关错题！</h2>' +
          '<p class="muted" style="margin:0 0 18px;">先来一轮「全学段综合闯关（随机 10 题）」或任选一个专项，遇到拿不准的盲区系统会自动帮你收进错题本。</p>' +
          '<div class="pill-row" style="justify-content:center;">' +
            '<button type="button" class="btn primary" data-qmode="all">🔥 立即开始综合闯关（10 题）</button>' +
            '<a class="btn teal" href="#/learn">🧠 去概念建构课先看反应</a>' +
          '</div>' +
        '</div>';
    } else if (finished) {
      /* 情况 B：本轮闯关结算与错题掰开复盘 */
      var pct = Math.round(score / deck.length * 100);
      var r = 46;
      var circ = (2 * Math.PI * r).toFixed(1);
      var offset = (circ * (1 - score / deck.length)).toFixed(1);
      var ringColor = pct >= 85 ? '#0d9488' : pct >= 60 ? '#2563eb' : '#ea7a12';
      var encourage = pct === 100
        ? '满分通关！概念边界和实验细节都非常扎实！'
        : pct >= 80
        ? '发挥很稳！把下面抓出来的几处细节补齐就能冲满分。'
        : '已经精准定位出下一步最该补的提分点了！错题已自动收进错题本，掰开看懂就是赚到。';

      bodyHtml =
        '<div class="card card-pad quiz-summary-card">' +
          '<div class="quiz-ring-row">' +
            '<svg width="116" height="116" viewBox="0 0 116 116" aria-label="本轮正确率 ' + pct + '%">' +
              '<circle cx="58" cy="58" r="' + r + '" fill="none" stroke="#e2e8f0" stroke-width="10"/>' +
              '<circle cx="58" cy="58" r="' + r + '" fill="none" stroke="' + ringColor + '" stroke-width="10" stroke-linecap="round" ' +
                'stroke-dasharray="' + circ + '" stroke-dashoffset="' + offset + '" transform="rotate(-90 58 58)"/>' +
              '<text x="58" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#0f172a">' + score + '/' + deck.length + '</text>' +
              '<text x="58" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748b">正确率 ' + pct + '%</text>' +
            '</svg>' +
            '<div style="flex:1;min-width:220px;">' +
              '<div class="eyebrow">' + esc(modeTitle()) + ' · 本轮诊断完成</div>' +
              '<h2 style="margin:4px 0 6px;font-size:21px;">' + esc(encourage) + '</h2>' +
              '<div class="pill-row" style="margin-top:12px;">' +
                '<button type="button" class="btn primary" id="btn-q-retry">🔄 再练一轮</button>' +
                (CHEM.store.wrongCount() > 0
                  ? '<button type="button" class="btn" style="color:var(--red);border-color:#fda4af;background:var(--red-soft);" data-qmode="wrong">📕 攻克待复习错题 (' + CHEM.store.wrongCount() + ')</button>'
                  : '') +
                '<a class="btn teal" href="#/learn">🧠 回概念建构课推导</a>' +
                '<a class="btn" href="#/mistakes">📒 打开我的错题本</a>' +
              '</div>' +
            '</div>' +
          '</div>' +

          (missedInRound.length
            ? '<details class="quiz-missed-drawer" open>' +
                '<summary>🔍 把本轮做错的 ' + missedInRound.length + ' 道题掰开再看一次</summary>' +
                '<div class="quiz-missed-list">' +
                  missedInRound.map(function (item, mi) {
                    var qq = item.q;
                    var LETTERS = ['A', 'B', 'C', 'D'];
                    return '<div class="quiz-missed-item">' +
                      '<div style="font-weight:800;margin-bottom:6px;">' + (mi + 1) + '. ' + chem(qq.stem) + '</div>' +
                      '<div style="font-size:13px;color:var(--red);margin-bottom:3px;">✕ 你的选择：' + LETTERS[item.picked] + '. ' + chem(qq.options[item.picked]) + '</div>' +
                      '<div style="font-size:13px;color:var(--teal);font-weight:700;margin-bottom:6px;">✓ 正确答案：' + LETTERS[qq.ans] + '. ' + chem(qq.options[qq.ans]) + '</div>' +
                      '<div class="muted" style="font-size:12.8px;line-height:1.65;"><strong>建构解析：</strong>' + chem(qq.explain) + '</div>' +
                    '</div>';
                  }).join('') +
                '</div>' +
              '</details>'
            : '') +
        '</div>';
    } else {
      /* 情况 C：正在答题 */
      var q = deck[idx];
      var chap = CHEM.chapterById(q.chapter);
      var LETTERS = ['A', 'B', 'C', 'D'];
      var answered = picked !== null;
      var isRight = answered && picked === q.ans;
      var lessonId = CHEM.chapterLessonMap[q.chapter] || 'formula';

      bodyHtml =
        '<div class="card card-pad quiz-stage-card">' +
          '<div class="quiz-top-meta">' +
            '<span class="pill blue">' + esc(modeTitle()) + '</span>' +
            (chap ? '<a class="pill" href="#/map/' + chap.id + '">📍 ' + esc(chap.bookTag + ' · ' + chap.short) + '</a>' : '') +
            '<span style="margin-left:auto;font-weight:800;font-size:13.5px;font-variant-numeric:tabular-nums;">第 ' + (idx + 1) + ' / ' + deck.length + ' 题 · 已答对 ' + score + '</span>' +
          '</div>' +

          '<div class="progress-track" style="width:100%;height:6px;margin:10px 0 18px;">' +
            '<div class="progress-fill" style="width:' + (((idx + (answered ? 1 : 0)) / deck.length) * 100).toFixed(1) + '%;"></div>' +
          '</div>' +

          '<h2 class="quiz-stem">' + (idx + 1) + '. ' + chem(q.stem) + '</h2>' +

          '<div style="margin:10px 0 14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
            '<button type="button" class="btn small" id="btn-q-hint">' + (showHint ? '🙈 收起提示 (H)' : '💡 没头绪？给我一点思考提示 (H)') + '</button>' +
            '<span class="muted kbd-hint" style="font-size:11.8px;">⌨️ 快捷键：<code>1~4</code> 或 <code>A~D</code> 选答案 · <code>H</code> 提示 · <code>Enter</code> 下一题</span>' +
            (showHint ? '<div class="callout" style="margin-top:4px;width:100%;"><strong>💡 思考脚手架：</strong>' + chem(q.hint) + '</div>' : '') +
          '</div>' +

          '<div class="quiz-options">' +
            q.options.map(function (opt, oi) {
              var cls = 'quiz-opt';
              var badge = LETTERS[oi];
              if (answered) {
                if (oi === q.ans) { cls += ' is-correct'; badge = '✓'; }
                else if (oi === picked) { cls += ' is-wrong'; badge = '✕'; }
                else { cls += ' is-muted'; }
              }
              return '<button type="button" class="' + cls + '" data-opt="' + oi + '"' + (answered ? ' disabled' : '') + '>' +
                '<span class="opt-letter">' + badge + '</span>' +
                '<span class="opt-text">' + chem(opt) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +

          (answered
            ? '<div class="quiz-feedback ' + (isRight ? 'ok' : 'bad') + '">' +
                '<div class="qf-title">' +
                  (isRight
                    ? ('✓ 判断准确！' + (q._resolvedFromWrong ? '（已自动从你的待攻克错题本中消掉本题 🎉）' : '概念逻辑非常清晰。'))
                    : '🌱 找到一个提分盲区！（本题已自动收入「我的错题本」，随时可重练）') +
                '</div>' +
                '<p class="qf-explain"><strong>深度解析：</strong>' + chem(q.explain) + '</p>' +
                '<div class="qf-actions">' +
                  '<div class="pill-row">' +
                    '<a class="btn small" href="#/learn/' + lessonId + '">🧠 去概念建构课看推导</a>' +
                    (q.exp ? '<a class="btn small" href="#/exp/' + q.exp + '">🧪 看对应实验台</a>' : '') +
                  '</div>' +
                  '<button type="button" class="btn primary" id="btn-q-next">' +
                    (idx < deck.length - 1 ? '下一题 (Enter) →' : '查看本轮诊断报告 (Enter) →') +
                  '</button>' +
                '</div>' +
              '</div>'
            : '') +
        '</div>';
    }

    root.innerHTML =
      '<div class="page-head">' +
        '<div class="eyebrow">主动检索记忆 · 带思考提示脚手架 · 错题自动归集再练</div>' +
        '<h1 class="page-title">2026 上海初中化学自学闯关训练场</h1>' +
        '<p class="page-sub">精选 <strong>' + CHEM.quizzes.length + ' 道</strong>对标沪科技版新教材与上海中考高频陷阱的核心母题（20 个章节与 12 大实验 100% 全覆盖）。拿不准时先点「💡 给我一点思考提示」，答错自动收入错题本，在「错题再练」中答对即可消项。</p>' +
      '</div>' +
      modeChipsHtml +
      bodyHtml;

    root.querySelectorAll('[data-qmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.getAttribute('data-qmode');
        if (location.hash !== '#/quiz/' + m) {
          location.hash = '#/quiz/' + m;
        } else {
          buildDeck(m);
          render();
        }
      });
    });

    var hintBtn = root.querySelector('#btn-q-hint');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () { showHint = !showHint; render(); });
    }

    root.querySelectorAll('[data-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        chooseOption(+btn.getAttribute('data-opt'));
      });
    });

    var nextBtn = root.querySelector('#btn-q-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', advanceNext);
    }

    var retryBtn = root.querySelector('#btn-q-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        buildDeck(activeMode);
        render();
      });
    }
  }

  function chooseOption(optIdx) {
    if (finished || !deck.length || picked !== null || optIdx < 0 || optIdx > 3) return;
    picked = optIdx;
    var curQ = deck[idx];
    curQ._resolvedFromWrong = false;
    if (picked === curQ.ans) {
      score++;
      if (CHEM.store.wrongQuestionMeta(curQ.id)) {
        CHEM.store.resolveWrongQuestion(curQ.id);
        curQ._resolvedFromWrong = true;
      }
    } else {
      CHEM.store.recordWrongQuestion(curQ.id);
      missedInRound.push({ q: curQ, picked: picked });
    }
    ui.updateProgress();
    render();
  }

  function advanceNext() {
    if (finished || !deck.length || picked === null) return;
    if (idx < deck.length - 1) {
      idx++;
      picked = null;
      showHint = false;
    } else {
      finished = true;
      if (activeMode !== 'wrong') {
        CHEM.store.recordQuizScore(activeMode, score, deck.length);
      }
    }
    render();
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('.modal-mask')) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!deck.length || finished) return;

    var k = e.key;
    if (picked === null) {
      if (k === '1' || k === 'a' || k === 'A') { e.preventDefault(); chooseOption(0); }
      else if (k === '2' || k === 'b' || k === 'B') { e.preventDefault(); chooseOption(1); }
      else if (k === '3' || k === 'c' || k === 'C') { e.preventDefault(); chooseOption(2); }
      else if (k === '4' || k === 'd' || k === 'D') { e.preventDefault(); chooseOption(3); }
      else if (k === 'h' || k === 'H') { e.preventDefault(); showHint = !showHint; render(); }
    } else {
      if (k === 'Enter' || k === 'ArrowRight') {
        e.preventDefault();
        advanceNext();
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  buildDeck(activeMode);
  render();

  return function cleanup() {
    window.removeEventListener('keydown', onKeyDown);
  };
};
