/* =========================================================================
   本地持久化存储：掌握进度（默认点亮起点 c01）、随堂错题本、教师自定义教案修改
   全部保存在浏览器 localStorage，零后端、完全离线可用
   ========================================================================= */
window.CHEM = window.CHEM || {};

CHEM.store = (function () {
  var KEY = 'shanghai_chem_2026_v1';
  var state;
  try {
    state = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {
    state = {};
  }
  if (!state.mastered || typeof state.mastered !== 'object') {
    state.mastered = { c01: true };
  }
  state.notes = Array.isArray(state.notes) ? state.notes : [];
  state.designEdits = state.designEdits || {};

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  return {
    isMastered: function (cid) { return !!state.mastered[cid]; },
    toggleMastered: function (cid) { state.mastered[cid] = !state.mastered[cid]; save(); },
    resetMastered: function () { state.mastered = { c01: true }; save(); },
    masteredCount: function () {
      return Object.keys(state.mastered).filter(function (k) { return state.mastered[k]; }).length;
    },
    notes: function () { return state.notes.slice(); },
    addNote: function (expId, text) {
      state.notes.unshift({
        id: Date.now(),
        exp: expId,
        text: text,
        time: new Date().toLocaleString('zh-CN')
      });
      save();
    },
    removeNote: function (id) {
      state.notes = state.notes.filter(function (n) { return n.id !== id; });
      save();
    },
    getDesignEdit: function (expId, key) { return (state.designEdits[expId] || {})[key]; },
    setDesignEdit: function (expId, key, html) {
      state.designEdits[expId] = state.designEdits[expId] || {};
      state.designEdits[expId][key] = html;
      save();
    },
    clearDesignEdits: function (expId) { delete state.designEdits[expId]; save(); }
  };
})();

CHEM.isReady = function (e) {
  return !!(e && e.module && CHEM.modules[e.module]);
};
