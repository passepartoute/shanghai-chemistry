/* =========================================================================
   视图：学生自学建构指南（#/help）
   面向上海八、九年级学生的四步自学闭环与分阶段冲刺路线
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.help = function (root) {
  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">2024—2026 沪科技版（五四学制）上海初中化学 · 学生自主建构学习法</div>' +
      '<h1 class="page-title">怎么用好这个平台？四步把“死记硬背”变成“一眼看穿”</h1>' +
      '<p class="page-sub">初中化学最怕一上来就硬背几十个方程式和沉淀表。按下面 <strong>「看地图 → 推原理 → 做实验 → 刷闯关清错题」</strong> 四步走，所有学习进度与错题都会自动保存在你当前浏览器里。</p>' +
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
        '<h4>🧠 第二步：进概念建构课亲手推一遍</h4>' +
        '<ul>' +
          '<li>在 <a href="#/learn">概念建构课</a> 里，别急着看结论——先自己选阴阳离子交叉拼化学式、拖动滑块看中和反应里 <code>H⁺</code> 和 <code>OH⁻</code> 怎么消长、测试 <code>NaCl + KNO₃</code> 为什么不反应。</li>' +
          '<li>第 07 课内置了<strong>可点击的酸碱盐溶解性互动表</strong>，写复分解方程式拿不准沉淀颜色时随时点开核对。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🧪 第三步：用 3D 实验台攻克操作考</h4>' +
        '<ul>' +
          '<li>上海中考包含 <strong>15 分钟化学实验操作考试</strong>。在 <a href="#/lab">互动实验台</a> 重点练熟：多孔隔板随开随停制 CO₂、过滤“一贴二低三靠”、量筒<strong>俯视/仰视误差</strong>及中和滴定终点突变。</li>' +
          '<li>做完实验顺手过一遍底栏的「边做边想」或勾选步骤自检清单，把评分细则刻进肌肉记忆。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🎯 第四步：带提示闯关 + 错题本清零</h4>' +
        '<ul>' +
          '<li>去 <a href="#/quiz">闯关练习</a> 随机抽 10 题或按专题刷题。遇到卡壳先点「💡 给我一点思考提示」，顺着脚手架自己想出来比直接看答案管用十倍！</li>' +
          '<li>答错的题会自动收进 <a href="#/mistakes">我的错题本</a>，考前点「📕 错题再练」，独立答对一题就自动消掉一题！</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">🧭 分年级自学推荐路线</div>' +
      '<div class="roadmap-grid">' +
        '<div class="roadmap-col">' +
          '<h4>🌱 八年级同步打底路线</h4>' +
          '<p>先搞定元素符号与化合价交叉法（概念课 01）→ 氧气与二氧化碳 3D 制取检验台（实验 #01）→ 质量守恒定律密闭天平推演。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small teal" href="#/learn/formula">01 写对化学式 →</a>' +
            '<a class="btn small" href="#/exp/gas-prep">3D 制取气体 →</a>' +
          '</div>' +
        '</div>' +

        '<div class="roadmap-col">' +
          '<h4>🚀 九年级溶液与酸碱盐突破</h4>' +
          '<p>粗盐提纯与溶液配制仰俯视 3D 台（实验 #06/#07）→ 指示剂湿试纸排坑 &amp; 中和微观粒子 &amp; 酸性氧化物四步配平 &amp; 复分解沙盒（概念课 02~05）。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small teal" href="#/learn/indicator">酸碱盐建构课 →</a>' +
            '<a class="btn small" href="#/exp/neutralization">3D 中和滴定 →</a>' +
          '</div>' +
        '</div>' +

        '<div class="roadmap-col">' +
          '<h4>🏆 考前冲刺排雷路线</h4>' +
          '<p>金属活动性置换规律与溶解性速查表（概念课 06~07）→ 全学段随机 10 题闯关刷出盲区 → 打开「我的错题本」重练清零并打印专属复习单。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<a class="btn small primary" href="#/quiz">🔥 综合闯关 →</a>' +
            '<a class="btn small" href="#/mistakes">📒 我的错题本 →</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
};
