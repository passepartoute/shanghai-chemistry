/* =========================================================================
   视图：概念建构互动课堂（#/learn 或 #/learn/:lessonId）
   彻底替代原教师备课「教学设计」，面向学生自学建构：
   “别急着死记硬背，先亲手看见反应怎么发生。”
   - 桌面端左侧粘性学习进度与章节导航 + 移动端顶部粘性章节选择器
   - 7 节轻量 2D SVG / 微观粒子互动推导课：
     01 化学式写正确（化合价与交叉约简拼装器）
     02 看见酸碱性（指示剂点滴板与 pH 试纸润湿排坑）
     03 走进微观世界（中和反应宏-微-符三重表征）
     04 没现象也反应（酸性氧化物与碱 · 四步配平检验器）
     05 判断反应发生（复分解反应离子配对沙盒 · 含不反应反例）
     06 谁更活泼（金属活动性冒泡梯度与置换质量变化）
     07 串成知识网（写反应四步法 & 可点击酸碱盐溶解性互动表）
   ========================================================================= */
window.CHEM = window.CHEM || {};
CHEM.views = CHEM.views || {};

CHEM.views.learn = function (root, targetLesson) {
  var ui = CHEM.ui;
  var esc = ui.esc;
  var chem = ui.chemHtml;

  var LESSONS = [
    { id: 'formula',        no: '01', short: '化学式写正确', sub: '化合价与交叉法',     chapters: ['c02', 'c10'], quiz: 'formula' },
    { id: 'indicator',      no: '02', short: '看见酸碱性',   sub: '指示剂与 pH 试纸',   chapters: ['c15'],        quiz: 'indicator' },
    { id: 'neutralization', no: '03', short: '走进微观世界', sub: '中和反应粒子消长',   chapters: ['c09', 'c16'], quiz: 'indicator' },
    { id: 'acid-oxide',     no: '04', short: '没现象也反应', sub: '酸性氧化物与碱',     chapters: ['c06', 'c12'], quiz: 'salt' },
    { id: 'displacement',   no: '05', short: '判断反应发生', sub: '复分解离子沙盒',     chapters: ['c16'],        quiz: 'salt' },
    { id: 'metal',          no: '06', short: '谁更活泼',     sub: '金属活动性与置换',   chapters: ['c18'],        quiz: 'metal' },
    { id: 'summary',        no: '07', short: '串成知识网',   sub: '四步法与溶解性表',   chapters: ['c13', 'c20'], quiz: 'all' }
  ];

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

  // 05 复分解反应离子沙盒
  var DISP_PAIRS = [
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
  var stDisp = { idx: 1, mixed: false };

  // 06 金属活动性与置换
  var METALS = [
    { id: 'Mg', sym: 'Mg', name: '镁片', pos: 'H 前（极活泼）', stripColor: '#cbd5e1', bubbles: 14, speed: 'fast',   acidLiq: '#e0f2fe', acidEq: 'Mg + 2HCl == MgCl₂ + H₂↑', acidDesc: '剧烈反应，瞬间产生极密集的无色气泡，试管外壁明显发烫（放热）！', cuso4Eq: 'Mg + CuSO₄ == MgSO₄ + Cu', cuso4Desc: '镁表面迅速析出紫红色铜，蓝色溶液逐渐褪为无色。' },
    { id: 'Zn', sym: 'Zn', name: '锌粒', pos: 'H 前（较活泼）', stripColor: '#94a3b8', bubbles: 8,  speed: 'mid',    acidLiq: '#e0f2fe', acidEq: 'Zn + 2HCl == ZnCl₂ + H₂↑', acidDesc: '反应速度适中、均匀持续产生大量气泡（实验室制取 H₂ 的最理想原料！）。', cuso4Eq: 'Zn + CuSO₄ == ZnSO₄ + Cu', cuso4Desc: '锌表面覆盖一层紫红色固体，蓝色溶液逐渐变为无色（进65析64，溶液质量略增）。' },
    { id: 'Fe', sym: 'Fe', name: '铁钉', pos: 'H 前（较慢·变浅绿！）', stripColor: '#64748b', bubbles: 4, speed: 'slow', acidLiq: '#bbf7d0', acidEq: 'Fe + 2HCl == FeCl₂ + H₂↑（注意是+2价亚铁！）', acidDesc: '缓慢产生少量气泡，无色溶液逐渐变成特征【浅绿色】（生成 +2 价 FeCl₂，绝不是黄色 FeCl₃！）。', cuso4Eq: 'Fe + CuSO₄ == FeSO₄ + Cu', cuso4Desc: '【湿法炼铜】铁钉表面覆盖一层紫红色铜，溶液由蓝色变为【浅绿色】；每进入 56 份铁析出 64 份铜，溶液质量减轻！' },
    { id: 'Cu', sym: 'Cu', name: '铜片', pos: 'H 后（不置换氢）', stripColor: '#d97706', bubbles: 0,  speed: 'none',   acidLiq: '#e0f2fe', acidEq: 'Cu + HCl → 不反应（铜排在氢之后）', acidDesc: '紫红色铜片表面【无任何气泡】，溶液不变色——排在 (H) 之后的金属不能置换出酸中的氢！', cuso4Eq: 'Cu + CuSO₄ → 不反应（同种金属元素）', cuso4Desc: '无任何现象（但若将铜丝浸入无色 AgNO₃ 溶液中，则会析出银白色银树且溶液变蓝，证明 Cu > Ag！）。' }
  ];
  var stMetal = { idx: 2, medium: 'acid', immersed: false };

  // 07 溶解性互动表选中格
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
        '<p class="page-sub">把初中化学最容易卡壳的化学式书写、指示剂盲区、中和微观离子、无现象反应与复分解判据拆成 <strong>7 节可动手操作的 2D 微实验</strong>。先预测 → 再动手 → 看懂微观本质 → 闯关巩固。</p>' +
        '<div class="pill-row" style="margin-top:12px;">' +
          '<button type="button" class="btn teal" id="btn-hero-start">从第 01 课开始推导 ↓</button>' +
          '<a class="btn primary" href="#/quiz">🎯 直接去闯关自测（48 题）→</a>' +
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

    /* 主体双栏：左侧粘性进度导航 + 右侧 7 节互动建构课 */
    '<div class="learn-layout">' +
      '<aside class="card learn-sidebar" id="learn-sidebar" aria-label="概念建构课章节"></aside>' +
      '<div class="learn-stream">' +
        '<section class="card learn-card" id="lesson-formula"></section>' +
        '<section class="card learn-card" id="lesson-indicator"></section>' +
        '<section class="card learn-card" id="lesson-neutralization"></section>' +
        '<section class="card learn-card" id="lesson-acid-oxide"></section>' +
        '<section class="card learn-card" id="lesson-displacement"></section>' +
        '<section class="card learn-card" id="lesson-metal"></section>' +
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

  /* ==================== 第 05 课：复分解反应离子配对沙盒 ==================== */
  function renderLessonDisplacement() {
    var box = root.querySelector('#lesson-displacement');
    var pair = DISP_PAIRS[stDisp.idx];

    var effectSvg = '';
    if (stDisp.mixed) {
      if (pair.effect === 'bubbles') {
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
          '<text x="130" y="151" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">白色沉淀 AgCl↓（不溶于酸）</text>';
      } else {
        effectSvg =
          '<text x="130" y="114" text-anchor="middle" font-size="12.5" font-weight="800" fill="#64748b">四种离子依然各自游离 · 无变化</text>';
      }
    } else {
      effectSvg = '<text x="130" y="114" text-anchor="middle" font-size="13" font-weight="800" fill="#334155">先预测：混合后能不能反应？</text>';
    }

    box.innerHTML =
      '<div class="learn-card-head">' +
        '<span class="lesson-badge">05 · 从现象反推条件</span>' +
        '<h2>复分解反应判断沙盒：不是所有化合物“交换成分”都能反应！</h2>' +
        '<p class="muted">复分解反应（AB + CD → AD + CB，双交换、价不变）必须满足硬门槛：<strong>生成物中有沉淀、气体或水</strong>（且碱+盐、盐+盐反应要求反应物都可溶）。先预测下面 5 组，再点击混合检验！</p>' +
      '</div>' +

      '<div class="learn-split">' +
        '<div>' +
          '<div class="ctrl-group-label">① 选择一组反应物（含 1 组不反应反例）</div>' +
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

  /* ==================== 第 07 课：写反应四步法 & 互动酸碱盐溶解性速查表 ==================== */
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
        '<span class="lesson-badge">07 · 把散点串成知识网</span>' +
        '<h2>陌生反应四步推理法 &amp; 互动酸碱盐溶解性速查表</h2>' +
        '<p class="muted">遇到上海中考框图推断、物质鉴别与除杂题时，按“四步思维法”走一遍，再点选下方溶解性表任意交叉格核对沉淀与特征颜色。</p>' +
      '</div>' +

      /* 写反应四步通用思维链 */
      '<div class="four-step-strip">' +
        '<div class="fstep-item"><span>① 认类别</span><p>先分清反应物是单质、氧化物、酸、碱还是盐（警惕纯碱 Na₂CO₃ 是盐！）</p></div>' +
        '<div class="fstep-item"><span>② 找通性</span><p>酸五条、碱四条、盐四条；酸性氧化物+碱归在碱的通性</p></div>' +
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
      lessonFooterHtml(LESSONS[6]);

    box.querySelectorAll('[data-sr]').forEach(function (td) {
      td.addEventListener('click', function () {
        stSolCell.r = +td.dataset.sr;
        stSolCell.c = +td.dataset.sc;
        renderLessonSummary();
      });
    });
    bindLessonFooter(box, LESSONS[6]);
  }

  /* ==================== 初次渲染与事件绑定 ==================== */
  renderNav();
  renderLessonFormula();
  renderLessonIndicator();
  renderLessonNeutralization();
  renderLessonAcidOxide();
  renderLessonDisplacement();
  renderLessonMetal();
  renderLessonSummary();

  root.querySelector('#btn-hero-start').addEventListener('click', function () {
    scrollToLesson('formula');
  });

  if (targetLesson && LESSONS.some(function (l) { return l.id === targetLesson; })) {
    setTimeout(function () { scrollToLesson(targetLesson); }, 40);
  }
};
