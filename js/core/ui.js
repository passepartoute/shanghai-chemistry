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

  return {
    h: h,
    esc: esc,
    chemHtml: chemHtml,
    toast: toast,
    modal: modal,
    chapterTag: chapterTag,
    updateProgress: updateProgress
  };
})();
