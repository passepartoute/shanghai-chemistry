/* =========================================================================
   3D 互动实验 #02：二氧化碳的性质探究（八全 专题3·课题2）
   三大 3D 探究工位：
   ① 沿烧杯壁倾倒 CO₂ 熄灭高低阶梯蜡烛（验证密度比空气大 + 不燃烧也不支持燃烧）
   ② 四朵紫色石蕊干燥纸花严密对照 + 酒精灯烘干复紫（铁证使石蕊变红的是 H₂CO₃ 而非 CO₂！）
   ③ 向澄清石灰水通入 CO₂ 生成白色 CaCO₃ 沉淀（检验 CO₂ 的特征反应）
   ========================================================================= */
CHEM.registerExperiment('co2-props', {
  questions: [
    {
      q: '在「① 阶梯蜡烛实验」中，沿烧杯内壁缓慢倾倒二氧化碳，为什么是下层低蜡烛先熄灭、上层高蜡烛后熄灭？这一现象同时证明了 CO₂ 的哪两条性质？',
      a: '① 物理性质：二氧化碳的密度比空气大（先沉到烧杯底部向上漫延）；② 化学性质：二氧化碳不能燃烧，也不支持燃烧！因此广泛用于灭火。'
    },
    {
      q: '切到「② 四朵紫石蕊纸花对照」：为什么不能直接把 CO₂ 通入紫色石蕊试液变红就下结论说“CO₂ 使石蕊变红”？四朵花各自排除了什么干扰？',
      a: '石蕊试液里既有水又有 CO₂！花①（喷稀醋酸变红）作酸性显色参照；花②（只喷水不变色）排除水使石蕊变红；花③（干燥花放干燥 CO₂ 中不变色）排除 CO₂ 本身使石蕊变红；花④（喷水后放 CO₂ 变红）锁定是 CO₂ 与水反应生成的新物质碳酸（H₂CO₃）使石蕊变红！'
    },
    {
      q: '把第④朵已经变红的石蕊纸花放到酒精灯上方小心烘干，纸花会变成什么颜色？很多同学写成“变成无色”，错在哪里？',
      a: '纸花由红色恢复为【紫色】！因为碳酸不稳定受热分解（H₂CO₃ ==(△)== H₂O + CO₂↑），酸性消失恢复中性，而石蕊的中性本色是紫色（酚酞才是无色）！'
    },
    {
      q: '切到「③ 澄清石灰水反应」：向澄清石灰水中通入 CO₂ 会看到什么现象？为什么实验室检验 CO₂ 必须用澄清石灰水而不能只看燃着木条熄灭？',
      a: '澄清石灰水变白色浑浊（CO₂ + Ca(OH)₂ == CaCO₃↓ + H₂O）。因为氮气（N₂）、稀有气体等也能使燃着的木条熄灭，只有使澄清石灰水变浑浊才是检验 CO₂ 的特征反应！'
    }
  ],

  pitfalls: [
    { wrong: '二氧化碳呈酸性，能直接使紫色石蕊试液变红。', why: '错！干燥的 CO₂ 不能使干燥石蕊变红；是 CO₂ 与水反应生成的碳酸（H₂CO₃）显酸性使紫色石蕊变红。' },
    { wrong: '通入 CO₂ 变红的石蕊试液加热煮沸后，溶液变成无色。', why: '错！碳酸受热分解后溶液恢复中性，石蕊在中性溶液中是本色“紫色”，酚酞才是无色！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      scene: 'candles', // 'candles' | 'flowers' | 'lime'
      // 工位① 阶梯蜡烛
      pouring: false,
      co2Level: 0,      // 0..1
      fastPourErr: false,
      lowLit: true,
      highLit: true,
      // 工位② 四朵石蕊花
      testedFlowers: [false, false, false, false],
      heatedFourth: false,
      // 工位③ 石灰水
      bubblingLime: false,
      turbidity: 0      // 0..1
    };

    var records = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 7.5, 0), distance: 46, theta: 0.14, phi: 1.20, minDist: 24, maxDist: 86
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-sc="candles">① 倾倒灭阶梯蜡烛</button>' +
        '<button data-sc="flowers">② 四朵紫石蕊花对照</button>' +
        '<button data-sc="lime">③ 澄清石灰水特征检验</button>' +
      '</div>';

    /* ==================== 工位 ①：高低阶梯蜡烛 + 倾倒 CO₂ 集气瓶 ==================== */
    var gCandles = new T.Group();
    scene.add(gCandles);

    var bigBeaker = ck.makeBeaker(5.4, 11.5);
    bigBeaker.setLiquid(0);
    bigBeaker.group.position.set(-2.2, 0.05, 0);
    gCandles.add(bigBeaker.group);

    // 阶梯金属支架
    var stepLow = tk.box(3.2, 0.3, 2.6, 0x64748b, { metalness: 0.7 });
    stepLow.position.set(-3.8, 1.2, 0);
    gCandles.add(stepLow);
    var stepHigh = tk.box(3.2, 0.3, 2.6, 0x64748b, { metalness: 0.7 });
    stepHigh.position.set(-0.6, 4.4, 0);
    gCandles.add(stepHigh);
    var stepWall = tk.box(0.3, 3.3, 2.6, 0x64748b, { metalness: 0.7 });
    stepWall.position.set(-2.2, 2.8, 0);
    gCandles.add(stepWall);

    function makeCandle(x, baseY, h) {
      var cg = new T.Group();
      cg.position.set(x, baseY, 0);
      var wax = tk.cyl(0.62, 0.65, h, 0xfef2f2, { roughness: 0.6 }, 18);
      wax.position.y = h / 2;
      cg.add(wax);
      var wick = tk.cyl(0.07, 0.07, 0.45, 0x1e293b, {}, 8);
      wick.position.y = h + 0.22;
      cg.add(wick);
      var flGeo = new T.SphereGeometry(0.42, 12, 12);
      flGeo.scale(0.68, 1.85, 0.68);
      var flame = new T.Mesh(flGeo, new T.MeshBasicMaterial({ color: 0xff9800 }));
      flame.position.y = h + 0.85;
      cg.add(flame);
      var pt = new T.PointLight(0xffaa33, 0.85, 16);
      pt.position.y = h + 0.9;
      cg.add(pt);
      gCandles.add(cg);
      return { group: cg, flame: flame, light: pt, topY: baseY + h + 0.85 };
    }

    var lowCandle = makeCandle(-3.8, 1.35, 2.2);   // 火焰约 y = 4.4
    var highCandle = makeCandle(-0.6, 4.55, 2.6);  // 火焰约 y = 8.0

    // 烧杯内沉降上升的 CO₂ 气体半透明可视化层
    var co2LayerMat = new T.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.22, depthWrite: false });
    var co2Layer = new T.Mesh(new T.CylinderGeometry(5.15, 5.15, 1, 32), co2LayerMat);
    co2Layer.visible = false;
    gCandles.add(co2Layer);

    // 倾倒 CO₂ 的集气瓶
    var pourPivot = new T.Group();
    pourPivot.position.set(5.4, 13.0, 0);
    var jarWall = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 7.6, 26, 1, true), ck.glassMaterial(0.32));
    pourPivot.add(jarWall);
    var jarBot = tk.cyl(2.2, 2.2, 0.28, 0xcbd5e1, { transparent: true, opacity: 0.55 }, 26);
    jarBot.position.y = -3.8;
    pourPivot.add(jarBot);
    var jarGas = new T.Mesh(new T.CylinderGeometry(2.05, 2.05, 7.1, 22), new T.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.20 }));
    pourPivot.add(jarGas);
    gCandles.add(pourPivot);

    /* ==================== 工位 ②：四朵紫色石蕊干燥纸花 + 烘干酒精灯 ==================== */
    var gFlowers = new T.Group();
    gFlowers.visible = false;
    scene.add(gFlowers);

    var flowerObjs = [];
    var flowerXs = [-13.5, -5.5, 2.5, 10.5];
    var flowerTitles = ['① 喷稀醋酸', '② 只喷蒸馏水', '③ 干燥花+干燥CO₂', '④ 喷水后+CO₂'];

    flowerXs.forEach(function (fx, idx) {
      var fg = new T.Group();
      fg.position.set(fx, 0, 0);
      fg.add(tk.makePlinth(5.6, 0.8, 5.6, idx === 3 ? 0xe11d48 : 0x6366f1));

      // 若是 ③ 或 ④，外罩透明 CO₂ 集气瓶
      if (idx >= 2) {
        var jw = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 9.2, 26, 1, true), ck.glassMaterial(0.24));
        jw.position.y = 5.4;
        fg.add(jw);
        var lid = tk.box(5.0, 0.2, 5.0, 0xe2e8f0, { transparent: true, opacity: 0.45 });
        lid.position.y = 10.1;
        fg.add(lid);
      }

      var stem = tk.cyl(0.12, 0.14, 5.2, 0x16a34a, {}, 10);
      stem.position.y = 3.4;
      fg.add(stem);

      var petalMat = new T.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.45 });
      var head = new T.Group();
      head.position.y = 6.3;
      for (var p = 0; p < 5; p++) {
        var ang = (p / 5) * Math.PI * 2;
        var pet = new T.Mesh(new T.SphereGeometry(0.72, 14, 12), petalMat);
        pet.scale.set(1, 0.45, 0.75);
        pet.position.set(Math.cos(ang) * 0.75, 0, Math.sin(ang) * 0.75);
        pet.rotation.y = -ang;
        head.add(pet);
      }
      var core = tk.cyl(0.38, 0.38, 0.35, 0xfacc15, {}, 14);
      head.add(core);
      fg.add(head);
      gFlowers.add(fg);
      flowerObjs.push({ group: fg, mat: petalMat, head: head, title: flowerTitles[idx], x: fx });
    });

    var dryLamp = ck.makeAlcoholLamp();
    dryLamp.setLit(false);
    dryLamp.group.position.set(16.8, 0, 1.5);
    gFlowers.add(dryLamp.group);

    /* ==================== 工位 ③：CO₂ 通入澄清石灰水 ==================== */
    var gLime = new T.Group();
    gLime.visible = false;
    scene.add(gLime);

    var limeFlask = ck.makeConicalFlask(3.8, 1.2, 7.6, 2.8);
    limeFlask.setLiquid(0.42, 0xbae6fd, 0.42);
    limeFlask.group.position.set(-7.5, 0.05, 0);
    gLime.add(limeFlask.group);

    var marbleSolid = tk.cyl(2.2, 2.6, 1.1, 0xe2e8f0, { roughness: 0.85 }, 16);
    marbleSolid.position.set(-7.5, 0.7, 0);
    gLime.add(marbleSolid);

    var limeStopper = tk.cyl(1.3, 1.15, 1.2, 0x334155, {}, 18);
    limeStopper.position.set(-7.5, 10.7, 0);
    gLime.add(limeStopper);

    var limeBeaker = ck.makeBeaker(3.8, 8.8);
    limeBeaker.setLiquid(5.2, 0xe0f2fe, 0.28);
    limeBeaker.group.position.set(6.8, 0.05, 0);
    gLime.add(limeBeaker.group);

    var limePipe = ck.makeTube([
      [-7.5, 11.2, 0], [-7.5, 14.0, 0], [-0.5, 14.2, 0], [5.8, 13.5, 0], [6.2, 1.6, 0]
    ], 0.22, 0xe2e8f0, 0.65);
    gLime.add(limePipe.mesh);

    var limeBubbles = [];
    var bGeo = new T.SphereGeometry(0.22, 10, 10);
    var bMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (var bi = 0; bi < 10; bi++) {
      var bm = new T.Mesh(bGeo, bMat);
      bm.userData = { ph: bi / 10, ox: (Math.random() - 0.5) * 0.6, oz: (Math.random() - 0.5) * 0.6 };
      bm.visible = false;
      gLime.add(bm);
      limeBubbles.push(bm);
    }

    /* ---------- 3D 悬浮标签 ---------- */
    var labMain = stage.addLabel('高低阶梯蜡烛烧杯', function () {
      return S.scene === 'candles' ? new T.Vector3(-2.2, 12.6, 0)
        : S.scene === 'flowers' ? new T.Vector3(-3.0, 11.6, 0)
        : new T.Vector3(6.8, 10.2, 0);
    }, 'teal');
    var labSub = stage.addLabel('盛满无色 CO₂ 集气瓶', function () {
      return S.scene === 'candles' ? new T.Vector3(5.8, 17.5, 0)
        : S.scene === 'flowers' ? new T.Vector3(10.5, 11.5, 0)
        : new T.Vector3(-7.5, 12.6, 0);
    }, 'orange');

    /* ---------- 右上角 2D 对照矩阵放大窗 ---------- */
    var insetCanvas = ctx.useInset('对照证据链矩阵', 'CO₂ 性质');
    var ictx = insetCanvas.getContext('2d');

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      if (S.scene === 'candles') {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('烧杯内 CO₂ 气体层上升与熄灭顺序', 14, 20);

        ictx.strokeStyle = '#64748b';
        ictx.lineWidth = 2;
        ictx.strokeRect(56, 36, 128, 112);

        var gh = Math.round(S.co2Level * 106);
        ictx.fillStyle = 'rgba(14, 165, 233, 0.24)';
        ictx.fillRect(58, 146 - gh, 124, gh);

        // 低蜡烛 & 高蜡烛示意
        ictx.fillStyle = '#fca5a5';
        ictx.fillRect(82, 110, 14, 36);
        ictx.fillRect(142, 76, 14, 70);
        if (S.lowLit) { ictx.fillStyle = '#f97316'; ictx.beginPath(); ictx.arc(89, 103, 5, 0, Math.PI * 2); ictx.fill(); }
        if (S.highLit) { ictx.fillStyle = '#f97316'; ictx.beginPath(); ictx.arc(149, 69, 5, 0, Math.PI * 2); ictx.fill(); }

        ictx.fillStyle = '#0d9488';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText(!S.lowLit && !S.highLit ? (S.fastPourErr ? '✗ 猛倒失误：高处先灭' : '✓ 下层先灭 → 上层后灭') : 'CO₂ 密度 > 空气（约 1.98 g/L）', 24, 168);
      } else if (S.scene === 'flowers') {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('四朵石蕊干花严密控制变量表', 16, 19);
        var rows = [
          ['① 喷稀醋酸', S.testedFlowers[0] ? '变红 (酸参照)' : '待测', S.testedFlowers[0] ? '#e11d48' : '#64748b'],
          ['② 只喷水', S.testedFlowers[1] ? '仍紫 (水不变红)' : '待测', '#7c3aed'],
          ['③ 干燥CO₂', S.testedFlowers[2] ? '仍紫 (CO₂不变红)' : '待测', '#7c3aed'],
          ['④ 水+CO₂', !S.testedFlowers[3] ? '待测' : (S.heatedFourth ? '烘干复紫(H₂CO₃分解)' : '★ 变红(生成H₂CO₃)'), S.heatedFourth ? '#7c3aed' : '#e11d48']
        ];
        rows.forEach(function (r, ri) {
          var y = 44 + ri * 31;
          ictx.fillStyle = '#f8fafc';
          ictx.fillRect(12, y - 14, w - 24, 25);
          ictx.fillStyle = '#334155';
          ictx.font = 'bold 10.5px sans-serif';
          ictx.fillText(r[0], 18, y + 2);
          ictx.fillStyle = r[2];
          ictx.fillText(r[1], 96, y + 2);
        });
      } else {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('石灰水透光率随通入 CO₂ 变化', 18, 20);
        ictx.strokeStyle = '#cbd5e1';
        ictx.strokeRect(32, 34, 184, 106);
        ictx.strokeStyle = '#0d9488';
        ictx.lineWidth = 2.4;
        ictx.beginPath();
        var steps = Math.max(1, Math.round(S.turbidity * 40));
        for (var k = 0; k <= steps; k++) {
          var f = k / 40;
          var px = 34 + f * 180;
          var py = 44 + Math.min(1, f * 1.15) * 84;
          if (k === 0) ictx.moveTo(px, py); else ictx.lineTo(px, py);
        }
        ictx.stroke();
        ictx.fillStyle = '#334155';
        ictx.font = 'bold 10.5px sans-serif';
        ictx.fillText('浑浊度：' + (S.turbidity * 100).toFixed(0) + '%（生成白色 CaCO₃↓）', 24, 162);
      }
    }

    function syncTriadAndQuests() {
      if (S.scene === 'candles' && !S.lowLit && !S.highLit && !S.fastPourErr) ctx.completeQuest('co2-candle');
      var allFour = S.testedFlowers[0] && S.testedFlowers[1] && S.testedFlowers[2] && S.testedFlowers[3];
      if (allFour && S.heatedFourth) ctx.completeQuest('co2-flower');
      if (S.turbidity >= 0.75) ctx.completeQuest('co2-lime');

      if (S.scene === 'candles') {
        ctx.setTriad({
          macro: !S.pouring && S.co2Level === 0
            ? '烧杯内高低两支蜡烛正常燃烧；准备将盛满无色 CO₂ 的集气瓶沿烧杯内壁缓慢倾倒。'
            : (S.fastPourErr
              ? '⚠️ 失误模拟：未沿内壁缓倒而是直接冲淋高处蜡烛，导致上层蜡烛先熄灭，无法严密证明密度关系！'
              : '无色 CO₂ 像水流一样沉入烧杯底部并逐层抬升：下层低蜡烛先熄灭，随后上层高蜡烛熄灭！'),
          micro: 'CO₂ 相对分子质量 Mr = 44 > 空气平均 29，同温同压下单位体积内分子总质量更大，故向下沉降隔绝蜡烛周围的 O₂ 分子。',
          symbol: '结论：ρ(CO₂) > ρ(空气)（物理性质）；CO₂ 不燃烧也不支持燃烧（化学性质）。'
        });
      } else if (S.scene === 'flowers') {
        ctx.setTriad({
          macro: !allFour
            ? '四朵干燥紫色石蕊纸花并排对照：①喷醋酸变红，②只喷水仍紫，③放干燥 CO₂ 中仍紫，④喷水后放 CO₂ 中变红！'
            : (S.heatedFourth
              ? '将变红的第④朵纸花移至酒精灯上方小心烘干：红色逐渐褪去，恢复为石蕊本色【紫色】（绝不是无色！）。'
              : '四朵纸花对照完成！只有同时接触 H₂O 和 CO₂ 的第④朵纸花变红，试试点击“酒精灯微热烘干第④朵花”！'),
          micro: 'H₂O 分子本身和 CO₂ 分子本身都不能解离出 H⁺；二者反应生成的 H₂CO₃ 解离出 H⁺ 使石蕊变红，受热时 H₂CO₃ 重新分解为 H₂O 与 CO₂ 逸出。',
          symbol: '化合：CO₂ + H₂O == H₂CO₃ ｜ 受热分解：H₂CO₃ ==(△)== H₂O + CO₂↑'
        });
      } else {
        ctx.setTriad({
          macro: S.turbidity > 0.5
            ? '无色 CO₂ 气泡通入无色澄清石灰水中，溶液迅速变成乳白色浑浊（生成白色 CaCO₃ 沉淀）。'
            : '点击「通入 CO₂ 气体」，观察澄清石灰水颜色与浑浊度变化。',
          micro: 'CO₂ 与溶液中的 Ca²⁺、OH⁻ 发生非金属氧化物与碱的反应，生成的 CaCO₃ 难溶于水，以微细白色固体晶粒悬浮形成浑浊。',
          symbol: 'CO₂ + Ca(OH)₂ == CaCO₃↓ + H₂O（归属碱的通性，实验室检验 CO₂ 的唯一标准特征反应！）'
        });
      }
    }

    function updateFlowerColors() {
      flowerObjs.forEach(function (fo, idx) {
        if (!S.testedFlowers[idx]) {
          fo.mat.color.setHex(0x7c3aed); // 初始紫
        } else if (idx === 0) {
          fo.mat.color.setHex(0xe11d48); // 醋酸红
        } else if (idx === 1 || idx === 2) {
          fo.mat.color.setHex(0x7c3aed); // 仍紫
        } else {
          fo.mat.color.setHex(S.heatedFourth ? 0x7c3aed : 0xe11d48); // 变红 / 烘干复紫
        }
      });
      dryLamp.setLit(S.heatedFourth);
      flowerObjs[3].head.position.x = S.heatedFourth ? 5.2 : 0;
    }

    function addRecord(item, phenom, concl) {
      records.unshift({ item: item, phenom: phenom, concl: concl });
      ctx.setDataCount(records.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>探究项目</th><th>实验现象</th><th>核心结论</th></tr></thead><tbody>' +
        records.map(function (r) {
          return '<tr><td>' + r.item + '</td><td>' + r.phenom + '</td><td>' + r.concl + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      if (S.scene === 'candles') {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>① 倾倒 CO₂ 熄灭高低阶梯蜡烛</h5>' +
            '<p class="muted" style="font-size:12px;margin:0 0 8px;">先在心里预测哪支蜡烛先灭，再点击倾倒按钮观察无形气体层的爬升顺序。</p>' +
            '<button class="btn ' + (S.pouring ? '' : 'primary') + ' block" id="c2-pour">' + (S.co2Level >= 0.95 ? '↺ 重新点燃蜡烛再试一次' : '🫗 沿烧杯内壁缓慢倾倒 CO₂') + '</button>' +
            '<label class="toggle" style="margin-top:8px;"><span>模拟错误操作：不沿内壁、对着高处猛倒</span><input type="checkbox" id="c2-err" ' + (S.fastPourErr ? 'checked' : '') + '></label>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>实时现象判定</h5>' +
            '<div class="check ' + (!S.lowLit && !S.highLit ? (S.fastPourErr ? 'bad' : 'ok') : 'info') + '">' +
              (!S.lowLit && !S.highLit
                ? (S.fastPourErr ? '✗ 猛倒冲灭了上层蜡烛，必须沿内壁缓慢倾倒！' : '✓ 下层低蜡烛先灭 → 上层高蜡烛后灭（密度大 + 不助燃）')
                : (S.pouring ? '正在倾倒 CO₂，留意高低火焰熄灭先后…' : '等待倾倒 CO₂…')) +
            '</div>' +
          '</div>';

        ctx.sideLabEl.querySelector('#c2-pour').addEventListener('click', function () {
          if (S.co2Level >= 0.95) {
            S.pouring = false; S.co2Level = 0; S.lowLit = true; S.highLit = true;
          } else {
            S.pouring = true;
          }
          syncTriadAndQuests();
          renderControls();
        });
        ctx.sideLabEl.querySelector('#c2-err').addEventListener('change', function (e) {
          S.fastPourErr = e.target.checked;
          S.pouring = false; S.co2Level = 0; S.lowLit = true; S.highLit = true;
          syncTriadAndQuests();
          renderControls();
        });
      } else if (S.scene === 'flowers') {
        var allDone = S.testedFlowers.every(Boolean);
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>② 四朵紫色石蕊干花逐一对照</h5>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
              flowerTitles.map(function (t, i) {
                return '<button class="btn small ' + (S.testedFlowers[i] ? 'teal' : '') + '" data-fl="' + i + '">' + (S.testedFlowers[i] ? '✓ ' : '') + t + '</button>';
              }).join('') +
            '</div>' +
            '<button class="btn small primary block" style="margin-top:8px;" id="c2-all-fl">⚡ 一键完成四花平行对照</button>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>碳酸不稳定性验证（必考颜色坑！）</h5>' +
            '<button class="btn small ' + (S.heatedFourth ? 'teal' : '') + ' block" id="c2-heat"' + (!S.testedFlowers[3] ? ' disabled' : '') + '>' +
              (S.heatedFourth ? '✓ 已烘干：红花恢复【紫色】（非无色！）' : '🔥 酒精灯小心烘干第④朵变红纸花') +
            '</button>' +
          '</div>';

        ctx.sideLabEl.querySelectorAll('[data-fl]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = +b.dataset.fl;
            S.testedFlowers[idx] = true;
            if (idx === 3) S.heatedFourth = false;
            updateFlowerColors();
            syncTriadAndQuests();
            drawInset();
            renderControls();
          });
        });
        ctx.sideLabEl.querySelector('#c2-all-fl').addEventListener('click', function () {
          S.testedFlowers = [true, true, true, true];
          S.heatedFourth = false;
          updateFlowerColors();
          addRecord('四朵紫石蕊花对照', '①红 ②紫 ③紫 ④红', 'H₂O + CO₂ 生成的 H₂CO₃ 使石蕊变红');
          syncTriadAndQuests();
          drawInset();
          renderControls();
        });
        ctx.sideLabEl.querySelector('#c2-heat').addEventListener('click', function () {
          S.heatedFourth = !S.heatedFourth;
          updateFlowerColors();
          if (S.heatedFourth) addRecord('烘干第④朵红花', '由红色变回紫色', 'H₂CO₃ 受热分解，石蕊中性本色为紫色');
          syncTriadAndQuests();
          drawInset();
          renderControls();
        });
      } else {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>③ CO₂ 通入澄清石灰水特征反应</h5>' +
            '<button class="btn ' + (S.bubblingLime ? '' : 'teal') + ' block" id="c2-lime-btn">' +
              (S.turbidity >= 0.95 ? '↺ 更换新澄清石灰水重做' : (S.bubblingLime ? '⏸ 暂停通气' : '🫧 向澄清石灰水通入 CO₂')) +
            '</button>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>现象与方程式</h5>' +
            '<div class="check ' + (S.turbidity > 0.5 ? 'ok' : 'info') + '">' +
              (S.turbidity > 0.5 ? '✓ 澄清石灰水变白色浑浊（生成 CaCO₃↓ 白色沉淀）' : '点击通气观察无色石灰水变浑浊过程') +
            '</div>' +
          '</div>';

        ctx.sideLabEl.querySelector('#c2-lime-btn').addEventListener('click', function () {
          if (S.turbidity >= 0.95) {
            S.turbidity = 0; S.bubblingLime = false;
          } else {
            S.bubblingLime = !S.bubblingLime;
          }
          syncTriadAndQuests();
          renderControls();
        });
      }
    }

    function switchScene(sc) {
      S.scene = sc;
      gCandles.visible = sc === 'candles';
      gFlowers.visible = sc === 'flowers';
      gLime.visible = sc === 'lime';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.sc === sc); });
      if (sc === 'candles') {
        stage.setView({ target: new T.Vector3(0, 7.5, 0), dist: 45, theta: 0.14, phi: 1.20 }, true);
        labMain.set('高低阶梯蜡烛烧杯'); labSub.set('无色 CO₂ 集气瓶');
      } else if (sc === 'flowers') {
        stage.setView({ target: new T.Vector3(0, 5.8, 0), dist: 56, theta: 0.04, phi: 1.18 }, true);
        labMain.set('①醋酸  ②纯水  ③干CO₂'); labSub.set('④喷水+CO₂（可移至酒精灯烘干）');
      } else {
        stage.setView({ target: new T.Vector3(0, 6.8, 0), dist: 44, theta: 0.12, phi: 1.20 }, true);
        labMain.set('澄清石灰水 Ca(OH)₂'); labSub.set('CO₂ 发生器');
      }
      drawInset();
      syncTriadAndQuests();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchScene(b.dataset.sc); });
    });

    ctx.initQuests([
      { id: 'co2-candle', short: '阶梯蜡烛下先灭', label: '工位① 沿烧杯壁缓倒 CO₂，观察下层蜡烛先熄灭、上层后熄灭' },
      { id: 'co2-flower', short: '四花对照+烘干复紫', label: '工位② 完成四朵紫色石蕊纸花对照并烘干第④朵观察由红变紫' },
      { id: 'co2-lime',   short: '石灰水变白浑浊', label: '工位③ 向澄清石灰水通入 CO₂ 观察生成白色 CaCO₃ 浑浊' }
    ]);

    stage.onFrame(function (dt, nowSec) {
      dryLamp.tick(nowSec);

      // 蜡烛火焰闪烁与倾倒熄灭仿真
      [lowCandle, highCandle].forEach(function (cd, ci) {
        var isLit = ci === 0 ? S.lowLit : S.highLit;
        cd.flame.visible = isLit;
        cd.light.intensity = isLit ? 0.85 : 0;
        if (isLit) {
          var s = 1 + Math.sin(nowSec * 16 + ci * 2) * 0.08;
          cd.flame.scale.set(0.68, 1.85 * s, 0.68);
        }
      });

      var targetRot = S.pouring ? 1.18 : 0.18;
      pourPivot.rotation.z += (targetRot - pourPivot.rotation.z) * Math.min(1, dt * 4);

      if (S.pouring && S.co2Level < 1) {
        var prevLv = S.co2Level;
        S.co2Level = Math.min(1, S.co2Level + dt * 0.28);
        if (S.fastPourErr) {
          if (S.co2Level > 0.32 && S.highLit) { S.highLit = false; renderControls(); }
          if (S.co2Level > 0.78 && S.lowLit)  { S.lowLit = false; S.pouring = false; syncTriadAndQuests(); renderControls(); }
        } else {
          if (S.co2Level > 0.40 && S.lowLit)  { S.lowLit = false; renderControls(); }
          if (S.co2Level > 0.82 && S.highLit) {
            S.highLit = false; S.pouring = false;
            addRecord('倾倒 CO₂ 灭阶梯蜡烛', '下层蜡烛先灭，上层后灭', '密度比空气大 + 不燃烧不支持燃烧');
            syncTriadAndQuests();
            renderControls();
          }
        }
        if (Math.floor(prevLv * 25) !== Math.floor(S.co2Level * 25)) drawInset();
      }

      co2Layer.visible = S.co2Level > 0.02;
      if (co2Layer.visible) {
        var lh = Math.max(0.2, S.co2Level * 10.2);
        co2Layer.scale.set(1, lh, 1);
        co2Layer.position.set(-2.2, 0.35 + lh / 2, 0);
      }
      jarGas.scale.y = Math.max(0.05, 1 - S.co2Level * 0.88);

      // 工位③ 石灰水冒泡变浑浊
      if (S.scene === 'lime' && S.bubblingLime && S.turbidity < 1) {
        var prevTb = S.turbidity;
        S.turbidity = Math.min(1, S.turbidity + dt * 0.38);
        limeBeaker.setLiquid(5.2, 0xf8fafc, 0.28 + S.turbidity * 0.56);
        if (S.turbidity >= 0.98) {
          S.bubblingLime = false;
          addRecord('CO₂ 通入澄清石灰水', '无色溶液变白色浑浊', '生成白色 CaCO₃↓ 特征检验');
          syncTriadAndQuests();
          renderControls();
        } else if (S.turbidity > 0.76 && prevTb <= 0.76) {
          syncTriadAndQuests();
        }
        drawInset();
      }
      limeBubbles.forEach(function (bm) {
        if (S.scene !== 'lime' || !S.bubblingLime) { bm.visible = false; return; }
        bm.visible = true;
        bm.userData.ph = (bm.userData.ph + dt * 1.3) % 1;
        bm.position.set(6.2 + bm.userData.ox, 1.5 + bm.userData.ph * 3.6, bm.userData.oz);
      });

      ctx.setReadouts([
        { label: '当前探究', value: S.scene === 'candles' ? '阶梯蜡烛' : S.scene === 'flowers' ? '四花石蕊对照' : '石灰水检验' },
        { label: '蜡烛状态', value: (S.lowLit ? '低亮' : '低灭') + ' / ' + (S.highLit ? '高亮' : '高灭') },
        { label: '四花对照', value: S.testedFlowers.filter(Boolean).length + ' / 4 朵' },
        { label: '石灰水浑浊度', value: (S.turbidity * 100).toFixed(0) + '%' }
      ]);
    });

    ctx.setHint('左上角切换 CO₂ 三大经典性质实验：先倾倒灭阶梯蜡烛，再做四朵紫色石蕊纸花对照与烘干复紫，最后通入澄清石灰水变浑浊');
    addRecord('实验台就绪', '三工位试剂准备完毕', '开始探究 CO₂ 物理与化学性质');
    drawInset();
    syncTriadAndQuests();
    renderControls();

    return {
      reset: function () {
        S.pouring = false; S.co2Level = 0; S.fastPourErr = false; S.lowLit = true; S.highLit = true;
        S.testedFlowers = [false, false, false, false]; S.heatedFourth = false;
        S.bubblingLime = false; S.turbidity = 0;
        limeBeaker.setLiquid(5.2, 0xe0f2fe, 0.28);
        updateFlowerColors();
        switchScene('candles');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
