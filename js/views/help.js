/* =========================================================================
   视图：学生自学建构指南（#/help）
   面向上海八、九年级学生的四步自学闭环与分阶段冲刺路线
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.help = function (root) {
  root.innerHTML =
    '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
      '<div>' +
        '<div class="eyebrow">2024—2026 沪科技版（五四学制）上海初中化学 · 学生自主建构学习法</div>' +
        '<h1 class="page-title">怎么用好这个平台？四步把“死记硬背”变成“一眼看穿”</h1>' +
        '<p class="page-sub">初中化学最怕一上来就硬背几十个方程式和沉淀表。按下面 <strong>「看地图 → 推原理 → 做实验 → 刷闯关清错题」</strong> 四步走，所有学习进度与错题都会自动保存在你当前浏览器里（也支持一键导出备份或离线访问）。</p>' +
      '</div>' +
      '<div class="pill-row">' +
        '<button type="button" class="btn teal" id="btn-help-search">🔍 全站搜考点 (Ctrl+K)</button>' +
        '<button type="button" class="btn" id="btn-help-backup">💾 导出备份 / 跨设备恢复</button>' +
      '</div>' +
    '</div>' +

    '<div class="help-grid">' +
      '<div class="card card-pad">' +
        '<h4>🗺️ 第一步：在知识全景图找准坐标</h4>' +
        '<ul>' +
          '<li>学新课或复习卡壳时，先在 <a href="#/map">知识全景图</a> 点一下那个模块：<strong>橙色连线</strong>告诉你它依赖哪块八年级旧地基，<strong>青色连线</strong>告诉你它往后通向哪道中考大题。</li>' +
          '<li>做历年上海模考旧卷前，点开右上角「📚 2026 新旧教材对比」，避开旧版九年级单册与 <code>mol</code> 物质的量的超纲坑。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🧠 第二步：进 11 节概念建构课亲手推一遍</h4>' +
        '<ul>' +
          '<li>在 <a href="#/learn">概念建构课</a> 里，先自己选阴阳离子交叉拼化学式、拖动滑块看中和微观消长与溶解度曲线、演练稀盐酸除铁锈、<code>CO</code> 还原防爆先后顺序与洗气除杂连接。</li>' +
          '<li><strong>第 10 课《认清物质真身》</strong>与顶栏「🧰 速查箱」专门收录了<strong>氧化物家族三大分支归属、钙三角/钠三碱转化图与 28 种常见物质俗名-化学式遮罩自测卡</strong>。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🧪 第三步：用 12 大 3D 实验台攻克操作考</h4>' +
        '<ul>' +
          '<li>上海中考包含 <strong>15 分钟化学实验操作考试</strong>。全部 12 个必做实验均已点亮为 360° Three.js 3D 台（触屏支持<strong>单指旋转、双指捏合缩放</strong>）。</li>' +
          '<li>亲手集齐右侧「🎯 探索证据打卡（3/3）」可自动点亮对应章节掌握度，配合「宏·微·符」三视角卡片与底栏「边做边想」吃透评分细则。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🎯 第四步：84 题带提示闯关 + 错题本清零</h4>' +
        '<ul>' +
          '<li>去 <a href="#/quiz">闯关练习</a>（支持键盘 <code>1~4</code> / <code>A~D</code> 秒选、<code>H</code> 看提示、<code>Enter</code> 下一题），20 章节与 12 实验 100% 全覆盖。</li>' +
          '<li>答错的题自动收进 <a href="#/mistakes">我的错题本</a>，考前点「📕 错题再练」，独立答对一题就自动消掉一题！换设备前可点右上角「💾 导出备份」。</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">🧭 分年级自学推荐路线</div>' +
      '<div class="roadmap-grid">' +
        '<div class="roadmap-col">' +
          '<h4>🌱 八年级同步打底路线</h4>' +
          '<p>元素符号与化合价交叉法（概念课 01）+ 常见物质俗名与氧化物归属（概念课 10）→ O₂/CO₂ 制取 3D 台（实验 #01/#02）→ CO 还原防爆沙盒（概念课 08）。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small teal" href="#/learn/formula">01 写对化学式 →</a>' +
            '<a class="btn small teal" href="#/learn/substances">10 俗名与氧化物 →</a>' +
            '<a class="btn small" href="#/exp/gas-prep">3D 制取气体 →</a>' +
          '</div>' +
        '</div>' +

        '<div class="roadmap-col">' +
          '<h4>🚀 九年级溶液与酸碱盐突破</h4>' +
          '<p>三条溶解度曲线降温结晶（概念课 07）+ 粗盐提纯与溶液配制仰俯视 3D 台（实验 #06/#07）→ 指示剂湿试纸、中和微观粒子、除铁锈与复分解沙盒（概念课 02~05）。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small teal" href="#/learn/solubility">07 溶解度曲线 →</a>' +
            '<a class="btn small teal" href="#/learn/displacement">05 除铁锈复分解 →</a>' +
            '<a class="btn small" href="#/exp/neutralization">3D 中和滴定 →</a>' +
          '</div>' +
        '</div>' +

        '<div class="roadmap-col">' +
          '<h4>🏆 考前冲刺排雷路线</h4>' +
          '<p>金属活动性与洗气除杂拼装（概念课 06/09/11）→ 84 题库随机抽题闯关刷出盲区 → 打开「我的错题本」重练清零并打印专属复习单。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small teal" href="#/learn/gas-purify">09 洗气除杂拼装 →</a>' +
            '<a class="btn small primary" href="#/quiz">🔥 综合闯关 →</a>' +
            '<a class="btn small" href="#/mistakes">📒 我的错题本 →</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

  root.querySelector('#btn-help-search').addEventListener('click', function () {
    CHEM.ui.openSearch('');
  });
  root.querySelector('#btn-help-backup').addEventListener('click', function () {
    CHEM.ui.openBackupModal();
  });
};
