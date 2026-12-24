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
            '<div class="fstep-item"><span>① 认类别</span><p>分清单质、氧化物、酸、碱、盐（纯碱 Na₂CO₃ 是盐！）</p></div>' +
            '<div class="fstep-item"><span>② 找通性</span><p>酸五条、碱四条、盐四条；酸性氧化物+碱归碱的通性</p></div>' +
            '<div class="fstep-item"><span>③ 查条件</span><p>置换看 H 前/前换后且盐可溶；复分解看沉淀/气体/水</p></div>' +
            '<div class="fstep-item"><span>④ 写并配平</span><p>交叉法写化学式，配平原子，标条件与 ↑ ↓</p></div>' +
          '</div>' +
          '<div class="derive-box">' +
            '<div class="derive-k">上海中考高频通性速查</div>' +
            '<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.8;">' +
              '<li><strong>金属活动性顺序</strong>：K Ca Na Mg Al Zn Fe Sn Pb <strong>(H)</strong> Cu Hg Ag Pt Au（单质 Fe 置换一律得 +2 价亚铁！）</li>' +
              '<li><strong>气体检验与除杂铁律</strong>：<strong>检验时先验水（白色无水 CuSO₄ 变蓝），除杂时最后干燥除水！</strong>除 CO₂ 中 HCl 用饱和 NaHCO₃ 溶液。</li>' +
            '</ul>' +
          '</div>';
      }

      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<h3 style="margin:0;">🧰 化学实战速查工具箱</h3>' +
          '<div class="seg">' +
            '<button type="button" class="' + (tab === 'sol' ? 'active' : '') + '" data-tbtab="sol">📋 酸碱盐溶解性表</button>' +
            '<button type="button" class="' + (tab === 'color' ? 'active' : '') + '" data-tbtab="color">🎨 沉淀与颜色密码</button>' +
            '<button type="button" class="' + (tab === 'steps' ? 'active' : '') + '" data-tbtab="steps">🧭 写反应四步法</button>' +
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
      box.querySelector('[data-tb-close]').addEventListener('click', function () { mask.remove(); });
    }

    mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
    renderBox();
    root.appendChild(mask);
  }

  return {
    h: h,
    esc: esc,
    chemHtml: chemHtml,
    toast: toast,
    modal: modal,
    openToolbox: openToolbox,
    chapterTag: chapterTag,
    updateProgress: updateProgress
  };
})();
