/* =========================================================================
   学生自学建构本地持久化存储（localStorage，零后端、完全离线可用）
   记录内容：
   - mastered:         20 个核心知识模块掌握打卡（默认点亮起点 c01）
   - lessonsDone:      10 节「概念建构互动课」完成进度（L01 ~ L10）
   - wrongQuestions:   闯关练习自动收集的错题池 { [qid]: { count, time } }
   - starredPitfalls:  学生在高频易错自查卡中标记“重点关注”的条目
   - bestScores:       各闯关模式的历史最佳得分 { [mode]: { score, total } }
   - expChecks:        实验探究自检步骤勾选状态
   - notes:            学生个人错题反思与学习笔记
   ========================================================================= */
window.CHEM = window.CHEM || {};

CHEM.store = (function () {
  var KEY = 'shanghai_chem_2026_student_v2';
  var LEGACY_KEY = 'shanghai_chem_2026_v1';
  var state;
  try {
    state = JSON.parse(localStorage.getItem(KEY));
    if (!state) {
      var legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if (legacy && typeof legacy === 'object') {
        state = {
          mastered: legacy.mastered || { c01: true },
          notes: Array.isArray(legacy.notes) ? legacy.notes : []
        };
      }
    }
  } catch (e) {
    state = null;
  }
  state = state || {};
  if (!state.mastered || typeof state.mastered !== 'object') {
    state.mastered = { c01: true };
  }
  if (!state.lessonsDone || typeof state.lessonsDone !== 'object') {
    state.lessonsDone = {};
  }
  if (!state.wrongQuestions || typeof state.wrongQuestions !== 'object') {
    state.wrongQuestions = {};
  }
  if (!state.starredPitfalls || typeof state.starredPitfalls !== 'object') {
    state.starredPitfalls = {};
  }
  if (!state.bestScores || typeof state.bestScores !== 'object') {
    state.bestScores = {};
  }
  if (!state.expChecks || typeof state.expChecks !== 'object') {
    state.expChecks = {};
  }
  if (!state.expQuests || typeof state.expQuests !== 'object') {
    state.expQuests = {};
  }
  state.notes = Array.isArray(state.notes) ? state.notes : [];

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  return {
    /* 1. 20 节点知识地图掌握度 */
    isMastered: function (cid) { return !!state.mastered[cid]; },
    setMastered: function (cid, val) { state.mastered[cid] = !!val; save(); },
    toggleMastered: function (cid) { state.mastered[cid] = !state.mastered[cid]; save(); },
    resetMastered: function () { state.mastered = { c01: true }; save(); },
    masteredCount: function () {
      return Object.keys(state.mastered).filter(function (k) { return state.mastered[k]; }).length;
    },

    /* 2. 10 节概念建构微课完成度 */
    isLessonDone: function (lid) { return !!state.lessonsDone[lid]; },
    toggleLessonDone: function (lid, linkedChapters) {
      var next = !state.lessonsDone[lid];
      state.lessonsDone[lid] = next;
      if (next && Array.isArray(linkedChapters)) {
        linkedChapters.forEach(function (cid) { state.mastered[cid] = true; });
      }
      save();
      return next;
    },
    lessonsDoneCount: function () {
      if (Array.isArray(CHEM.lessonsMeta) && CHEM.lessonsMeta.length) {
        return CHEM.lessonsMeta.filter(function (l) { return !!state.lessonsDone[l.id]; }).length;
      }
      return Object.keys(state.lessonsDone).filter(function (k) { return state.lessonsDone[k]; }).length;
    },

    /* 3. 闯关错题自动收集与再练攻克 */
    recordWrongQuestion: function (qid) {
      var cur = state.wrongQuestions[qid] || { count: 0 };
      state.wrongQuestions[qid] = {
        count: (cur.count || 0) + 1,
        time: new Date().toLocaleString('zh-CN')
      };
      save();
    },
    resolveWrongQuestion: function (qid) {
      delete state.wrongQuestions[qid];
      save();
    },
    wrongQuestionIds: function () {
      return Object.keys(state.wrongQuestions);
    },
    wrongQuestionMeta: function (qid) {
      return state.wrongQuestions[qid] || null;
    },
    wrongCount: function () {
      return Object.keys(state.wrongQuestions).length;
    },

    /* 4. 闯关历史最佳成绩 */
    recordQuizScore: function (mode, score, total) {
      var prev = state.bestScores[mode];
      var prevPct = prev && prev.total ? (prev.score / prev.total) : -1;
      var curPct = total ? (score / total) : 0;
      if (curPct >= prevPct) {
        state.bestScores[mode] = { score: score, total: total, time: new Date().toLocaleDateString('zh-CN') };
        save();
      }
    },
    bestScore: function (mode) {
      return state.bestScores[mode] || null;
    },

    /* 5. 高频易错卡收藏标记 & 实验自检清单 */
    isPitfallStarred: function (key) { return !!state.starredPitfalls[key]; },
    togglePitfallStar: function (key) {
      state.starredPitfalls[key] = !state.starredPitfalls[key];
      if (!state.starredPitfalls[key]) delete state.starredPitfalls[key];
      save();
      return !!state.starredPitfalls[key];
    },
    starredPitfallCount: function () {
      return Object.keys(state.starredPitfalls).length;
    },
    isExpChecked: function (expId, idx) {
      return !!(state.expChecks[expId] && state.expChecks[expId][idx]);
    },
    toggleExpCheck: function (expId, idx) {
      state.expChecks[expId] = state.expChecks[expId] || {};
      state.expChecks[expId][idx] = !state.expChecks[expId][idx];
      save();
      return !!state.expChecks[expId][idx];
    },

    /* 5b. 3D 实验台关键证据探索自动打卡 */
    isQuestDone: function (expId, qid) {
      return !!(state.expQuests[expId] && state.expQuests[expId][qid]);
    },
    completeQuest: function (expId, qid) {
      state.expQuests[expId] = state.expQuests[expId] || {};
      if (state.expQuests[expId][qid]) return false;
      state.expQuests[expId][qid] = true;
      save();
      return true;
    },

    /* 6. 学生自建错题反思笔记 */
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

    /* 7. 跨设备学习进度与错题本 JSON 备份导出与导入恢复 */
    exportJSON: function () {
      return JSON.stringify({
        app: 'shanghai-chemistry-2026',
        version: 2,
        exportedAt: new Date().toISOString(),
        data: state
      }, null, 2);
    },
    importJSON: function (rawText) {
      try {
        var parsed = JSON.parse(rawText);
        var src = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
        if (!src || typeof src !== 'object' || (!src.mastered && !src.notes && !src.wrongQuestions && !src.lessonsDone)) {
          return { ok: false, error: '未识别到有效的化学学习备份数据结构' };
        }
        if (src.mastered && typeof src.mastered === 'object') state.mastered = Object.assign({ c01: true }, src.mastered);
        if (src.lessonsDone && typeof src.lessonsDone === 'object') state.lessonsDone = Object.assign({}, src.lessonsDone);
        if (src.wrongQuestions && typeof src.wrongQuestions === 'object') state.wrongQuestions = Object.assign({}, src.wrongQuestions);
        if (src.starredPitfalls && typeof src.starredPitfalls === 'object') state.starredPitfalls = Object.assign({}, src.starredPitfalls);
        if (src.bestScores && typeof src.bestScores === 'object') state.bestScores = Object.assign({}, src.bestScores);
        if (src.expChecks && typeof src.expChecks === 'object') state.expChecks = Object.assign({}, src.expChecks);
        if (src.expQuests && typeof src.expQuests === 'object') state.expQuests = Object.assign({}, src.expQuests);
        if (Array.isArray(src.notes)) state.notes = src.notes.slice();
        save();
        return {
          ok: true,
          summary: '已恢复 ' + Object.keys(state.mastered).filter(function (k) { return state.mastered[k]; }).length + ' 个掌握节点、' +
                   Object.keys(state.wrongQuestions).length + ' 道错题与 ' + state.notes.length + ' 条笔记'
        };
      } catch (e) {
        return { ok: false, error: 'JSON 格式解析失败，请检查粘贴或选择的文件是否完整' };
      }
    }
  };
})();

CHEM.isReady = function (e) {
  return !!(e && e.module && CHEM.modules[e.module]);
};
