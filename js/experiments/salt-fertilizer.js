/* =========================================================================
   3D 互动实验 #10：碳酸盐性质与化肥鉴别（九全 专题8·课题2–3）
   两大 3D 探究工位：
   ① 碳酸钠（纯碱 Na₂CO₃）三试管复分解反应台：+稀盐酸产气验石灰水、+Ca(OH)₂ 出白沉、+BaCl₂ 出白沉
   ② 氮·磷·钾化肥外观水溶初筛 & 陶瓷研钵混合熟石灰研磨检验铵态氮肥（NH₄⁺ + 湿润红色石蕊试纸变蓝！）
   ========================================================================= */
CHEM.registerExperiment('salt-fertilizer', {
  questions: [
    {
      q: '在「① 碳酸钠三试管反应」中，试管 A 滴加稀盐酸产生大量无色气泡：为什么不能仅凭“加稀盐酸冒泡”就断定固体一定是碳酸盐（含 CO₃²⁻）？',
      a: '两大反例：① 排在氢前的活泼金属（如 Zn、Fe、Mg）加稀盐酸也会产生无色 H₂ 气泡！因此必须将气体通入【澄清石灰水变浑浊】证明是 CO₂；② 即使证明是 CO₂，原物质也可能是碳酸氢盐（含 HCO₃⁻，如小苏打 NaHCO₃）！'
    },
    {
      q: '试管 B（Na₂CO₃ + 澄清石灰水）与试管 C（Na₂CO₃ + BaCl₂ 溶液）都产生了白色沉淀，它们分别生成了什么沉淀？满足复分解反应的什么条件？',
      a: '试管 B 生成白色 CaCO₃↓（工业制烧碱原理：Na₂CO₃ + Ca(OH)₂ == CaCO₃↓ + 2NaOH）；试管 C 生成白色 BaCO₃↓（Na₂CO₃ + BaCl₂ == BaCO₃↓ + 2NaCl）。二者反应物均可溶，且生成物中有难溶沉淀！'
    },
    {
      q: '切到「② 化肥鉴别与研钵研磨」：摆出氯化铵（氮肥）、硫酸钾（钾肥）、磷矿粉（磷肥）三种化肥，第一步不用任何化学试剂就能直接认出谁？',
      a: '一眼认出【磷矿粉（磷肥）】！因为常见氮肥和钾肥都是【白色晶体且易溶于水】，唯独磷肥多为【灰白色粉末且难溶于水】（一看颜色、二加水溶即可率先筛出磷肥）！'
    },
    {
      q: '把氯化铵（NH₄Cl）与熟石灰［Ca(OH)₂］放入研钵混合研磨，研钵口必须放一张什么样的石蕊试纸？如果开启「误用干燥试纸」开关会发生什么？',
      a: '必须使用【湿润的红色石蕊试纸】，观察试纸由红变蓝（并可扇闻到刺激性氨味）！若用干燥试纸，氨气（NH₃）分子无法与水结合生成氨水（NH₃·H₂O）解离出 OH⁻，试纸不会变蓝！这也解释了为什么铵态氮肥严禁与草木灰、熟石灰等碱性物质混施。'
    }
  ],

  pitfalls: [
    { wrong: '向某固体滴加稀盐酸产生大量无色气泡，证明该固体中一定含有碳酸根离子（CO₃²⁻）。', why: '错！活泼金属（如 Zn、Fe、Mg）或碳酸氢盐（HCO₃⁻）与稀盐酸反应也会产生无色气泡，必须检验气体能使澄清石灰水变浑浊，且仍可能是 HCO₃⁻！' },
    { wrong: '检验氨气（NH₃）时，把干燥的蓝色石蕊试纸放在试管口观察颜色变化。', why: '两处全错！氨气需先与水结合成氨水才显碱性，且碱性使红色石蕊变蓝——必须用“湿润的红色石蕊试纸”！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      station: 'carbonate', // 'carbonate' | 'fertilizer'
      // 工位① 三支 Na₂CO₃ 试管：0 = +HCl(通石灰水), 1 = +Ca(OH)₂, 2 = +BaCl₂
      tubesDone: [false, false, false],
      bubbleTimer: 0,
      // 工位② 化肥鉴别
      fertIdx: 0,           // 0 = NH₄Cl(铵态氮肥), 1 = K₂SO₄(钾肥), 2 = 磷矿粉(灰白磷肥)
      dryPaperErr: false,
      grinding: false,
      grindProg: 0
    };

    var FERTS = [
      { id: 'nh4cl', name: '① 氯化铵 (NH₄Cl)', cat: '铵态氮肥', colorHex: 0xffffff, appearance: '白色晶体 · 易溶于水', hasNh4: true,  eq: '2NH₄Cl + Ca(OH)₂ == CaCl₂ + 2H₂O + 2NH₃↑' },
      { id: 'k2so4', name: '② 硫酸钾 (K₂SO₄)', cat: '钾肥',     colorHex: 0xf8fafc, appearance: '白色晶体 · 易溶于水', hasNh4: false, eq: 'K₂SO₄ + Ca(OH)₂ → 无氨气放出（无刺激性气味）' },
      { id: 'phos',  name: '③ 磷矿粉［Ca₃(PO₄)₂］', cat: '磷肥', colorHex: 0x9ca3af, appearance: '灰白色粉末 · 难溶于水（第一步直接认出！）', hasNh4: false, eq: '外观灰白色且难溶于水，无需加熟石灰即可率先鉴别出磷肥！' }
    ];

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 6.8, 0), distance: 44, theta: 0.12, phi: 1.16, minDist: 22, maxDist: 84
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(48, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-st="carbonate">① 碳酸钠三试管复分解反应</button>' +
        '<button data-st="fertilizer">② 化肥四步鉴别 &amp; 研钵验铵根(NH₄⁺)</button>' +
      '</div>';

    /* ==================== 工位 ①：3D 试管架 + 三支 Na₂CO₃ 试管 + 石灰水小烧杯 ==================== */
    var gCarb = new T.Group();
    scene.add(gCarb);

    var rackBase = tk.makePlinth(17, 0.9, 6.5, 0x2563eb);
    rackBase.position.set(-2.5, 0, 0);
    gCarb.add(rackBase);
    var rackTop = tk.box(16.2, 0.45, 5.2, 0x334155, { roughness: 0.5 });
    rackTop.position.set(-2.5, 7.2, 0);
    gCarb.add(rackTop);
    [-9.8, 4.8].forEach(function (px) {
      var post = tk.cyl(0.3, 0.3, 6.4, 0x64748b, {}, 12);
      post.position.set(px, 4.0, 0);
      gCarb.add(post);
    });

    var tubeXs = [-7.5, -2.5, 2.5];
    var carbTubes = tubeXs.map(function (tx) {
      var tt = ck.makeTestTube(1.18, 10.6);
      tt.setLiquid(4.6, 0xe0f2fe, 0.38);
      tt.group.position.set(tx, 0.95, 0);
      gCarb.add(tt.group);
      return tt;
    });

    // 试管 A 导气管通往右侧澄清石灰水检验杯
    var limeCup = ck.makeBeaker(2.6, 6.6);
    limeCup.setLiquid(3.8, 0xe0f2fe, 0.28);
    limeCup.group.position.set(10.5, 0.05, 0);
    gCarb.add(limeCup.group);

    var stopperA = tk.cyl(1.22, 1.05, 0.9, 0x334155, {}, 18);
    stopperA.position.set(-7.5, 11.6, 0);
    stopperA.visible = false;
    gCarb.add(stopperA);

    var pipeA = ck.makeTube([[-7.5, 12.0, 0], [-7.5, 14.2, 0], [9.8, 14.0, 0], [10.0, 1.4, 0]], 0.18, 0xe2e8f0, 0.65);
    pipeA.mesh.visible = false;
    gCarb.add(pipeA.mesh);

    var cBubbles = [];
    var cbGeo = new T.SphereGeometry(0.18, 8, 8);
    var cbMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (var i = 0; i < 12; i++) {
      var bm = new T.Mesh(cbGeo, cbMat);
      bm.userData = { inLime: i >= 6, ph: (i * 0.19) % 1, rx: (Math.random() - 0.5) * 0.8 };
      bm.visible = false;
      gCarb.add(bm);
      cBubbles.push(bm);
    }

    /* ==================== 工位 ②：3D 陶瓷研钵与研杵 + 三盘化肥样品 + 湿润红色石蕊试纸 ==================== */
    var gFert = new T.Group();
    gFert.visible = false;
    scene.add(gFert);

    // 三只样品培养皿（展示白色易溶 vs 灰白色磷矿粉！）
    [-11.5, -11.5, -11.5].forEach(function (dx, idx) {
      var dz = (idx - 1) * 5.2;
      var dish = tk.cyl(2.0, 1.9, 0.5, 0xcbd5e1, { transparent: true, opacity: 0.5 }, 24);
      dish.position.set(dx, 0.3, dz);
      gFert.add(dish);
      var mound = new T.Mesh(new T.SphereGeometry(1.35, 16, 12), new T.MeshStandardMaterial({ color: FERTS[idx].colorHex, roughness: 0.88 }));
      mound.scale.set(1, 0.42, 1);
      mound.position.set(dx, 0.5, dz);
      gFert.add(mound);
    });

    // 中央厚壁白色陶瓷研钵（Mortar）+ 研杵（Pestle）
    var mortarG = new T.Group();
    mortarG.position.set(1.5, 0.05, 0);
    var mortarOuter = tk.cyl(4.6, 3.1, 4.4, 0xf8fafc, { roughness: 0.28 }, 32);
    mortarOuter.position.y = 2.2;
    mortarG.add(mortarOuter);
    var mortarCavity = tk.cyl(3.8, 2.4, 0.3, 0xe2e8f0, { roughness: 0.6 }, 28);
    mortarCavity.position.y = 4.3;
    mortarG.add(mortarCavity);

    var powderMixMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    var powderMix = new T.Mesh(new T.CylinderGeometry(2.6, 2.2, 0.45, 24), powderMixMat);
    powderMix.position.y = 4.35;
    mortarG.add(powderMix);

    var pestlePivot = new T.Group();
    pestlePivot.position.set(0, 4.3, 0);
    var pestleRod = tk.cyl(0.45, 0.78, 7.6, 0xf1f5f9, { roughness: 0.25 }, 18);
    pestleRod.rotation.z = -0.36;
    pestleRod.position.set(1.2, 3.1, 0);
    pestlePivot.add(pestleRod);
    mortarG.add(pestlePivot);
    gFert.add(mortarG);

    // 悬于研钵口上方的石蕊试纸夹与红色石蕊试纸（遇湿润 NH₃ 变蓝！）
    var paperMat = new T.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.8 });
    var litmusStrip = new T.Mesh(new T.BoxGeometry(1.1, 3.4, 0.08), paperMat);
    litmusStrip.position.set(0.3, 8.8, 0);
    litmusStrip.rotation.z = 0.15;
    gFert.add(litmusStrip);
    var tweezers = tk.box(3.8, 0.22, 0.3, 0x94a3b8, { metalness: 0.85 });
    tweezers.position.set(-1.6, 10.4, 0);
    gFert.add(tweezers);

    // 氨气微粒气雾
    var nh3Wisps = [];
    for (var wi = 0; wi < 8; wi++) {
      var wm = new T.Mesh(new T.SphereGeometry(0.38, 10, 10), new T.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0, depthWrite: false }));
      wm.userData = { ph: wi / 8, ox: (Math.random() - 0.5) * 1.6, oz: (Math.random() - 0.5) * 1.6 };
      gFert.add(wm);
      nh3Wisps.push(wm);
    }

    /* ---------- 3D 标签 ---------- */
    var lab1 = stage.addLabel('', function () {
      return S.station === 'carbonate' ? new T.Vector3(-2.5, 12.5, 0) : new T.Vector3(-11.5, 2.8, 0);
    }, 'teal');
    var lab2 = stage.addLabel('', function () {
      return S.station === 'carbonate' ? new T.Vector3(10.5, 8.0, 0) : new T.Vector3(1.5, 11.8, 0);
    }, 'pink');

    var insetCanvas = ctx.useInset('离子特征检验决策树', 'CO₃²⁻ & NH₄⁺');
    var ictx = insetCanvas.getContext('2d');

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      if (S.station === 'carbonate') {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('碳酸钠（纯碱）三路复分解总览', 14, 19);
        var items = [
          ['A: + 稀 HCl', S.tubesDone[0] ? '✓ 冒泡 + 石灰水白浑' : '待滴加', S.tubesDone[0] ? '#0d9488' : '#64748b'],
          ['B: + Ca(OH)₂', S.tubesDone[1] ? '✓ 白色 CaCO₃↓ 沉淀' : '待滴加', S.tubesDone[1] ? '#2563eb' : '#64748b'],
          ['C: + BaCl₂', S.tubesDone[2] ? '✓ 白色 BaCO₃↓ 沉淀' : '待滴加', S.tubesDone[2] ? '#2563eb' : '#64748b']
        ];
        items.forEach(function (it, idx) {
          var y = 48 + idx * 38;
          ictx.fillStyle = '#f8fafc';
          ictx.fillRect(12, y - 16, w - 24, 30);
          ictx.fillStyle = '#334155';
          ictx.font = 'bold 10.5px sans-serif';
          ictx.fillText(it[0], 18, y + 3);
          ictx.fillStyle = it[2];
          ictx.fillText(it[1], 102, y + 3);
        });
        ictx.fillStyle = '#dc2626';
        ictx.font = 'bold 10px sans-serif';
        ictx.fillText('必记：验 CO₃²⁻ 须“加酸冒泡 + 通石灰水浑浊”', 12, 166);
      } else {
        var ft = FERTS[S.fertIdx];
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('化肥四步鉴别：看 → 溶 → 磨 → 闻/试纸', 12, 19);

        ictx.fillStyle = '#f8fafc';
        ictx.fillRect(12, 30, w - 24, 58);
        ictx.fillStyle = '#334155';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText('样品：' + ft.name, 18, 48);
        ictx.font = '10.5px sans-serif';
        ictx.fillText('初筛：' + ft.appearance.slice(0, 16), 18, 66);
        ictx.fillText('类别：' + ft.cat, 18, 82);

        var turnBlue = S.grindProg > 0.5 && ft.hasNh4 && !S.dryPaperErr;
        ictx.fillStyle = turnBlue ? '#eff6ff' : '#fff1f2';
        ictx.fillRect(12, 98, w - 24, 66);
        ictx.fillStyle = turnBlue ? '#1d4ed8' : '#be123c';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText(
          S.grindProg < 0.2 ? '等待加入熟石灰混合研磨…'
            : turnBlue ? '✓ 刺激性氨味 + 湿润红石蕊变蓝！'
            : (ft.hasNh4 && S.dryPaperErr ? '✕ 误用干燥试纸：NH₃ 无水不变蓝！' : '○ 无刺激性氨气放出（非铵态氮肥）'),
          18, 122
        );
        ictx.fillStyle = '#475569';
        ictx.font = '10px sans-serif';
        ictx.fillText('禁忌：铵态氮肥严禁混施草木灰/熟石灰！', 18, 148);
      }
    }

    function syncVisuals() {
      // 工位①
      stopperA.visible = S.tubesDone[0];
      pipeA.mesh.visible = S.tubesDone[0];
      limeCup.setLiquid(3.8, S.tubesDone[0] ? 0xf8fafc : 0xe0f2fe, S.tubesDone[0] ? 0.82 : 0.28);

      // 试管 B 和 C 生成白色碳酸盐沉淀！
      carbTubes[1].setSolid(S.tubesDone[1], 0xffffff, 0.9);
      carbTubes[1].setLiquid(4.8, S.tubesDone[1] ? 0xf8fafc : 0xe0f2fe, S.tubesDone[1] ? 0.65 : 0.38);
      carbTubes[2].setSolid(S.tubesDone[2], 0xffffff, 0.9);
      carbTubes[2].setLiquid(4.8, S.tubesDone[2] ? 0xf8fafc : 0xe0f2fe, S.tubesDone[2] ? 0.65 : 0.38);

      // 工位②
      var ft = FERTS[S.fertIdx];
      powderMixMat.color.setHex(ft.colorHex);
      var turnBlue = S.grindProg > 0.5 && ft.hasNh4 && !S.dryPaperErr;
      paperMat.color.setHex(turnBlue ? 0x2563eb : 0xf43f5e);

      if (S.station === 'carbonate') {
        lab1.set('三支 Na₂CO₃ 试管：A(+HCl)  B(+石灰水)  C(+BaCl₂)');
        lab2.set(S.tubesDone[0] ? '澄清石灰水：变白浑浊 (CaCO₃↓)' : '澄清石灰水检验杯');
      } else {
        lab1.set('样品皿：灰白难溶即磷矿粉，白色易溶为氮/钾肥');
        lab2.set(S.dryPaperErr ? '⚠️ 干燥红石蕊试纸（错误！）' : (turnBlue ? '✓ 湿润红石蕊试纸：已变蓝 (NH₃)!' : '湿润的红色石蕊试纸'));
      }
      drawInset();
    }

    function syncTriad() {
      if (S.station === 'carbonate') {
        ctx.setTriad({
          macro: '试管 A 加稀盐酸冒出大量无色气泡并使右侧澄清石灰水变浑浊；试管 B 加澄清石灰水、试管 C 加 BaCl₂ 溶液均立即产生白色沉淀！',
          micro: '复分解反应三大驱动力集中体现：A 中 2H⁺ + CO₃²⁻ → H₂O + CO₂↑（有气体和水生成）；B 中 Ca²⁺ + CO₃²⁻ → CaCO₃↓、C 中 Ba²⁺ + CO₃²⁻ → BaCO₃↓（有难溶沉淀生成）。',
          symbol: 'A: Na₂CO₃+2HCl==2NaCl+H₂O+CO₂↑ ｜ B: Na₂CO₃+Ca(OH)₂==CaCO₃↓+2NaOH ｜ C: Na₂CO₃+BaCl₂==BaCO₃↓+2NaCl'
        });
      } else {
        var ft = FERTS[S.fertIdx];
        ctx.setTriad({
          macro: ft.id === 'phos'
            ? '外观呈【灰白色粉末】，加水搅拌难溶于水——第一步无需加任何试剂即可锁定它是磷肥（磷矿粉）！'
            : (!S.grinding && S.grindProg === 0
              ? (ft.name + ' 为白色易溶晶体，与熟石灰放入陶瓷研钵准备研磨检验。')
              : (ft.hasNh4
                ? (S.dryPaperErr ? '研磨释放出刺激性氨气，但因误用了【干燥】石蕊试纸，试纸未变蓝！请取消错误开关改用湿润红色石蕊试纸。' : '研磨放出有刺激性气味的氨气，研钵口【湿润的红色石蕊试纸迅速变蓝】，锁定铵态氮肥（含 NH₄⁺）！')
                : '与熟石灰混合研磨既无刺激性气味，湿润红色石蕊试纸也不变蓝，排除铵态氮肥 ⇒ 锁定为钾肥（K₂SO₄）！')),
          micro: '铵根离子（NH₄⁺）遇到熟石灰中的氢氧根（OH⁻）结合成不稳定的一水合氨，分解逸出 NH₃ 分子；NH₃ 必须溶进湿润试纸的水膜中重新解离出 OH⁻ 才能使红石蕊变蓝！',
          symbol: ft.eq
        });
      }
    }

    function addLog(title, phenom, concl) {
      logs.unshift({ t: title, p: phenom, c: concl });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>实验操作</th><th>观察现象</th><th>鉴别结论</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.t + '</td><td>' + r.p + '</td><td>' + r.c + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      if (S.station === 'carbonate') {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>① 碳酸钠（纯碱）三路复分解实验</h5>' +
            '<div style="display:flex;flex-direction:column;gap:6px;">' +
              '<button class="btn small ' + (S.tubesDone[0] ? 'teal' : 'primary') + '" data-ct="0">' + (S.tubesDone[0] ? '✓ ' : '') + '试管 A：滴加稀盐酸并通入澄清石灰水</button>' +
              '<button class="btn small ' + (S.tubesDone[1] ? 'teal' : 'primary') + '" data-ct="1">' + (S.tubesDone[1] ? '✓ ' : '') + '试管 B：滴加澄清石灰水 Ca(OH)₂</button>' +
              '<button class="btn small ' + (S.tubesDone[2] ? 'teal' : 'primary') + '" data-ct="2">' + (S.tubesDone[2] ? '✓ ' : '') + '试管 C：滴加氯化钡溶液 BaCl₂</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>碳酸根离子（CO₃²⁻）标准检验法则</h5>' +
            '<div class="check ' + (S.tubesDone[0] ? 'ok' : 'info') + '">' +
              '取样滴加【稀盐酸】产生无色气泡，并将气体通入【澄清石灰水变白色浑浊】（缺下半句不得分！）' +
            '</div>' +
          '</div>';

        ctx.sideLabEl.querySelectorAll('[data-ct]').forEach(function (b) {
          b.addEventListener('click', function () {
            var idx = +b.dataset.ct;
            S.tubesDone[idx] = true;
            if (idx === 0) S.bubbleTimer = 3.5;
            var labels = [
              ['Na₂CO₃ + 稀 HCl', '大量气泡，石灰水变浑浊', '生成 CO₂↑（复分解产气）'],
              ['Na₂CO₃ + Ca(OH)₂', '产生白色沉淀', '生成 CaCO₃↓（工业制烧碱）'],
              ['Na₂CO₃ + BaCl₂', '产生白色沉淀', '生成 BaCO₃↓（溶于酸）']
            ];
            addLog(labels[idx][0], labels[idx][1], labels[idx][2]);
            if (S.tubesDone.every(Boolean)) ctx.completeQuest('sf-carb3');
            syncVisuals();
            syncTriad();
            renderControls();
          });
        });
      } else {
        var ft = FERTS[S.fertIdx];
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>① 选择待鉴别化肥样品</h5>' +
            '<div style="display:flex;flex-direction:column;gap:5px;">' +
              FERTS.map(function (f, i) {
                return '<button class="btn small ' + (i === S.fertIdx ? 'primary' : '') + '" data-ft="' + i + '">' + f.name + '</button>';
              }).join('') +
            '</div>' +
            '<div class="result-box" style="margin-top:8px;">外观与水溶性：<b>' + ft.appearance + '</b></div>' +
          '</div>' +

          '<div class="panel-sec">' +
            '<h5>② 加熟石灰混合研磨 &amp; 试纸检验</h5>' +
            '<button class="btn ' + (S.grinding ? '' : 'teal') + ' block" id="sf-grind">' +
              (S.grindProg >= 0.95 ? '↺ 清空研钵重测' : '🥣 加熟石灰混合研磨（靠近石蕊试纸）') +
            '</button>' +
            '<label class="toggle" style="margin-top:8px;"><span>模拟错误操作：使用【干燥】的石蕊试纸</span><input type="checkbox" id="sf-dry" ' + (S.dryPaperErr ? 'checked' : '') + '></label>' +
          '</div>';

        ctx.sideLabEl.querySelectorAll('[data-ft]').forEach(function (b) {
          b.addEventListener('click', function () {
            S.fertIdx = +b.dataset.ft;
            S.grinding = false;
            S.grindProg = 0;
            if (S.fertIdx === 2) ctx.completeQuest('sf-phos');
            syncVisuals();
            syncTriad();
            renderControls();
          });
        });

        ctx.sideLabEl.querySelector('#sf-grind').addEventListener('click', function () {
          if (S.grindProg >= 0.95) {
            S.grinding = false; S.grindProg = 0;
          } else {
            S.grinding = true;
          }
          syncVisuals();
          syncTriad();
          renderControls();
        });

        ctx.sideLabEl.querySelector('#sf-dry').addEventListener('change', function (e) {
          S.dryPaperErr = e.target.checked;
          if (S.dryPaperErr) ctx.completeQuest('sf-phos');
          syncVisuals();
          syncTriad();
          renderControls();
        });
      }
    }

    function switchStation(st) {
      S.station = st;
      gCarb.visible = st === 'carbonate';
      gFert.visible = st === 'fertilizer';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.st === st); });
      syncVisuals();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchStation(b.dataset.st); });
    });

    ctx.initQuests([
      { id: 'sf-carb3', short: '碳酸钠三管反应',     label: '在工位①完成碳酸钠与稀盐酸、石灰水、氯化钡的三组复分解反应' },
      { id: 'sf-nh4',   short: '研磨验铵湿红石蕊变蓝', label: '在工位②将氯化铵与熟石灰混合研磨，观察湿润红色石蕊试纸变蓝' },
      { id: 'sf-phos',  short: '辨认磷肥与干燥试纸坑', label: '辨认灰白色难溶磷矿粉，或测试干燥试纸无法使氨气显蓝色的易错坑' }
    ]);

    stage.onFrame(function (dt, nowSec) {
      if (S.bubbleTimer > 0) {
        S.bubbleTimer = Math.max(0, S.bubbleTimer - dt);
      }
      cBubbles.forEach(function (bm) {
        if (S.station !== 'carbonate' || S.bubbleTimer <= 0) { bm.visible = false; return; }
        bm.visible = true;
        bm.userData.ph = (bm.userData.ph + dt * 1.6) % 1;
        if (bm.userData.inLime) {
          bm.position.set(10.0 + bm.userData.rx * 0.4, 1.3 + bm.userData.ph * 2.5, 0);
        } else {
          bm.position.set(-7.5 + bm.userData.rx * 0.5, 2.0 + bm.userData.ph * 3.4, 0);
        }
      });

      if (S.station === 'fertilizer' && S.grinding && S.grindProg < 1) {
        S.grindProg = Math.min(1, S.grindProg + dt * 0.52);
        pestlePivot.rotation.y = nowSec * 6.5;
        syncVisuals();
        if (S.grindProg >= 1) {
          S.grinding = false;
          var ft = FERTS[S.fertIdx];
          if (ft.hasNh4 && !S.dryPaperErr) {
            ctx.completeQuest('sf-nh4');
            addLog('NH₄Cl + 熟石灰研磨', '刺激性氨味，湿润红石蕊变蓝', '检出铵态氮肥 (NH₄⁺)');
          } else if (!ft.hasNh4) {
            addLog(ft.name + ' + 熟石灰', '无氨味，试纸不变色', '不含 NH₄⁺ (' + ft.cat + ')');
          }
          syncTriad();
          renderControls();
        }
      }

      var showNh3 = S.station === 'fertilizer' && FERTS[S.fertIdx].hasNh4 && S.grindProg > 0.15;
      nh3Wisps.forEach(function (wm) {
        if (!showNh3) { wm.material.opacity = 0; return; }
        wm.userData.ph = (wm.userData.ph + dt * 0.65) % 1;
        var p = wm.userData.ph;
        wm.position.set(1.5 + wm.userData.ox * p, 4.6 + p * 5.2, wm.userData.oz * p);
        wm.material.opacity = (1 - p) * 0.28;
      });

      ctx.setReadouts([
        { label: '当前工位', value: S.station === 'carbonate' ? '碳酸盐三反应' : '化肥研磨鉴别' },
        { label: '碳酸钠验证', value: S.tubesDone.filter(Boolean).length + ' / 3 管' },
        { label: '当前化肥', value: FERTS[S.fertIdx].cat },
        { label: '石蕊试纸', value: S.dryPaperErr ? '干燥(误)' : '湿润红石蕊' }
      ]);
    });

    ctx.setHint('工位①依次触发纯碱与酸、碱、盐的复分解特征反应；工位②先外观辨认灰白磷肥，再用陶瓷研钵将氯化铵与熟石灰研磨检验氨气');
    switchStation('carbonate');

    return {
      reset: function () {
        S.tubesDone = [false, false, false]; S.bubbleTimer = 0;
        S.fertIdx = 0; S.dryPaperErr = false; S.grinding = false; S.grindProg = 0;
        switchStation('carbonate');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
