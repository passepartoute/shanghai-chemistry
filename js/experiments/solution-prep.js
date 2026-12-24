/* =========================================================================
   3D 互动实验 #07：一定溶质质量分数氯化钠溶液的配制（九全 专题7·课题3 · 上海操作考王牌）
   完整还原上海 15 分钟化学实验操作考真题（支持 50g 6% / 50g 10% / 50g 16% 三档配方）：
   - 左侧 3D 托盘天平：称量纸 + NaCl 晶堆 + 砝码 + 游码（支持演示“左码右物且动游码”导致溶质偏少！）
   - 中间 3D 50mL 量筒 + 悬空胶头滴管（右上角联动高清凹液面放大窗：平视 vs 俯视读大实少 vs 仰视读小实多！）
   - 右侧 3D 溶解烧杯 + 玻璃棒搅拌 + 细口试剂瓶贴标准标签（如「NaCl 溶液  6%」）
   ========================================================================= */
CHEM.registerExperiment('solution-prep', {
  questions: [
    {
      q: '用氯化钠固体和水配制 50 g 溶质质量分数为 6% 的氯化钠溶液，完整的五个实验步骤依次是什么？需要称取多少克 NaCl、量取多少毫升水？',
      a: '五步骤：① 计算 → ② 称量 → ③ 量取 → ④ 溶解 → ⑤ 装瓶贴标签。需称取 m(NaCl) = 50 g × 6% = 3.0 g；需水 50 − 3.0 = 47.0 g，合 47.0 mL（选用 50 mL 量筒 + 胶头滴管）！'
    },
    {
      q: '切到配方「50g · 16% 溶液（需 8.0 g NaCl = 5g 砝码 + 3.0g 游码）」并开启右侧「模拟左码右物反放」：实际称得的 NaCl 质量变成了多少？最终溶液质量分数偏大还是偏小？',
      a: '左物右码时 m(物) = m(砝码) + m(游码)；若放反成“左码右物”，则 m(砝码) = m(物) + m(游码)，故实际 m(NaCl) = 5 g − 3.0 g = 2.0 g！溶质大幅偏少，导致配出的溶液溶质质量分数严重偏小！'
    },
    {
      q: '在「量筒量水视角」中切到「👁↘ 俯视读数」观察右上角凹液面放大窗：为了对齐 47.0 mL 刻度线，实际量取的水比 47.0 mL 多了还是少了？最终溶液偏浓还是偏稀？',
      a: '俯视时视线斜向下穿过前壁更高刻度（“俯视读大实少”），还没加够 47 mL 水就以为到刻度了！实际取水偏少（仅约 44.5 mL），溶剂偏少导致配出的溶液溶质质量分数偏大（偏浓）！'
    },
    {
      q: '再切到「👁↗ 仰视读数」：实际量取的水有什么变化？如果“量筒量好水往烧杯倾倒时洒出了一部分水”，又会使质量分数怎样偏离？',
      a: '仰视时“读小实多”，实际量取的水偏多（约 49.5 mL），溶剂偏多使溶质质量分数偏小（偏稀）！而若把量好的水倒入烧杯时溅出，进入烧杯的实际溶剂变少，则会使溶质质量分数偏大！'
    },
    {
      q: '为了少洗一个烧杯，能不能把称好的 3.0 g 氯化钠固体直接倒进 50 mL 量筒里加水搅拌溶解？',
      a: '绝对不行！量筒只是用来量度液体体积的计量玻璃仪器，既不能用来配制和溶解溶液，也不能作反应容器，更不能加热！'
    },
    {
      q: '配好的溶液装入细口试剂瓶后，标签上必须写明哪两项核心信息？倾倒装瓶时若有少量配好的溶液洒在桌面上，会影响瓶内溶液的溶质质量分数吗？',
      a: '标签上必须写明：① 溶液名称（氯化钠溶液 / NaCl 溶液）；② 溶质质量分数（如 6%）。装瓶时洒出少量已配匀的溶液，由于溶液具有均一性，瓶内剩余溶液的溶质质量分数完全不变！'
    }
  ],

  pitfalls: [
    { wrong: '称取 8.0 g 氯化钠（5 g 砝码 + 3.0 g 游码）时不小心把药品和砝码放反了，实际还是称得了 8.0 g。', why: '错！左码右物且动了游码时，实际药品质量 = 砝码 − 游码 = 5.0 g − 3.0 g = 2.0 g，导致溶质质量分数严重偏小！（若未用游码如整 5 g 则无影响）' },
    { wrong: '用量筒量取 47 mL 水时俯视读数，读数偏大所以量出来的水偏多，溶液偏稀。', why: '因果推反了！俯视是“读数比实际大”，当你眼睛看到 47 mL 刻度时，真实液面还在 47 mL 下方（水加少了），溶剂偏少所以配出的溶液溶质质量分数偏大（偏浓）！' },
    { wrong: '将配制好的 6% 氯化钠溶液转移到细口试剂瓶时不慎洒出少量，瓶内溶液质量分数变小。', why: '错！已经完全溶解混匀的溶液具有均一性，装瓶时洒出部分溶液，溶质和溶剂按同比例减少，剩余溶液溶质质量分数仍为 6% 不变！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var RECIPES = {
      '6':  { pct: 6,  totalG: 50, saltG: 3.0, waterMl: 47.0, weightG: 0,  riderG: 3.0 },
      '10': { pct: 10, totalG: 50, saltG: 5.0, waterMl: 45.0, weightG: 5,  riderG: 0.0 },
      '16': { pct: 16, totalG: 50, saltG: 8.0, waterMl: 42.0, weightG: 5,  riderG: 3.0 }
    };

    var S = {
      recipeKey: '16',       // 默认选 16% (8.0g = 5g砝码 + 3.0g游码)，能最直观演示左码右物误差！也可切 6%(上海真题) / 10%
      focusView: 'cylinder', // 'balance' | 'cylinder' —— 控制右上角放大窗看天平还是看量筒凹液面
      reversedPan: false,    // false = 左物右码(规范), true = 左码右物(反例)
      impureSalt: false,     // 食盐含泥沙杂质或受潮
      eyeMode: 'level',      // 'level'(平视) | 'down'(俯视) | 'up'(仰视)
      spilledWater: false,   // 量好的水往烧杯倒时洒出
      stirring: true,
      bottled: false
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 7.8, 0), distance: 54, theta: 0.1, phi: 1.22, minDist: 26, maxDist: 98
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(60, 30));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button data-rc="6">配方A：50g · 6% (操作考原题)</button>' +
        '<button data-rc="10">配方B：50g · 10%</button>' +
        '<button class="active" data-rc="16">配方C：50g · 16% (含砝码+游码)</button>' +
      '</div>';

    /* ==================== 左区：3D 托盘天平（x = -16） ==================== */
    var balGroup = new T.Group();
    balGroup.position.set(-16, 0, 0);
    balGroup.add(tk.makePlinth(11.6, 1.4, 6.8, 0x38bdf8));

    var pillar = tk.cyl(0.55, 0.72, 6.2, 0x475569, { metalness: 0.6 }, 18);
    pillar.position.y = 4.5;
    balGroup.add(pillar);

    // 分度盘背板
    var dialBoard = tk.box(2.8, 2.6, 0.25, 0xf8fafc, { roughness: 0.3 });
    dialBoard.position.set(0, 6.6, -0.35);
    balGroup.add(dialBoard);

    // 横梁组
    var beamGroup = new T.Group();
    beamGroup.position.y = 7.7;
    var beamBar = tk.box(11.4, 0.55, 0.65, 0xcbd5e1, { metalness: 0.8, roughness: 0.22 });
    beamGroup.add(beamBar);
    var pointerNeedle = tk.cyl(0.09, 0.04, 2.8, 0xef4444, {}, 10);
    pointerNeedle.position.set(0, -1.4, 0.25);
    beamGroup.add(pointerNeedle);

    // 游码滑块
    var riderMesh = tk.box(0.55, 0.7, 0.82, 0x2563eb, { metalness: 0.4 });
    riderMesh.position.set(0, 0.1, 0.1);
    beamGroup.add(riderMesh);

    // 左右托盘 + 白色称量纸
    var leftPanG = new T.Group();
    leftPanG.position.set(-5.0, 0.9, 0);
    leftPanG.add(tk.cyl(0.18, 0.18, 1.2, 0x94a3b8, { metalness: 0.8 }, 12));
    var lTray = tk.cyl(2.4, 2.2, 0.25, 0xe2e8f0, { metalness: 0.75, roughness: 0.25 }, 24);
    lTray.position.y = 0.65;
    leftPanG.add(lTray);
    var lPaper = tk.box(3.1, 0.06, 3.1, 0xffffff, { roughness: 0.9 });
    lPaper.position.y = 0.81;
    leftPanG.add(lPaper);
    beamGroup.add(leftPanG);

    var rightPanG = new T.Group();
    rightPanG.position.set(5.0, 0.9, 0);
    rightPanG.add(tk.cyl(0.18, 0.18, 1.2, 0x94a3b8, { metalness: 0.8 }, 12));
    var rTray = tk.cyl(2.4, 2.2, 0.25, 0xe2e8f0, { metalness: 0.75, roughness: 0.25 }, 24);
    rTray.position.y = 0.65;
    rightPanG.add(rTray);
    var rPaper = tk.box(3.1, 0.06, 3.1, 0xffffff, { roughness: 0.9 });
    rPaper.position.y = 0.81;
    rightPanG.add(rPaper);
    beamGroup.add(rightPanG);

    // 洁白 NaCl 固体堆 & 黄铜 5g 砝码（可根据“左物右码 / 左码右物”互换托盘位置！）
    var saltPile = new T.Mesh(new T.ConeGeometry(1.15, 1.05, 22), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }));
    beamGroup.add(saltPile);

    var brassWeight = new T.Group();
    var wBody = tk.cyl(0.72, 0.72, 1.25, 0xd4af37, { metalness: 0.75, roughness: 0.25 }, 20);
    wBody.position.y = 0.62;
    brassWeight.add(wBody);
    var wKnob = tk.cyl(0.32, 0.26, 0.4, 0xd4af37, { metalness: 0.75, roughness: 0.25 }, 14);
    wKnob.position.y = 1.42;
    brassWeight.add(wKnob);
    beamGroup.add(brassWeight);

    balGroup.add(beamGroup);
    scene.add(balGroup);

    /* ==================== 中区：3D 50mL 量筒 + 悬空胶头滴管（x = 0） ==================== */
    var cylGroup = new T.Group();
    cylGroup.position.set(0, 0, 0);
    var cylBase = tk.cyl(2.4, 2.7, 0.45, 0xcbd5e1, { transparent: true, opacity: 0.65 }, 24);
    cylBase.position.y = 0.22;
    cylGroup.add(cylBase);
    var cylWall = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 13.5, 32, 1, true), ck.glassMaterial(0.3));
    cylWall.position.y = 7.2;
    cylGroup.add(cylWall);
    var cylRim = new T.Mesh(new T.TorusGeometry(1.5, 0.11, 10, 28), new T.MeshStandardMaterial({ color: 0xcbd5e1 }));
    cylRim.rotation.x = Math.PI / 2;
    cylRim.position.y = 13.95;
    cylGroup.add(cylRim);

    // 量筒刻度贴图
    var cylScaleTex = tk.makeCanvasTexture(96, 320, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = 'rgba(241,245,249,0.88)';
      c.fillStyle = 'rgba(241,245,249,0.95)';
      c.font = 'bold 18px sans-serif';
      for (var v = 10; v <= 50; v += 5) {
        var py = h - (v / 54) * (h - 20) - 8;
        var maj = v % 10 === 0;
        c.lineWidth = maj ? 3 : 1.6;
        c.beginPath(); c.moveTo(16, py); c.lineTo(maj ? 52 : 36, py); c.stroke();
        if (maj) c.fillText(String(v), 56, py + 6);
      }
    });
    var cylScaleMesh = new T.Mesh(
      new T.CylinderGeometry(1.53, 1.53, 12.6, 16, 1, true, -0.45, 0.9),
      new T.MeshBasicMaterial({ map: cylScaleTex, transparent: true, depthWrite: false })
    );
    cylScaleMesh.position.y = 6.9;
    cylGroup.add(cylScaleMesh);

    var cylWater = new T.Mesh(
      new T.CylinderGeometry(1.36, 1.36, 1, 28),
      new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, depthWrite: false })
    );
    cylGroup.add(cylWater);

    // 垂直悬空胶头滴管（四不要标准示范！）
    var dropperG = new T.Group();
    dropperG.position.set(0, 17.8, 0);
    var rubberBulb = new T.Mesh(new T.SphereGeometry(0.68, 16, 14), new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 }));
    rubberBulb.scale.set(0.88, 1.45, 0.88);
    rubberBulb.position.y = 1.6;
    dropperG.add(rubberBulb);
    var glassPipette = tk.cyl(0.22, 0.10, 3.2, 0xe2e8f0, { transparent: true, opacity: 0.65 }, 14);
    glassPipette.position.y = -0.5;
    dropperG.add(glassPipette);
    cylGroup.add(dropperG);
    scene.add(cylGroup);

    /* ==================== 右区：3D 溶解烧杯 + 贴签细口试剂瓶（x = +15） ==================== */
    var mixGroup = new T.Group();
    mixGroup.position.set(12.5, 0, 0);
    var mixBeaker = ck.makeBeaker(3.6, 8.8);
    mixBeaker.setLiquid(4.6, 0x7dd3fc, 0.34);
    mixGroup.add(mixBeaker.group);

    var stirPivot = new T.Group();
    stirPivot.position.set(0, 5.8, 0);
    var stirRod = tk.cyl(0.15, 0.15, 11.8, 0xe0f2fe, { transparent: true, opacity: 0.75 }, 12);
    stirRod.position.set(1.1, 1.5, 0);
    stirRod.rotation.z = -0.14;
    stirPivot.add(stirRod);
    mixGroup.add(stirPivot);

    // 细口试剂瓶 + 白底黑字规范标签！
    var bottleGroup = new T.Group();
    bottleGroup.position.set(8.2, 0, 0);
    var bBody = tk.cyl(2.2, 2.2, 6.2, 0xe0f2fe, { transparent: true, opacity: 0.35, roughness: 0.12 }, 28);
    bBody.position.y = 3.1;
    bottleGroup.add(bBody);
    var bShoulder = tk.cyl(0.85, 2.2, 1.4, 0xe0f2fe, { transparent: true, opacity: 0.35, roughness: 0.12 }, 28);
    bShoulder.position.y = 6.9;
    bottleGroup.add(bShoulder);
    var bNeck = tk.cyl(0.85, 0.85, 1.4, 0xe0f2fe, { transparent: true, opacity: 0.38 }, 22);
    bNeck.position.y = 8.3;
    bottleGroup.add(bNeck);
    var bStopper = tk.cyl(0.95, 0.78, 1.1, 0xf8fafc, { roughness: 0.45 }, 20);
    bStopper.position.y = 9.4;
    bottleGroup.add(bStopper);
    var bLiq = tk.cyl(2.02, 2.02, 4.4, 0x7dd3fc, { transparent: true, opacity: 0.42 }, 24);
    bLiq.position.y = 2.3;
    bottleGroup.add(bLiq);

    var labelTex = tk.makeCanvasTexture(256, 140, function () {});
    var labelPatch = new T.Mesh(
      new T.CylinderGeometry(2.24, 2.24, 2.5, 20, 1, true, -0.65, 1.3),
      new T.MeshBasicMaterial({ map: labelTex })
    );
    labelPatch.position.y = 3.4;
    bottleGroup.add(labelPatch);
    mixGroup.add(bottleGroup);
    scene.add(mixGroup);

    function updateBottleLabel() {
      var rc = RECIPES[S.recipeKey];
      var c = labelTex.ctx, w = labelTex.canvas.width, h = labelTex.canvas.height;
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#dc2626'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#0f172a'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center';
      c.fillText('NaCl 溶液', w / 2, 58);
      c.fillStyle = '#2563eb'; c.font = 'bold 42px sans-serif';
      c.fillText(rc.pct + '%', w / 2, 112);
      labelTex.needsUpdate = true;
    }

    /* ---------- 定量误差核算核心函数 ---------- */
    function computeActual() {
      var rc = RECIPES[S.recipeKey];
      // 1) 实际称得的纯 NaCl 质量
      var rawSalt = rc.saltG;
      if (S.reversedPan && rc.weightG > 0 && rc.riderG > 0) {
        // 左码右物且用了游码：m(物) = m(砝码) - m(游码)！
        rawSalt = Math.max(0, rc.weightG - rc.riderG);
      } else if (S.reversedPan && rc.weightG === 0) {
        // 只用游码没放砝码却放右盘：天平根本无法平衡（重偏右）
        rawSalt = 0;
      }
      var pureSalt = S.impureSalt ? rawSalt * 0.88 : rawSalt;

      // 2) 实际量取并倒入烧杯的水体积 (mL = g)
      var measuredWater = rc.waterMl;
      if (S.eyeMode === 'down') measuredWater = rc.waterMl - 2.6; // 俯视：读大实少！
      else if (S.eyeMode === 'up') measuredWater = rc.waterMl + 2.6; // 仰视：读小实多！
      var beakerWater = S.spilledWater ? measuredWater - 2.2 : measuredWater;

      var totalSol = pureSalt + beakerWater;
      var actualPct = totalSol > 0 ? (pureSalt / totalSol) * 100 : 0;
      return {
        rc: rc,
        rawSalt: rawSalt,
        pureSalt: pureSalt,
        measuredWater: measuredWater,
        beakerWater: beakerWater,
        actualPct: actualPct,
        diffPct: actualPct - rc.pct
      };
    }

    /* ---------- 3D 悬浮标签 ---------- */
    var labBal = stage.addLabel('', function () { return new T.Vector3(-16, 13.2, 0); }, 'blue');
    var labCyl = stage.addLabel('', function () { return new T.Vector3(0, 21.2, 0); }, 'teal');
    var labMix = stage.addLabel('', function () { return new T.Vector3(16, 12.2, 0); }, 'orange');

    /* ---------- 右上角 2D 双模放大窗（量筒凹液面 / 天平分度盘+游码） ---------- */
    var insetCanvas = ctx.useInset('量筒凹液面视线放大', '平视准确');
    insetCanvas.width = 240;
    insetCanvas.height = 178;
    var insetCtx = insetCanvas.getContext('2d');

    function syncVisualsAndInset() {
      var res = computeActual();
      var rc = res.rc;

      // 更新天平托盘物品摆放（正常左物右码 vs 反放左码右物）
      saltPile.position.set(S.reversedPan ? 5.0 : -5.0, 2.22, 0);
      var sScale = 0.65 + (res.rawSalt / 8) * 0.55;
      saltPile.scale.set(sScale, Math.max(0.15, sScale), sScale);
      saltPile.visible = res.rawSalt > 0.05;

      brassWeight.visible = rc.weightG > 0;
      brassWeight.position.set(S.reversedPan ? -5.0 : 5.0, 1.72, 0);

      // 游码位置（横梁刻度 -2.5 ~ +2.5）
      riderMesh.position.x = -2.2 + (rc.riderG / 5) * 4.4;

      // 量筒真实液柱高度
      var wH = (res.measuredWater / 50) * 12.2;
      cylWater.scale.set(1, Math.max(0.2, wH), 1);
      cylWater.position.y = 0.45 + wH / 2;

      // 细口瓶显隐与标签
      bLiq.visible = S.bottled;
      mixBeaker.setLiquid(S.bottled ? 1.0 : 4.8, 0x7dd3fc, 0.36);
      updateBottleLabel();

      // 右上角放大窗绘制
      if (S.focusView === 'balance') {
        var unbal = (S.reversedPan && rc.weightG === 0) ? 1.5 : 0;
        ctx.setInsetTitle('托盘天平游码与指针', S.reversedPan ? '左码右物!' : '左物右码');
        ck.drawBalanceInset(insetCtx, insetCanvas.width, insetCanvas.height, unbal, rc.riderG, '实取 ' + res.rawSalt.toFixed(1) + 'g');
      } else {
        var subText = S.eyeMode === 'level' ? '平视准确' : (S.eyeMode === 'down' ? '俯视偏浓!' : '仰视偏稀!');
        ctx.setInsetTitle('50mL 量筒凹液面放大', subText);
        ck.drawCylinderMeniscusInset(insetCtx, insetCanvas.width, insetCanvas.height, res.measuredWater, 50, S.eyeMode, rc.waterMl);
      }

      labBal.set('② 称量：实得纯NaCl ' + res.pureSalt.toFixed(2) + ' g' + (S.reversedPan ? ' (反放!)' : ''));
      labCyl.set('③ 量水：实取 ' + res.measuredWater.toFixed(1) + ' mL (' + (S.eyeMode === 'level' ? '平视' : (S.eyeMode === 'down' ? '俯视少水' : '仰视多水')) + ')');
      labMix.set('④⑤ 实配浓度：' + res.actualPct.toFixed(2) + '% (目标 ' + rc.pct + '%)');

      ctx.setReadouts([
        { label: '目标配方', value: '50g · ' + rc.pct + '%' },
        { label: '实得纯NaCl', value: res.pureSalt.toFixed(2) + ' g' },
        { label: '入杯水量', value: res.beakerWater.toFixed(1) + ' mL' },
        { label: '实配质量分数', value: res.actualPct.toFixed(2) + '%' }
      ]);
    }

    function renderDataTable() {
      ctx.setDataCount(logs.length);
      var rows = logs.map(function (r, idx) {
        return '<tr><td>#' + (idx + 1) + '</td><td>' + r.target + '%</td><td>' + r.salt + 'g</td><td>' + r.water + 'mL</td><td><b>' + r.actual + '%</b></td><td>' + r.verdict + '</td></tr>';
      }).join('');
      ctx.sideDataEl.innerHTML =
        '<strong style="font-size:13px;display:block;margin-bottom:8px;">溶液配制与误差对照实验记录表</strong>' +
        (logs.length
          ? '<table class="data-table"><thead><tr><th>次</th><th>目标</th><th>纯盐</th><th>实水</th><th>实测w</th><th>误差结论</th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<p class="muted" style="font-size:12.5px;">切换平视/俯视/仰视或左码右物后，点「记录本组配制结果」对比浓度偏差。</p>');
    }

    function renderControls() {
      var res = computeActual();
      var rc = res.rc;
      var verdictCls = Math.abs(res.diffPct) < 0.05 ? 'ok' : 'bad';
      var verdictTxt = Math.abs(res.diffPct) < 0.05
        ? '✓ 精准达标！实配溶质质量分数 w = ' + res.actualPct.toFixed(2) + '%（与目标 ' + rc.pct + '.00% 完全一致）'
        : (res.diffPct > 0
            ? '↑ 浓度偏大（偏浓）：实配 w = ' + res.actualPct.toFixed(2) + '% > ' + rc.pct + '%（原因：溶剂水偏少！）'
            : '↓ 浓度偏小（偏稀）：实配 w = ' + res.actualPct.toFixed(2) + '% < ' + rc.pct + '%（原因：溶质偏少或量水偏多！）');

      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 计算与放大窗切换 <span>50g · ' + rc.pct + '%</span></h5>' +
          '<div style="font-size:12.5px;color:#334155;margin-bottom:7px;">' +
            '需称 NaCl：<b>' + rc.saltG.toFixed(1) + ' g</b>（砝码 ' + rc.weightG + 'g + 游码 ' + rc.riderG.toFixed(1) + 'g）· 需量水：<b>' + rc.waterMl.toFixed(1) + ' mL</b>' +
          '</div>' +
          '<div class="seg" id="sp-focus" style="width:100%;">' +
            '<button style="flex:1;" class="' + (S.focusView === 'balance' ? 'active' : '') + '" data-fv="balance">🔍 放大看天平游码</button>' +
            '<button style="flex:1;" class="' + (S.focusView === 'cylinder' ? 'active' : '') + '" data-fv="cylinder">🔍 放大看量筒凹液面</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>③ 量筒读数视角（中考误差高频题！）</h5>' +
          '<div class="seg" id="sp-eye" style="width:100%;">' +
            '<button style="flex:1;" class="' + (S.eyeMode === 'level' ? 'active' : '') + '" data-ey="level">👁 平视(标准)</button>' +
            '<button style="flex:1;" class="' + (S.eyeMode === 'down' ? 'active' : '') + '" data-ey="down">👁↘ 俯视</button>' +
            '<button style="flex:1;" class="' + (S.eyeMode === 'up' ? 'active' : '') + '" data-ey="up">👁↗ 仰视</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>②④⑤ 常见失误模拟开关（排坑演练）</h5>' +
          '<label class="toggle"><span>模拟天平“左码右物”放反（体验游码减法坑！）</span><input type="checkbox" id="sp-rev" ' + (S.reversedPan ? 'checked' : '') + '></label>' +
          '<label class="toggle"><span>模拟粗盐不纯含水分/杂质（溶质偏少）</span><input type="checkbox" id="sp-imp" ' + (S.impureSalt ? 'checked' : '') + '></label>' +
          '<label class="toggle"><span>模拟量好的水往烧杯倒时洒出（溶剂偏少）</span><input type="checkbox" id="sp-spill" ' + (S.spilledWater ? 'checked' : '') + '></label>' +
          '<div style="display:flex;gap:6px;margin-top:8px;">' +
            '<button class="btn small ' + (S.bottled ? 'teal' : 'primary') + '" style="flex:1;" id="sp-bottle">' + (S.bottled ? '🏷️ 已装入细口瓶贴签' : '🫙 溶解完毕 → 装瓶贴标签') + '</button>' +
            '<button class="btn small" id="sp-log">📝 记入表格</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>定量浓度核算与误差判定</h5>' +
          '<div class="check ' + verdictCls + '">' + verdictTxt + '</div>' +
        '</div>';

      ctx.sideLabEl.querySelectorAll('#sp-focus button').forEach(function (b) {
        b.addEventListener('click', function () {
          S.focusView = b.dataset.fv;
          syncVisualsAndInset();
          renderControls();
        });
      });

      ctx.sideLabEl.querySelectorAll('#sp-eye button').forEach(function (b) {
        b.addEventListener('click', function () {
          S.eyeMode = b.dataset.ey;
          S.focusView = 'cylinder';
          syncVisualsAndInset();
          renderControls();
        });
      });

      ctx.sideLabEl.querySelector('#sp-rev').addEventListener('change', function (e) {
        S.reversedPan = e.target.checked;
        S.focusView = 'balance';
        syncVisualsAndInset();
        renderControls();
      });
      ctx.sideLabEl.querySelector('#sp-imp').addEventListener('change', function (e) {
        S.impureSalt = e.target.checked;
        syncVisualsAndInset();
        renderControls();
      });
      ctx.sideLabEl.querySelector('#sp-spill').addEventListener('change', function (e) {
        S.spilledWater = e.target.checked;
        syncVisualsAndInset();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#sp-bottle').addEventListener('click', function () {
        S.bottled = !S.bottled;
        syncVisualsAndInset();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#sp-log').addEventListener('click', function () {
        var r = computeActual();
        logs.unshift({
          target: r.rc.pct,
          salt: r.pureSalt.toFixed(2),
          water: r.beakerWater.toFixed(1),
          actual: r.actualPct.toFixed(2),
          verdict: Math.abs(r.diffPct) < 0.05 ? '✓ 准确' : (r.diffPct > 0 ? '↑ 偏大' : '↓ 偏小')
        });
        renderDataTable();
        ctx.toast('已记录实配浓度：' + r.actualPct.toFixed(2) + '%');
      });
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.recipeKey = b.dataset.rc;
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
        syncVisualsAndInset();
        renderControls();
      });
    });

    stage.onFrame(function (dt, nowSec) {
      if (S.stirring && !S.bottled) {
        stirPivot.rotation.y = nowSec * 3.8;
      }
      // 胶头滴管轻微呼吸悬空动画
      dropperG.position.y = 17.6 + Math.sin(nowSec * 2.5) * 0.18;
    });

    ctx.initQuests([
      { id: 'sp-std',  short: '满分平视装瓶贴签', label: '在左物右码 + 平视凹液面无失误状态下点击「装瓶贴标签」配出精准浓度' },
      { id: 'sp-down', short: '透视俯视偏浓机理', label: '切换量筒为「俯视」视角，观察右上角视线穿透图验证“读大实少→浓度偏大”' },
      { id: 'sp-rev',  short: '验证左码右物减法坑', label: '开启天平「左码右物」放反开关，验证动游码时 m(实) = m(码) − m(游)' }
    ]);

    var origSyncSp = syncVisualsAndInset;
    syncVisualsAndInset = function () {
      origSyncSp();
      var r = computeActual();
      if (S.bottled && Math.abs(r.diffPct) < 0.05) ctx.completeQuest('sp-std');
      if (S.eyeMode === 'down') ctx.completeQuest('sp-down');
      if (S.reversedPan) ctx.completeQuest('sp-rev');

      ctx.setTriad({
        macro: '天平称得固体 ' + r.pureSalt.toFixed(2) + ' g，量筒在【' + (S.eyeMode === 'level' ? '平视标准' : S.eyeMode === 'down' ? '俯视(读大实少)' : '仰视(读小实多)') + '】下实取水 ' + r.beakerWater.toFixed(1) + ' mL，烧杯内玻璃棒搅拌至无色透明均一溶液' + (S.bottled ? '，已装入细口试剂瓶贴妥标签。' : '。'),
        micro: 'NaCl 晶体在水中解离为水合 Na⁺ 与水合 Cl⁻ 均匀分布在 H₂O 分子间；搅拌仅加快离子扩散速率。已混匀溶液具有均一性，装瓶洒出少量并不改变单位体积内离子与水分子比例！',
        symbol: 'w(NaCl) = m(溶质) / [m(溶质) + m(水)] × 100% = ' + r.pureSalt.toFixed(2) + ' / (' + r.pureSalt.toFixed(2) + ' + ' + r.beakerWater.toFixed(1) + ') × 100% = ' + r.actualPct.toFixed(2) + '%（目标 ' + r.rc.pct + '%）'
      });
    };

    ctx.setHint('切换右侧「平视 / 俯视 / 仰视」观察右上角量筒凹液面穿透视线，或开启「左码右物」验证游码误差');
    syncVisualsAndInset();
    renderControls();
    renderDataTable();

    return {
      reset: function () {
        S.recipeKey = '16';
        S.focusView = 'cylinder';
        S.reversedPan = false;
        S.impureSalt = false;
        S.eyeMode = 'level';
        S.spilledWater = false;
        S.bottled = false;
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x.dataset.rc === '16'); });
        syncVisualsAndInset();
        renderControls();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
