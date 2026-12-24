/* =========================================================================
   3D 互动实验 #01：氧气与二氧化碳的实验室制取、收集与检验（八全 专题3·课题3）
   三大上海中考核心模式同台切换：
     1) 双氧水 + MnO₂ 催化制 O₂（固液常温 · 分液漏斗控速 + 排水法/排空气法）
     2) 加热高锰酸钾制 O₂（固固加热 · 试管口略向下倾斜 + 管口棉花 + 撤管熄灯防倒吸）
     3) 大理石 + 稀盐酸制 CO₂（上海特色：多孔隔板随开随用、随关随停固液分离气压联动！）
   配套检验/验满互动：带火星木条复燃、燃着木条瓶口熄灭、澄清石灰水变乳白浑浊
   ========================================================================= */
CHEM.registerExperiment('gas-prep', {
  questions: [
    {
      q: '切换左上角三套装置对比：实验室选择“气体发生装置”和“气体收集装置”的依据分别是什么？',
      a: '发生装置看两点：① 反应物状态（固+固 vs 固+液）；② 反应条件（是否需要加热）。收集装置看气体物理性质：① 密度与空气比较（向上/向下排空气法）；② 水溶性及是否与水反应（排水法）。'
    },
    {
      q: '在「双氧水+MnO₂制O₂」中，调节右侧「分液漏斗活塞流速」，对比长颈漏斗，分液漏斗最大的优势是什么？二氧化锰起什么作用？',
      a: '分液漏斗可以通过旋转活塞控制液体的滴加速率，从而获得平稳持续的气流（且无需液封）！MnO₂ 是催化剂，加快过氧化氢分解速率，反应前后自身质量和化学性质均不变。'
    },
    {
      q: '切到「高锰酸钾加热制O₂」：为什么试管口要略向下倾斜且塞一团棉花？实验结束若“先熄灭酒精灯、后撤导管”会发生什么事故？',
      a: '管口略向下倾斜防止冷凝水倒流炸裂热试管；塞棉花防止加热时高锰酸钾粉末进入导管堵塞或染红水槽。若先熄灯后撤管，试管冷却气压骤降，水槽冷水会倒吸入热试管导致炸裂！'
    },
    {
      q: '切到「大理石制CO₂（多孔隔板）」：点击「关闭止水夹活塞」，仔细观察试管内酸液面和长颈漏斗液柱有什么变化？为什么能自动停止反应？',
      a: '关闭活塞后，继续生成的 CO₂ 无法排出，管内气压增大，将稀盐酸压回长颈漏斗（长颈漏斗液柱上升），使液面降到多孔隔板以下，大理石与稀盐酸脱离接触，反应随之自动停止！'
    },
    {
      q: '实验室制取 CO₂ 为什么不能把稀盐酸换成“稀硫酸”或“浓盐酸”？多孔隔板装置能不能用来装粉末状碳酸钠？',
      a: '稀硫酸与大理石反应生成微溶于水的 CaSO₄ 覆盖在大理石表面阻止反应继续；浓盐酸强挥发会混入 HCl 气体。粉末状固体会从多孔隔板孔隙漏进底部酸液，无法实现固液分离！'
    },
    {
      q: '点击右侧「检验与验满」：检验一瓶气体是不是 CO₂，和检验 CO₂ 有没有收集满，操作方法有什么本质区别？',
      a: '“检验是不是 CO₂”必须通入澄清石灰水看是否变白色浑浊（不能用燃着木条，因为 N₂ 也能灭火）；“验满（已知是 CO₂）”是将燃着的木条平放在集气瓶口，若木条立即熄灭则已满！'
    }
  ],

  pitfalls: [
    { wrong: '高锰酸钾排水法制取氧气结束时，先盖灭酒精灯，再把导管移出水面。', why: '极度危险！先熄灯会使试管内温度降低、气压减小，水槽中的水倒吸入炽热试管导致试管炸裂，必须“先撤导管，后熄灯”！' },
    { wrong: '把燃着的木条伸入集气瓶内部，木条熄灭，证明该气体一定是二氧化碳。', why: '连错两处：① 验满应放“集气瓶口”而非伸入瓶内；② 检验是不是 CO₂ 必须用澄清石灰水（氮气、稀有气体同样能使燃着木条熄灭）！' },
    { wrong: '用二氧化锰粉末和双氧水制氧气时，也选用多孔塑料隔板装置实现随开随停。', why: '错！MnO₂ 是细粉末，会直接从多孔隔板的小孔漏到容器底部与双氧水持续接触，根本无法实现固液分离！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      mode: 'h2o2',        // 'h2o2' | 'kmno4' | 'co2'
      collect: 'water',    // 'water' | 'upward'
      valveOpen: true,     // 分液漏斗开关 / 多孔隔板止水夹 / 酒精灯加热开关
      dropRate: 60,        // 双氧水滴加速率 20~100
      hasCotton: true,     // KMnO4 管口棉花
      tubeInWater: true,   // KMnO4 排水导管是否仍在水中（用于模拟先熄灯倒吸！）
      backsuckWarn: false,
      gasVolMl: 0,         // 已收集气体 mL (满瓶 120 mL)
      pressureKpa: 101.3,  // 发生器内压强
      acidDropOffset: 0,   // 多孔隔板模式下酸液被压下的位移 (0 = 浸没大理石, 1 = 压至隔板下)
      testResult: '',      // 检验/验满反馈文案
      testVisual: 'none',  // 'none' | 'splint-glow' | 'splint-out' | 'limewater'
      limeTurbidity: 0,    // 澄清石灰水浑浊度 0~1
      timeSec: 0
    };

    var historyPts = [{ t: 0, v: 0, p: 101.3 }];
    var lastSampleT = 0;
    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(1, 10.5, 0), distance: 56, theta: 0.14, phi: 1.25, minDist: 28, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(56, 30));

    /* ---------- 左上角三模式切换胶囊 ---------- */
    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-m="h2o2">① 双氧水+MnO₂制O₂</button>' +
        '<button data-m="kmno4">② 高锰酸钾加热制O₂</button>' +
        '<button data-m="co2">③ 大理石多孔隔板制CO₂</button>' +
      '</div>';

    /* ==================== 发生装置 A：双氧水锥形瓶 + 分液漏斗 ==================== */
    var genH2O2 = new T.Group();
    genH2O2.position.set(-11, 0, 0);
    var flask = ck.makeConicalFlask(4.2, 1.3, 8.0, 3.0);
    flask.setLiquid(0.36, 0xbae6fd, 0.36);
    genH2O2.add(flask.group);

    // 瓶底黑色 MnO₂ 颗粒
    var mno2Mat = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    for (var m1 = 0; m1 < 18; m1++) {
      var pDot = new T.Mesh(new T.DodecahedronGeometry(0.32, 0), mno2Mat);
      var a1 = (m1 / 18) * Math.PI * 2, r1 = 0.8 + (m1 % 3) * 0.95;
      pDot.position.set(Math.cos(a1) * r1, 0.52, Math.sin(a1) * r1);
      genH2O2.add(pDot);
    }
    // 双孔橡皮塞 + 分液漏斗
    var stopperA = tk.cyl(1.32, 1.18, 1.2, 0x334155, { roughness: 0.7 }, 20);
    stopperA.position.y = 11.3;
    genH2O2.add(stopperA);

    var sepStem = tk.cyl(0.22, 0.22, 4.5, 0xe2e8f0, { transparent: true, opacity: 0.6 }, 14);
    sepStem.position.set(-0.35, 12.6, 0);
    genH2O2.add(sepStem);
    var sepValve = tk.cyl(0.28, 0.28, 1.6, 0x0d9488, { roughness: 0.3 }, 14);
    sepValve.rotation.x = Math.PI / 2;
    sepValve.position.set(-0.35, 13.7, 0);
    genH2O2.add(sepValve);
    var sepBulb = new T.Mesh(new T.SphereGeometry(1.75, 22, 18), ck.glassMaterial(0.3));
    sepBulb.scale.set(0.85, 1.35, 0.85);
    sepBulb.position.set(-0.35, 16.6, 0);
    genH2O2.add(sepBulb);
    var sepLiq = new T.Mesh(new T.SphereGeometry(1.5, 18, 14), new T.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 }));
    sepLiq.scale.set(0.82, 0.95, 0.82);
    sepLiq.position.set(-0.35, 16.1, 0);
    genH2O2.add(sepLiq);
    var sepDrop = new T.Mesh(new T.SphereGeometry(0.22, 10, 10), new T.MeshBasicMaterial({ color: 0x7dd3fc }));
    sepDrop.position.set(-0.35, 9.5, 0);
    genH2O2.add(sepDrop);
    scene.add(genH2O2);

    /* ==================== 发生装置 B：高锰酸钾略向下倾斜大试管 + 酒精灯 ==================== */
    var genKMnO4 = new T.Group();
    genKMnO4.position.set(-12, 0, 0);
    var standB = ck.makeStand(24, { baseW: 11, baseD: 8.5, rodX: -4.2 });
    genKMnO4.add(standB);
    var clampArmB = tk.box(4.6, 0.45, 0.55, 0x64748b, { metalness: 0.7 });
    clampArmB.position.set(-1.9, 14.2, 0);
    genKMnO4.add(clampArmB);

    // 略向下倾斜试管（右端管口低 8°）
    var tubeHolder = new T.Group();
    tubeHolder.position.set(0.2, 14.2, 0);
    tubeHolder.rotation.z = -0.14; // ~8° 向下倾斜！
    var testTubeB = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 10.5, 24, 1, true), ck.glassMaterial(0.3));
    testTubeB.rotation.z = Math.PI / 2;
    tubeHolder.add(testTubeB);
    var tubeEndB = new T.Mesh(new T.SphereGeometry(1.1, 18, 14), ck.glassMaterial(0.3));
    tubeEndB.position.x = -5.25;
    tubeHolder.add(tubeEndB);
    // 暗紫色高锰酸钾固体
    var kmno4Solid = tk.cyl(0.85, 0.85, 3.8, 0x581c87, { roughness: 0.75 }, 16);
    kmno4Solid.rotation.z = Math.PI / 2;
    kmno4Solid.position.set(-3.1, -0.22, 0);
    tubeHolder.add(kmno4Solid);
    // 试管口棉花团
    var cottonBall = new T.Mesh(new T.SphereGeometry(0.82, 14, 14), new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 }));
    cottonBall.scale.set(1.25, 0.88, 0.88);
    cottonBall.position.set(3.8, 0, 0);
    tubeHolder.add(cottonBall);
    var stopperB = tk.cyl(1.08, 0.98, 1.0, 0x334155, { roughness: 0.7 }, 18);
    stopperB.rotation.z = Math.PI / 2;
    stopperB.position.set(5.2, 0, 0);
    tubeHolder.add(stopperB);
    genKMnO4.add(tubeHolder);

    var lampB = ck.makeAlcoholLamp();
    lampB.group.position.set(-2.6, 0, 0);
    // 垫高酒精灯使外焰正对高锰酸钾药品部位
    var lampBlock = tk.makePlinth(6.6, 6.4, 6.6, 0xf59e0b);
    lampBlock.position.set(-2.6, 0, 0);
    genKMnO4.add(lampBlock);
    lampB.group.position.y = 6.4;
    genKMnO4.add(lampB.group);
    genKMnO4.visible = false;
    scene.add(genKMnO4);

    /* ==================== 发生装置 C：大理石 + 稀盐酸 多孔隔板随开随停装置 ==================== */
    var genCO2 = new T.Group();
    genCO2.position.set(-11, 0, 0);
    var standC = ck.makeStand(24, { baseW: 11, baseD: 8.5, rodX: -4.4 });
    genCO2.add(standC);

    // 大反应试管（带多孔塑料隔板）
    var vesselC = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 13.5, 32, 1, true), ck.glassMaterial(0.28));
    vesselC.position.y = 8.0;
    genCO2.add(vesselC);
    var vesselBotC = new T.Mesh(new T.SphereGeometry(2.3, 24, 16), ck.glassMaterial(0.28));
    vesselBotC.position.y = 1.3;
    genCO2.add(vesselBotC);

    // 多孔塑料隔板（位于 y = 5.6）
    var porousPlate = tk.cyl(2.12, 2.12, 0.32, 0xf8fafc, { roughness: 0.5 }, 24);
    porousPlate.position.y = 5.6;
    genCO2.add(porousPlate);

    // 隔板上方灰白色大理石块 CaCO₃（y = 5.8 ~ 7.5）
    var marbleMat = new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
    for (var mb = 0; mb < 11; mb++) {
      var rock = new T.Mesh(new T.DodecahedronGeometry(0.62, 0), marbleMat);
      var angM = (mb / 11) * Math.PI * 2, radM = (mb % 3) * 0.58;
      rock.position.set(Math.cos(angM) * radM, 6.25 + (mb % 2) * 0.65, Math.sin(angM) * radM);
      genCO2.add(rock);
    }

    // 试管内稀盐酸液柱（打开活塞时高至 y=8.2 淹没大理石；关闭活塞时被气压压降至 y=4.6 脱离隔板！）
    var acidMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false });
    var acidCol = new T.Mesh(new T.CylinderGeometry(2.12, 2.12, 1, 28), acidMat);
    genCO2.add(acidCol);

    // 双孔塞 + 长颈漏斗（下端直插至 y = 2.0 液封！）
    var stopperC = tk.cyl(2.28, 2.15, 1.2, 0x334155, { roughness: 0.7 }, 24);
    stopperC.position.y = 14.9;
    genCO2.add(stopperC);

    var longStem = tk.cyl(0.26, 0.26, 16.2, 0xe2e8f0, { transparent: true, opacity: 0.55 }, 14);
    longStem.position.set(-0.65, 10.1, 0);
    genCO2.add(longStem);
    var funnelTopC = new T.Mesh(new T.CylinderGeometry(1.7, 0.28, 2.8, 24, 1, true), ck.glassMaterial(0.32));
    funnelTopC.position.set(-0.65, 19.5, 0);
    genCO2.add(funnelTopC);
    // 长颈漏斗内上升的液柱（关闭活塞时酸液被压入长颈漏斗升起！）
    var funnelAcidCol = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 1, 12), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 }));
    funnelAcidCol.position.set(-0.65, 6.0, 0);
    genCO2.add(funnelAcidCol);

    // 出气导管上的弹簧止水夹活塞
    var clampValveC = tk.box(1.1, 1.1, 1.3, 0x0d9488, { roughness: 0.3 });
    clampValveC.position.set(2.2, 16.3, 0);
    genCO2.add(clampValveC);

    genCO2.visible = false;
    scene.add(genCO2);

    /* ==================== 收集装置 1：排水集气法（透明水槽 + 倒立集气瓶） ==================== */
    var colWater = new T.Group();
    colWater.position.set(10, 0, 0);
    var troughWall = tk.box(13.5, 6.2, 9.5, 0xbae6fd, { transparent: true, opacity: 0.25, roughness: 0.1 });
    troughWall.position.y = 3.1;
    colWater.add(troughWall);
    var troughWater = tk.box(12.9, 4.6, 8.9, 0x38bdf8, { transparent: true, opacity: 0.36, roughness: 0.15 });
    troughWater.position.y = 2.4;
    colWater.add(troughWater);

    // 倒置集气瓶
    var invBottle = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 10.2, 32, 1, true), ck.glassMaterial(0.3));
    invBottle.position.set(1.2, 8.4, 0);
    colWater.add(invBottle);
    var invTop = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 0.35, 32), ck.glassMaterial(0.4));
    invTop.position.set(1.2, 13.5, 0);
    colWater.add(invTop);
    // 倒置瓶内尚未排出的水柱
    var bottleWaterCol = new T.Mesh(new T.CylinderGeometry(2.45, 2.45, 1, 28), new T.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.45, depthWrite: false }));
    colWater.add(bottleWaterCol);
    scene.add(colWater);

    /* ==================== 收集装置 2：向上排空气法（正立集气瓶 + 伸到底导管 + 毛玻璃片） ==================== */
    var colUpward = new T.Group();
    colUpward.position.set(10, 0, 0);
    var upBottle = ck.makeBeaker(2.8, 10.6); // 复用圆柱高硼硅瓶体
    upBottle.setLiquid(0);
    colUpward.add(upBottle.group);
    // 瓶内已收集气体的淡色光晕层（方便教学可视化气体的爬升高度！）
    var gasFillCol = new T.Mesh(
      new T.CylinderGeometry(2.62, 2.62, 1, 28),
      new T.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.22, depthWrite: false })
    );
    colUpward.add(gasFillCol);
    // 瓶口磨砂毛玻璃片
    var glassPlate = tk.box(6.4, 0.24, 6.4, 0xe2e8f0, { transparent: true, opacity: 0.6, roughness: 0.55 });
    glassPlate.position.set(0.8, 10.75, 0);
    colUpward.add(glassPlate);

    // 旁边附带澄清石灰水检验洗气小烧杯
    var limeBeaker = ck.makeBeaker(2.2, 6.2);
    limeBeaker.group.position.set(7.6, 0, 0);
    limeBeaker.setLiquid(4.0, 0xe0f2fe, 0.28);
    colUpward.add(limeBeaker.group);

    // 木条（用于演示带火星复燃 / 瓶口熄灭）
    var splintGroup = new T.Group();
    var woodStick = tk.cyl(0.14, 0.14, 7.5, 0xd97706, { roughness: 0.8 }, 10);
    splintGroup.add(woodStick);
    var emberTip = new T.Mesh(new T.SphereGeometry(0.45, 12, 12), new T.MeshBasicMaterial({ color: 0xff6b00 }));
    emberTip.position.y = -3.8;
    splintGroup.add(emberTip);
    splintGroup.visible = false;
    colUpward.add(splintGroup);

    colUpward.visible = false;
    scene.add(colUpward);

    /* ==================== 3D 输气弯导管与动态气泡粒子池 ==================== */
    var pipeGroup = new T.Group();
    scene.add(pipeGroup);
    var activeCurve = null;

    function rebuildPipe() {
      while (pipeGroup.children.length) {
        var ch = pipeGroup.children[0];
        if (ch.geometry) ch.geometry.dispose();
        pipeGroup.remove(ch);
      }
      var startPt;
      if (S.mode === 'h2o2') startPt = [-10.55, 11.8, 0];
      else if (S.mode === 'kmno4') startPt = [-6.6, 13.45, 0];
      else startPt = [-10.35, 15.5, 0];

      var pts;
      if (S.collect === 'water') {
        if (S.mode === 'kmno4' && !S.tubeInWater) {
          pts = [startPt, [-2.5, 14.2, 0], [3.5, 10.5, 0], [6.5, 8.2, 0]];
        } else {
          pts = [startPt, [-3.0, 14.8, 0], [3.2, 8.2, 0], [7.8, 2.2, 0], [11.2, 3.3, 0]];
        }
      } else {
        if (S.testVisual === 'limewater') {
          pts = [startPt, [-2.5, 15.2, 0], [10.0, 14.5, 0], [17.6, 10.2, 0], [17.6, 1.2, 0]];
        } else {
          pts = [startPt, [-2.5, 15.2, 0], [9.8, 13.8, 0], [9.8, 1.1, 0]];
        }
      }
      var tObj = ck.makeTube(pts, 0.23, 0xe2e8f0, 0.65);
      pipeGroup.add(tObj.mesh);
      activeCurve = tObj.curve;
    }

    // 发生器与集气瓶上升气泡池
    var bubbles = [];
    var bGeo = new T.SphereGeometry(0.28, 10, 10);
    var bMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
    for (var bi = 0; bi < 22; bi++) {
      var bm = new T.Mesh(bGeo, bMat);
      bm.userData = { phase: Math.random(), kind: bi < 12 ? 'gen' : 'col', rx: (Math.random() - 0.5) * 2.2, rz: (Math.random() - 0.5) * 2.2 };
      scene.add(bm);
      bubbles.push(bm);
    }

    /* ---------- 3D 悬浮标签 ---------- */
    var labGen = stage.addLabel('', function () { return new T.Vector3(-11, 21.5, 0); }, 'blue');
    var labCol = stage.addLabel('', function () { return new T.Vector3(11, 16.5, 0); }, 'teal');
    var labWarn = stage.addLabel('', function () { return new T.Vector3(-1, 17.5, 2); }, 'pink');

    /* ---------- 右上角 2D 实时产气量 & 压强双轴曲线窗 ---------- */
    var insetCanvas = ctx.useInset('气体收集体积 & 发生器压强', '实时监测');
    insetCanvas.width = 240;
    insetCanvas.height = 178;
    var insetCtx = insetCanvas.getContext('2d');

    function drawInsetChart() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);

      var pad = { l: 34, r: 34, t: 20, b: 24 };
      var pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;

      c.strokeStyle = '#e2e8f0'; c.lineWidth = 1;
      for (var i = 0; i <= 4; i++) {
        var gy = pad.t + (i / 4) * ph;
        c.beginPath(); c.moveTo(pad.l, gy); c.lineTo(pad.l + pw, gy); c.stroke();
      }
      c.strokeStyle = '#334155'; c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(pad.l, pad.t); c.lineTo(pad.l, pad.t + ph); c.lineTo(pad.l + pw, pad.t + ph);
      c.stroke();

      c.fillStyle = '#0d9488'; c.font = 'bold 9.5px sans-serif'; c.textAlign = 'left';
      c.fillText('V/mL (满120)', 6, 12);
      c.fillStyle = '#ea7a12'; c.textAlign = 'right';
      c.fillText('p/kPa', w - 6, 12);

      c.fillStyle = '#64748b'; c.font = '9px sans-serif'; c.textAlign = 'right';
      [0, 60, 120].forEach(function (val) {
        c.fillText(String(val), pad.l - 4, pad.t + (1 - val / 120) * ph + 3);
      });
      c.textAlign = 'left';
      [101, 108, 115].forEach(function (pval) {
        c.fillText(String(pval), pad.l + pw + 4, pad.t + (1 - (pval - 101) / 14) * ph + 3);
      });

      var maxT = Math.max(20, S.timeSec);
      if (historyPts.length > 1) {
        // 体积曲线（青绿）
        c.strokeStyle = '#0d9488'; c.lineWidth = 2.2;
        c.beginPath();
        historyPts.forEach(function (pt, idx) {
          var px = pad.l + (pt.t / maxT) * pw;
          var py = pad.t + (1 - Math.min(1, pt.v / 120)) * ph;
          if (idx === 0) c.moveTo(px, py); else c.lineTo(px, py);
        });
        c.stroke();

        // 压强曲线（橙色虚线）
        c.strokeStyle = '#ea7a12'; c.lineWidth = 1.7; c.setLineDash([4, 2]);
        c.beginPath();
        historyPts.forEach(function (pt, idx) {
          var px = pad.l + (pt.t / maxT) * pw;
          var py = pad.t + (1 - Math.max(0, Math.min(1, (pt.p - 101) / 14))) * ph;
          if (idx === 0) c.moveTo(px, py); else c.lineTo(px, py);
        });
        c.stroke();
        c.setLineDash([]);
      }

      c.fillStyle = '#475569'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
      c.fillText('已集 ' + S.gasVolMl.toFixed(0) + ' mL · 瓶内 ' + S.pressureKpa.toFixed(1) + ' kPa', w / 2, h - 7);
    }

    function addLog(action, obs) {
      logs.unshift({
        time: S.timeSec.toFixed(1) + 's',
        mode: S.mode === 'h2o2' ? 'H₂O₂制O₂' : (S.mode === 'kmno4' ? 'KMnO₄制O₂' : '多孔板制CO₂'),
        action: action,
        obs: obs
      });
      if (logs.length > 14) logs.pop();
      renderDataTable();
    }

    function renderDataTable() {
      ctx.setDataCount(logs.length);
      var rows = logs.map(function (r) {
        return '<tr><td>' + r.time + '</td><td>' + r.mode + '</td><td>' + r.action + '</td><td style="text-align:left;">' + r.obs + '</td></tr>';
      }).join('');
      ctx.sideDataEl.innerHTML =
        '<strong style="font-size:13px;display:block;margin-bottom:8px;">气体制备、控速与检验操作日志</strong>' +
        (logs.length
          ? '<table class="data-table"><thead><tr><th>时刻</th><th>模式</th><th>操作</th><th>实验现象与结论</th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<p class="muted" style="font-size:12.5px;">操作右侧开关或检验按钮，系统将自动记录关键现象。</p>');
    }

    function renderControls() {
      var isO2 = S.mode !== 'co2';
      var gasName = isO2 ? '氧气 (O₂)' : '二氧化碳 (CO₂)';

      var specificHtml = '';
      if (S.mode === 'h2o2') {
        specificHtml =
          '<button class="btn small block ' + (S.valveOpen ? 'teal' : 'primary') + '" id="gp-valve">' +
            (S.valveOpen ? '💧 关闭分液漏斗活塞（暂停滴加）' : '💧 打开分液漏斗活塞（滴加 H₂O₂）') +
          '</button>' +
          '<div class="ctrl-row" style="margin-top:8px;"><span>滴加速率</span>' +
            '<div class="slider-wrap"><input type="range" id="gp-rate" min="20" max="100" value="' + S.dropRate + '"><output id="gp-rate-out">' + S.dropRate + '%</output></div>' +
          '</div>';
      } else if (S.mode === 'kmno4') {
        specificHtml =
          '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<button class="btn small ' + (S.valveOpen ? 'primary' : '') + '" style="flex:1;" id="gp-lamp">' + (S.valveOpen ? '🔥 盖灭酒精灯' : '🔥 点燃酒精灯') + '</button>' +
            (S.collect === 'water'
              ? '<button class="btn small ' + (!S.tubeInWater ? 'teal' : '') + '" style="flex:1;" id="gp-withdraw">' + (S.tubeInWater ? '↗ 先将导管撤出水面' : '↘ 导管放回水槽') + '</button>'
              : '') +
          '</div>' +
          '<label class="toggle"><span>试管口塞一团棉花（防 KMnO₄ 粉末进导管）</span><input type="checkbox" id="gp-cotton" ' + (S.hasCotton ? 'checked' : '') + '></label>';
      } else {
        specificHtml =
          '<button class="btn small block ' + (S.valveOpen ? 'teal' : 'primary') + '" id="gp-valve">' +
            (S.valveOpen ? '🔒 关闭止水夹活塞（体验气压压酸固液分离！）' : '🔓 打开止水夹活塞（酸液回升接触大理石！）') +
          '</button>';
      }

      var waterWrongForCO2 = (S.mode === 'co2' && S.collect === 'water');

      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>发生与收集装置控制 <span>' + gasName + '</span></h5>' +
          '<div class="ctrl-row"><span>收集方法</span>' +
            '<div class="seg" id="gp-col">' +
              '<button data-c="water" class="' + (S.collect === 'water' ? 'active' : '') + '">排水集气法</button>' +
              '<button data-c="upward" class="' + (S.collect === 'upward' ? 'active' : '') + '">向上排空气法</button>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:8px;">' + specificHtml + '</div>' +
          '<button class="btn small block" style="margin-top:6px;" id="gp-empty">↺ 换一瓶空集气瓶重新收集</button>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>气体检验与验满实操</h5>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
            '<button class="btn small" id="gp-test-glow">🪵 带火星木条伸入</button>' +
            '<button class="btn small" id="gp-test-mouth">🕯️ 燃着木条放瓶口</button>' +
            '<button class="btn small" style="grid-column:span 2;" id="gp-test-lime">🥛 将气体通入澄清石灰水检验</button>' +
          '</div>' +
          (S.testResult ? '<div class="result-box" style="margin-top:8px;">' + S.testResult + '</div>' : '') +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>上海操作考实时合规诊断</h5>' +
          '<div class="check-list">' +
            (S.backsuckWarn
              ? '<div class="check bad">🚨 严重事故：导管还在水槽中就先熄灭了酒精灯！试管冷却压强骤降，水槽冷水倒吸将炸裂热试管！</div>'
              : '') +
            (S.mode === 'kmno4' && !S.hasCotton
              ? '<div class="check warn">⚠ 扣分提醒：试管口未塞棉花，高锰酸钾暗紫粉末随气流冲入导管使水槽变紫红！</div>'
              : '') +
            (waterWrongForCO2
              ? '<div class="check bad">✗ 收集选型错误：CO₂ 能溶于水且与水反应，实验室收集 CO₂ 只能用向上排空气法，不能用排水法！</div>'
              : '<div class="check ok">✓ 收集选型合规：' + (isO2 ? (S.collect === 'water' ? 'O₂ 不易溶于水，排水法收集更纯净（待连续均匀冒泡再收集）' : 'O₂ 密度略大于空气，导管已伸近集气瓶底排尽空气') : 'CO₂ 密度比空气大且溶于水，采用向上排空气法且导管伸近瓶底') + '</div>') +
            (S.mode === 'co2'
              ? (S.valveOpen
                  ? '<div class="check ok">🫧 活塞开启：酸液浸没多孔隔板上的大理石，CaCO₃ + 2HCl 持续产气</div>'
                  : '<div class="check info">🛑 活塞关闭：管内气压升至 ' + S.pressureKpa.toFixed(1) + ' kPa，把酸液压至隔板下方，固液分离反应自动停止！</div>')
              : '') +
          '</div>' +
        '</div>';

      ctx.sideLabEl.querySelectorAll('#gp-col button').forEach(function (b) {
        b.addEventListener('click', function () {
          S.collect = b.dataset.c;
          S.testVisual = 'none';
          S.testResult = '';
          rebuildPipe();
          syncSceneVisibility();
          renderControls();
          addLog('切换收集法', S.collect === 'water' ? '切换为排水集气法' : '切换为向上排空气法');
        });
      });

      var btnValve = ctx.sideLabEl.querySelector('#gp-valve');
      if (btnValve) {
        btnValve.addEventListener('click', function () {
          S.valveOpen = !S.valveOpen;
          addLog(S.valveOpen ? '开启活塞' : '关闭活塞', S.mode === 'co2'
            ? (S.valveOpen ? '酸液回升接触大理石，恢复产生 CO₂' : 'CO₂ 气压将稀盐酸压回长颈漏斗，固液分离自动停产！')
            : (S.valveOpen ? '过氧化氢滴入 MnO₂，迅速分解产 O₂' : '停止滴加双氧水，气流减缓'));
          renderControls();
        });
      }

      var rateInp = ctx.sideLabEl.querySelector('#gp-rate');
      if (rateInp) {
        rateInp.addEventListener('input', function (e) {
          S.dropRate = +e.target.value;
          ctx.sideLabEl.querySelector('#gp-rate-out').textContent = S.dropRate + '%';
        });
      }

      var btnLamp = ctx.sideLabEl.querySelector('#gp-lamp');
      if (btnLamp) {
        btnLamp.addEventListener('click', function () {
          S.valveOpen = !S.valveOpen;
          lampB.setLit(S.valveOpen);
          if (!S.valveOpen && S.collect === 'water' && S.tubeInWater) {
            S.backsuckWarn = true;
            addLog('先熄灭酒精灯', '🚨 违规！导管未撤出水槽先熄灯，引发冷水倒吸风险！');
          } else {
            S.backsuckWarn = false;
            addLog(S.valveOpen ? '点燃酒精灯' : '规范熄灯', S.valveOpen ? '外焰对准 KMnO₄ 加热产 O₂' : '已先撤导管再盖灭酒精灯，安全无倒吸');
          }
          renderControls();
        });
      }

      var btnWithdraw = ctx.sideLabEl.querySelector('#gp-withdraw');
      if (btnWithdraw) {
        btnWithdraw.addEventListener('click', function () {
          S.tubeInWater = !S.tubeInWater;
          if (!S.tubeInWater) S.backsuckWarn = false;
          rebuildPipe();
          addLog(S.tubeInWater ? '导管放入水槽' : '撤出水槽导管', S.tubeInWater ? '准备排水收集' : '实验结束第一步：先将导管移出水面！');
          renderControls();
        });
      }

      var chkCotton = ctx.sideLabEl.querySelector('#gp-cotton');
      if (chkCotton) {
        chkCotton.addEventListener('change', function (e) {
          S.hasCotton = e.target.checked;
          cottonBall.visible = S.hasCotton;
          renderControls();
        });
      }

      ctx.sideLabEl.querySelector('#gp-empty').addEventListener('click', function () {
        S.gasVolMl = 0;
        S.testResult = '';
        S.testVisual = 'none';
        S.limeTurbidity = 0;
        splintGroup.visible = false;
        rebuildPipe();
        renderControls();
      });

      // 检验与验满三大动作
      ctx.sideLabEl.querySelector('#gp-test-glow').addEventListener('click', function () {
        if (S.collect !== 'upward') {
          S.collect = 'upward';
          rebuildPipe();
          syncSceneVisibility();
        }
        S.testVisual = 'splint-glow';
        splintGroup.visible = true;
        splintGroup.position.set(0, 7.6, 0);
        if (S.mode !== 'co2' && S.gasVolMl >= 45) {
          emberTip.scale.set(1.8, 2.6, 1.8);
          emberTip.material.color.setHex(0xfef08a);
          S.testResult = '🔥 <b>带火星的木条剧烈复燃！</b>证明集气瓶内收集到的气体确实是<b>氧气 (O₂)</b>。';
          addLog('带火星木条伸入', '木条剧烈复燃 → 证明是 O₂');
        } else if (S.mode === 'co2') {
          emberTip.scale.set(0.7, 0.7, 0.7);
          emberTip.material.color.setHex(0x475569);
          S.testResult = '💨 带火星木条立即熄灭。注意：木条熄灭<b>不能单独证明是 CO₂</b>（氮气也会熄灭），请点下方「通入澄清石灰水」！';
          addLog('带火星木条伸入', '木条熄灭（需用澄清石灰水进一步定性检验 CO₂）');
        } else {
          S.testResult = '⏳ 当前收集 O₂ 量尚少（' + S.gasVolMl.toFixed(0) + ' mL），请继续收集后再检验。';
        }
        renderControls();
      });

      ctx.sideLabEl.querySelector('#gp-test-mouth').addEventListener('click', function () {
        if (S.collect !== 'upward') {
          S.collect = 'upward';
          rebuildPipe();
          syncSceneVisibility();
        }
        S.testVisual = 'splint-out';
        splintGroup.visible = true;
        splintGroup.position.set(0, 12.6, 0); // 平放于集气瓶口！
        if (S.mode === 'co2') {
          if (S.gasVolMl >= 115) {
            emberTip.scale.set(0.7, 0.7, 0.7);
            emberTip.material.color.setHex(0x334155);
            S.testResult = '✅ <b>瓶口燃着的木条立即熄灭！</b>证明二氧化碳已收集<b>满瓶 (120 mL)</b>（规范操作：木条平放于瓶口，不伸入瓶内）。';
            addLog('燃着木条放瓶口', '木条立即熄灭 → 证明 CO₂ 已收集满');
          } else {
            emberTip.scale.set(1.3, 1.8, 1.3);
            emberTip.material.color.setHex(0xff8c1a);
            S.testResult = '🕯️ 瓶口木条仍在燃烧：当前仅收集 ' + S.gasVolMl.toFixed(0) + ' / 120 mL，<b>尚未集满</b>，请打开活塞继续收集。';
          }
        } else {
          S.testResult = '🔥 O₂ 验满应将<b>带火星</b>的木条放在集气瓶口：' + (S.gasVolMl >= 115 ? '<b>瓶口木条复燃，证明 O₂ 已集满！</b>' : '尚未集满（' + S.gasVolMl.toFixed(0) + '/120 mL）。');
        }
        renderControls();
      });

      ctx.sideLabEl.querySelector('#gp-test-lime').addEventListener('click', function () {
        S.collect = 'upward';
        S.testVisual = 'limewater';
        splintGroup.visible = false;
        rebuildPipe();
        syncSceneVisibility();
        if (S.mode === 'co2' && S.valveOpen) {
          S.limeTurbidity = 1;
          S.testResult = '🥛 <b>澄清石灰水迅速变白色浑浊！</b>发生特征反应 <code>CO₂ + Ca(OH)₂ == CaCO₃↓ + H₂O</code>，铁证该气体为 <b>CO₂</b>！';
          addLog('通入澄清石灰水', '澄清石灰水变白色浑浊（生成 CaCO₃↓）→ 确证为 CO₂');
        } else if (S.mode !== 'co2') {
          S.limeTurbidity = 0;
          S.testResult = '💧 澄清石灰水<b>无明显浑浊变化</b>：氧气不与氢氧化钙反应。';
          addLog('通入澄清石灰水', '无浑浊现象 → O₂ 不与石灰水反应');
        } else {
          S.testResult = '⚠ 请先打开多孔隔板止水夹活塞，让生成的 CO₂ 通入右侧澄清石灰水烧杯！';
        }
        renderControls();
      });
    }

    function syncSceneVisibility() {
      genH2O2.visible = S.mode === 'h2o2';
      genKMnO4.visible = S.mode === 'kmno4';
      genCO2.visible = S.mode === 'co2';
      colWater.visible = S.collect === 'water';
      colUpward.visible = S.collect === 'upward';
    }

    function switchMode(newMode) {
      S.mode = newMode;
      S.valveOpen = true;
      S.gasVolMl = 0;
      S.pressureKpa = 101.3;
      S.acidDropOffset = 0;
      S.tubeInWater = true;
      S.backsuckWarn = false;
      S.testResult = '';
      S.testVisual = 'none';
      S.limeTurbidity = 0;
      splintGroup.visible = false;
      if (newMode === 'co2') S.collect = 'upward'; // CO2 默认切到规范的向上排空气法
      else S.collect = 'water';
      lampB.setLit(true);
      cottonBall.visible = S.hasCotton;
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.dataset.m === newMode);
      });
      syncSceneVisibility();
      rebuildPipe();
      renderControls();
      addLog('切换实验装置', newMode === 'h2o2' ? '双氧水+MnO₂固液常温制O₂' : (newMode === 'kmno4' ? '高锰酸钾固固加热制O₂' : '大理石+稀盐酸多孔隔板制CO₂'));
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchMode(b.dataset.m); });
    });

    /* ---------- 逐帧物理/化学状态仿真 ---------- */
    stage.onFrame(function (dt, nowSec) {
      S.timeSec += dt;
      lampB.tick(nowSec);

      // 计算当前产气速率 (mL / s)
      var rate = 0;
      if (S.mode === 'h2o2') {
        rate = S.valveOpen ? (S.dropRate * 0.22) : 0;
        S.pressureKpa += ((S.valveOpen ? 103.8 : 101.3) - S.pressureKpa) * Math.min(1, dt * 4);
        sepValve.rotation.z = S.valveOpen ? 0 : Math.PI / 2;
        sepDrop.visible = S.valveOpen;
        if (S.valveOpen) {
          sepDrop.position.y = 11.0 - ((nowSec * (1.2 + S.dropRate * 0.02)) % 1) * 7.2;
        }
      } else if (S.mode === 'kmno4') {
        rate = S.valveOpen ? 13.5 : 0;
        S.pressureKpa += ((S.valveOpen ? 103.5 : (S.backsuckWarn ? 95.5 : 101.3)) - S.pressureKpa) * Math.min(1, dt * 4);
        // 若忘塞棉花且在产气，水槽水略微泛紫红！
        troughWater.material.color.setHex((!S.hasCotton && S.valveOpen) ? 0xa855f7 : 0x38bdf8);
      } else {
        // 多孔隔板随开随停气压动力学！
        clampValveC.material.color.setHex(S.valveOpen ? 0x0d9488 : 0xdc2626);
        var targetDrop = S.valveOpen ? 0 : 1; // 1 = 酸液被压至多孔隔板下方
        S.acidDropOffset += (targetDrop - S.acidDropOffset) * Math.min(1, dt * 2.4);
        var targetP = S.valveOpen ? 103.6 : 112.8;
        S.pressureKpa += (targetP - S.pressureKpa) * Math.min(1, dt * 3.0);

        // 酸液高度：开启时高 7.2 (液面 y=8.4 淹没大理石)，关闭时压低至 3.5 (液面 y=4.7 < 隔板 y=5.6！)
        var acidH = 7.2 - S.acidDropOffset * 3.7;
        acidCol.scale.set(1, acidH, 1);
        acidCol.position.y = 1.2 + acidH / 2;

        // 被压回长颈漏斗的酸柱随之升高！
        var fH = 2.5 + S.acidDropOffset * 10.5;
        funnelAcidCol.scale.set(1, fH, 1);
        funnelAcidCol.position.y = 2.0 + fH / 2;

        // 只有当酸液液面高于隔板(S.acidDropOffset < 0.65)且阀门开启时才向外输气
        rate = (S.valveOpen && S.acidDropOffset < 0.6) ? 14.0 * (1 - S.acidDropOffset) : 0;
      }
      if (S.mode !== 'kmno4') troughWater.material.color.setHex(0x38bdf8);

      // CO₂ 若误用排水法，大部分溶解在水中收集极慢
      var effectiveRate = (S.mode === 'co2' && S.collect === 'water') ? rate * 0.12 : rate;
      if (S.testVisual !== 'limewater') {
        S.gasVolMl = Math.min(120, S.gasVolMl + effectiveRate * dt);
      } else if (S.mode === 'co2' && rate > 1) {
        S.limeTurbidity = Math.min(1, S.limeTurbidity + dt * 0.65);
      }

      // 更新集气瓶内液面或气体填充层
      var fillFrac = S.gasVolMl / 120;
      var remWaterH = Math.max(0.15, (1 - fillFrac) * 9.6);
      bottleWaterCol.scale.set(1, remWaterH, 1);
      bottleWaterCol.position.set(1.2, 3.4 + remWaterH / 2, 0);

      var upGasH = Math.max(0.12, fillFrac * 10.0);
      gasFillCol.visible = fillFrac > 0.02;
      gasFillCol.scale.set(1, upGasH, 1);
      gasFillCol.position.set(0, 0.4 + upGasH / 2, 0);
      gasFillCol.material.color.setHex(S.mode === 'co2' ? 0xfbbf24 : 0x38bdf8);

      // 石灰水浑浊度视觉渲染
      if (S.limeTurbidity > 0.05) {
        limeBeaker.setLiquid(4.0, 0xf8fafc, 0.32 + S.limeTurbidity * 0.52);
      } else {
        limeBeaker.setLiquid(4.0, 0xe0f2fe, 0.28);
      }

      // 气泡粒子动画
      var producing = rate > 0.8 || (S.mode === 'co2' && S.acidDropOffset < 0.65);
      bubbles.forEach(function (bm) {
        var ud = bm.userData;
        if (ud.kind === 'gen') {
          if (!producing || S.mode === 'kmno4') { bm.visible = false; return; }
          bm.visible = true;
          ud.phase = (ud.phase + dt * 1.4) % 1;
          if (S.mode === 'h2o2') {
            bm.position.set(-11 + ud.rx * 0.8, 0.8 + ud.phase * 2.6, ud.rz * 0.8);
          } else {
            bm.position.set(-11 + ud.rx * 0.55, 5.8 + ud.phase * 2.2, ud.rz * 0.55);
          }
        } else {
          var outFlow = rate > 0.8 && ((S.collect === 'water' && S.tubeInWater) || S.testVisual === 'limewater');
          if (!outFlow) { bm.visible = false; return; }
          bm.visible = true;
          ud.phase = (ud.phase + dt * 1.5) % 1;
          if (S.testVisual === 'limewater') {
            bm.position.set(17.6 + ud.rx * 0.35, 1.0 + ud.phase * 3.1, ud.rz * 0.35);
          } else {
            bm.position.set(11.2 + ud.rx * 0.5, 3.3 + ud.phase * (10.0 - remWaterH * 0.5), ud.rz * 0.5);
          }
        }
      });

      // 采样更新右上角双曲线
      if (S.timeSec - lastSampleT >= 0.4) {
        lastSampleT = S.timeSec;
        historyPts.push({ t: S.timeSec, v: S.gasVolMl, p: S.pressureKpa });
        if (historyPts.length > 65) historyPts.shift();
        drawInsetChart();
      }

      // 3D 标签与顶栏读数更新
      labGen.set(S.mode === 'h2o2' ? '双氧水 + MnO₂（分液漏斗控速）'
        : S.mode === 'kmno4' ? '加热 KMnO₄（管口微倾' + (S.hasCotton ? '+棉花' : '·缺棉花!') + '）'
        : ('多孔隔板装置（' + (S.valveOpen ? '固液接触·产气中' : '气压压酸·固液分离!') + '）'));

      labCol.set(S.testVisual === 'limewater'
        ? (S.limeTurbidity > 0.4 ? '澄清石灰水：已变白浑浊 (CaCO₃↓)' : '澄清石灰水检验杯')
        : (S.collect === 'water' ? '排水集气瓶：' : '向上排空气集气瓶：') + S.gasVolMl.toFixed(0) + ' / 120 mL');

      labWarn.show(S.backsuckWarn || (S.mode === 'co2' && S.collect === 'water'));
      if (S.backsuckWarn) labWarn.set('🚨 危险：未撤导管先熄灯 → 冷水倒吸！');
      else if (S.mode === 'co2' && S.collect === 'water') labWarn.set('✗ CO₂ 溶于水，不可用排水法！');

      ctx.setReadouts([
        { label: '目标气体', value: S.mode === 'co2' ? 'CO₂' : 'O₂' },
        { label: '已集体积', value: S.gasVolMl.toFixed(0) + ' / 120 mL' },
        { label: '瓶内气压', value: S.pressureKpa.toFixed(1) + ' kPa' },
        { label: '状态', value: S.gasVolMl >= 119.5 ? '已集满' : (rate > 0.5 ? '产气收集中' : '已暂停') }
      ]);

      // 自动检测探索证据打卡
      if (S.mode !== 'co2' && S.gasVolMl >= 115 && !S.backsuckWarn) ctx.completeQuest('o2-full');
      if (S.mode === 'co2' && !S.valveOpen && S.acidDropOffset > 0.68) ctx.completeQuest('co2-kipp');
      if (S.mode === 'co2' && S.limeTurbidity > 0.45) ctx.completeQuest('co2-lime');
    });

    ctx.initQuests([
      { id: 'o2-full',  short: '集满一瓶 O₂',    label: '用双氧水或高锰酸钾法规范集满一瓶 O₂（≥115 mL）' },
      { id: 'co2-kipp', short: '多孔隔板随关随停', label: '在 CO₂ 多孔隔板模式下关闭活塞，观察气压将稀盐酸压回长颈漏斗实现固液分离' },
      { id: 'co2-lime', short: '石灰水验 CO₂',   label: '将制得的 CO₂ 通入澄清石灰水，观察生成 CaCO₃ 白色浑浊' }
    ]);

    function syncGasTriad() {
      if (S.mode === 'h2o2') {
        ctx.setTriad({
          macro: '分液漏斗旋开后双氧水逐滴滴入锥形瓶，黑色 MnO₂ 表面迅速涌出大量气泡，集气瓶内水位持续下降（或排空气收集）。',
          micro: 'MnO₂ 作催化剂改变化学反应速率（自身质量和化学性质不变）；H₂O₂ 分子分裂为 H、O 原子并重组成 H₂O 分子和 O₂ 分子逸出。',
          symbol: '2H₂O₂ ==(MnO₂)== 2H₂O + O₂↑ ｜ 发生装置：固液常温型（分液漏斗可控滴速）'
        });
      } else if (S.mode === 'kmno4') {
        ctx.setTriad({
          macro: '酒精灯外焰加热暗紫色 KMnO₄ 固体，管口棉花阻挡粉末，水槽导管口连续均匀冒泡后收集无色 O₂；结束必先撤导管后熄灯！',
          micro: '受热提供能量使 KMnO₄ 晶体解离重组释放 O₂ 分子；若先熄灯，管内气体分子降温动能减小、压强骤降，大气压会将冷水压入热试管。',
          symbol: '2KMnO₄ ==(△)== K₂MnO₄ + MnO₂ + O₂↑ ｜ 发生装置：固固加热型（管口微向下倾斜）'
        });
      } else {
        ctx.setTriad({
          macro: S.valveOpen
            ? '活塞开启：稀盐酸淹没多孔隔板上的块状大理石，表面持续冒出无色 CO₂ 气泡；通入澄清石灰水变白色浑浊。'
            : '活塞关闭：继续产生的 CO₂ 无法排出使瓶内气压升至 ~113 kPa，把稀盐酸压回长颈漏斗，液面降到隔板以下，固液分离反应自停！',
          micro: '酸中 H⁺ 与大理石 CaCO₃ 作用生成不稳定 H₂CO₃ 立即分解为 CO₂ 分子逸出；粉末固体会漏过隔板孔隙，故不可用多孔隔板控停。',
          symbol: '制备：CaCO₃ + 2HCl == CaCl₂ + H₂O + CO₂↑ ｜ 检验：CO₂ + Ca(OH)₂ == CaCO₃↓ + H₂O'
        });
      }
    }

    var origRenderControls = renderControls;
    renderControls = function () {
      origRenderControls();
      syncGasTriad();
    };

    ctx.setHint('左上角可切换 O₂ 两种制法与 CO₂ 多孔隔板随开随停装置；右侧可动手操作活塞控速、木条验满与澄清石灰水检验');
    rebuildPipe();
    renderControls();
    renderDataTable();
    drawInsetChart();

    return {
      reset: function () {
        historyPts = [{ t: 0, v: 0, p: 101.3 }];
        S.timeSec = 0;
        lastSampleT = 0;
        S.hasCotton = true;
        S.dropRate = 60;
        logs = [];
        switchMode('h2o2');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
