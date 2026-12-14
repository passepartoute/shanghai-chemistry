/* =========================================================================
   视图：使用说明 & 后续 3D 实验扩展指南（#/help）
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.help = function (root) {
  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">零外部网络依赖 · 课堂大屏投屏 · 模块化热插拔架构</div>' +
      '<h1 class="page-title">平台使用说明 &amp; 后续 3D 化学实验扩展指南</h1>' +
      '<p class="page-sub">本平台对标 <strong>2024—2026 沪科技版（五·四学制）上海初中化学（八、九年级全一册）</strong>，融合了 <code>shanghai-geometry-lab</code> 的全学段因果溯源知识图谱与 <code>shanghai-physics</code> 的本地 Three.js 3D 精密实验工作台。</p>' +
    '</div>' +

    '<div class="help-grid">' +
      '<div class="card card-pad">' +
        '<h4>🗺️ 1. 知识依赖全景图怎么用？</h4>' +
        '<ul>' +
          '<li><strong>单击任意模块</strong>：橙色点亮它的「直接前置/底层根基」，青绿色点亮「直接解锁/远期辐射」，并在下方三栏卡片展示每条连线的<strong>化学逻辑桥梁</strong>。</li>' +
          '<li><strong>新旧教材对比</strong>：点击右上角「📚 2026 新旧教材对比」，随时核对八、九年级两年制十大专题与旧版差异（含 <code>mol</code> 物质的量刷旧卷避坑）。</li>' +
          '<li><strong>双击节点</strong>：若该模块关联实验，双击直接进入实验页。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🧪 2. 四大示范 3D 实验台亮点</h4>' +
        '<ul>' +
          '<li><strong>#01 O₂与CO₂制取</strong>：双氧水控速、KMnO₄ 加热、多孔隔板随开随停三模式 + 排水/排空气收集与木条/石灰水检验。</li>' +
          '<li><strong>#06 粗盐提纯</strong>：溶解、过滤（一贴二低三靠）、蒸发（余热蒸干）三工位全流程。</li>' +
          '<li><strong>#07 溶液配制</strong>：天平称量 + 量筒凹液面<strong>平视/俯视/仰视误差实时推演</strong>。</li>' +
          '<li><strong>#09 酸碱中和</strong>：酚酞突变 + 实时绘制 S 型 pH 滴定突跃与温度峰值双曲线。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🖥️ 3. 备课改教案与课堂投屏</h4>' +
        '<ul>' +
          '<li>全部 <strong>12 个实验</strong>均已内置精编 45 分钟教案（钩子 / 梯子 / 坑），点「✏️ 在线改教案」即可自定义修改并保存到本机。</li>' +
          '<li>上课时点实验台右上角「⛶ 全屏演示」与底栏「放大题目」，后排学生也能看清。</li>' +
          '<li>离线运行：本地已内置 <code>vendor/three.min.js</code>，无需构建即可部署至 GitHub Pages 或本地打开。</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">🧩 如何把其余 8 个标准必做实验渐进升级为 3D 实验台？</div>' +
      '<p class="muted" style="font-size:13.5px;line-height:1.8;margin:0 0 12px;">' +
        '3D 舞台引擎（<code>js/core/three-kit.js</code>）、化学玻璃仪器库（<code>js/core/chem-kit.js</code>）与课堂外壳（<code>js/views/experiment-shell.js</code>）已完全解耦。每扩展一个新 3D 实验仅需 3 步：' +
      '</p>' +
      '<ol style="font-size:13.5px;line-height:1.9;padding-left:20px;margin:0 0 14px;">' +
        '<li>新建 <code>js/experiments/&lt;实验id&gt;.js</code>，调用 <code>CHEM.registerExperiment(id, { questions, design, pitfalls, mount(ctx) })</code>；</li>' +
        '<li>在 <code>js/data/experiments.js</code> 将对应实验的 <code>status</code> 改为 <code>\'ready\'</code>，<code>module</code> 设为 <code>\'&lt;实验id&gt;\'</code>；</li>' +
        '<li>在 <code>index.html</code> 引入该脚本文件即可自动上线。</li>' +
      '</ol>' +
      '<div class="section-title" style="font-size:14px;">💡 推荐下一批优先接入的 3D 实验清单</div>' +
      '<pre class="prompt">已上线四大核心示范实验：\n' +
      '  ✅ #01 O₂与CO₂的实验室制取与检验（js/experiments/gas-prep.js）\n' +
      '  ✅ #06 粗盐中难溶性杂质的去除（js/experiments/crude-salt.js）\n' +
      '  ✅ #07 一定溶质质量分数氯化钠溶液的配制（js/experiments/solution-prep.js）\n' +
      '  ✅ #09 酸碱中和反应与 pH 滴定曲线（js/experiments/neutralization.js）\n\n' +
      '推荐下一批扩展（课堂视觉冲击力最强）：\n' +
      '  ⏭ #03 测定空气中氧气含量（红磷白烟 + 冷却开夹 1/5 水倒吸 + 数字化压强曲线）\n' +
      '  ⏭ #04 水的组成验证（霍夫曼水电解器正氧负氢 1:2 气泡 + 两极木条火焰检验）\n' +
      '  ⏭ #11 燃烧条件探究（80°C 热水铜片白磷/红磷 + 水下通氧“水火相容”）\n' +
      '  ⏭ #12 金属活动性与铁生锈探究（Mg/Zn/Fe/Cu 产氢速率 PK + 三试管铁锈对照）</pre>' +
    '</section>';
};
