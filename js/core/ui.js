/* =========================================================================
   通用 UI 工具：安全转义、化学式印刷级上下标美化、Toast、模态窗、顶栏进度与错题角标同步
   ========================================================================= */
window.CHEM = window.CHEM || {};

CHEM.ui = (function () {
  function h(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var SUB_MAP = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  var SUP_MAP = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'−' };

  /* 将含 Unicode 上下标与反应符号的化学式转为清晰的 HTML <sub>/<sup> 印刷体 */
  function chemHtml(raw) {
    var safe = esc(raw);
    safe = safe.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, function (m) {
      return '<sub>' + m.split('').map(function (ch) { return SUB_MAP[ch] || ch; }).join('') + '</sub>';
    });
    safe = safe.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, function (m) {
      return '<sup>' + m.split('').map(function (ch) { return SUP_MAP[ch] || ch; }).join('') + '</sup>';
    });
    safe = safe.replace(/==\(([^)]+)\)==/g, '<span class="chem-cond"><em>$1</em>══</span>');
    safe = safe.replace(/→\(([^)]+)\)/g, '<span class="chem-cond"><em>$1</em>──→</span>');
    safe = safe.replace(/==/g, '<span class="chem-eq">═</span>');
    safe = safe.replace(/([↑↓])/g, '<span class="chem-arrow">$1</span>');
    return safe;
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2400);
  }

  function modal(opts) {
    var root = document.getElementById('modal-root');
    var mask = h(
      '<div class="modal-mask"><div class="modal">' +
        '<h3>' + esc(opts.title) + '</h3>' +
        (opts.body || '') +
        '<div class="actions">' +
          (opts.hideCancel ? '' : '<button class="btn" data-act="cancel">' + esc(opts.cancelText || '取消') + '</button>') +
          '<button class="btn primary" data-act="ok">' + esc(opts.okText || '确定') + '</button>' +
        '</div>' +
      '</div></div>'
    );
    function close() { mask.remove(); }
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.dataset.act === 'cancel') close();
      if (e.target.dataset.act === 'ok') {
        if (!opts.onOk || opts.onOk(mask) !== false) close();
      }
    });
    root.appendChild(mask);
    var first = mask.querySelector('textarea, input');
    if (first) first.focus();
    return mask;
  }

  function chapterTag(exp) {
    var c = CHEM.chapterById(exp.chapter);
    if (!c) return exp.section || '';
    return '沪科技版（五四制）' + c.grade + ' · ' + exp.section + '《' + c.title + '》';
  }

  function updateProgress() {
    var n = CHEM.store.masteredCount();
    var total = CHEM.chapters.length;
    var fill = document.getElementById('nav-progress-fill');
    var text = document.getElementById('nav-progress-text');
    if (fill) fill.style.width = (n / total * 100).toFixed(1) + '%';
    if (text) text.textContent = n + ' / ' + total;

    var wrongN = CHEM.store.wrongCount();
    var badge = document.getElementById('nav-wrong-badge');
    if (badge) {
      badge.textContent = wrongN;
      badge.classList.toggle('hidden', wrongN === 0);
    }
  }

  /* 全局「速查工具箱」弹窗：互动溶解性表 + 特征沉淀与溶液颜色卡 + 陌生反应四步法 */
  function openToolbox(initialTab) {
    var root = document.getElementById('modal-root');
    if (!root || !CHEM.solubilityData) return;
    var tab = initialTab || 'sol';
    var selR = 4, selC = 3; // 默认 BaSO₄

    var mask = h('<div class="modal-mask"><div class="modal toolbox-modal"></div></div>');
    var box = mask.querySelector('.modal');

    function solCls(s) {
      if (s === '不') return 'sol-insol';
      if (s === '微') return 'sol-slight';
      if (s === '—') return 'sol-none';
      return 'sol-ok';
    }

    function renderBox() {
      var sd = CHEM.solubilityData;
      var row = sd.cations[selR];
      var an = sd.anions[selC];
      var cell = row.cells[selC];

      var body = '';
      if (tab === 'sol') {
        body =
          '<div class="sol-detail-banner" style="margin-bottom:10px;">' +
            '<div class="sol-detail-main">' +
              '<span class="sol-formula-big">' + chemHtml(cell.f) + '</span>' +
              '<span class="pill ' + (cell.s === '不' ? 'red' : cell.s === '微' ? 'orange' : 'teal') + '">' + esc(cell.s) + ' · ' + esc(cell.color) + '</span>' +
              '<span class="muted" style="font-size:12px;">（' + chemHtml(row.sym) + ' × ' + chemHtml(an.sym) + '）</span>' +
            '</div>' +
            '<div class="sol-detail-note">' + esc(cell.note) + '</div>' +
          '</div>' +
          '<div style="overflow-x:auto;max-height:52vh;">' +
            '<table class="sol-matrix">' +
              '<thead><tr><th>阳离子 \\ 阴离子</th>' +
                sd.anions.map(function (a) { return '<th>' + chemHtml(a.sym) + '<br><small>' + esc(a.name) + '</small></th>'; }).join('') +
              '</tr></thead>' +
              '<tbody>' +
                sd.cations.map(function (rObj, ri) {
                  return '<tr><th><strong>' + chemHtml(rObj.sym) + '</strong> <small class="muted">' + esc(rObj.name) + '</small></th>' +
                    rObj.cells.map(function (cObj, ci) {
                      var picked = ri === selR && ci === selC;
                      return '<td class="' + solCls(cObj.s) + (picked ? ' is-picked' : '') + '" data-tr="' + ri + '" data-tc="' + ci + '">' +
                        '<div class="sm-s">' + esc(cObj.s) + '</div>' +
                        '<div class="sm-f">' + chemHtml(cObj.f) + '</div>' +
                      '</td>';
                    }).join('') +
                  '</tr>';
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
          '<p class="muted" style="font-size:12px;margin:8px 0 0;">口诀：<strong>钾钠铵盐硝酸盐，完全溶解不沉淀；盐酸盐除 AgCl↓，硫酸盐除 BaSO₄↓；碳酸盐和氢氧根，溶者只有钾钠铵（碱另加钡溶钙微）！</strong></p>';
      } else if (tab === 'oxides') {
        body =
          '<div style="max-height:58vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:2px;">' +
            (CHEM.oxideFamilies || []).map(function (f) {
              return '<div class="derive-box ' + (f.id === 'fake-ox' ? 'highlight' : '') + '">' +
                '<div class="derive-k">' + esc(f.badge) + ' — ' + esc(f.title) + '</div>' +
                '<div class="pill-row" style="margin-bottom:6px;">' +
                  f.examples.map(function (ex) { return '<span class="pill blue">' + chemHtml(ex) + '</span>'; }).join('') +
                '</div>' +
                '<div style="font-size:12.6px;line-height:1.65;color:#1e293b;margin-bottom:6px;"><strong>通性归属：</strong>' + chemHtml(f.rule) + '</div>' +
                '<div style="background:#fff;border:1px solid var(--border);border-radius:8px;padding:7px 10px;font-size:12.2px;line-height:1.68;">' +
                  f.equations.map(function (eq) { return '<div>• ' + chemHtml(eq) + '</div>'; }).join('') +
                '</div>' +
                '<div style="font-size:12px;color:#b45309;margin-top:6px;font-weight:700;">⚡ 避坑：' + chemHtml(f.pitfall) + '</div>' +
              '</div>';
            }).join('') +
          '</div>';
      } else if (tab === 'substances') {
        body =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<input type="search" id="tb-sub-q" placeholder="筛选常见物质 / 俗名 / 化学式（如：铁锈、纯碱、生石灰、胆矾、水银）…" style="margin:0;flex:1;min-width:220px;padding:7px 11px;font-size:13px;" />' +
            '<a class="btn small teal" id="tb-goto-sub-lesson" href="#/learn/substances">🧠 去第 10 课遮罩自测 →</a>' +
          '</div>' +
          '<div id="tb-sub-list" class="subst-grid" style="max-height:54vh;overflow-y:auto;padding-right:2px;"></div>';
      } else if (tab === 'color') {
        body =
          '<div class="toolbox-cards">' +
            '<div class="derive-box highlight">' +
              '<div class="derive-k">① 六大高频特征沉淀（必背酸溶性分界！）</div>' +
              '<ul style="margin:0;padding-left:18px;font-size:13.2px;line-height:1.8;">' +
                '<li><strong style="color:#0f172a;">BaSO₄↓、AgCl↓（白色沉淀）</strong>：既不溶于水，也<strong>不溶于稀硝酸/稀盐酸</strong>（检验 SO₄²⁻ 和 Cl⁻ 铁证！）</li>' +
                '<li><strong style="color:#334155;">CaCO₃↓、BaCO₃↓（白色沉淀）</strong>：溶于稀盐酸并<strong>放出无色 CO₂ 气泡</strong></li>' +
                '<li><strong style="color:#334155;">Mg(OH)₂↓（白色沉淀）</strong>：溶于稀酸，无气泡产生</li>' +
                '<li><strong style="color:#1d4ed8;">Cu(OH)₂↓（蓝色絮状沉淀）</strong>：溶于稀酸变成蓝色溶液；受热分解成黑色 CuO</li>' +
                '<li><strong style="color:#9a3412;">Fe(OH)₃↓（红褐色沉淀）</strong>：溶于稀盐酸变成黄色 FeCl₃ 溶液</li>' +
              '</ul>' +
            '</div>' +
            '<div class="derive-box" style="margin-top:10px;">' +
              '<div class="derive-k">② 常见有色溶液与黑色/红色固体密码</div>' +
              '<ul style="margin:0;padding-left:18px;font-size:13.2px;line-height:1.8;">' +
                '<li><strong>溶液颜色</strong>：<span style="color:#1d4ed8;font-weight:700;">含 Cu²⁺ 蓝色</span> ｜ <span style="color:#15803d;font-weight:700;">含 Fe²⁺（亚铁）浅绿色</span> ｜ <span style="color:#b45309;font-weight:700;">含 Fe³⁺（铁）黄色</span> ｜ <span style="color:#7c3aed;font-weight:700;">KMnO₄ 紫红色</span></li>' +
                '<li><strong>黑色固体五兄弟</strong>：木炭 C、铁粉 Fe、氧化铜 CuO、二氧化锰 MnO₂、四氧化三铁 Fe₃O₄</li>' +
                '<li><strong>紫红/红棕色固体</strong>：金属铜 Cu（紫红/亮红）、氧化铁/铁锈主要成分 Fe₂O₃（红棕色）、红磷 P（暗红）</li>' +
              '</ul>' +
            '</div>' +
          '</div>';
      } else {
        body =
          '<div class="four-step-strip" style="margin-bottom:12px;">' +
            '<div class="fstep-item"><span>① 认类别</span><p>分清单质、氧化物、酸、碱、盐（纯碱 Na₂CO₃ 是盐！铁锈是混合物！）</p></div>' +
            '<div class="fstep-item"><span>② 找通性</span><p>酸五条（含除铁锈）、碱四条（含酸性氧化物）、盐四条</p></div>' +
            '<div class="fstep-item"><span>③ 查条件</span><p>置换看 H 前/前换后且盐可溶；复分解看沉淀/气体/水</p></div>' +
            '<div class="fstep-item"><span>④ 写并配平</span><p>交叉法写化学式，配平原子，标条件与 ↑ ↓</p></div>' +
          '</div>' +
          '<div class="derive-box">' +
            '<div class="derive-k">上海中考高频通性速查</div>' +
            '<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.8;">' +
              '<li><strong>金属活动性顺序</strong>：K Ca Na Mg Al Zn Fe Sn Pb <strong>(H)</strong> Cu Hg Ag Pt Au（单质 Fe 置换一律得 +2 价亚铁；铁锈 Fe₂O₃ 溶酸复分解得 +3 价黄液！）</li>' +
              '<li><strong>气体检验与除杂铁律</strong>：<strong>检验时先验水（白色无水 CuSO₄ 变蓝），除杂时最后干燥除水！</strong>除 CO₂ 中 HCl 用饱和 NaHCO₃ 溶液。</li>' +
            '</ul>' +
          '</div>';
      }

      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<h3 style="margin:0;">🧰 化学实战速查工具箱</h3>' +
          '<div class="seg" style="flex-wrap:wrap;">' +
            '<button type="button" class="' + (tab === 'sol' ? 'active' : '') + '" data-tbtab="sol">📋 溶解性表</button>' +
            '<button type="button" class="' + (tab === 'oxides' ? 'active' : '') + '" data-tbtab="oxides">🧱 氧化物家族</button>' +
            '<button type="button" class="' + (tab === 'substances' ? 'active' : '') + '" data-tbtab="substances">🏷️ 俗名与化学式</button>' +
            '<button type="button" class="' + (tab === 'color' ? 'active' : '') + '" data-tbtab="color">🎨 沉淀颜色</button>' +
            '<button type="button" class="' + (tab === 'steps' ? 'active' : '') + '" data-tbtab="steps">🧭 写反应四步</button>' +
          '</div>' +
          '<button type="button" class="btn small" data-tb-close="1">✕ 关闭</button>' +
        '</div>' +
        body;

      box.querySelectorAll('[data-tbtab]').forEach(function (b) {
        b.addEventListener('click', function () { tab = b.dataset.tbtab; renderBox(); });
      });
      box.querySelectorAll('[data-tr]').forEach(function (td) {
        td.addEventListener('click', function () { selR = +td.dataset.tr; selC = +td.dataset.tc; renderBox(); });
      });
      var tbSubQ = box.querySelector('#tb-sub-q');
      var tbSubList = box.querySelector('#tb-sub-list');
      if (tbSubQ && tbSubList) {
        function renderTbSubs() {
          var kw = tbSubQ.value.trim().toLowerCase();
          var items = (CHEM.commonSubstances || []).filter(function (it) {
            if (!kw) return true;
            return (it.name + ' ' + it.alias + ' ' + it.formula + ' ' + it.cat + ' ' + it.purity + ' ' + it.note).toLowerCase().indexOf(kw) >= 0;
          });
          tbSubList.innerHTML = items.length
            ? items.map(function (it) {
                var isMix = it.purity === '混合物';
                return '<div class="subst-card ' + (isMix ? 'is-mix' : '') + '">' +
                  '<div class="subst-top">' +
                    '<div><strong class="subst-name">' + esc(it.name) + '</strong><div class="subst-alias">俗名/常见物：<span>' + esc(it.alias) + '</span></div></div>' +
                    '<div style="text-align:right;"><div class="subst-formula">' + chemHtml(it.formula) + '</div><span class="pill ' + (isMix ? 'orange' : 'teal') + '" style="padding:1px 7px;font-size:10.5px;">' + esc(it.purity + ' · ' + it.cat) + '</span></div>' +
                  '</div>' +
                  '<p class="subst-note">' + chemHtml(it.note) + '</p>' +
                '</div>';
              }).join('')
            : '<div class="muted" style="padding:18px;">未找到匹配物质</div>';
        }
        tbSubQ.addEventListener('input', renderTbSubs);
        renderTbSubs();
        var goSubBtn = box.querySelector('#tb-goto-sub-lesson');
        if (goSubBtn) goSubBtn.addEventListener('click', function () { mask.remove(); });
      }
      box.querySelector('[data-tb-close]').addEventListener('click', function () { mask.remove(); });
    }

    mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
    renderBox();
    root.appendChild(mask);
  }

  /* 全站即时搜索弹窗：覆盖 28 种常见物质俗名 + 20 知识节点 + 11 节概念课 + 12 大 3D 实验 + 84 道真题 */
  function openSearch(initialQuery) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    var existing = root.querySelector('.omni-search-mask');
    if (existing) existing.remove();

    var HOT_TAGS = ['铁锈', '纯碱', '生石灰', '胆矾', '金刚石', '除杂', '溶解度', '中和', '一氧化碳', '玻璃钢'];
    var mask = h(
      '<div class="modal-mask omni-search-mask">' +
        '<div class="modal toolbox-modal omni-modal">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">' +
            '<input id="omni-input" type="search" placeholder="输入任意俗名、物质、化学式、实验、考点（如：铁锈 / 小苏打 / Fe2O3 / 除杂）…" style="margin:0;flex:1;font-size:14.5px;font-weight:600;" />' +
            '<button type="button" class="btn small" id="omni-close">关闭 Esc</button>' +
          '</div>' +
          '<div id="omni-hot" class="pill-row" style="margin-bottom:10px;">' +
            '<span class="muted" style="font-size:12px;font-weight:700;">🔥 高频热搜：</span>' +
            HOT_TAGS.map(function (t) {
              return '<button type="button" class="chip" style="padding:4px 10px;font-size:12px;" data-hot="' + esc(t) + '">' + esc(t) + '</button>';
            }).join('') +
          '</div>' +
          '<div id="omni-results" class="omni-results"></div>' +
        '</div>' +
      '</div>'
    );

    var inputEl = mask.querySelector('#omni-input');
    var resultsEl = mask.querySelector('#omni-results');
    inputEl.value = initialQuery || '';

    function norm(s) {
      return String(s || '')
        .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, function (m) { return SUB_MAP[m] || m; })
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/g, function (m) { return SUP_MAP[m] || m; })
        .toLowerCase();
    }

    function runQuery() {
      var rawQ = inputEl.value.trim();
      var q = norm(rawQ);
      if (!q) {
        resultsEl.innerHTML =
          '<div class="muted" style="text-align:center;padding:24px 12px;font-size:13.2px;">' +
            '💡 支持跨全站同步检索：<strong>28 种常见物质俗名与化学式</strong> · <strong>20 个教材知识节点</strong> · <strong>11 节 2D 概念建构课</strong> · <strong>12 大 3D 实验台</strong> · <strong>84 道闯关母题</strong>。<br>点击上方热搜词（如 <code>铁锈</code>、<code>纯碱</code>、<code>胆矾</code>）或输入化学式即可秒级直达！' +
          '</div>';
        return;
      }

      var groups = [];

      // 0) 28 种常见物质 · 俗名 / 主要成分与化学式直达卡
      var subs = (CHEM.commonSubstances || []).filter(function (s) {
        return norm(s.name + ' ' + s.alias + ' ' + s.formula + ' ' + s.cat + ' ' + s.purity + ' ' + s.note).indexOf(q) >= 0;
      });
      if (subs.length) {
        groups.push({
          title: '🏷️ 常见物质 · 俗名与化学式关系 (' + subs.length + ')',
          items: subs.map(function (s) {
            return {
              badge: s.purity + ' · ' + s.cat,
              badgeCls: s.purity === '混合物' ? 'orange' : 'teal',
              title: s.name + '（俗名/常见物：' + s.alias + '） → ' + s.formula,
              sub: s.note,
              href: '#/learn/substances'
            };
          })
        });
      }

      // 1) 11 节概念建构课
      var lessons = (CHEM.lessonsMeta || []).filter(function (l) {
        return norm(l.no + ' ' + l.short + ' ' + l.sub + ' ' + (l.kw || '')).indexOf(q) >= 0;
      });
      if (lessons.length) {
        groups.push({
          title: '🧠 概念建构互动微课 (' + lessons.length + ')',
          items: lessons.map(function (l) {
            return {
              badge: '第 ' + l.no + ' 课',
              badgeCls: 'orange',
              title: l.short + ' · ' + l.sub,
              sub: '2D 互动推导微实验 · 关键词：' + (l.kw || ''),
              href: '#/learn/' + l.id
            };
          })
        });
      }

      // 2) 12 大 3D 实验台
      var exps = (CHEM.experiments || []).filter(function (e) {
        var blob = [e.title, e.full, e.desc, e.section, (e.examPoints || []).join(' '), (e.formulas || []).join(' ')].join(' ');
        return norm(blob).indexOf(q) >= 0;
      });
      if (exps.length) {
        groups.push({
          title: '🧪 Three.js 3D 沉浸实验台 (' + exps.length + ')',
          items: exps.map(function (e) {
            return {
              badge: '实验 #' + String(e.no).padStart(2, '0'),
              badgeCls: 'teal',
              title: e.icon + ' ' + e.full,
              sub: e.desc,
              href: '#/exp/' + e.id
            };
          })
        });
      }

      // 3) 20 个知识地图模块
      var chaps = (CHEM.chapters || []).filter(function (c) {
        var blob = [c.id, c.bookTag, c.title, c.short, c.summary, (c.keyPoints || []).join(' '), (c.formulas || []).join(' '), (c.pitfalls || []).join(' ')].join(' ');
        return norm(blob).indexOf(q) >= 0;
      });
      if (chaps.length) {
        groups.push({
          title: '🗺️ 知识全景图节点 (' + chaps.length + ')',
          items: chaps.map(function (c) {
            return {
              badge: c.bookTag,
              badgeCls: 'blue',
              title: c.title,
              sub: c.summary,
              href: '#/map/' + c.id
            };
          })
        });
      }

      // 4) 80 道精选闯关题
      var qs = (CHEM.quizzes || []).filter(function (item) {
        var blob = item.stem + ' ' + item.options.join(' ') + ' ' + item.explain;
        return norm(blob).indexOf(q) >= 0;
      }).slice(0, 8);
      if (qs.length) {
        groups.push({
          title: '🎯 关联闯关真题 (前 ' + qs.length + ' 题)',
          items: qs.map(function (item) {
            var ch = CHEM.chapterById(item.chapter);
            return {
              badge: ch ? ch.short : item.id.toUpperCase(),
              badgeCls: 'purple',
              title: item.stem,
              sub: '解析要点：' + item.explain,
              href: '#/quiz/chap-' + item.chapter
            };
          })
        });
      }

      if (!groups.length) {
        resultsEl.innerHTML =
          '<div class="muted" style="text-align:center;padding:26px 12px;">未找到包含「<strong>' + esc(rawQ) + '</strong>」的内容，试试搜元素名称、化学式（如 <code>Na2CO3</code>）或高频词（如 <code>除杂</code>、<code>溶解度</code>）。</div>';
        return;
      }

      resultsEl.innerHTML = groups.map(function (g) {
        return '<div class="omni-group">' +
          '<div class="omni-group-title">' + esc(g.title) + '</div>' +
          '<div class="omni-list">' +
            g.items.map(function (it) {
              return '<a class="omni-item" href="' + esc(it.href) + '">' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<span class="pill ' + it.badgeCls + '" style="padding:2px 8px;font-size:11px;">' + esc(it.badge) + '</span>' +
                  '<strong style="font-size:13.8px;color:var(--text);">' + chemHtml(it.title) + '</strong>' +
                '</div>' +
                '<div class="omni-sub">' + chemHtml(it.sub) + '</div>' +
              '</a>';
            }).join('') +
          '</div>' +
        '</div>';
      }).join('');

      resultsEl.querySelectorAll('.omni-item').forEach(function (a) {
        a.addEventListener('click', function () { closeSearch(); });
      });
    }

    function onEsc(e) {
      if (e.key === 'Escape') closeSearch();
    }
    function closeSearch() {
      window.removeEventListener('keydown', onEsc);
      mask.remove();
    }

    inputEl.addEventListener('input', runQuery);
    mask.querySelector('#omni-close').addEventListener('click', closeSearch);
    mask.addEventListener('click', function (e) { if (e.target === mask) closeSearch(); });
    mask.querySelectorAll('[data-hot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        inputEl.value = btn.getAttribute('data-hot');
        runQuery();
      });
    });
    window.addEventListener('keydown', onEsc);

    root.appendChild(mask);
    runQuery();
    inputEl.focus();
  }

  /* 跨设备学习进度与错题本 JSON 导出 / 导入恢复弹窗 */
  function openBackupModal(onImported) {
    var jsonStr = CHEM.store.exportJSON();
    var m = modal({
      title: '💾 学习进度与错题本备份 / 跨设备恢复',
      body:
        '<p class="muted" style="font-size:12.8px;margin:0 0 10px;line-height:1.65;">本平台完全零后端保护隐私，数据保存在当前浏览器。换电脑/平板或清理浏览器缓存前，可<strong>下载备份文件</strong>或<strong>复制备份码</strong>；在新设备粘贴或上传即可无损恢复全部掌握节点、错题本与笔记！</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<button type="button" class="btn small teal" id="btn-dl-backup">⬇️ 下载 .json 备份文件</button>' +
          '<button type="button" class="btn small" id="btn-copy-backup">📋 复制备份数据</button>' +
          '<label class="btn small primary" style="cursor:pointer;margin-left:auto;">📂 选择备份文件恢复<input type="file" id="inp-file-backup" accept=".json,application/json" style="display:none;" /></label>' +
        '</div>' +
        '<label style="display:block;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:4px;">当前学习数据 JSON（也可直接粘贴其他设备的备份 JSON 后点下方“恢复此数据”）：</label>' +
        '<textarea id="backup-textarea" style="min-height:135px;font-family:ui-monospace,monospace;font-size:11.8px;">' + esc(jsonStr) + '</textarea>',
      okText: '📥 恢复上方文本框中的数据',
      cancelText: '关闭',
      onOk: function (maskEl) {
        var raw = maskEl.querySelector('#backup-textarea').value.trim();
        var res = CHEM.store.importJSON(raw);
        if (!res.ok) {
          toast('⚠️ ' + res.error);
          return false;
        }
        updateProgress();
        toast('✅ ' + res.summary);
        if (typeof onImported === 'function') onImported();
      }
    });

    m.querySelector('#btn-dl-backup').addEventListener('click', function () {
      var blob = new Blob([CHEM.store.exportJSON()], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'shanghai-chemistry-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 500);
      toast('已下载学习进度备份文件');
    });

    m.querySelector('#btn-copy-backup').addEventListener('click', function () {
      var ta = m.querySelector('#backup-textarea');
      ta.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () { toast('已复制备份 JSON 到剪贴板'); });
      } else {
        document.execCommand('copy');
        toast('已复制备份 JSON');
      }
    });

    m.querySelector('#inp-file-backup').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = String(reader.result || '');
        var res = CHEM.store.importJSON(text);
        if (!res.ok) {
          toast('⚠️ ' + res.error);
          return;
        }
        updateProgress();
        toast('✅ ' + res.summary);
        m.remove();
        if (typeof onImported === 'function') onImported();
      };
      reader.readAsText(file);
    });
  }

  return {
    h: h,
    esc: esc,
    chemHtml: chemHtml,
    toast: toast,
    modal: modal,
    openToolbox: openToolbox,
    openSearch: openSearch,
    openBackupModal: openBackupModal,
    chapterTag: chapterTag,
    updateProgress: updateProgress
  };
})();
