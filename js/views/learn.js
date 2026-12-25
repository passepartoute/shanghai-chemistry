/* =========================================================================
   视图：概念建构互动课堂（#/learn 或 #/learn/:lessonId）
   面向学生自学建构：“别急着死记硬背，先亲手看见反应怎么发生。”
   - 桌面端左侧粘性学习进度与章节导航 + 移动端顶部粘性章节选择器
   - 11 节轻量 2D SVG / 微观粒子互动推导课：
     01 化学式写正确（化合价与交叉约简拼装器）
     02 看见酸碱性（指示剂点滴板与 pH 试纸润湿排坑）
     03 走进微观世界（中和反应宏-微-符三重表征）
     04 没现象也反应（酸性氧化物与碱 · 四步配平检验器）
     05 判断反应发生（复分解反应沙盒 · 含金属氧化物除铁锈与不反应反例）
     06 谁更活泼（金属活动性冒泡梯度与置换质量变化）
     07 读懂三条曲线（KNO₃ / NaCl / Ca(OH)₂ 溶解度曲线与降温结晶定量计算）
     08 严控操作先后（CO 高温还原 CuO 防爆防毒防倒吸顺序沙盒）
     09 压轴洗气拼装（“先验水后除水”与“长进短出”气体检验除杂挑战）
     10 认清物质真身（氧化物家族归属 · 钙三角/钠三碱 · 28种常见物质俗名与化学式自测）
     11 串成知识网（写反应四步法 & 可点击酸碱盐溶解性互动表）
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.lessonsMeta = [
  { id: 'formula',        no: '01', short: '化学式写正确', sub: '化合价与交叉法',           chapters: ['c01', 'c10'],               quiz: 'formula',   kw: '化合价 交叉法 硫酸铝 亚铁 铁 括号 原子团' },
  { id: 'indicator',      no: '02', short: '看见酸碱性',   sub: '指示剂与 pH 试纸',         chapters: ['c15'],                      quiz: 'indicator', kw: '石蕊 酚酞 pH试纸 润湿误差 纯碱碳酸钠显碱性' },
  { id: 'neutralization', no: '03', short: '走进微观世界', sub: '中和反应粒子消长',         chapters: ['c09', 'c16'],               quiz: 'indicator', kw: '中和反应 氢离子 氢氧根 水分子 溶质成分' },
  { id: 'acid-oxide',     no: '04', short: '没现象也反应', sub: '酸性氧化物与碱',           chapters: ['c06', 'c12'],               quiz: 'salt',      kw: '二氧化碳 二氧化硫 三氧化硫 氢氧化钠变质 配平' },
  { id: 'displacement',   no: '05', short: '判断反应发生', sub: '除铁锈与复分解沙盒',       chapters: ['c15', 'c16'],               quiz: 'salt',      kw: '复分解 金属氧化物 稀盐酸除铁锈 氧化铁 氧化铜 沉淀 气体 水 蓝色氢氧化铜 红褐色氢氧化铁' },
  { id: 'metal',          no: '06', short: '谁更活泼',     sub: '金属活动性与置换',         chapters: ['c18'],                      quiz: 'metal',     kw: '金属活动性顺序 镁锌铁铜 浅绿色亚铁 湿法炼铜 三取中' },
  { id: 'solubility',     no: '07', short: '读懂三条曲线', sub: '溶解度与降温结晶',         chapters: ['c13', 'c14'],               quiz: 'solution',  kw: '溶解度曲线 硝酸钾 氯化钠 熟石灰氢氧化钙 降温结晶 蒸发结晶 溶质质量分数 饱和溶液' },
  { id: 'co-reduce',      no: '08', short: '严控操作先后', sub: 'CO还原CuO防爆防毒',        chapters: ['c03', 'c11', 'c17'],        quiz: 'metal',     kw: '一氧化碳还原氧化铜 先通CO排空气 爆炸极限 尾气点燃 碳单质' },
  { id: 'gas-purify',     no: '09', short: '压轴洗气拼装', sub: '先验水后除水·长进短出',   chapters: ['c04', 'c05', 'c07', 'c08', 'c20'], quiz: 'gas', kw: '气体检验 气体除杂 无水硫酸铜验水 浓硫酸干燥 碳酸氢钠除HCl 长进短出' },
  { id: 'substances',     no: '10', short: '认清物质真身', sub: '氧化物归属与俗名化学式',   chapters: ['c02', 'c15', 'c19'],        quiz: 'formula',   kw: '氧化物 金属氧化物 铁锈 氧化铁 生石灰 熟石灰 消石灰 纯碱 苏打 小苏打 烧碱 火碱 苛性钠 干冰 水银 胆矾 蓝矾 铜绿 盐酸 双氧水 钙三角' },
  { id: 'summary',        no: '11', short: '串成知识网',   sub: '四步法与溶解性表',         chapters: ['c19', 'c20'],               quiz: 'all',       kw: '酸碱盐溶解性表 口诀 特征沉淀颜色 推断题四步法' }
];

CHEM.views.learn = function (root, targetLesson) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;

  var LESSONS = CHEM.lessonsMeta;

  var activeLesson = LESSONS.some(function (l) { return l.id === targetLesson; }) ? targetLesson : 'formula';

  /* ==================== 各模块交互状态 ==================== */
  // 01 化学式拼装器
  var CATIONS = [
    { id: 'Na',  sym: 'Na⁺',  el: 'Na', charge: 1, name: '钠',   isGroup: false },
    { id: 'Mg',  sym: 'Mg²⁺', el: 'Mg', charge: 2, name: '镁',   isGroup: false },
    { id: 'Ca',  sym: 'Ca²⁺', el: 'Ca', charge: 2, name: '钙',   isGroup: false },
    { id: 'Al',  sym: 'Al³⁺', el: 'Al', charge: 3, name: '铝',   isGroup: false },
    { id: 'Fe2', sym: 'Fe²⁺', el: 'Fe', charge: 2, name: '亚铁', isGroup: false, tag: '亚铁 +2' },
    { id: 'Fe3', sym: 'Fe³⁺', el: 'Fe', charge: 3, name: '铁',   isGroup: false, tag: '铁 +3' },
    { id: 'NH4', sym: 'NH₄⁺', el: 'NH₄', charge: 1, name: '铵',  isGroup: true }
  ];
  var ANIONS = [
    { id: 'Cl',  sym: 'Cl⁻',   el: 'Cl',  charge: 1, prefix: '氯化', isGroup: false },
    { id: 'OH',  sym: 'OH⁻',   el: 'OH',  charge: 1, prefix: '氢氧化', isGroup: true },
    { id: 'NO3', sym: 'NO₃⁻',  el: 'NO₃', charge: 1, prefix: '硝酸', isGroup: true },
    { id: 'O',   sym: 'O²⁻',   el: 'O',   charge: 2, prefix: '氧化', isGroup: false },
    { id: 'SO4', sym: 'SO₄²⁻', el: 'SO₄', charge: 2, prefix: '硫酸', isGroup: true },
    { id: 'CO3', sym: 'CO₃²⁻', el: 'CO₃', charge: 2, prefix: '碳酸', isGroup: true }
  ];
  var stFormula = { catIdx: 3, anIdx: 4, step: 4 }; // 默认 Al³⁺ + SO₄²⁻ → Al₂(SO₄)₃

  // 02 指示剂与 pH 实验
  var SOLUTIONS = [
    { id: 'hcl',   name: '稀盐酸',       formula: 'HCl',     tag: '酸性',         phDry: 2,  phWet: 3,  litmusHex: '#e11d48', litmusTxt: '由紫色变为红色', phenolHex: '#e2e8f0', phenolTxt: '保持无色（注意：酸性也不变色！）' },
    { id: 'nacl',  name: '食盐水',       formula: 'NaCl',    tag: '中性',         phDry: 7,  phWet: 7,  litmusHex: '#7c3aed', litmusTxt: '保持紫色（石蕊中性本色）', phenolHex: '#e2e8f0', phenolTxt: '保持无色（与稀盐酸滴酚酞现象相同！）' },
    { id: 'naoh',  name: '氢氧化钠溶液', formula: 'NaOH',    tag: '碱性 · 碱',    phDry: 13, phWet: 12, litmusHex: '#2563eb', litmusTxt: '由紫色变为蓝色', phenolHex: '#ec4899', phenolTxt: '由无色变为粉红/紫红色' },
    { id: 'na2co3',name: '纯碱（碳酸钠）',formula: 'Na₂CO₃', tag: '显碱性 · 盐！', phDry: 11, phWet: 10, litmusHex: '#2563eb', litmusTxt: '由紫色变为蓝色（盐溶液也能显碱性！）', phenolHex: '#ec4899', phenolTxt: '由无色变为红色（虽叫纯碱，类别却是盐！）' }
  ];
  var INDICATORS = [
    { id: 'litmus', name: '紫色石蕊试液', dropColor: '#7c3aed' },
    { id: 'phenol', name: '无色酚酞试液', dropColor: '#cbd5e1' },
    { id: 'ph',     name: '广泛 pH 试纸（对比润湿误差）', dropColor: '#f59e0b' }
  ];
  var stInd = { solIdx: 0, indIdx: 1, tested: false, seen: {} };

  // 03 中和反应微观世界
  var stNeu = { naohUnits: 5, tab: 'micro' }; // 固定 10 份 HCl，NaOH 0~20 份

  // 04 酸性氧化物与碱
  var ACID_OXIDES = [
    {
      id: 'CO2', gas: 'CO₂', name: '二氧化碳', valence: '+4',
      acid: 'H₂CO₃（碳酸）', salt: 'Na₂CO₃', saltName: '碳酸钠',
      eqLeft: 'CO₂ + 2NaOH', eqRight: 'Na₂CO₃ + H₂O',
      atoms: [ { el: 'C', l: 1, r: 1 }, { el: 'Na', l: 2, r: 2 }, { el: 'H', l: 2, r: 2 }, { el: 'O', l: 4, r: 4 } ],
      app: '氢氧化钠必须密封保存的原因（敞口吸收空气中 CO₂ 变质生成 Na₂CO₃）',
      verify: '虽然看不见气泡或沉淀，但取反应后溶液滴加【足量稀盐酸】会产生大量无色气泡（或滴加 CaCl₂ 溶液产生白色 CaCO₃ 沉淀），铁证新物质 Na₂CO₃ 已经生成！'
    },
    {
      id: 'SO2', gas: 'SO₂', name: '二氧化硫', valence: '+4',
      acid: 'H₂SO₃（亚硫酸）', salt: 'Na₂SO₃', saltName: '亚硫酸钠',
      eqLeft: 'SO₂ + 2NaOH', eqRight: 'Na₂SO₃ + H₂O',
      atoms: [ { el: 'S', l: 1, r: 1 }, { el: 'Na', l: 2, r: 2 }, { el: 'H', l: 2, r: 2 }, { el: 'O', l: 4, r: 4 } ],
      app: '工厂燃煤尾气或硫燃烧实验用 NaOH 溶液吸收有毒 SO₂，防止形成酸雨',
      verify: '注意硫元素保持 +4 价不变：SO₂ 对应的是亚硫酸 H₂SO₃，所以生成的是亚硫酸钠 Na₂SO₃，千万别误写成硫酸钠 Na₂SO₄！'
    },
    {
      id: 'SO3', gas: 'SO₃', name: '三氧化硫', valence: '+6',
      acid: 'H₂SO₄（硫酸）', salt: 'Na₂SO₄', saltName: '硫酸钠',
      eqLeft: 'SO₃ + 2NaOH', eqRight: 'Na₂SO₄ + H₂O',
      atoms: [ { el: 'S', l: 1, r: 1 }, { el: 'Na', l: 2, r: 2 }, { el: 'H', l: 2, r: 2 }, { el: 'O', l: 5, r: 5 } ],
      app: '工业硫酸尾气吸收；+6 价硫对应硫酸根 SO₄²⁻',
      verify: '向反应后溶液中滴加含稀硝酸的 Ba(NO₃)₂ 溶液，立即产生不溶于酸的白色 BaSO₄ 沉淀，证明生成了 SO₄²⁻！'
    }
  ];
  var stOxide = { idx: 0, passed: false, step: 1, showVerify: false };

  // 05 复分解反应离子沙盒（含金属氧化物除铁锈 / 氧化铜溶酸）
  var DISP_PAIRS = [
    {
      id: 'fe2o3-hcl', tag: '金属氧化物 + 酸（除铁锈）', title: 'Fe₂O₃ + 6HCl',
      canReact: true, condBadge: '✓ 有水生成 · 红棕固溶变黄',
      preColor: '#e0f2fe', postColor: '#fde047', effect: 'dissolve-rust',
      preIons: ['Fe₂O₃(红棕铁锈主成分)', 'H⁺', 'Cl⁻'],
      postIons: ['Fe³⁺(黄色+3价!)', 'Cl⁻', 'H₂O'],
      eq: 'Fe₂O₃ + 6HCl == 2FeCl₃ + 3H₂O',
      phenom: '【稀盐酸除铁锈】红棕色固体逐渐溶解，无色溶液变为【黄色】（复分解价不变：+3 价 Fe₂O₃ 生成 +3 价黄色 FeCl₃，无气泡！注意：单质铁 Fe+2HCl 置换才冒泡得浅绿 FeCl₂，且除锈不可久泡酸中！）。'
    },
    {
      id: 'cuo-h2so4', tag: '金属氧化物 + 酸', title: 'CuO + H₂SO₄',
      canReact: true, condBadge: '✓ 有水生成 · 黑固溶变蓝',
      preColor: '#e0f2fe', postColor: '#60a5fa', effect: 'dissolve-cuo',
      preIons: ['CuO(黑色金属氧化物)', 'H⁺', 'SO₄²⁻'],
      postIons: ['Cu²⁺(蓝色+2价!)', 'SO₄²⁻', 'H₂O'],
      eq: 'CuO + H₂SO₄ == CuSO₄ + H₂O',
      phenom: '黑色氧化铜粉末逐渐溶解，无色溶液变成特征【蓝色】（生成水合铜离子 Cu²⁺），体现“酸 + 金属氧化物 → 盐 + 水”通性！'
    },
    {
      id: 'caco3-hcl', tag: '碳酸盐 + 酸', title: 'CaCO₃ + 2HCl',
      canReact: true, condBadge: '✓ 有气体和水生成',
      preColor: '#e0f2fe', postColor: '#e0f2fe', effect: 'bubbles',
      preIons: ['CaCO₃(固)', 'H⁺', 'Cl⁻'],
      postIons: ['Ca²⁺', 'Cl⁻', 'H₂O', 'CO₂↑(逸出)'],
      eq: 'CaCO₃ + 2HCl == CaCl₂ + H₂O + CO₂↑',
      phenom: '白色固体逐渐溶解，表面产生大量无色气泡（H⁺ 与 CO₃²⁻ 结合成不稳定的 H₂CO₃ 立即分解为 CO₂↑ + H₂O）。'
    },
    {
      id: 'cuso4-naoh', tag: '可溶盐 + 可溶碱', title: 'CuSO₄ + 2NaOH',
      canReact: true, condBadge: '✓ 有蓝色沉淀生成',
      preColor: '#93c5fd', postColor: '#e2e8f0', effect: 'ppt-blue',
      preIons: ['Cu²⁺(蓝)', 'SO₄²⁻', 'Na⁺', 'OH⁻'],
      postIons: ['Cu(OH)₂↓(蓝沉)', 'Na⁺', 'SO₄²⁻'],
      eq: 'CuSO₄ + 2NaOH == Cu(OH)₂↓ + Na₂SO₄',
      phenom: '蓝色溶液中立即产生大量【蓝色絮状沉淀】Cu(OH)₂↓，上层溶液蓝色变浅直至无色（Cu²⁺ 脱离溶液进入沉淀）。'
    },
    {
      id: 'fecl3-naoh', tag: '铁盐 + 可溶碱', title: 'FeCl₃ + 3NaOH',
      canReact: true, condBadge: '✓ 有红褐色沉淀生成',
      preColor: '#fde68a', postColor: '#e2e8f0', effect: 'ppt-brown',
      preIons: ['Fe³⁺(黄)', 'Cl⁻', 'Na⁺', 'OH⁻'],
      postIons: ['Fe(OH)₃↓(红褐沉)', 'Na⁺', 'Cl⁻'],
      eq: 'FeCl₃ + 3NaOH == Fe(OH)₃↓ + 3NaCl',
      phenom: '黄色溶液中立即生成【红褐色沉淀】Fe(OH)₃↓！这是上海推断题辨认 +3 价铁离子的标志性特征色。'
    },
    {
      id: 'nacl-agno3', tag: '可溶盐 + 可溶盐', title: 'NaCl + AgNO₃',
      canReact: true, condBadge: '✓ 有白色沉淀生成',
      preColor: '#e0f2fe', postColor: '#e0f2fe', effect: 'ppt-white',
      preIons: ['Na⁺', 'Cl⁻', 'Ag⁺', 'NO₃⁻'],
      postIons: ['AgCl↓(白沉·不溶于酸)', 'Na⁺', 'NO₃⁻'],
      eq: 'NaCl + AgNO₃ == AgCl↓ + NaNO₃',
      phenom: '两杯无色溶液混合瞬间产生【白色凝乳状沉淀】AgCl↓，再滴加稀硝酸沉淀依然不溶解！'
    },
    {
      id: 'nacl-kno3', tag: '⚠️ 经典反例组', title: 'NaCl + KNO₃',
      canReact: false, condBadge: '✕ 缺少反应条件 · 不反应',
      preColor: '#e0f2fe', postColor: '#e0f2fe', effect: 'none',
      preIons: ['Na⁺', 'Cl⁻', 'K⁺', 'NO₃⁻'],
      postIons: ['Na⁺', 'Cl⁻', 'K⁺', 'NO₃⁻（全部照旧游离！）'],
      eq: 'NaCl + KNO₃ → 不发生化学反应（严禁硬写方程式！）',
      phenom: '混合后无沉淀、无气泡、无水生成！四种离子在水中依然各自自由游动，没有任何离子浓度减小，复分解反应不发生！'
    }
  ];
  var stDisp = { idx: 0, mixed: false };

  // 06 金属活动性与置换
  var METALS = [
    { id: 'Mg', sym: 'Mg', name: '镁片', pos: 'H 前（极活泼）', stripColor: '#cbd5e1', bubbles: 14, speed: 'fast',   acidLiq: '#e0f2fe', acidEq: 'Mg + 2HCl == MgCl₂ + H₂↑', acidDesc: '剧烈反应，瞬间产生极密集的无色气泡，试管外壁明显发烫（放热）！', cuso4Eq: 'Mg + CuSO₄ == MgSO₄ + Cu', cuso4Desc: '镁表面迅速析出紫红色铜，蓝色溶液逐渐褪为无色。' },
    { id: 'Zn', sym: 'Zn', name: '锌粒', pos: 'H 前（较活泼）', stripColor: '#94a3b8', bubbles: 8,  speed: 'mid',    acidLiq: '#e0f2fe', acidEq: 'Zn + 2HCl == ZnCl₂ + H₂↑', acidDesc: '反应速度适中、均匀持续产生大量气泡（实验室制取 H₂ 的最理想原料！）。', cuso4Eq: 'Zn + CuSO₄ == ZnSO₄ + Cu', cuso4Desc: '锌表面覆盖一层紫红色固体，蓝色溶液逐渐变为无色（进65析64，溶液质量略增）。' },
    { id: 'Fe', sym: 'Fe', name: '铁钉', pos: 'H 前（较慢·变浅绿！）', stripColor: '#64748b', bubbles: 4, speed: 'slow', acidLiq: '#bbf7d0', acidEq: 'Fe + 2HCl == FeCl₂ + H₂↑（注意是+2价亚铁！）', acidDesc: '缓慢产生少量气泡，无色溶液逐渐变成特征【浅绿色】（生成 +2 价 FeCl₂，绝不是黄色 FeCl₃！）。', cuso4Eq: 'Fe + CuSO₄ == FeSO₄ + Cu', cuso4Desc: '【湿法炼铜】铁钉表面覆盖一层紫红色铜，溶液由蓝色变为【浅绿色】；每进入 56 份铁析出 64 份铜，溶液质量减轻！' },
    { id: 'Cu', sym: 'Cu', name: '铜片', pos: 'H 后（不置换氢）', stripColor: '#d97706', bubbles: 0,  speed: 'none',   acidLiq: '#e0f2fe', acidEq: 'Cu + HCl → 不反应（铜排在氢之后）', acidDesc: '紫红色铜片表面【无任何气泡】，溶液不变色——排在 (H) 之后的金属不能置换出酸中的氢！', cuso4Eq: 'Cu + CuSO₄ → 不反应（同种金属元素）', cuso4Desc: '无任何现象（但若将铜丝浸入无色 AgNO₃ 溶液中，则会析出银白色银树且溶液变蓝，证明 Cu > Ag！）。' }
  ];
  var stMetal = { idx: 2, medium: 'acid', immersed: false };

  // 07 溶解度三条典型曲线与降温结晶沙盒
  var stCurve = { sol: 'kno3', temp: 60, mass: 90, caMass: 0.14 };

  // 08 CO 高温还原 CuO 操作顺序防爆沙盒
  var stCo = { phase: 0, tailOn: false, coOn: false, lampOn: false, doneCu: false, alertKind: 'info', alertTitle: '等待按安全规程操作…', alertDesc: '请思考：CO 具有【可燃性（混空气受热易爆炸）】与【剧毒性】。下方 5 个操作按钮应该按什么先后顺序点击？你也可以故意点错试一试会发生什么事故！' };

  // 09 气体检验与除杂洗气拼装台
  var stGas = { task: 'purify', t1: 'cuso4', t2: 'lime', p1: 'nahco3', p2: 'h2so4', dir: 'long-in', checked: false };

  // 10 氧化物家族归属 & 钙三角/钠三碱 & 常见物质俗名-化学式关系自测台
  var stSubst = { oxIdx: 0, triad: 'ca', edgeIdx: 1, group: 'all', q: '', maskQuiz: false, revealed: {} };

  // 11 溶解性互动表选中格
  var stSolCell = { r: 4, c: 3 }; // 默认选中 BaSO₄（白色不溶于酸沉淀）

  /* ==================== 工具函数 ==================== */
  function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

  function subNum(n) {
    if (n <= 1) return '';
    return String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; });
  }

  function buildFormulaInfo(cat, an) {
    var g = gcd(cat.charge, an.charge);
    var rawM = an.charge;
    var rawN = cat.charge;
    var m = rawM / g;
    var n = rawN / g;
    var catStr = (cat.isGroup && m > 1) ? ('(' + cat.el + ')' + subNum(m)) : (cat.el + subNum(m));
    var anStr  = (an.isGroup && n > 1)  ? ('(' + an.el + ')' + subNum(n))  : (an.el + subNum(n));
    var cname = an.prefix + cat.name;
    if (cat.id === 'NH4' && an.id === 'Cl') cname = '氯化铵';
    if (cat.id === 'NH4' && an.id === 'OH') cname = '一水合氨（NH₃·H₂O，弱碱）';
    if (cat.id === 'NH4' && an.id === 'O')  cname = '氧化铵（仅作化合价交叉练习，水溶液中不存在）';
    return {
      rawM: rawM, rawN: rawN, g: g, m: m, n: n,
      formula: catStr + anStr,
      cname: cname,
      needParen: (cat.isGroup && m > 1) || (an.isGroup && n > 1),
      chargeSum: (cat.charge * m) + (-an.charge * n)
    };
  }

  /* ==================== 顶层骨架渲染 ==================== */
  root.innerHTML =
    '<section class="card learn-hero">' +
      '<div class="learn-hero-copy">' +
        '<div class="eyebrow">2026 上海初中化学 · 学生自学建构课堂（沪科技版五四学制）</div>' +
        '<h1 class="learn-hero-title">别急着死记硬背，先亲手<span>看见反应</span>。</h1>' +
        '<p class="page-sub">把上海初中化学最易失分的化合价写式、指示剂盲区、中和微观粒子、酸性氧化物、金属氧化物除铁锈、复分解判据、溶解度曲线、CO还原防爆、洗气除杂及<strong>常见物质俗名与氧化物归属</strong>拆成 <strong>11 节可动手操作的 2D 微实验</strong>。</p>' +
        '<div class="pill-row" style="margin-top:12px;">' +
          '<button type="button" class="btn teal" id="btn-hero-start">从第 01 课开始推导 ↓</button>' +
          '<a class="btn primary" href="#/quiz">🎯 直接去闯关自测（' + CHEM.quizzes.length + ' 题）→</a>' +
          '<a class="btn" href="#/map">🗺️ 查看 20 模块依赖地图</a>' +
        '</div>' +
      '</div>' +
      '<div class="learn-hero-art" aria-hidden="true">' +
        '<svg viewBox="0 0 220 156" width="220" height="156">' +
          '<defs><clipPath id="hero-flask-clip"><path d="M92,26 L128,26 L128,58 L166,126 Q172,138 158,140 L62,140 Q48,138 54,126 L92,58 Z"/></clipPath></defs>' +
          '<rect x="10" y="10" width="200" height="136" rx="18" fill="#f0fdfa" stroke="#99f6e4"/>' +
          '<g clip-path="url(#hero-flask-clip)">' +
            '<path d="M40,96 Q85,88 110,96 T180,96 L180,145 L40,145 Z" fill="#5eead4" opacity="0.55"/>' +
            '<circle cx="88" cy="118" r="9" fill="#0d9488"/><text x="88" y="122" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">H⁺</text>' +
            '<circle cx="132" cy="114" r="10" fill="#2563eb"/><text x="132" y="118" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">OH⁻</text>' +
            '<circle cx="110" cy="129" r="9" fill="#f59e0b"/><text x="110" y="132" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">H₂O</text>' +
          '</g>' +
          '<path d="M92,26 L128,26 M96,26 L96,58 L54,126 Q48,138 62,140 L158,140 Q172,138 166,126 L124,58 L124,26" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round"/>' +
          '<text x="110" y="19" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">宏观现象 ↔ 微观粒子 ↔ 化学符号</text>' +
        '</svg>' +
      '</div>' +
    '</section>' +

    /* 移动端粘性章节选择栏 */
    '<div class="learn-mobile-bar" id="learn-mobile-bar"></div>' +

    /* 主体双栏：左侧粘性进度导航 + 右侧 11 节互动建构课 */
    '<div class="learn-layout">' +
      '<aside class="card learn-sidebar" id="learn-sidebar" aria-label="概念建构课章节"></aside>' +
      '<div class="learn-stream">' +
        '<section class="card learn-card" id="lesson-formula"></section>' +
        '<section class="card learn-card" id="lesson-indicator"></section>' +
        '<section class="card learn-card" id="lesson-neutralization"></section>' +
        '<section class="card learn-card" id="lesson-acid-oxide"></section>' +
        '<section class="card learn-card" id="lesson-displacement"></section>' +
        '<section class="card learn-card" id="lesson-metal"></section>' +
        '<section class="card learn-card" id="lesson-solubility"></section>' +
        '<section class="card learn-card" id="lesson-co-reduce"></section>' +
        '<section class="card learn-card" id="lesson-gas-purify"></section>' +
        '<section class="card learn-card" id="lesson-substances"></section>' +
        '<section class="card learn-card" id="lesson-summary"></section>' +
      '</div>' +
    '</div>';

  var sidebarEl = root.querySelector('#learn-sidebar');
  var mobileBarEl = root.querySelector('#learn-mobile-bar');

  function lessonFooterHtml(l) {
    var done = CHEM.store.isLessonDone(l.id);
    return '<div class="learn-card-foot">' +
      '<button type="button" class="btn ' + (done ? 'teal' : '') + '" data-complete-lesson="' + l.id + '">' +
        (done ? '✅ 已完成本课建构（已同步点亮知识图谱）' : '⬜ 我理解了，标记完成本课') +
      '</button>' +
      '<div class="pill-row">' +
        '<a class="btn small primary" href="#/quiz/' + l.quiz + '">🎯 趁热打铁：练本节专项题 →</a>' +
      '</div>' +
    '</div>';
  }

  function bindLessonFooter(container, l) {
    var btn = container.querySelector('[data-complete-lesson]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var nowDone = CHEM.store.toggleLessonDone(l.id, l.chapters);
      ui.updateProgress();
      renderNav();
      btn.classList.toggle('teal', nowDone);
      btn.textContent = nowDone ? '✅ 已完成本课建构（已同步点亮知识图谱）' : '⬜ 我理解了，标记完成本课';
      ui.toast(nowDone ? ('太棒了！已完成《' + l.short + '》并同步更新知识掌握度') : '已取消完成标记');
    });
  }

  /* ---------------- 左侧进度边栏 & 移动端章节栏 ---------------- */
  function renderNav() {
    var doneCount = CHEM.store.lessonsDoneCount();
    var pct = Math.round(doneCount / LESSONS.length * 100);
    var wrongCount = CHEM.store.wrongCount();
    var bestAll = CHEM.store.bestScore('all');

    sidebarEl.innerHTML =
      '<div class="learn-prog-box">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px;">' +
          '<span style="font-size:12.5px;font-weight:800;">你的建构学习进度</span>' +
          '<strong style="font-size:14px;color:var(--teal);">' + pct + '%</strong>' +
        '</div>' +
        '<div class="progress-track" style="width:100%;height:7px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
        '<div class="muted" style="font-size:11.5px;margin-top:6px;display:flex;justify-content:space-between;">' +
          '<span>已完成 ' + doneCount + ' / ' + LESSONS.length + ' 课</span>' +
          '<span>' + (bestAll ? ('闯关最佳 ' + bestAll.score + '/' + bestAll.total) : '尚未闯关') + '</span>' +
        '</div>' +
      '</div>' +

      '<nav class="learn-chap-list">' +
        LESSONS.map(function (l) {
          var done = CHEM.store.isLessonDone(l.id);
          var act = l.id === activeLesson;
          return '<button type="button" class="learn-chap-btn ' + (act ? 'active ' : '') + (done ? 'done' : '') + '" data-goto-lesson="' + l.id + '">' +
            '<span class="no">' + (done ? '✓' : l.no) + '</span>' +
            '<span class="txt"><strong>' + esc(l.short) + '</strong><small>' + esc(l.sub) + '</small></span>' +
          '</button>';
        }).join('') +
      '</nav>' +

      '<div class="learn-side-cta">' +
        '<a class="btn primary block" href="#/quiz">🎯 开始闯关练习 →</a>' +
        (wrongCount > 0
          ? '<a class="btn small block" style="margin-top:7px;color:var(--red);border-color:#fecdd3;background:var(--red-soft);" href="#/quiz/wrong">📕 ' + wrongCount + ' 道错题待再练攻克 →</a>'
          : '<div class="muted" style="font-size:11.5px;text-align:center;margin-top:7px;">✓ 记录自动保存在本机浏览器</div>') +
      '</div>';

    mobileBarEl.innerHTML =
      '<label class="sr-only" for="learn-mobile-sel">选择学习章节</label>' +
      '<select id="learn-mobile-sel" aria-label="学习章节">' +
        LESSONS.map(function (l) {
          var done = CHEM.store.isLessonDone(l.id);
          return '<option value="' + l.id + '"' + (l.id === activeLesson ? ' selected' : '') + '>' +
            l.no + ' · ' + (done ? '✓ ' : '') + esc(l.short) + '（' + esc(l.sub) + '）</option>';
        }).join('') +
      '</select>' +
      '<a class="btn small primary" href="#/quiz">闯关 →</a>';

    sidebarEl.querySelectorAll('[data-goto-lesson]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        scrollToLesson(btn.getAttribute('data-goto-lesson'));
      });
    });
    mobileBarEl.querySelector('#learn-mobile-sel').addEventListener('change', function (e) {
      scrollToLesson(e.target.value);
    });
  }

  function scrollToLesson(lid) {
    activeLesson = lid;
    renderNav();
    var el = root.querySelector('#lesson-' + lid);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ==================== 第 01 课：化合价与交叉法写化学式 ==================== */
  function renderLessonFormula() {
    var box = root.querySelector('#lesson-formula');
    var cat = CATIONS[stFormula.catIdx];
    var an  = ANIONS[stFormula.anIdx];
    var info = buildFormulaInfo(cat, an);
    var step = stFormula.step;

    var stepExplain = '';
    if (step === 1) {
      stepExplain =
        '<div class="derive-box">' +
          '<div class="derive-k">第一步 · 正价左、负价右，标出化合价</div>' +
          '<div class="derive-big">' +
            '<span class="ion-chip pos"><small>+' + cat.charge + '</small>' + chem(cat.el) + '</span>' +
            '<span class="derive-plus">+</span>' +
            '<span class="ion-chip neg"><small>−' + an.charge + '</small>' + chem(an.el) + '</span>' +
          '</div>' +
          '<p class="derive-note">特别留意铁的变价：读<strong>“亚铁”显 +2 价（Fe²⁺，溶液浅绿）</strong>，读<strong>“铁”显 +3 价（Fe³⁺，溶液黄色）</strong>；原子团（如 OH⁻、SO₄²⁻、CO₃²⁻、NH₄⁺）看作一个整体计总价态。</p>' +
        '</div>';
    } else if (step === 2) {
      stepExplain =
        '<div class="derive-box">' +
          '<div class="derive-k">第二步 · 把对方化合价的绝对值交叉写在右下角</div>' +
          '<div class="derive-big">' +
            '<span>' + chem(cat.el) + '<b class="sub-hl">' + info.rawM + '</b></span>' +
            '<span class="derive-plus">⇄</span>' +
            '<span>' + chem(an.el) + '<b class="sub-hl">' + info.rawN + '</b></span>' +
          '</div>' +
          '<p class="derive-note">阳离子带 +' + cat.charge + '，阴离子带 −' + an.charge + '，交叉得到初始个数比 <strong>' + info.rawM + ' : ' + info.rawN + '</strong>（角标为 1 时最后省略不写）。</p>' +
        '</div>';
    } else if (step === 3) {
      stepExplain =
        '<div class="derive-box">' +
          '<div class="derive-k">第三步 · 约简最简整数比 &amp; 判断原子团是否加括号</div>' +
          '<div class="derive-big formula-hero">' + chem(info.formula) + '</div>' +
          '<p class="derive-note">' +
            (info.g > 1 ? ('• 初始比 ' + info.rawM + ':' + info.rawN + ' 可同时除以 ' + info.g + '，<strong>必须先约简为 ' + info.m + ':' + info.n + '</strong>！<br>') : '• 个数比 ' + info.m + ':' + info.n + ' 已是最简整数比，无需再约分。<br>') +
            (info.needParen ? '• <strong>原子团个数大于 1</strong>，必须给原子团整体套上圆括号再写角标！' : '• 原子团个数不超过 1（或均为单原子离子），<strong>千万不要多此一举加括号</strong>！') +
          '</p>' +
        '</div>';
    } else {
      stepExplain =
        '<div class="derive-box highlight">' +
          '<div class="derive-k">第四步 · 正负化合价代数和归零终极检验</div>' +
          '<div class="derive-big formula-hero">' + chem(info.formula) + ' <small class="cname-tag">' + esc(info.cname) + '</small></div>' +
          '<div class="atom-checks">' +
            '<div class="atom-check ok">正价总和：(+' + cat.charge + ') × ' + info.m + ' = +' + (cat.charge * info.m) + '</div>' +
            '<div class="atom-check ok">负价总和：(−' + an.charge + ') × ' + info.n + ' = −' + (an.charge * info.n) + '</div>' +
            '<div class="atom-check ok">代数和：(+' + (cat.charge * info.m) + ') + (−' + (an.charge * info.n) + ') = <strong>0 ✓</strong></div>' +
          '</div>' +
        '</div>';
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">01 · 先把化学用语写扎实</span>' +
        '<h2>化合价与“交叉约简法”化学式拼装器</h2>' +
        '<p class="muted">任选一组阳离子与阴离子/原子团，亲手走完四步推导——彻底告别漏写原子团括号、忘记约分与铁/亚铁混淆。</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择阳离子（正价在左）</div>' +
          '<div class="ion-grid" id="cat-grid">' +
            CATIONS.map(function (c, i) {
              return '<button type="button" class="ion-btn ' + (i === stFormula.catIdx ? 'active' : '') + '" data-cat="' + i + '">' +
                '<strong>' + chem(c.sym) + '</strong>' +
                '<small>' + esc(c.tag || c.name) + '</small>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div class="ctrl-group-label" style="margin-top:12px;">② 选择阴离子 / 原子团（负价在右）</div>' +
          '<div class="ion-grid" id="an-grid">' +
            ANIONS.map(function (a, i) {
              return '<button type="button" class="ion-btn ' + (i === stFormula.anIdx ? 'active' : '') + '" data-an="' + i + '">' +
                '<strong>' + chem(a.sym) + '</strong>' +
                '<small>' + esc(a.prefix.replace('化', '')) + '</small>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div>' +
          '<div class="step-tabs" role="tablist">' +
            [
              { s: 1, t: '1 标价态' },
              { s: 2, t: '2 交叉定个数' },
              { s: 3, t: '3 约简加括号' },
              { s: 4, t: '4 电荷检验' }
            ].map(function (it) {
              return '<button type="button" class="step-tab ' + (step === it.s ? 'active' : '') + '" data-fstep="' + it.s + '">' + it.t + '</button>';
            }).join('') +
          '</div>' +
          stepExplain +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px;flex-wrap:wrap;">' +
            '<span class="muted" style="font-size:12px;">💡 试试切换 <b>Mg²⁺ + O²⁻</b> 看约简，或切 <b>Fe²⁺ / Fe³⁺</b> 对比亚铁与铁！</span>' +
            '<button type="button" class="btn small primary" id="btn-f-next">' + (step < 4 ? '下一步推导 →' : '↺ 从第 1 步重推一遍') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[0]);

    box.querySelectorAll('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () { stFormula.catIdx = +b.dataset.cat; renderLessonFormula(); });
    });
    box.querySelectorAll('[data-an]').forEach(function (b) {
      b.addEventListener('click', function () { stFormula.anIdx = +b.dataset.an; renderLessonFormula(); });
    });
    box.querySelectorAll('[data-fstep]').forEach(function (b) {
      b.addEventListener('click', function () { stFormula.step = +b.dataset.fstep; renderLessonFormula(); });
    });
    box.querySelector('#btn-f-next').addEventListener('click', function () {
      stFormula.step = stFormula.step < 4 ? stFormula.step + 1 : 1;
      renderLessonFormula();
    });
    bindLessonFooter(box, LESSONS[0]);
  }

  /* ==================== 第 02 课：指示剂与 pH 试纸润湿排坑 ==================== */
  function renderLessonIndicator() {
    var box = root.querySelector('#lesson-indicator');
    var sol = SOLUTIONS[stInd.solIdx];
    var ind = INDICATORS[stInd.indIdx];
    var seenCount = Object.keys(stInd.seen).length;

    var tubeColor = '#e2e8f0';
    var headline = '先在心里猜一猜颜色，再点「滴加 / 测定」！';
    var detail = '当前待测液：' + sol.name + '（' + sol.formula + '） → 等待操作…';

    if (stInd.tested) {
      if (ind.id === 'litmus') {
        tubeColor = sol.litmusHex;
        headline = '实验现象：' + sol.litmusTxt;
        detail = '记忆口诀：紫色石蕊“酸红、碱蓝、中性紫”——变色的是指示剂分子本身，不是酸碱本身变了！';
      } else if (ind.id === 'phenol') {
        tubeColor = sol.phenolHex;
        headline = '实验现象：' + sol.phenolTxt;
        detail = (sol.id === 'hcl' || sol.id === 'nacl')
          ? '⚠️ 上海中考必考陷阱：稀盐酸（酸性）和食盐水（中性）滴加酚酞【都是无色】！所以“滴酚酞不变色”绝不能推出溶液呈中性，只能说“不显碱性（pH ≤ 7）”！'
          : (sol.id === 'na2co3'
            ? '⚠️ 认知颠覆：碳酸钠（Na₂CO₃ 俗称纯碱/苏打）是由金属离子 Na⁺ 和酸根 CO₃²⁻ 构成的【盐】，但它的水溶液显明显碱性！所以“碱性溶液不一定是碱溶液”！'
            : '无色酚酞遇碱性溶液（pH > 8.2）变为明显的粉红/紫红色。');
      } else {
        tubeColor = '#cbd5e1';
        headline = '标准干燥试纸 pH = ' + sol.phDry + '  ｜  先用水润湿试纸测得 pH = ' + sol.phWet;
        detail = sol.phDry === sol.phWet
          ? '中性溶液（pH = 7）即使被湿试纸稀释，依然呈中性，pH 读数不变！同时牢记：广泛 pH 试纸只能读出 1~14 的【整数】，写出“pH = 7.0 或 5.6”直接扣分！'
          : (sol.phDry < 7
            ? '⚠️ 润湿误差真相：先用水润湿试纸相当于稀释了稀盐酸，酸性减弱，导致测出的 pH【偏大】（由 ' + sol.phDry + ' 偏到 ' + sol.phWet + '，向 7 靠近但不会 >7）！'
            : '⚠️ 润湿误差真相：先用水润湿试纸相当于稀释了碱性溶液，碱性减弱，导致测出的 pH【偏小】（由 ' + sol.phDry + ' 偏到 ' + sol.phWet + '）！');
      }
    }

    var svgHtml = ind.id !== 'ph'
      ? '<svg viewBox="0 0 240 190" width="240" height="190" aria-label="试管滴加指示剂示意图">' +
          '<defs><clipPath id="ind-tube-clip"><path d="M96,58 L144,58 L144,146 A24,24 0 0,1 96,146 Z"/></clipPath></defs>' +
          /* 胶头滴管（垂直悬空！） */
          '<rect x="113" y="6" width="14" height="16" rx="7" fill="#334155"/>' +
          '<path d="M115,22 L125,22 L123,44 L117,44 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' +
          (stInd.tested ? '<circle cx="120" cy="76" r="4.5" fill="' + ind.dropColor + '"/>' : '<circle cx="120" cy="48" r="3.8" fill="' + ind.dropColor + '"/>') +
          '<g clip-path="url(#ind-tube-clip)">' +
            '<rect x="92" y="96" width="56" height="80" fill="' + tubeColor + '" opacity="0.78" style="transition:fill 0.35s ease;"/>' +
            '<ellipse cx="120" cy="96" rx="24" ry="4" fill="#ffffff" opacity="0.45"/>' +
          '</g>' +
          '<path d="M92,58 L148,58 M96,58 L96,146 A24,24 0 0,0 144,146 L144,58" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>' +
          '<text x="120" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">胶头滴管垂直悬空于试管口正上方</text>' +
        '</svg>'
      : '<svg viewBox="0 0 260 190" width="260" height="190" aria-label="干燥与润湿pH试纸对照示意图">' +
          '<rect x="14" y="26" width="106" height="122" rx="10" fill="#fffbeb" stroke="#fcd34d"/>' +
          '<text x="67" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">✓ 干燥 pH 试纸</text>' +
          '<rect x="37" y="62" width="60" height="22" rx="4" fill="#fde68a" stroke="#f59e0b"/>' +
          '<circle cx="67" cy="73" r="9" fill="' + (stInd.tested ? (sol.phDry < 7 ? '#ef4444' : sol.phDry > 7 ? '#1d4ed8' : '#eab308') : '#fde68a') + '"/>' +
          '<text x="67" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="#0f172a">' + (stInd.tested ? ('pH = ' + sol.phDry) : 'pH = ?') + '</text>' +
          '<text x="67" y="134" text-anchor="middle" font-size="10.5" fill="#64748b">真实准确整数值</text>' +

          '<rect x="140" y="26" width="106" height="122" rx="10" fill="#fff1f2" stroke="#fda4af"/>' +
          '<text x="193" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="#be123c">✕ 先用水润湿试纸</text>' +
          '<rect x="163" y="62" width="60" height="22" rx="4" fill="#fde68a" stroke="#f59e0b"/>' +
          '<circle cx="193" cy="73" r="9" fill="' + (stInd.tested ? (sol.phWet < 7 ? '#fb7185' : sol.phWet > 7 ? '#60a5fa' : '#eab308') : '#bae6fd') + '"/>' +
          '<text x="193" y="114" text-anchor="middle" font-size="15" font-weight="800" fill="#be123c">' + (stInd.tested ? ('pH = ' + sol.phWet) : 'pH = ?') + '</text>' +
          '<text x="193" y="134" text-anchor="middle" font-size="10.5" fill="#9f1239">' + (stInd.tested ? (sol.phWet === sol.phDry ? '中性稀释不变' : (sol.phDry < 7 ? '稀释偏大 ↑' : '稀释偏小 ↓')) : '待滴加对照') + '</text>' +
          '<text x="130" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">严禁把试纸直接伸入试剂瓶！须用洁净干燥玻璃棒蘸取</text>' +
        '</svg>';

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<span class="lesson-badge">02 · 从颜色变化找证据</span>' +
          '<span class="pill teal">已亲手观察 ' + seenCount + ' / 12 种组合</span>' +
        '</div>' +
        '<h2>酸碱指示剂显色与 pH 试纸润湿误差对照台</h2>' +
        '<p class="muted">先选一瓶待测溶液和检测方式，在心里预测结果后再点操作——重点看穿“酚酞无色盲区”“纯碱是盐不是碱”与“湿试纸测 pH 偏差”。</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择待测溶液</div>' +
          '<div class="sol-card-grid">' +
            SOLUTIONS.map(function (s, i) {
              return '<button type="button" class="sol-pick-btn ' + (i === stInd.solIdx ? 'active' : '') + '" data-sol="' + i + '">' +
                '<div><strong>' + esc(s.name) + '</strong> <small class="muted">' + chem(s.formula) + '</small></div>' +
                '<span class="pill ' + (s.id === 'na2co3' ? 'orange' : '') + '">' + esc(s.tag) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div class="ctrl-group-label" style="margin-top:12px;">② 选择检验工具</div>' +
          '<div class="seg" style="width:100%;display:flex;">' +
            INDICATORS.map(function (it, i) {
              return '<button type="button" style="flex:1;" class="' + (i === stInd.indIdx ? 'active' : '') + '" data-ind="' + i + '">' + esc(it.name) + '</button>';
            }).join('') +
          '</div>' +

          '<div style="display:flex;gap:8px;margin-top:12px;">' +
            '<button type="button" class="btn primary" style="flex:1;" id="btn-ind-act">' + (ind.id === 'ph' ? '🧪 玻璃棒蘸液测 pH' : '💧 滴加指示剂') + '</button>' +
            '<button type="button" class="btn" id="btn-ind-reset">再做一次</button>' +
          '</div>' +
        '</div>' +

        '<div class="svg-stage-box">' +
          svgHtml +
          '<div class="phenom-card ' + (stInd.tested ? 'revealed' : '') + '">' +
            '<strong>' + esc(headline) + '</strong>' +
            '<p>' + esc(detail) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[1]);

    box.querySelectorAll('[data-sol]').forEach(function (b) {
      b.addEventListener('click', function () { stInd.solIdx = +b.dataset.sol; stInd.tested = false; renderLessonIndicator(); });
    });
    box.querySelectorAll('[data-ind]').forEach(function (b) {
      b.addEventListener('click', function () { stInd.indIdx = +b.dataset.ind; stInd.tested = false; renderLessonIndicator(); });
    });
    box.querySelector('#btn-ind-act').addEventListener('click', function () {
      stInd.tested = true;
      stInd.seen[stInd.solIdx + '-' + stInd.indIdx] = true;
      renderLessonIndicator();
    });
    box.querySelector('#btn-ind-reset').addEventListener('click', function () {
      stInd.tested = false;
      renderLessonIndicator();
    });
    bindLessonFooter(box, LESSONS[1]);
  }

  /* ==================== 第 03 课：中和反应的宏观-微观-符号三重表征 ==================== */
  function renderLessonNeutralization() {
    var box = root.querySelector('#lesson-neutralization');
    var u = stNeu.naohUnits; // 0..20, HCl = 10
    var hcl = 10;
    var water = Math.min(hcl, u);
    var remH = Math.max(0, hcl - u);
    var excOH = Math.max(0, u - hcl);
    var stateKey = u < 10 ? 'acid' : (u === 10 ? 'exact' : 'base');
    var liqFill = u > 10 ? '#f472b6' : '#e0f2fe';
    var liqOp   = u > 10 ? (0.35 + Math.min(0.4, (u - 10) * 0.04)) : 0.45;
    var tempC   = (20.0 + (water / 10) * 6.8 * (20 / (10 + u))).toFixed(1);

    // 生成烧杯内代表性微观粒子胶囊（按比例缩放展示，清晰可读）
    var pills = [];
    pills.push({ txt: 'Na⁺×' + u, cls: 'na' });
    pills.push({ txt: 'Cl⁻×10', cls: 'cl' });
    if (water > 0) pills.push({ txt: 'H₂O×' + water, cls: 'h2o' });
    if (remH > 0)  pills.push({ txt: '剩余 H⁺×' + remH, cls: 'h' });
    if (excOH > 0) pills.push({ txt: '过量 OH⁻×' + excOH, cls: 'oh' });

    var tabBody = '';
    if (stNeu.tab === 'macro') {
      tabBody =
        '<div class="derive-box">' +
          '<div class="derive-k">视角 1 · 宏观颜色与放热温度</div>' +
          '<p class="derive-note" style="margin:6px 0 0;">' +
            (stateKey === 'acid'
              ? '• <strong>溶液呈无色（pH &lt; 7 酸性）</strong>：加入的 NaOH 还不满 10 份，烧杯中仍有未反应完的 HCl，酚酞保持无色，当前混合液温度升至 <strong>' + tempC + '°C</strong>。'
              : stateKey === 'exact'
              ? '• <strong>恰好完全中和（pH = 7 中性）</strong>：10 份 NaOH 与 10 份 HCl 一滴不剩完全反应！溶液仍为无色，且中和放热使温度达到全场最高峰 <strong>' + tempC + '°C</strong>！'
              : '• <strong>溶液突变为粉红色（pH &gt; 7 碱性）</strong>：NaOH 已超过 10 份，多出来的 OH⁻ 使酚酞立刻显红色；继续加常温碱液相当于稀释冷却，温度回落至 <strong>' + tempC + '°C</strong>。') +
          '</p>' +
        '</div>';
    } else if (stNeu.tab === 'micro') {
      tabBody =
        '<div class="derive-box highlight">' +
          '<div class="derive-k">视角 2 · 微观粒子变化（中和反应实质：H⁺ + OH⁻ ═ H₂O）</div>' +
          '<div class="atom-checks" style="margin-top:8px;">' +
            '<div class="atom-check ok">已结合生成水：<strong>' + water + ' 份 H₂O</strong></div>' +
            '<div class="atom-check ' + (remH || excOH ? '' : 'ok') + '">' +
              (remH ? ('酸有剩余：' + remH + ' 份 H⁺') : excOH ? ('碱已过量：' + excOH + ' 份 OH⁻') : 'H⁺ 与 OH⁻ 全部耗尽 = 0 ✓') +
            '</div>' +
            '<div class="atom-check">旁观离子（始终游离）：<strong>10 份 Cl⁻ + ' + u + ' 份 Na⁺</strong></div>' +
          '</div>' +
        '</div>';
    } else {
      tabBody =
        '<div class="derive-box">' +
          '<div class="derive-k">视角 3 · 化学方程式与当前溶液中的【溶质成分】</div>' +
          '<div class="derive-big" style="font-size:18px;">' + chem('HCl + NaOH == NaCl + H₂O') + '</div>' +
          '<p class="derive-note">' +
            '🔥 <strong>上海中考图像题必考“某点溶质是谁”（除指示剂外）：</strong><br>' +
            (stateKey === 'acid'
              ? '当前（NaOH &lt; 10 份，pH &lt; 7）：溶质有 <strong>生成的 NaCl 和剩余的 HCl（共 2 种！）</strong>'
              : stateKey === 'exact'
              ? '当前（NaOH = 10 份，pH = 7）：溶质<strong>只有 NaCl（仅 1 种！）</strong>'
              : '当前（NaOH &gt; 10 份，pH &gt; 7）：溶质有 <strong>生成的 NaCl 和过量的 NaOH（共 2 种！）</strong>') +
          '</p>' +
        '</div>';
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<span class="lesson-badge">03 · 从宏观走进微观</span>' +
          '<a class="btn small teal" href="#/exp/neutralization">⚡ 进 3D 滴定台看 S 型 pH 双传感器曲线 →</a>' +
        '</div>' +
        '<h2>中和反应微观透视：为什么 H⁺ 和 OH⁻ 消失了，Na⁺ 和 Cl⁻ 却还在？</h2>' +
        '<p class="muted">烧杯中预先装有 <strong>10 份稀盐酸（HCl）+ 无色酚酞</strong>。拖动滑块逐份加入氢氧化钠（NaOH），切换三大视角观察粒子消长与溶质成分切换。</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label" style="display:flex;justify-content:space-between;">' +
            '<span>加入 NaOH 溶液用量（固定 HCl = 10 份）</span>' +
            '<strong style="color:var(--blue);">' + u + ' 份</strong>' +
          '</div>' +
          '<input type="range" id="neu-range" min="0" max="20" step="1" value="' + u + '" style="width:100%;accent-color:var(--teal);margin:6px 0;" />' +
          '<div class="pill-row" style="margin-bottom:12px;">' +
            '<button type="button" class="btn small ' + (u === 5 ? 'primary' : '') + '" data-neu-preset="5">5 份（酸有剩余）</button>' +
            '<button type="button" class="btn small ' + (u === 10 ? 'teal' : '') + '" data-neu-preset="10">10 份（恰好完全反应 ✓）</button>' +
            '<button type="button" class="btn small ' + (u === 15 ? 'primary' : '') + '" data-neu-preset="15">15 份（碱已过量）</button>' +
          '</div>' +

          '<div class="step-tabs" role="tablist">' +
            '<button type="button" class="step-tab ' + (stNeu.tab === 'macro' ? 'active' : '') + '" data-ntab="macro">1. 宏观现象</button>' +
            '<button type="button" class="step-tab ' + (stNeu.tab === 'micro' ? 'active' : '') + '" data-ntab="micro">2. 微观粒子</button>' +
            '<button type="button" class="step-tab ' + (stNeu.tab === 'symbol' ? 'active' : '') + '" data-ntab="symbol">3. 符号与溶质</button>' +
          '</div>' +
          tabBody +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 260 196" width="260" height="196" aria-label="含酚酞的中和反应微观烧杯">' +
            '<defs><clipPath id="neu-beaker-clip"><rect x="52" y="34" width="156" height="136" rx="10"/></clipPath></defs>' +
            '<g clip-path="url(#neu-beaker-clip)">' +
              '<rect x="50" y="64" width="160" height="110" fill="' + liqFill + '" opacity="' + liqOp + '" style="transition:all 0.25s;"/>' +
            '</g>' +
            '<path d="M46,34 L52,38 L52,162 A10,10 0 0,0 62,172 L198,172 A10,10 0 0,0 208,162 L208,34" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>' +
            '<text x="130" y="24" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">含酚酞的混合溶液 · 温度 ' + tempC + '°C</text>' +
            '<text x="130" y="189" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (stateKey === 'exact' ? '#0d9488' : stateKey === 'base' ? '#db2777' : '#475569') + '">' +
              (stateKey === 'exact' ? '★ 10:10 恰好完全中和（pH = 7）' : stateKey === 'base' ? '酚酞变红 · 碱过量（pH > 7）' : '酚酞无色 · 酸剩余（pH < 7）') +
            '</text>' +
          '</svg>' +
          '<div class="micro-pill-cloud">' +
            pills.map(function (p) { return '<span class="m-pill ' + p.cls + '">' + chem(p.txt) + '</span>'; }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[2]);

    box.querySelector('#neu-range').addEventListener('input', function (e) {
      stNeu.naohUnits = +e.target.value;
      renderLessonNeutralization();
    });
    box.querySelectorAll('[data-neu-preset]').forEach(function (b) {
      b.addEventListener('click', function () { stNeu.naohUnits = +b.dataset.neuPreset; renderLessonNeutralization(); });
    });
    box.querySelectorAll('[data-ntab]').forEach(function (b) {
      b.addEventListener('click', function () { stNeu.tab = b.dataset.ntab; renderLessonNeutralization(); });
    });
    bindLessonFooter(box, LESSONS[2]);
  }

  /* ==================== 第 04 课：酸性氧化物与碱（四步配平推导） ==================== */
  function renderLessonAcidOxide() {
    var box = root.querySelector('#lesson-acid-oxide');
    var ox = ACID_OXIDES[stOxide.idx];
    var step = stOxide.step;

    var stepHtml = '';
    if (step === 1) {
      stepHtml =
        '<div class="derive-box">' +
          '<div class="derive-k">第一步 · 认准物质类别与通性归属</div>' +
          '<p class="derive-note" style="margin:6px 0 0;"><strong>' + chem(ox.gas) + '</strong> 属于非金属氧化物（酸性氧化物），<strong>NaOH</strong> 属于可溶性碱。<br>通式：<strong>酸性氧化物 + 可溶性碱 → 盐 + 水</strong>。注意：它既不是酸+碱（非中和），也不是双交换成分（<strong>不属于四大基本反应类型</strong>），归在【碱的通性】！</p>' +
        '</div>';
    } else if (step === 2) {
      stepHtml =
        '<div class="derive-box">' +
          '<div class="derive-k">第二步 · 元素化合价不变，先找它“对应的含氧酸”</div>' +
          '<div class="derive-big" style="font-size:19px;">' + chem(ox.gas) + '（中心元素 ' + ox.valence + ' 价） <span class="derive-plus">+ H₂O 联想 →</span> ' + chem(ox.acid) + '</div>' +
          '<p class="derive-note">不背死书的秘诀：先在草稿纸上给氧化物加上 1 个 H₂O，一眼看出它对应的酸根是谁（千万别把 SO₂ 的 +4 价亚硫酸根写成 SO₄²⁻！）。</p>' +
        '</div>';
    } else if (step === 3) {
      stepHtml =
        '<div class="derive-box">' +
          '<div class="derive-k">第三步 · 把酸根与碱中的金属离子（Na⁺）拼成盐 + 水</div>' +
          '<div class="derive-big" style="font-size:20px;">' + chem(ox.gas + ' + NaOH') + ' <span class="derive-plus">→</span> <span style="color:#b45309;">' + chem(ox.salt + ' + H₂O') + '</span></div>' +
          '<p class="derive-note">酸根显 −2 价、Na⁺ 显 +1 价，用第 01 课交叉法立即写出生成物 <strong>' + chem(ox.salt) + '（' + esc(ox.saltName) + '）</strong> 和 <strong>H₂O</strong>。</p>' +
        '</div>';
    } else {
      stepHtml =
        '<div class="derive-box highlight">' +
          '<div class="derive-k">第四步 · 配平系数并逐种原子守恒打勾检验</div>' +
          '<div class="derive-big formula-hero" style="font-size:20px;">' + chem(ox.eqLeft + ' == ' + ox.eqRight) + '</div>' +
          '<div class="atom-checks">' +
            ox.atoms.map(function (a) {
              return '<div class="atom-check ok">' + esc(a.el) + '：左 ' + a.l + ' = 右 ' + a.r + ' ✓</div>';
            }).join('') +
          '</div>' +
          '<p class="derive-note">产物 ' + chem(ox.salt) + ' 需要 2 个 Na，因此在 NaOH 前配系数 <strong>2</strong>；2NaOH 带入 2 个 H，正好生成 1 个 H₂O，左右所有原子严格相等！</p>' +
        '</div>';
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">04 · 没有现象，也要找到证据</span>' +
        '<h2>酸性氧化物 + 碱：看不见沉淀气泡，怎么写对方程式、怎么证明反应了？</h2>' +
        '<p class="muted">选一种酸性气体通入氢氧化钠溶液，用“四步搭桥法”把最容易写错的三个方程式一次打通。</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择通入 NaOH 溶液的气体</div>' +
          '<div class="ion-grid" style="grid-template-columns:repeat(3,1fr);">' +
            ACID_OXIDES.map(function (o, i) {
              return '<button type="button" class="ion-btn ' + (i === stOxide.idx ? 'active' : '') + '" data-ox="' + i + '">' +
                '<strong>' + chem(o.gas) + '</strong>' +
                '<small>对应 ' + chem(o.acid.split('（')[0]) + '</small>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div style="display:flex;gap:8px;margin:12px 0;">' +
            '<button type="button" class="btn ' + (stOxide.passed ? '' : 'teal') + '" style="flex:1;" id="btn-ox-pass">' +
              (stOxide.passed ? '↺ 返回反应前状态' : ('🫧 通入 ' + ox.gas + ' 气体')) +
            '</button>' +
            '<button type="button" class="btn" id="btn-ox-verify">' + (stOxide.showVerify ? '收起证据方案' : '🔍 怎么证明它真反应了？') + '</button>' +
          '</div>' +

          (stOxide.showVerify
            ? '<div class="callout teal" style="margin-bottom:12px;"><strong>🧪 实验取证思路：</strong>' + esc(ox.verify) + '<br><span class="muted">实际应用：' + esc(ox.app) + '</span></div>'
            : '') +

          '<div class="step-tabs" role="tablist">' +
            [
              { s: 1, t: '1 认类别' },
              { s: 2, t: '2 找对应酸' },
              { s: 3, t: '3 写生成盐' },
              { s: 4, t: '4 配平检验' }
            ].map(function (it) {
              return '<button type="button" class="step-tab ' + (step === it.s ? 'active' : '') + '" data-oxstep="' + it.s + '">' + it.t + '</button>';
            }).join('') +
          '</div>' +
          stepHtml +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 250 185" width="250" height="185" aria-label="气体通入氢氧化钠溶液吸收示意图">' +
            '<rect x="64" y="68" width="132" height="96" rx="8" fill="#e0f2fe" opacity="0.7"/>' +
            '<path d="M58,44 L64,48 L64,156 A8,8 0 0,0 72,164 L188,164 A8,8 0 0,0 196,156 L196,44" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>' +
            /* 导气管深入液面下 */
            '<path d="M22,22 L106,22 L106,138" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<text x="36" y="16" font-size="12" font-weight="800" fill="#0f766e">通入 ' + ox.gas + ' →</text>' +
            (stOxide.passed
              ? '<circle cx="110" cy="126" r="4" fill="#ffffff" stroke="#0284c7"/>' +
                '<circle cx="103" cy="108" r="3" fill="#ffffff" stroke="#0284c7"/>' +
                '<rect x="80" y="96" width="104" height="30" rx="15" fill="#fef3c7" stroke="#f59e0b"/>' +
                '<text x="132" y="115" text-anchor="middle" font-size="12" font-weight="800" fill="#b45309">生成 ' + ox.salt + ' + H₂O</text>'
              : '<text x="134" y="118" text-anchor="middle" font-size="13" font-weight="800" fill="#0369a1">NaOH 溶液（无色）</text>') +
            '<text x="128" y="180" text-anchor="middle" font-size="11" fill="#64748b">气体吸收示意图 · 无沉淀无变色但已生成新盐</text>' +
          '</svg>' +
          '<div class="phenom-card ' + (stOxide.passed ? 'revealed' : '') + '">' +
            '<strong>' + (stOxide.passed ? ('已生成' + esc(ox.saltName) + '和水（归在：碱的通性）') : '点击左侧「通入气体」观察吸收过程') + '</strong>' +
            '<p>' + (stOxide.passed ? ('无明显现象 ≠ 没有发生反应！方程式：' + ox.eqLeft + ' ═ ' + ox.eqRight) : '思考：把 CO₂ 通入澄清石灰水会变浑浊（CaCO₃↓），通入 NaOH 溶液为什么看不见浑浊？（因为 Na₂CO₃ 易溶于水！）') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[3]);

    box.querySelectorAll('[data-ox]').forEach(function (b) {
      b.addEventListener('click', function () { stOxide.idx = +b.dataset.ox; stOxide.passed = false; renderLessonAcidOxide(); });
    });
    box.querySelector('#btn-ox-pass').addEventListener('click', function () {
      stOxide.passed = !stOxide.passed;
      if (stOxide.passed) stOxide.step = 4;
      renderLessonAcidOxide();
    });
    box.querySelector('#btn-ox-verify').addEventListener('click', function () {
      stOxide.showVerify = !stOxide.showVerify;
      renderLessonAcidOxide();
    });
    box.querySelectorAll('[data-oxstep]').forEach(function (b) {
      b.addEventListener('click', function () { stOxide.step = +b.dataset.oxstep; renderLessonAcidOxide(); });
    });
    bindLessonFooter(box, LESSONS[3]);
  }

  /* ==================== 第 05 课：除铁锈与复分解反应离子配对沙盒 ==================== */
  function renderLessonDisplacement() {
    var box = root.querySelector('#lesson-displacement');
    var pair = DISP_PAIRS[stDisp.idx];

    var effectSvg = '';
    if (stDisp.mixed) {
      if (pair.effect === 'dissolve-rust') {
        effectSvg =
          '<text x="130" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#854d0e">红棕固溶 · 黄色 Fe³⁺(+3价)</text>' +
          '<text x="130" y="123" text-anchor="middle" font-size="10" font-weight="700" fill="#a16207">复分解价不变 · 无气泡</text>';
      } else if (pair.effect === 'dissolve-cuo') {
        effectSvg =
          '<text x="130" y="108" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">黑色固溶 · 蓝色 Cu²⁺(+2价)</text>' +
          '<text x="130" y="124" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">酸 + 金属氧化物 → 盐 + 水</text>';
      } else if (pair.effect === 'bubbles') {
        effectSvg =
          '<circle cx="96" cy="126" r="5" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>' +
          '<circle cx="122" cy="102" r="6" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>' +
          '<circle cx="148" cy="84" r="5.5" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>' +
          '<circle cx="164" cy="116" r="4.5" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>' +
          '<text x="130" y="54" text-anchor="middle" font-size="12" font-weight="800" fill="#0284c7">大量 CO₂↑ 无色气泡逸出</text>';
      } else if (pair.effect === 'ppt-blue') {
        effectSvg =
          '<path d="M64,132 Q95,120 130,130 T196,130 L196,162 L64,162 Z" fill="#2563eb" opacity="0.86"/>' +
          '<text x="130" y="151" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">蓝色絮状沉淀 Cu(OH)₂↓</text>';
      } else if (pair.effect === 'ppt-brown') {
        effectSvg =
          '<path d="M64,132 Q95,120 130,130 T196,130 L196,162 L64,162 Z" fill="#9a3412" opacity="0.9"/>' +
          '<text x="130" y="151" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">红褐色沉淀 Fe(OH)₃↓</text>';
      } else if (pair.effect === 'ppt-white') {
        effectSvg =
          '<path d="M64,134 Q98,125 130,132 T196,132 L196,162 L64,162 Z" fill="#f8fafc" stroke="#94a3b8"/>' +
          '<text x="130" y="151" text-anchor="middle" font-size="11.2" font-weight="800" fill="#334155">白色 AgCl↓（不溶于酸）</text>';
      } else {
        effectSvg =
          '<text x="130" y="114" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">四种离子照旧游离 · 无变化</text>';
      }
    } else {
      if (pair.effect === 'dissolve-rust') {
        effectSvg =
          '<ellipse cx="130" cy="153" rx="32" ry="7" fill="#b45309"/>' +
          '<text x="130" y="106" text-anchor="middle" font-size="11.2" font-weight="800" fill="#7c2d12">杯底：红棕 Fe₂O₃ 固体</text>';
      } else if (pair.effect === 'dissolve-cuo') {
        effectSvg =
          '<ellipse cx="130" cy="153" rx="32" ry="7" fill="#1e293b"/>' +
          '<text x="130" y="106" text-anchor="middle" font-size="11.2" font-weight="800" fill="#1e293b">杯底：黑色 CuO 粉末</text>';
      } else {
        effectSvg = '<text x="130" y="114" text-anchor="middle" font-size="11.8" font-weight="800" fill="#334155">先预测：混合后能否反应？</text>';
      }
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">05 · 从现象反推条件</span>' +
        '<h2>除铁锈与复分解判断沙盒：金属氧化物溶酸变色 vs 沉淀气体水判据</h2>' +
        '<p class="muted">复分解反应（AB + CD → AD + CB，<strong>双交换、价不变</strong>）涵盖<strong>金属氧化物 + 酸（如稀盐酸除铁锈、氧化铜溶酸）</strong>以及酸碱盐之间的交换反应，硬门槛是<strong>生成物中有沉淀、气体或水</strong>。先预测下面 7 组，再点击混合检验！</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择一组反应物（含除铁锈、氧化铜溶酸与不反应反例）</div>' +
          '<div class="sol-card-grid">' +
            DISP_PAIRS.map(function (p, i) {
              return '<button type="button" class="sol-pick-btn ' + (i === stDisp.idx ? 'active' : '') + '" data-dp="' + i + '">' +
                '<div><strong>' + chem(p.title) + '</strong></div>' +
                '<span class="pill ' + (!p.canReact ? 'red' : 'blue') + '">' + esc(p.tag) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div style="display:flex;gap:8px;margin-top:12px;">' +
            '<button type="button" class="btn ' + (stDisp.mixed ? '' : 'primary') + '" style="flex:1;" id="btn-disp-mix">' +
              (stDisp.mixed ? '↺ 重置回混合前' : '🧪 混合两种反应物') +
            '</button>' +
          '</div>' +

          '<div class="ion-compare-box">' +
            '<div><small class="muted">混合前微粒</small><div class="pill-row" style="margin-top:4px;">' +
              pair.preIons.map(function (x) { return '<span class="pill">' + chem(x) + '</span>'; }).join('') +
            '</div></div>' +
            '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">' +
              '<small class="muted">混合后微粒</small><div class="pill-row" style="margin-top:4px;">' +
              (stDisp.mixed
                ? pair.postIons.map(function (x) { return '<span class="pill ' + (pair.canReact ? 'teal' : 'red') + '">' + chem(x) + '</span>'; }).join('')
                : '<span class="muted" style="font-size:12.5px;">→ ?（点击上方“混合”揭晓）</span>') +
            '</div></div>' +
          '</div>' +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 260 182" width="260" height="182" aria-label="复分解反应现象烧杯">' +
            '<rect x="64" y="64" width="132" height="98" rx="8" fill="' + (stDisp.mixed ? pair.postColor : pair.preColor) + '" opacity="0.78"/>' +
            effectSvg +
            '<path d="M58,36 L64,40 L64,154 A8,8 0 0,0 72,162 L188,162 A8,8 0 0,0 196,154 L196,36" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>' +
          '</svg>' +
          '<div class="phenom-card ' + (stDisp.mixed ? 'revealed' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">' +
              '<strong>' + (stDisp.mixed ? chem(pair.eq) : '等待混合反应物…') + '</strong>' +
              (stDisp.mixed ? '<span class="pill ' + (pair.canReact ? 'teal' : 'red') + '">' + esc(pair.condBadge) + '</span>' : '') +
            '</div>' +
            '<p>' + (stDisp.mixed ? esc(pair.phenom) : '提示：先把两种反应物的阴阳离子交叉互换，查查新组合里有没有沉淀、气体（CO₂/NH₃）或水（H₂O）！') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[4]);

    box.querySelectorAll('[data-dp]').forEach(function (b) {
      b.addEventListener('click', function () { stDisp.idx = +b.dataset.dp; stDisp.mixed = false; renderLessonDisplacement(); });
    });
    box.querySelector('#btn-disp-mix').addEventListener('click', function () {
      stDisp.mixed = !stDisp.mixed;
      renderLessonDisplacement();
    });
    bindLessonFooter(box, LESSONS[4]);
  }

  /* ==================== 第 06 课：金属活动性与置换规律 ==================== */
  function renderLessonMetal() {
    var box = root.querySelector('#lesson-metal');
    var m = METALS[stMetal.idx];
    var inAcid = stMetal.medium === 'acid';

    var liqHex = !inAcid
      ? (stMetal.immersed && m.id !== 'Cu' ? (m.id === 'Fe' ? '#bbf7d0' : '#e2e8f0') : '#93c5fd')
      : (stMetal.immersed ? m.acidLiq : '#e0f2fe');

    var bubblesSvg = '';
    if (stMetal.immersed && inAcid && m.bubbles > 0) {
      for (var bi = 0; bi < m.bubbles; bi++) {
        var bx = 98 + (bi * 17) % 62;
        var by = 74 + (bi * 23) % 72;
        var br = m.speed === 'fast' ? 4.2 : m.speed === 'mid' ? 3.5 : 2.8;
        bubblesSvg += '<circle cx="' + bx + '" cy="' + by + '" r="' + br + '" fill="#ffffff" stroke="#0284c7" stroke-width="1.2"/>';
      }
    }

    var coatSvg = (stMetal.immersed && !inAcid && m.id !== 'Cu')
      ? '<polygon points="103,95 117,91 141,152 127,156" fill="#b45309" opacity="0.9"/>'
      : '';

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">06 · 谁更活泼</span>' +
        '<h2>金属活动性顺序实测：产氢快慢梯度、铁变浅绿与“湿法炼铜”</h2>' +
        '<p class="muted">在活动性标尺上点选不同金属，对比它们浸入<strong>稀盐酸</strong>与<strong>蓝色硫酸铜溶液</strong>时的反应剧烈程度、溶液颜色及质量变化。</p>' +
      '</div>' +

      /* 互动金属活动性标尺 */
      '<div class="activity-bar">' +
        METALS.slice(0, 3).map(function (mt, idx) {
          return '<button type="button" class="act-metal-btn ' + (stMetal.idx === idx ? 'active' : '') + '" data-mt="' + idx + '">' +
            '<strong>' + mt.sym + '</strong><small>' + mt.name.slice(0, 1) + '</small>' +
          '</button><span class="act-gt">&gt;</span>';
        }).join('') +
        '<span class="act-h-gate">(H) 氢分界</span>' +
        '<span class="act-gt">&gt;</span>' +
        '<button type="button" class="act-metal-btn ' + (stMetal.idx === 3 ? 'active' : '') + '" data-mt="3"><strong>Cu</strong><small>铜</small></button>' +
      '</div>' +

      '<div class="learn-split" style="margin-top:14px;">' +
        '<div>' +
          '<div class="ctrl-group-label">① 切换烧杯中的溶液情境</div>' +
          '<div class="seg" style="width:100%;display:flex;margin-bottom:12px;">' +
            '<button type="button" style="flex:1;" class="' + (inAcid ? 'active' : '') + '" data-med="acid">情境 A：浸入等浓度稀盐酸</button>' +
            '<button type="button" style="flex:1;" class="' + (!inAcid ? 'active' : '') + '" data-med="cuso4">情境 B：浸入蓝色 CuSO₄ 溶液</button>' +
          '</div>' +

          '<button type="button" class="btn ' + (stMetal.immersed ? '' : 'teal') + ' block" id="btn-mt-act">' +
            (stMetal.immersed ? '↺ 取出金属片重置' : ('🔩 将打磨光亮的【' + m.name + '】放入烧杯')) +
          '</button>' +

          '<div class="callout" style="margin-top:12px;">' +
            '<strong>🎯 上海中考必背两大铁律：</strong><br>' +
            '1. <strong>单质铁打置换战一律生成 +2 价亚铁盐</strong>（FeCl₂ / FeSO₄ 浅绿色！），只有氧化铁除铁锈（Fe₂O₃ + 6HCl）复分解才生成 +3 价黄色 FeCl₃！<br>' +
            '2. 验证三种金属（如 Fe &gt; Cu &gt; Ag）最少试剂用<strong>“三取中”</strong>：两金夹一可溶盐（Fe、Ag + CuSO₄ 溶液）或两盐夹一金！' +
          '</div>' +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 250 182" width="250" height="182" aria-label="金属与酸或盐反应烧杯">' +
            '<rect x="64" y="66" width="132" height="96" rx="8" fill="' + liqHex + '" opacity="0.82" style="transition:fill 0.35s;"/>' +
            /* 倾斜浸入的金属条 */
            (stMetal.immersed
              ? '<polygon points="90,42 104,38 141,152 127,156" fill="' + m.stripColor + '" stroke="#334155" stroke-width="1.4"/>' + coatSvg
              : '<polygon points="95,16 109,12 124,56 110,60" fill="' + m.stripColor + '" stroke="#334155" stroke-width="1.4"/>') +
            bubblesSvg +
            '<path d="M58,38 L64,42 L64,154 A8,8 0 0,0 72,162 L188,162 A8,8 0 0,0 196,154 L196,38" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>' +
            '<text x="130" y="177" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">当前金属：' + m.name + '（' + m.pos + '）</text>' +
          '</svg>' +
          '<div class="phenom-card ' + (stMetal.immersed ? 'revealed' : '') + '">' +
            '<strong>' + (stMetal.immersed ? chem(inAcid ? m.acidEq : m.cuso4Eq) : '点击左侧按钮将打磨除去氧化膜的金属片浸入溶液') + '</strong>' +
            '<p>' + (stMetal.immersed ? esc(inAcid ? m.acidDesc : m.cuso4Desc) : '思考：为什么实验前一定要先用砂纸打磨金属片表面？（除去表面的致密氧化膜如 Al₂O₃ / MgO！）') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[5]);

    box.querySelectorAll('[data-mt]').forEach(function (b) {
      b.addEventListener('click', function () { stMetal.idx = +b.dataset.mt; stMetal.immersed = false; renderLessonMetal(); });
    });
    box.querySelectorAll('[data-med]').forEach(function (b) {
      b.addEventListener('click', function () { stMetal.medium = b.dataset.med; stMetal.immersed = false; renderLessonMetal(); });
    });
    box.querySelector('#btn-mt-act').addEventListener('click', function () {
      stMetal.immersed = !stMetal.immersed;
      renderLessonMetal();
    });
    bindLessonFooter(box, LESSONS[5]);
  }

  /* ==================== 第 07 课：三条溶解度曲线与降温结晶定量沙盒 ==================== */
  function kno3S(t) { return Math.round(13.3 + 0.45 * t + 0.0215 * t * t); }
  function naclS(t) { return +(35.7 + 0.033 * t).toFixed(1); }
  function caoh2S(t) { return +(0.185 - 0.0014 * t).toFixed(3); }

  function renderLessonSolubility() {
    var box = root.querySelector('#lesson-solubility');
    var T = stCurve.temp;
    var isCa = stCurve.sol === 'caoh2';
    var S = stCurve.sol === 'kno3' ? kno3S(T) : stCurve.sol === 'nacl' ? naclS(T) : caoh2S(T);
    var putM = isCa ? stCurve.caMass : stCurve.mass;
    var dissolved = Math.min(putM, S);
    var undissolved = Math.max(0, +(putM - dissolved).toFixed(3));
    var isSat = putM >= S - 1e-6;
    var solTotal = +(100 + dissolved).toFixed(isCa ? 3 : 1);
    var massPct = +((dissolved / solTotal) * 100).toFixed(isCa ? 2 : 1);

    // SVG 坐标映射：T 0~80 -> x 46~314；S 0~190 -> y 182~24
    function tx(t) { return +(46 + (t / 80) * 268).toFixed(1); }
    function sy(s) { return +(182 - (Math.min(195, s) / 195) * 158).toFixed(1); }

    var ptsK = [], ptsN = [], ptsC = [];
    for (var tt = 0; tt <= 80; tt += 5) {
      ptsK.push(tx(tt) + ',' + sy(kno3S(tt)));
      ptsN.push(tx(tt) + ',' + sy(naclS(tt)));
      // 熟石灰微溶（0.07~0.19g），在主坐标系按 ×300 示意反常下降趋势并明确标注
      ptsC.push(tx(tt) + ',' + sy(caoh2S(tt) * 300));
    }

    var curX = tx(T);
    var curSY = sy(isCa ? S * 300 : S);
    var curMY = sy(isCa ? putM * 300 : putM);
    var solName = stCurve.sol === 'kno3' ? 'KNO₃（陡升型）' : stCurve.sol === 'nacl' ? 'NaCl（平缓型）' : 'Ca(OH)₂（反常下降型！）';

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">07 · 读懂三条曲线</span>' +
        '<h2>溶解度曲线与结晶选择：为什么 KNO₃ 用降温结晶，而熟石灰升温反而变浑浊？</h2>' +
        '<p class="muted">拖动下方<strong>温度</strong>与<strong>向 100 g 水中投入溶质质量</strong>滑块，实时观察坐标点在曲线上方（饱和有余晶）还是下方（不饱和），以及避开“未溶固体不能算进溶液质量”的高频计算陷阱！</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择典型溶质（上海中考必考三剑客）</div>' +
          '<div class="seg" style="display:flex;width:100%;margin-bottom:11px;">' +
            '<button type="button" style="flex:1;" class="' + (stCurve.sol === 'kno3' ? 'active' : '') + '" data-csol="kno3">KNO₃ 陡升</button>' +
            '<button type="button" style="flex:1;" class="' + (stCurve.sol === 'nacl' ? 'active' : '') + '" data-csol="nacl">NaCl 平缓</button>' +
            '<button type="button" style="flex:1;" class="' + (stCurve.sol === 'caoh2' ? 'active' : '') + '" data-csol="caoh2">Ca(OH)₂ 下降</button>' +
          '</div>' +

          '<div class="panel-sec" style="background:#f8fafc;">' +
            '<div class="ctrl-row">' +
              '<span>溶液温度</span>' +
              '<div class="slider-wrap">' +
                '<input type="range" id="curve-t" min="10" max="80" step="5" value="' + T + '" />' +
                '<output>' + T + ' °C</output>' +
              '</div>' +
            '</div>' +
            '<div class="ctrl-row">' +
              '<span>投入溶质</span>' +
              '<div class="slider-wrap">' +
                (isCa
                  ? '<input type="range" id="curve-m" min="0.06" max="0.22" step="0.01" value="' + putM + '" /><output>' + putM.toFixed(2) + ' g</output>'
                  : '<input type="range" id="curve-m" min="15" max="150" step="5" value="' + putM + '" /><output>' + putM + ' g</output>') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:7px;margin-top:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn small teal" id="btn-cool-20">❄️ 一键降温至 20°C 看析晶</button>' +
              '<button type="button" class="btn small" id="btn-heat-70">🔥 一键升温至 70°C 看变化</button>' +
            '</div>' +
          '</div>' +

          '<div class="atom-checks">' +
            '<div class="atom-check ok">当前溶解度 S<br><strong>' + S + ' g / 100g水</strong></div>' +
            '<div class="atom-check ' + (isSat ? 'ok' : '') + '">' + (isSat ? '● 饱和溶液' : '○ 不饱和溶液') + '<br><strong>' + (undissolved > 0 ? ('杯底余 ' + undissolved + ' g') : '全部溶解无余晶') + '</strong></div>' +
            '<div class="atom-check">实际溶液质量<br><strong>' + solTotal + ' g</strong></div>' +
            '<div class="atom-check ok">溶质质量分数 w<br><strong>' + massPct + '%</strong></div>' +
          '</div>' +

          '<div class="callout" style="margin-top:11px;">' +
            (stCurve.sol === 'kno3'
              ? '<strong>🎯 提纯策略：</strong>KNO₃ 溶解度随温度陡升——若 KNO₃ 中混有少量 NaCl，采用<strong>【降温结晶 / 冷却热饱和溶液】</strong>即可让 KNO₃ 大量析出！'
              : stCurve.sol === 'nacl'
              ? '<strong>🎯 提纯策略：</strong>NaCl 溶解度受温度影响极小——海水晒盐或 NaCl 中混有少量 KNO₃，必须采用<strong>【蒸发结晶】</strong>！'
              : '<strong>⚠️ 反常陷阱：</strong>熟石灰 Ca(OH)₂ 溶解度随温度升高反而<strong>减小</strong>！把饱和澄清石灰水升温会析出固体变浑浊；想把不饱和石灰水变饱和可<strong>升温或加生石灰 CaO</strong>！') +
          '</div>' +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 340 216" width="340" height="216" aria-label="三条典型物质溶解度曲线">' +
            /* 网格与坐标轴 */
            '<line x1="46" y1="182" x2="322" y2="182" stroke="#334155" stroke-width="1.8"/>' +
            '<line x1="46" y1="182" x2="46" y2="18" stroke="#334155" stroke-width="1.8"/>' +
            [0, 20, 40, 60, 80].map(function (tk) {
              var x = tx(tk);
              return '<line x1="' + x + '" y1="182" x2="' + x + '" y2="24" stroke="#e2e8f0" stroke-dasharray="3,3"/>' +
                     '<text x="' + x + '" y="196" text-anchor="middle" font-size="10.5" fill="#475569">' + tk + '°C</text>';
            }).join('') +
            [50, 100, 150].map(function (sk) {
              var y = sy(sk);
              return '<line x1="46" y1="' + y + '" x2="316" y2="' + y + '" stroke="#e2e8f0" stroke-dasharray="3,3"/>' +
                     '<text x="41" y="' + (y + 3.5) + '" text-anchor="end" font-size="10" fill="#475569">' + sk + 'g</text>';
            }).join('') +
            '<text x="16" y="20" font-size="10" font-weight="700" fill="#334155">S / g</text>' +

            /* 三条溶解度曲线 */
            '<polyline fill="none" stroke="#0d9488" stroke-width="' + (stCurve.sol === 'kno3' ? '3.2' : '1.8') + '" opacity="' + (stCurve.sol === 'kno3' ? '1' : '0.45') + '" points="' + ptsK.join(' ') + '"/>' +
            '<text x="270" y="34" font-size="11" font-weight="800" fill="#0d9488">KNO₃</text>' +

            '<polyline fill="none" stroke="#2563eb" stroke-width="' + (stCurve.sol === 'nacl' ? '3.2' : '1.8') + '" opacity="' + (stCurve.sol === 'nacl' ? '1' : '0.45') + '" points="' + ptsN.join(' ') + '"/>' +
            '<text x="282" y="145" font-size="11" font-weight="800" fill="#2563eb">NaCl</text>' +

            '<polyline fill="none" stroke="#d97706" stroke-dasharray="5,3" stroke-width="' + (stCurve.sol === 'caoh2' ? '3' : '1.7') + '" opacity="' + (stCurve.sol === 'caoh2' ? '1' : '0.55') + '" points="' + ptsC.join(' ') + '"/>' +
            '<text x="198" y="173" font-size="10" font-weight="800" fill="#b45309">Ca(OH)₂(×300示意·升温下降)</text>' +

            /* 当前温度参考竖线与状态点 */
            '<line x1="' + curX + '" y1="182" x2="' + curX + '" y2="24" stroke="#94a3b8" stroke-dasharray="2,2"/>' +
            (undissolved > 0
              ? '<line x1="' + curX + '" y1="' + curMY + '" x2="' + curX + '" y2="' + curSY + '" stroke="#dc2626" stroke-width="3.2"/>'
              : '') +
            '<circle cx="' + curX + '" cy="' + curSY + '" r="4.5" fill="#0f172a"/>' +
            '<circle cx="' + curX + '" cy="' + curMY + '" r="6" fill="' + (isSat ? '#dc2626' : '#0284c7') + '" stroke="#fff" stroke-width="1.6"/>' +
          '</svg>' +

          '<div class="phenom-card revealed">' +
            '<strong>' + esc(solName) + ' @ ' + T + '°C：投入 ' + putM + ' g → 已溶 ' + dissolved + ' g' + (undissolved > 0 ? ('，析出/未溶 ' + undissolved + ' g') : '（仍可继续溶解 ' + (+(S - dissolved).toFixed(3)) + ' g）') + '</strong>' +
            '<p>⚠️ 计算防坑：100 g 水中加 ' + putM + ' g 该溶质，溶液总质量是 <strong>100 + ' + dissolved + ' = ' + solTotal + ' g</strong>' + (undissolved > 0 ? ('（绝不是 ' + (+(100 + putM).toFixed(2)) + ' g！未溶解的 ' + undissolved + ' g 固体不属于溶液！）') : '。') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[6]);

    box.querySelectorAll('[data-csol]').forEach(function (b) {
      b.addEventListener('click', function () {
        stCurve.sol = b.dataset.csol;
        renderLessonSolubility();
      });
    });
    box.querySelector('#curve-t').addEventListener('input', function (e) {
      stCurve.temp = +e.target.value;
      renderLessonSolubility();
    });
    box.querySelector('#curve-m').addEventListener('input', function (e) {
      if (isCa) stCurve.caMass = +e.target.value;
      else stCurve.mass = +e.target.value;
      renderLessonSolubility();
    });
    box.querySelector('#btn-cool-20').addEventListener('click', function () {
      stCurve.temp = 20;
      renderLessonSolubility();
    });
    box.querySelector('#btn-heat-70').addEventListener('click', function () {
      stCurve.temp = 70;
      renderLessonSolubility();
    });
    bindLessonFooter(box, LESSONS[6]);
  }

  /* ==================== 第 08 课：CO 还原 CuO 操作先后防爆防毒沙盒 ==================== */
  function renderLessonCoReduce() {
    var box = root.querySelector('#lesson-co-reduce');
    var powderHex = stCo.doneCu ? '#c2410c' : '#1e293b';
    var powderTxt = stCo.doneCu ? '紫红色 Cu' : '黑色 CuO';
    var limeFill  = stCo.doneCu ? '#e2e8f0' : '#e0f2fe';
    var limeOpacity = stCo.doneCu ? '0.95' : '0.68';

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">08 · 严控操作先后</span>' +
        '<h2>一氧化碳高温还原氧化铜：为什么顺序错了会爆炸、中毒或白做？</h2>' +
        '<p class="muted">实验室用 CO 还原 CuO 是上海中考考查<strong>实验安全顺序</strong>的头号母题。请按正确安全逻辑依次点击下方 5 步操作（故意点错也能直观看到爆炸/中毒/重新氧化原因）！</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 亲手操作实验台（试试你能否一次零事故通关）</div>' +
          '<div class="sol-card-grid">' +
            '<button type="button" class="sol-pick-btn ' + (stCo.tailOn ? 'active' : '') + '" data-co-act="tail">' +
              '<span>🔥 动作 A：点燃末端尾气处理酒精灯</span>' +
              '<span class="pill ' + (stCo.tailOn ? 'teal' : '') + '">' + (stCo.tailOn ? '已点燃' : '待操作') + '</span>' +
            '</button>' +
            '<button type="button" class="sol-pick-btn ' + (stCo.coOn ? 'active' : '') + '" data-co-act="co-start">' +
              '<span>💨 动作 B：通入纯净 CO 排尽装置内空气</span>' +
              '<span class="pill ' + (stCo.coOn ? 'teal' : '') + '">' + (stCo.coOn ? '通气中' : '待操作') + '</span>' +
            '</button>' +
            '<button type="button" class="sol-pick-btn ' + (stCo.lampOn ? 'active' : '') + '" data-co-act="heat-start">' +
              '<span>🔦 动作 C：点燃酒精喷灯高温加热 CuO</span>' +
              '<span class="pill ' + (stCo.lampOn ? 'orange' : '') + '">' + (stCo.lampOn ? '加热中' : '待操作') + '</span>' +
            '</button>' +
            '<button type="button" class="sol-pick-btn ' + (stCo.phase >= 4 ? 'active' : '') + '" data-co-act="heat-stop">' +
              '<span>🛑 动作 D：反应完全后，熄灭酒精喷灯停热</span>' +
              '<span class="pill ' + (stCo.phase >= 4 ? 'teal' : '') + '">' + (stCo.phase >= 4 ? '已熄灯' : '待操作') + '</span>' +
            '</button>' +
            '<button type="button" class="sol-pick-btn ' + (stCo.phase === 5 ? 'active' : '') + '" data-co-act="co-stop">' +
              '<span>❄️ 动作 E：待玻璃管冷却至室温后，停止通 CO</span>' +
              '<span class="pill ' + (stCo.phase === 5 ? 'teal' : '') + '">' + (stCo.phase === 5 ? '圆满完成' : '待操作') + '</span>' +
            '</button>' +
          '</div>' +

          '<button type="button" class="btn small block" style="margin-top:9px;" id="btn-co-reset">↺ 重置装置重新演练</button>' +

          '<div class="callout ' + (stCo.alertKind === 'bad' ? '' : 'teal') + '" style="margin-top:10px;' + (stCo.alertKind === 'bad' ? 'background:var(--red-soft);border-color:#fda4af;color:#9f1239;' : '') + '">' +
            '<strong>' + esc(stCo.alertTitle) + '</strong><br>' +
            '<span>' + chem(stCo.alertDesc) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 356 188" width="356" height="188" aria-label="一氧化碳还原氧化铜整套装置">' +
            /* 进气箭头 */
            '<text x="10" y="60" font-size="11.5" font-weight="800" fill="' + (stCo.coOn ? '#0284c7' : '#94a3b8') + '">CO→</text>' +
            /* 硬质玻璃管 */
            '<rect x="44" y="48" width="136" height="18" rx="3" fill="#f8fafc" stroke="#334155" stroke-width="2"/>' +
            /* 管内 CuO / Cu 粉末 */
            '<ellipse cx="112" cy="60" rx="34" ry="5" fill="' + powderHex + '" style="transition:fill 0.4s;"/>' +
            '<text x="112" y="41" text-anchor="middle" font-size="11" font-weight="800" fill="' + powderHex + '">' + powderTxt + '</text>' +

            /* 玻璃管下方酒精喷灯 */
            '<rect x="94" y="114" width="36" height="34" rx="5" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>' +
            '<rect x="107" y="102" width="10" height="12" fill="#64748b"/>' +
            (stCo.lampOn
              ? '<path d="M112,67 Q99,86 106,102 L118,102 Q125,86 112,67 Z" fill="#f97316" opacity="0.9"/>' +
                '<path d="M112,75 Q106,88 109,102 L115,102 Q118,88 112,75 Z" fill="#fde047"/>'
              : '') +
            '<text x="112" y="162" text-anchor="middle" font-size="10.5" fill="#475569">酒精喷灯</text>' +

            /* 导管连入澄清石灰水洗气瓶（长进短出） */
            '<path d="M180,57 L214,57 L214,132" fill="none" stroke="#334155" stroke-width="2"/>' +
            '<rect x="198" y="84" width="54" height="66" rx="7" fill="#fff" stroke="#334155" stroke-width="2"/>' +
            '<rect x="200" y="104" width="50" height="44" rx="5" fill="' + limeFill + '" opacity="' + limeOpacity + '"/>' +
            (stCo.doneCu ? '<text x="225" y="130" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">变浑浊!</text>' : '') +
            '<text x="225" y="163" text-anchor="middle" font-size="10.5" fill="#475569">澄清石灰水</text>' +

            /* 短出导管至尾气尖嘴与尾气酒精灯 */
            '<path d="M238,96 L238,57 L296,57" fill="none" stroke="#334155" stroke-width="2"/>' +
            /* 尾气蓝色火焰 */
            (stCo.tailOn
              ? '<path d="M304,41 Q296,52 301,60 Q309,53 304,41 Z" fill="' + (stCo.coOn ? '#38bdf8' : '#fb923c') + '"/>'
              : '') +
            '<rect x="290" y="114" width="30" height="34" rx="5" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
            '<line x1="305" y1="114" x2="305" y2="104" stroke="#334155" stroke-width="2"/>' +
            (stCo.tailOn ? '<circle cx="305" cy="99" r="5" fill="#fb923c"/>' : '') +
            '<text x="305" y="163" text-anchor="middle" font-size="10.5" fill="#475569">尾气点燃</text>' +

            /* 事故高亮横幅 */
            (stCo.alertKind === 'bad'
              ? '<rect x="32" y="8" width="292" height="22" rx="6" fill="#fee2e2" stroke="#ef4444"/>' +
                '<text x="178" y="23" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">' + esc(stCo.alertTitle) + '</text>'
              : '') +
          '</svg>' +

          '<div class="phenom-card ' + (stCo.doneCu ? 'revealed' : '') + '">' +
            '<strong>' + chem('CO + CuO ==(△) Cu + CO₂') + '（注意：CO₂ 后不标 ↑！）</strong>' +
            '<p>满分口诀：<strong>“尾气先点防中毒；CO 早出晚归，喷灯迟到早退！”</strong>——开始时先通 CO 排空气防爆炸；结束时先熄喷灯继续通 CO 至冷却，防灼热铜被空气重新氧化变黑并防石灰水倒吸！</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[7]);

    box.querySelectorAll('[data-co-act]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.getAttribute('data-co-act');
        if (act === 'tail') {
          stCo.tailOn = true;
          if (stCo.phase === 0) stCo.phase = 1;
          stCo.alertKind = 'ok';
          stCo.alertTitle = '✓ 第 1 步正确：已点燃尾气处理酒精灯';
          stCo.alertDesc = 'CO 无色无味但剧毒！提前点好尾气灯（或系好收集气球），接下来通入的 CO 就不会外泄污染空气（2CO + O₂ ==(点燃) 2CO₂，蓝色火焰）。';
        } else if (act === 'co-start') {
          if (!stCo.tailOn) {
            stCo.alertKind = 'bad';
            stCo.alertTitle = '☠️ 剧毒外泄警告：还没点尾气处理灯就通 CO！';
            stCo.alertDesc = '未反应的剧毒 CO 直接从末端排进实验室空气！请先点击【动作 A：点燃末端尾气处理酒精灯】或系好尾气气球。';
          } else {
            stCo.coOn = true;
            if (stCo.phase < 2) stCo.phase = 2;
            stCo.alertKind = 'ok';
            stCo.alertTitle = '✓ 第 2 步正确：先通纯净 CO 排尽玻璃管内空气';
            stCo.alertDesc = '末端尾气烧出蓝色火焰，装置内空气已被排净，消除爆炸隐患！现在可以点击【动作 C】点燃喷灯加热了。';
          }
        } else if (act === 'heat-start') {
          if (!stCo.coOn) {
            stCo.alertKind = 'bad';
            stCo.alertTitle = '💥 爆炸事故！未排尽空气就直接高温加热！';
            stCo.alertDesc = '硬质玻璃管内残留空气，可燃性气体 CO 与空气混合受热达到爆炸极限会发生爆炸！必须先通 CO 排尽空气再点灯！';
          } else {
            stCo.lampOn = true;
            stCo.doneCu = true;
            stCo.phase = 3;
            stCo.alertKind = 'ok';
            stCo.alertTitle = '✓ 第 3 步反应发生：黑变紫红 + 石灰水变浑浊！';
            stCo.alertDesc = '观察右侧装置：玻璃管内黑色 CuO 逐渐变为紫红色 Cu，洗气瓶中澄清石灰水变浑浊（CO₂ + Ca(OH)₂ == CaCO₃↓ + H₂O）。接下来思考结束时先关哪个？';
          }
        } else if (act === 'heat-stop') {
          if (stCo.phase < 3) {
            stCo.alertKind = 'bad';
            stCo.alertTitle = '⚠️ 还没开始加热反应呢！';
            stCo.alertDesc = '请先按顺序完成尾气处理 → 通 CO 排空气 → 点燃喷灯加热反应。';
          } else {
            stCo.lampOn = false;
            stCo.phase = 4;
            stCo.alertKind = 'ok';
            stCo.alertTitle = '✓ 第 4 步正确：先熄灭酒精喷灯，保持继续通 CO！';
            stCo.alertDesc = '“喷灯早退”！此时刚生成的紫红色铜还处于高温灼热状态，继续通 CO 既能防止石灰水倒吸炸裂玻璃管，又能隔绝空气防止灼热铜被重新氧化！';
          }
        } else if (act === 'co-stop') {
          if (stCo.lampOn || stCo.phase === 3) {
            stCo.alertKind = 'bad';
            stCo.alertTitle = '⚠️ 前功尽弃 & 倒吸危险：还没熄灯冷却就先停了 CO！';
            stCo.alertDesc = '先停 CO 会导致管内压强骤降，澄清石灰水倒吸炸裂热玻璃管；且空气趁虚而入，把灼热的紫红色 Cu 又重新氧化成黑色 CuO（2Cu + O₂ ==(△) 2CuO）！';
          } else if (stCo.phase < 3) {
            stCo.alertKind = 'bad';
            stCo.alertTitle = '⚠️ 实验尚未完成，请先按规程完成还原反应';
            stCo.alertDesc = '记住顺序：点尾气灯 → 通 CO 排空气 → 点喷灯加热 → 熄喷灯冷却 → 停通 CO。';
          } else {
            stCo.coOn = false;
            stCo.tailOn = false;
            stCo.phase = 5;
            stCo.alertKind = 'ok';
            stCo.alertTitle = '🎉 零事故满分通关！你已彻底掌握 CO 还原安全逻辑！';
            stCo.alertDesc = '全程严守“尾气先点，CO 早出晚归，喷灯迟到早退”，成功制得纯净紫红色铜！';
          }
        }
        renderLessonCoReduce();
      });
    });
    box.querySelector('#btn-co-reset').addEventListener('click', function () {
      stCo = { phase: 0, tailOn: false, coOn: false, lampOn: false, doneCu: false, alertKind: 'info', alertTitle: '已重置，请重新按安全规程操作', alertDesc: '顺序提示：① 点尾气灯 → ② 通 CO 排空气 → ③ 点喷灯加热 → ④ 熄喷灯 → ⑤ 冷却后停 CO。' };
      renderLessonCoReduce();
    });
    bindLessonFooter(box, LESSONS[7]);
  }

  /* ==================== 第 09 课：气体检验与除杂洗气拼装台 ==================== */
  var TEST_REAGENTS = [
    { id: 'cuso4', name: '白色无水 CuSO₄ 干燥管', short: '无水 CuSO₄', kind: 'tube', color: '#f8fafc', activeColor: '#3b82f6' },
    { id: 'lime',  name: '澄清石灰水洗气瓶',       short: '澄清石灰水', kind: 'bottle', color: '#e0f2fe', activeColor: '#e2e8f0' }
  ];
  var PURIFY_REAGENTS = [
    { id: 'nahco3', name: '饱和 NaHCO₃ 溶液', short: '饱和 NaHCO₃', color: '#e0f2fe' },
    { id: 'naoh',   name: 'NaOH 氢氧化钠溶液', short: 'NaOH 溶液',   color: '#fae8ff' },
    { id: 'h2so4',  name: '浓硫酸（吸水性）',  short: '浓 H₂SO₄',    color: '#fef3c7' },
    { id: 'agno3',  name: 'AgNO₃ 溶液',        short: 'AgNO₃ 溶液',  color: '#f1f5f9' }
  ];

  function evaluateGasPipeline() {
    if (stGas.task === 'test') {
      if (stGas.t1 === stGas.t2) {
        return { ok: false, title: '❌ 两站选了同一种试剂，漏检了另一种气体！', desc: '需要同时选用【白色无水 CuSO₄（遇水变蓝）】检验 H₂O，以及【澄清石灰水（变浑浊）】检验 CO₂。' };
      }
      if (stGas.t1 === 'lime' && stGas.t2 === 'cuso4') {
        return { ok: false, title: '❌ 经典顺序掉坑：先通澄清石灰水，后验水就作废了！', desc: '气体从澄清石灰水（水溶液！）里冒出来一定会带出水蒸气，后面无水 CuSO₄ 变蓝根本分不清是原混合气体里的水，还是刚从石灰水里带出来的水！记住：<strong>检验水在最先！</strong>' };
      }
      if (stGas.dir !== 'long-in') {
        return { ok: false, title: '❌ 洗气瓶导管接反了（短进长出把石灰水压出去了）！', desc: '气体通入液体洗气/检验时必须<strong>“长进短出”</strong>，让气体深入液面下充分接触反应！' };
      }
      return { ok: true, title: '✅ 满分检验方案：先过无水 CuSO₄ 变蓝验水，再“长进短出”通澄清石灰水变浑浊验 CO₂！', desc: '严守铁律<strong>“检验水在最先”</strong>（CuSO₄ + 5H₂O == CuSO₄·5H₂O 白色变蓝色），互不干扰，证据链严丝合缝！' };
    } else {
      if (stGas.p1 === 'naoh' || stGas.p2 === 'naoh') {
        return { ok: false, title: '❌ 违反除杂“不减”原则：NaOH 把主角 CO₂ 也一起吃掉了！', desc: '2NaOH + CO₂ == Na₂CO₃ + H₂O！除 CO₂ 中的 HCl 绝对禁用 NaOH，应选<strong>饱和 NaHCO₃ 溶液</strong>（NaHCO₃ + HCl == NaCl + H₂O + CO₂↑）。' };
      }
      if (stGas.dir !== 'long-in') {
        return { ok: false, title: '❌ 洗气瓶接成了“短进长出”，把洗气液直接压喷出瓶外了！', desc: '洗气除杂与浓硫酸干燥洗气瓶都必须遵循<strong>“长进短出”</strong>（只有排水法收集气体才是短进长出）！' };
      }
      if (stGas.p1 === 'h2so4' && stGas.p2 === 'nahco3') {
        return { ok: false, title: '❌ 顺序颠倒白干燥了：先过浓硫酸除水，后过水溶液又湿了！', desc: '气体从饱和 NaHCO₃ 水溶液出来又会重新带出水蒸气！记住：<strong>“除去水在最后”</strong>——必须先除 HCl，最后用浓硫酸干燥收尾！' };
      }
      if (stGas.p1 !== 'nahco3' || stGas.p2 !== 'h2so4') {
        return { ok: false, title: '⚠️ 试剂搭配未达最优：需同时彻底除去 HCl 和水蒸气且不引新杂', desc: '第 1 站应选【饱和 NaHCO₃ 溶液】精准将 HCl 转化为 CO₂，第 2 站选【浓硫酸】吸水干燥收尾！' };
      }
      return { ok: true, title: '✅ 满分除杂方案：先过饱和 NaHCO₃ 除 HCl，最后过浓硫酸除水，全程“长进短出”！', desc: '完美契合上海中考压轴十二字真言：<strong>“不增不减易分，验水最先、除水最后！”</strong>' };
    }
  }

  function renderWashStationSvg(x, label, isDryTube, liqColor, isLongIn, activeBlue, pushedOut) {
    if (isDryTube) {
      return '<g>' +
        '<rect x="' + x + '" y="56" width="84" height="30" rx="12" fill="' + (activeBlue ? '#60a5fa' : '#f8fafc') + '" stroke="#334155" stroke-width="2"/>' +
        '<text x="' + (x + 42) + '" y="75" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + (activeBlue ? '#fff' : '#334155') + '">' + (activeBlue ? '无水CuSO₄变蓝' : '白色无水CuSO₄') + '</text>' +
        '<text x="' + (x + 42) + '" y="106" text-anchor="middle" font-size="10.5" fill="#475569">' + esc(label) + '</text>' +
      '</g>';
    }
    var leftTubeY = isLongIn ? 132 : 84;
    var rightTubeY = isLongIn ? 84 : 132;
    return '<g>' +
      '<rect x="' + (x + 12) + '" y="68" width="64" height="76" rx="8" fill="#fff" stroke="#334155" stroke-width="2"/>' +
      '<rect x="' + (x + 14) + '" y="98" width="60" height="44" rx="6" fill="' + liqColor + '" opacity="0.88"/>' +
      /* 左进导管与右出导管 */
      '<line x1="' + (x + 28) + '" y1="48" x2="' + (x + 28) + '" y2="' + leftTubeY + '" stroke="#334155" stroke-width="2.2"/>' +
      '<line x1="' + (x + 60) + '" y1="48" x2="' + (x + 60) + '" y2="' + rightTubeY + '" stroke="#334155" stroke-width="2.2"/>' +
      (pushedOut ? '<text x="' + (x + 44) + '" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#dc2626">液体被压出!</text>' : '') +
      '<text x="' + (x + 44) + '" y="160" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">' + esc(label) + '</text>' +
    '</g>';
  }

  function renderLessonGasPurify() {
    var box = root.querySelector('#lesson-gas-purify');
    var isTest = stGas.task === 'test';
    var list = isTest ? TEST_REAGENTS : PURIFY_REAGENTS;
    var s1Id = isTest ? stGas.t1 : stGas.p1;
    var s2Id = isTest ? stGas.t2 : stGas.p2;
    var r1 = list.find(function (r) { return r.id === s1Id; }) || list[0];
    var r2 = list.find(function (r) { return r.id === s2Id; }) || list[1];
    var verdict = evaluateGasPipeline();
    var isLong = stGas.dir === 'long-in';
    var pushed = stGas.checked && !isLong;

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">09 · 压轴洗气拼装</span>' +
        '<h2>气体检验与除杂组装台：亲手验证“检验水在最先，除去水在最后”</h2>' +
        '<p class="muted">上海中考实验压轴题常考洗气瓶连接顺序与导管进出方向。切换下方两大高频任务，自选第 1 站、第 2 站试剂与导管接法，通气实测你的方案能否拿满分！</p>' +
      '</div>' +

      '<div class="seg" style="display:flex;width:100%;margin-bottom:14px;">' +
        '<button type="button" style="flex:1;" class="' + (!isTest ? 'active' : '') + '" data-gtask="purify">任务 A：除杂干燥 — 除去 CO₂ 中的 HCl 和水蒸气</button>' +
        '<button type="button" style="flex:1;" class="' + (isTest ? 'active' : '') + '" data-gtask="test">任务 B：混合检验 — 证明气体中同时含 H₂O 和 CO₂</button>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 拼装第 1 站与第 2 站装置试剂（气流从左 → 右）</div>' +
          '<div class="panel-sec" style="background:#f8fafc;">' +
            '<div class="ctrl-row">' +
              '<span>第 1 站</span>' +
              '<select id="gas-s1" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border);font-weight:700;">' +
                list.map(function (r) { return '<option value="' + r.id + '"' + (r.id === s1Id ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
            '<div class="ctrl-row">' +
              '<span>第 2 站</span>' +
              '<select id="gas-s2" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border);font-weight:700;">' +
                list.map(function (r) { return '<option value="' + r.id + '"' + (r.id === s2Id ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
            '<div class="ctrl-row">' +
              '<span>洗气导管</span>' +
              '<div class="seg" style="display:flex;">' +
                '<button type="button" style="flex:1;" class="' + (isLong ? 'active' : '') + '" data-gdir="long-in">长进短出</button>' +
                '<button type="button" style="flex:1;" class="' + (!isLong ? 'active' : '') + '" data-gdir="short-in">短进长出</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<button type="button" class="btn primary block" id="btn-gas-run">💨 通入混合气体检验我的拼装方案</button>' +

          (stGas.checked
            ? '<div class="callout ' + (verdict.ok ? 'teal' : '') + '" style="margin-top:11px;' + (!verdict.ok ? 'background:var(--red-soft);border-color:#fda4af;color:#9f1239;' : '') + '">' +
                '<strong>' + verdict.title + '</strong><br><span>' + verdict.desc + '</span>' +
              '</div>'
            : '<div class="callout" style="margin-top:11px;">🤔 先思考：气体穿过任何水溶液洗气瓶时都会夹带出水蒸气，那<strong>验水</strong>和<strong>除水</strong>分别该放第几站？选好后点击上方“通入混合气体”验证！</div>') +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<svg viewBox="0 0 356 178" width="356" height="178" aria-label="双站气体检验与除杂洗气连接图">' +
            '<text x="8" y="52" font-size="11" font-weight="800" fill="#0284c7">' + (isTest ? '待检气体→' : 'CO₂(HCl,H₂O)→') + '</text>' +
            /* 进第1站连接管 */
            '<line x1="78" y1="48" x2="' + (r1.kind === 'tube' ? '88' : '116') + '" y2="48" stroke="#334155" stroke-width="2.2"/>' +
            renderWashStationSvg(88, '① ' + r1.short, r1.kind === 'tube', (stGas.checked && r1.id === 'lime') ? '#e2e8f0' : r1.color, isLong, stGas.checked && r1.id === 'cuso4', pushed) +
            /* 第1站 -> 第2站桥接管 */
            '<line x1="' + (r1.kind === 'tube' ? '172' : '148') + '" y1="48" x2="' + (r2.kind === 'tube' ? '216' : '244') + '" y2="48" stroke="#334155" stroke-width="2.2"/>' +
            renderWashStationSvg(216, '② ' + r2.short, r2.kind === 'tube', (stGas.checked && r2.id === 'lime') ? '#e2e8f0' : r2.color, isLong, stGas.checked && r2.id === 'cuso4', pushed) +
            /* 出口箭头 */
            '<line x1="' + (r2.kind === 'tube' ? '300' : '276') + '" y1="48" x2="342" y2="48" stroke="#334155" stroke-width="2.2"/>' +
            '<text x="322" y="38" font-size="10.5" font-weight="800" fill="' + (stGas.checked && verdict.ok ? '#0d9488' : '#64748b') + '">' + (stGas.checked && verdict.ok ? '纯净CO₂✓' : '尾端出口') + '</text>' +
          '</svg>' +

          '<div class="phenom-card ' + (stGas.checked && verdict.ok ? 'revealed' : '') + '">' +
            '<strong>上海中考洗气三铁律速记</strong>' +
            '<p>① <strong>检验水在最先</strong>（无水 CuSO₄ 白变蓝）；② <strong>除去水在最后</strong>（浓硫酸吸水收尾）；③ <strong>洗气干燥一律“长进短出”</strong>，排水集气才是“短进长出”！</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[8]);

    box.querySelectorAll('[data-gtask]').forEach(function (b) {
      b.addEventListener('click', function () {
        stGas.task = b.dataset.gtask;
        stGas.checked = false;
        renderLessonGasPurify();
      });
    });
    box.querySelector('#gas-s1').addEventListener('change', function (e) {
      if (isTest) stGas.t1 = e.target.value; else stGas.p1 = e.target.value;
      stGas.checked = false;
      renderLessonGasPurify();
    });
    box.querySelector('#gas-s2').addEventListener('change', function (e) {
      if (isTest) stGas.t2 = e.target.value; else stGas.p2 = e.target.value;
      stGas.checked = false;
      renderLessonGasPurify();
    });
    box.querySelectorAll('[data-gdir]').forEach(function (b) {
      b.addEventListener('click', function () {
        stGas.dir = b.dataset.gdir;
        stGas.checked = false;
        renderLessonGasPurify();
      });
    });
    box.querySelector('#btn-gas-run').addEventListener('click', function () {
      stGas.checked = true;
      renderLessonGasPurify();
    });
    bindLessonFooter(box, LESSONS[8]);
  }

  /* ==================== 第 10 课：氧化物家族归属 · 钙三角/钠三碱 · 常见物质俗名与化学式关系 ==================== */
  var TRIAD_MODELS = {
    ca: {
      name: '“钙三角”转化链（生石灰 → 熟石灰 → 碳酸钙）',
      nodes: [
        { x: 180, y: 34,  f: 'CaO',      alias: '生石灰（金属氧化物）', color: '#fef3c7', stroke: '#d97706' },
        { x: 70,  y: 152, f: 'Ca(OH)₂',  alias: '熟石灰/消石灰（碱）', color: '#e0f2fe', stroke: '#0284c7' },
        { x: 290, y: 152, f: 'CaCO₃',    alias: '石灰石主成分（盐）',  color: '#f0fdfa', stroke: '#0d9488' }
      ],
      edges: [
        { label: '① 生石灰加水放热', from: 0, to: 1, eq: 'CaO + H₂O == Ca(OH)₂', desc: '白色块状【生石灰 CaO（金属氧化物）】吸水剧烈放热变成粉末状【熟石灰 Ca(OH)₂（微溶碱）】——这就是食品生石灰干燥剂与自热火锅发热包的原理！' },
        { label: '② 石灰水通 CO₂ 变浑', from: 1, to: 2, eq: 'Ca(OH)₂ + CO₂ == CaCO₃↓ + H₂O', desc: '澄清石灰水（混合物，溶质为熟石灰 Ca(OH)₂）遇到【酸性氧化物 CO₂】生成白色碳酸钙沉淀——检验 CO₂ 及久置生石灰干燥剂最终结块变质的反应！' },
        { label: '③ 高温煅烧石灰石', from: 2, to: 0, eq: 'CaCO₃ ==(高温)== CaO + CO₂↑', desc: '工业上高温煅烧石灰石（主要成分 CaCO₃，盐）制取生石灰 CaO 并副产二氧化碳（分解反应）。' }
      ]
    },
    na: {
      name: '“钠三碱”真假碱辨析（火碱 ↔ 纯碱 ↔ 小苏打）',
      nodes: [
        { x: 180, y: 34,  f: 'NaOH',     alias: '火碱/烧碱/苛性钠（真碱!）', color: '#fae8ff', stroke: '#a21caf' },
        { x: 70,  y: 152, f: 'Na₂CO₃',   alias: '纯碱/苏打（其实是盐!）',   color: '#fef3c7', stroke: '#d97706' },
        { x: 290, y: 152, f: 'NaHCO₃',   alias: '小苏打（酸式盐!）',        color: '#f0fdfa', stroke: '#0d9488' }
      ],
      edges: [
        { label: '① 火碱敞口吸收 CO₂ 变质', from: 0, to: 1, eq: '2NaOH + CO₂ == Na₂CO₃ + H₂O', desc: '【火碱 NaOH（强碱）】敞口放置吸收空气中的酸性氧化物 CO₂ 变质为【纯碱 Na₂CO₃（盐）】！注意两者水溶液都显碱性都能使酚酞变红！' },
        { label: '② 工业纯碱制火碱', from: 1, to: 0, eq: 'Na₂CO₃ + Ca(OH)₂ == CaCO₃↓ + 2NaOH', desc: '盐 + 碱 → 新盐 + 新碱（复分解反应）：我国化工先驱侯德榜“侯氏制碱法”制出的“碱”正是纯碱 Na₂CO₃，再加熟石灰可制得烧碱 NaOH！' },
        { label: '③ 小苏打受热分解成纯碱', from: 2, to: 1, eq: '2NaHCO₃ ==(△)== Na₂CO₃ + H₂O + CO₂↑', desc: '【小苏打 NaHCO₃】受热易分解产生 CO₂ 使馒头糕点疏松多孔，也能与胃酸（HCl）反应治疗胃酸过多（NaHCO₃ + HCl == NaCl + H₂O + CO₂↑）。' }
      ]
    }
  };

  function renderSubstCardsOnly(box) {
    var wrap = box.querySelector('#subst-cards-wrap');
    var countEl = box.querySelector('#subst-count');
    if (!wrap) return;
    var all = CHEM.commonSubstances || [];
    var kw = stSubst.q.trim().toLowerCase();
    var filtered = all.filter(function (it) {
      if (stSubst.group !== 'all' && it.group !== stSubst.group) return false;
      if (!kw) return true;
      return (it.name + ' ' + it.alias + ' ' + it.formula + ' ' + it.cat + ' ' + it.purity + ' ' + it.note).toLowerCase().indexOf(kw) >= 0;
    });
    if (countEl) countEl.textContent = '共 ' + filtered.length + ' 项';

    if (!filtered.length) {
      wrap.innerHTML = '<div class="muted" style="padding:18px;text-align:center;">未匹配到该物质，试试搜“铁锈”“纯碱”“生石灰”“胆矾”或“水银”。</div>';
      return;
    }

    wrap.innerHTML = filtered.map(function (it) {
      var hidden = stSubst.maskQuiz && !stSubst.revealed[it.name];
      var isMix = it.purity === '混合物';
      return '<div class="subst-card ' + (isMix ? 'is-mix' : '') + '">' +
        '<div class="subst-top">' +
          '<div>' +
            '<strong class="subst-name">' + esc(it.name) + '</strong>' +
            '<div class="subst-alias">俗名/常见物：<span>' + esc(it.alias) + '</span></div>' +
          '</div>' +
          (hidden
            ? '<button type="button" class="btn small teal" data-rev-sub="' + esc(it.name) + '">🤔 翻看化学式</button>'
            : '<div style="text-align:right;">' +
                '<div class="subst-formula">' + chem(it.formula) + '</div>' +
                '<span class="pill ' + (isMix ? 'orange' : 'teal') + '" style="padding:1px 7px;font-size:10.5px;">' + esc(it.purity + ' · ' + it.cat) + '</span>' +
              '</div>') +
        '</div>' +
        (hidden
          ? '<div class="muted" style="font-size:12px;margin-top:6px;">先在心里默想它的【化学式】以及属于【纯净物（单质/氧化物/酸/碱/盐）还是混合物】！</div>'
          : '<p class="subst-note">' + chem(it.note) + '</p>') +
      '</div>';
    }).join('');

    wrap.querySelectorAll('[data-rev-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stSubst.revealed[btn.getAttribute('data-rev-sub')] = true;
        renderSubstCardsOnly(box);
      });
    });
  }

  function renderLessonSubstances() {
    var box = root.querySelector('#lesson-substances');
    var fams = CHEM.oxideFamilies || [];
    var fam = fams[stSubst.oxIdx] || fams[0];
    var tm = TRIAD_MODELS[stSubst.triad];
    var curEdge = tm.edges[stSubst.edgeIdx] || tm.edges[0];

    var n0 = tm.nodes[0], n1 = tm.nodes[1], n2 = tm.nodes[2];
    var fromN = tm.nodes[curEdge.from], toN = tm.nodes[curEdge.to];

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">10 · 认清物质真身</span>' +
        '<h2>氧化物归在哪里？铁锈、生石灰、纯碱、胆矾…常见物质与化学式全打通</h2>' +
        '<p class="muted">上海中考推断与选择题极爱考“俗名 / 生活混合物 ↔ 主要成分化学式 ↔ 物质类别”。先摸清<strong>氧化物三大分支归属</strong>与<strong>钙三角 / 钠三碱</strong>转化链，再用下方 28 张高频物质卡遮罩自测！</p>' +
      '</div>' +

      /* 模块 A + B 双栏：左看氧化物三大分支归属，右点钙三角 / 钠三碱 2D SVG */
      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 氧化物家族归属：点选查看三大分支 + 铁锈等伪氧化物排雷</div>' +
          '<div class="step-tabs">' +
            fams.map(function (f, fi) {
              return '<button type="button" class="step-tab ' + (fi === stSubst.oxIdx ? 'active' : '') + '" data-oxfam="' + fi + '">' + esc(f.badge.replace(/^分支 |^⚠️ 高频陷阱 · /, '')) + '</button>';
            }).join('') +
          '</div>' +
          (fam
            ? '<div class="derive-box ' + (fam.id === 'fake-ox' ? 'highlight' : '') + '">' +
                '<div class="derive-k">' + esc(fam.badge) + ' — ' + esc(fam.title) + '</div>' +
                '<div class="pill-row" style="margin-bottom:8px;">' +
                  fam.examples.map(function (ex) { return '<span class="pill blue">' + chem(ex) + '</span>'; }).join('') +
                '</div>' +
                '<p class="derive-note" style="margin:0 0 8px;"><strong>🧭 通性归属：</strong>' + chem(fam.rule) + '</p>' +
                '<div style="background:#fff;border:1px solid var(--border);border-radius:9px;padding:8px 10px;font-size:12.5px;line-height:1.72;">' +
                  fam.equations.map(function (eq) { return '<div>• ' + chem(eq) + '</div>'; }).join('') +
                '</div>' +
                '<div class="callout" style="margin-top:8px;font-size:12.4px;"><strong>⚡ 考场避坑：</strong>' + chem(fam.pitfall) + '</div>' +
              '</div>'
            : '') +
        '</div>' +

        '<div class="svg-stage-box">' +
          '<div class="seg" style="display:flex;width:100%;margin-bottom:8px;">' +
            '<button type="button" style="flex:1;" class="' + (stSubst.triad === 'ca' ? 'active' : '') + '" data-triad-m="ca">🔥 钙三角（生/熟/灰石）</button>' +
            '<button type="button" style="flex:1;" class="' + (stSubst.triad === 'na' ? 'active' : '') + '" data-triad-m="na">🔥 钠三碱（火/纯/小苏打）</button>' +
          '</div>' +

          '<svg viewBox="0 0 360 194" width="360" height="194" aria-label="钙三角与钠三碱物质转化关系图">' +
            '<defs>' +
              '<marker id="tri-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                '<path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/>' +
              '</marker>' +
            '</defs>' +
            /* 三角底边灰线 */
            '<line x1="' + n0.x + '" y1="' + (n0.y + 20) + '" x2="' + (n1.x + 28) + '" y2="' + (n1.y - 22) + '" stroke="#cbd5e1" stroke-width="2"/>' +
            '<line x1="' + (n1.x + 56) + '" y1="' + n1.y + '" x2="' + (n2.x - 56) + '" y2="' + n2.y + '" stroke="#cbd5e1" stroke-width="2"/>' +
            '<line x1="' + (n2.x - 28) + '" y1="' + (n2.y - 22) + '" x2="' + n0.x + '" y2="' + (n0.y + 20) + '" stroke="#cbd5e1" stroke-width="2"/>' +
            /* 当前高亮转化箭头 */
            '<line x1="' + ((fromN.x * 0.72 + toN.x * 0.28).toFixed(1)) + '" y1="' + ((fromN.y * 0.72 + toN.y * 0.28).toFixed(1)) + '" ' +
                  'x2="' + ((fromN.x * 0.28 + toN.x * 0.72).toFixed(1)) + '" y2="' + ((fromN.y * 0.28 + toN.y * 0.72).toFixed(1)) + '" ' +
                  'stroke="#d97706" stroke-width="3.4" marker-end="url(#tri-arr)"/>' +
            /* 三个物质顶点卡片 */
            tm.nodes.map(function (nd) {
              return '<g>' +
                '<rect x="' + (nd.x - 66) + '" y="' + (nd.y - 23) + '" width="132" height="46" rx="11" fill="' + nd.color + '" stroke="' + nd.stroke + '" stroke-width="2"/>' +
                '<text x="' + nd.x + '" y="' + (nd.y - 3) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">' + nd.f + '</text>' +
                '<text x="' + nd.x + '" y="' + (nd.y + 14) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">' + nd.alias + '</text>' +
              '</g>';
            }).join('') +
          '</svg>' +

          '<div class="pill-row" style="justify-content:center;margin:4px 0 6px;">' +
            tm.edges.map(function (eg, ei) {
              return '<button type="button" class="chip ' + (ei === stSubst.edgeIdx ? 'active' : '') + '" style="padding:5px 10px;font-size:12px;" data-tedge="' + ei + '">' + esc(eg.label) + '</button>';
            }).join('') +
          '</div>' +

          '<div class="phenom-card revealed">' +
            '<strong>' + chem(curEdge.eq) + '</strong>' +
            '<p>' + chem(curEdge.desc) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 模块 C：28 种常见物质 · 俗名 / 主要成分 · 化学式互动速查与遮罩自测墙 */
      '<div style="margin-top:18px;padding-top:16px;border-top:1px dashed var(--border);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">' +
          '<div class="ctrl-group-label" style="margin:0;">② 常见物质 ↔ 俗名/主要成分 ↔ 化学式对照卡（<span id="subst-count">共 28 项</span>）</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<input type="search" id="subst-search" value="' + esc(stSubst.q) + '" placeholder="搜俗名/物质（如：铁锈 / 纯碱 / 胆矾）" style="padding:6px 10px;border-radius:8px;border:1px solid var(--border);font-size:12.5px;width:220px;" />' +
            '<button type="button" class="btn small ' + (stSubst.maskQuiz ? 'primary' : 'teal') + '" id="btn-subst-mask">' +
              (stSubst.maskQuiz ? '👁️ 显示全部化学式' : '🙈 遮住化学式自测一遍') +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="pill-row" style="margin-bottom:12px;">' +
          [
            { id: 'all',            label: '全部必背 (28)' },
            { id: 'oxide',          label: '🧱 氧化物与铁锈/矿石' },
            { id: 'acid-base-salt', label: '🧪 俗名易混酸碱盐' },
            { id: 'mix',            label: '⚠️ 生活溶液/气体/合金（混合物！）' },
            { id: 'elem-org',       label: '🌡️ 水银与常见有机物' }
          ].map(function (g) {
            return '<button type="button" class="chip ' + (stSubst.group === g.id ? 'active' : '') + '" style="padding:5px 11px;font-size:12.3px;" data-sgrp="' + g.id + '">' + esc(g.label) + '</button>';
          }).join('') +
        '</div>' +

        '<div class="subst-grid" id="subst-cards-wrap"></div>' +
      '</div>' +
      lessonFooterHtml(LESSONS[9]);

    renderSubstCardsOnly(box);

    box.querySelectorAll('[data-oxfam]').forEach(function (b) {
      b.addEventListener('click', function () { stSubst.oxIdx = +b.dataset.oxfam; renderLessonSubstances(); });
    });
    box.querySelectorAll('[data-triad-m]').forEach(function (b) {
      b.addEventListener('click', function () { stSubst.triad = b.getAttribute('data-triad-m'); stSubst.edgeIdx = 0; renderLessonSubstances(); });
    });
    box.querySelectorAll('[data-tedge]').forEach(function (b) {
      b.addEventListener('click', function () { stSubst.edgeIdx = +b.getAttribute('data-tedge'); renderLessonSubstances(); });
    });
    box.querySelectorAll('[data-sgrp]').forEach(function (b) {
      b.addEventListener('click', function () { stSubst.group = b.getAttribute('data-sgrp'); renderLessonSubstances(); });
    });
    box.querySelector('#subst-search').addEventListener('input', function (e) {
      stSubst.q = e.target.value;
      renderSubstCardsOnly(box);
    });
    box.querySelector('#btn-subst-mask').addEventListener('click', function () {
      stSubst.maskQuiz = !stSubst.maskQuiz;
      stSubst.revealed = {};
      renderLessonSubstances();
    });
    bindLessonFooter(box, LESSONS[9]);
  }

  /* ==================== 第 11 课：写反应四步法 & 互动酸碱盐溶解性速查表 ==================== */
  function renderLessonSummary() {
    var box = root.querySelector('#lesson-summary');
    var sd = CHEM.solubilityData;
    var selRow = sd.cations[stSolCell.r];
    var selAn  = sd.anions[stSolCell.c];
    var selCell = selRow.cells[stSolCell.c];

    function solCls(s) {
      if (s === '不') return 'sol-insol';
      if (s === '微') return 'sol-slight';
      if (s === '—') return 'sol-none';
      return 'sol-ok';
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">11 · 把散点串成知识网</span>' +
        '<h2>陌生反应四步推理法 &amp; 互动酸碱盐溶解性速查表</h2>' +
        '<p class="muted">遇到上海中考框图推断、物质鉴别与除杂题时，按“四步思维法”走一遍，再点选下方溶解性表任意交叉格核对沉淀与特征颜色。</p>' +
      '</div>' +

      /* 写反应四步通用思维链 */
      '<div class="four-step-strip">' +
        '<div class="fstep-item"><span>① 认类别</span><p>先分清反应物是单质、氧化物、酸、碱还是盐（警惕纯碱 Na₂CO₃ 是盐！）</p></div>' +
        '<div class="fstep-item"><span>② 找通性</span><p>酸五条（含除铁锈）、碱四条（含酸性氧化物）、盐四条</p></div>' +
        '<div class="fstep-item"><span>③ 查条件</span><p>置换看金属活动性（H前/前换后且盐可溶）；复分解看有无沉淀/气体/水</p></div>' +
        '<div class="fstep-item"><span>④ 写并配平</span><p>交叉法写对新化学式，配平原子个数，标准条件与 ↑ ↓</p></div>' +
      '</div>' +

      /* 六大特征沉淀与有色离子速记条 */
      '<div class="callout blue" style="margin:14px 0;">' +
        '<strong>🎨 推断题必背“颜色密码”：</strong> ' +
        '<span class="pill" style="background:#dbeafe;color:#1d4ed8;">Cu²⁺ 蓝色溶液 / Cu(OH)₂↓ 蓝絮沉</span> ' +
        '<span class="pill" style="background:#dcfce7;color:#15803d;">Fe²⁺ 浅绿色溶液（亚铁）</span> ' +
        '<span class="pill" style="background:#fef3c7;color:#b45309;">Fe³⁺ 黄色溶液 / Fe(OH)₃↓ 红褐沉</span> ' +
        '<span class="pill" style="background:#f1f5f9;color:#0f172a;border-color:#94a3b8;">BaSO₄↓、AgCl↓ 白色且不溶于稀硝酸！</span> ' +
        '<span class="pill" style="background:#fff;color:#475569;border-color:#cbd5e1;">CaCO₃↓、BaCO₃↓、Mg(OH)₂↓ 白色但溶于酸</span>' +
      '</div>' +

      /* 互动酸碱盐溶解性矩阵 */
      '<div class="ctrl-group-label">📋 点击表中任意交叉格，即时查看化学式、溶解性口诀、特征颜色与中考避坑提示：</div>' +
      '<div class="sol-detail-banner">' +
        '<div class="sol-detail-main">' +
          '<span class="sol-formula-big">' + chem(selCell.f) + '</span>' +
          '<span class="pill ' + (selCell.s === '不' ? 'red' : selCell.s === '微' ? 'orange' : 'teal') + '">' + esc(selCell.s) + ' · ' + esc(selCell.color) + '</span>' +
          '<span class="muted" style="font-size:12.5px;">（' + chem(selRow.sym) + ' × ' + chem(selAn.sym) + '）</span>' +
        '</div>' +
        '<div class="sol-detail-note">' + esc(selCell.note) + '</div>' +
      '</div>' +

      '<div style="overflow-x:auto;margin-top:10px;">' +
        '<table class="sol-matrix" aria-label="酸碱盐溶解性互动表">' +
          '<thead><tr><th>阳离子 \\ 阴离子</th>' +
            sd.anions.map(function (a) { return '<th>' + chem(a.sym) + '<br><small>' + esc(a.name) + '</small></th>'; }).join('') +
          '</tr></thead>' +
          '<tbody>' +
            sd.cations.map(function (row, rIdx) {
              return '<tr><th><strong>' + chem(row.sym) + '</strong> <small class="muted">' + esc(row.name) + '</small></th>' +
                row.cells.map(function (cell, cIdx) {
                  var isSel = rIdx === stSolCell.r && cIdx === stSolCell.c;
                  return '<td class="' + solCls(cell.s) + (isSel ? ' is-picked' : '') + '" data-sr="' + rIdx + '" data-sc="' + cIdx + '">' +
                    '<div class="sm-s">' + esc(cell.s) + '</div>' +
                    '<div class="sm-f">' + chem(cell.f) + '</div>' +
                  '</td>';
                }).join('') +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table>' +
      '</div>' +
      '<p class="muted" style="font-size:12px;margin:8px 0 0;">💡 口诀速记：<strong>钾钠铵盐硝酸盐，完全溶解不沉淀；盐酸盐除氯化银（AgCl↓），硫酸盐除硫酸钡（BaSO₄↓）；碳酸盐和氢氧根，溶者只有钾钠铵（碱另加钡溶、钙微溶）！</strong></p>' +
      lessonFooterHtml(LESSONS[10]);

    box.querySelectorAll('[data-sr]').forEach(function (td) {
      td.addEventListener('click', function () {
        stSolCell.r = +td.dataset.sr;
        stSolCell.c = +td.dataset.sc;
        renderLessonSummary();
      });
    });
    bindLessonFooter(box, LESSONS[10]);
  }

  /* ==================== 初次渲染与事件绑定 ==================== */
  renderNav();
  renderLessonFormula();
  renderLessonIndicator();
  renderLessonNeutralization();
  renderLessonAcidOxide();
  renderLessonDisplacement();
  renderLessonMetal();
  renderLessonSolubility();
  renderLessonCoReduce();
  renderLessonGasPurify();
  renderLessonSubstances();
  renderLessonSummary();

  root.querySelector('#btn-hero-start').addEventListener('click', function () {
    scrollToLesson('formula');
  });

  if (targetLesson && LESSONS.some(function (l) { return l.id === targetLesson; })) {
    setTimeout(function () { scrollToLesson(targetLesson); }, 40);
  }
};
