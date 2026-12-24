/* =========================================================================
   3D 互动实验 #03：测定空气中氧气的含量（八全 专题3·课题1）
   - 5 等分刻度集气瓶（瓶底预留少量水吸热吸收白烟）+ 燃烧匙红磷（或木炭反例）+ 弹簧夹 + 烧杯倒吸水
   - 右上角同步绘制上海中考高频「密闭集气瓶数字化压强传感器 p-t 曲线」（先放热升压 → 耗氧冷却降压至 ~80 kPa → 开夹回升 101.3 kPa）
   - 完整模拟标准 1/5（~21%）以及「未冷却提前开夹(<1/5)」「红磷不足(<1/5)」「伸入太慢(>1/5)」「木炭替代(≈0)」四大经典误差/反例！
   ========================================================================= */
CHEM.registerExperiment('air-oxygen', {
  questions: [
    {
      q: '观察燃烧时的集气瓶内部：红磷剧烈燃烧产生大量白色固体小颗粒，实验现象应该严格描述为产生大量“白烟”还是“白雾”？集气瓶底预先装少量水有什么作用？',
      a: '必须描述为产生大量【白烟】（五氧化二磷 P₂O₅ 是固体小颗粒；“雾”是小液滴，写白雾或白色烟雾直接扣分！）。瓶底预留少量水的作用是：① 加快集气瓶冷却；② 吸收有毒的五氧化二磷白烟防止污染空气。'
    },
    {
      q: '观察右上角数字化压强传感器 p-t 曲线：为什么红磷刚点燃伸入瓶内时，瓶内气压不是立刻下降，而是先向上凸起升高了一段，随后才下降到约 80 kPa？',
      a: '因为红磷燃烧是剧烈【放热】反应！刚燃烧时温度急剧升高引起的气体热膨胀增压效应，大于消耗氧气引起的减压效应，故压强先短暂升高；随着氧气耗尽且温度逐渐冷却回室温，压强才显著降至约 80 kPa（减少约 1/5）。'
    },
    {
      q: '切到「未等冷却提前开夹」或「红磷不足」模式做一次实验：倒吸入集气瓶的水面为什么达不到刻度 1（< 1/5）？哪种失误反而会导致进水超过 1/5？',
      a: '① 进水 < 1/5 的三大原因：红磷量不足（O₂ 未耗尽）、装置漏气（外界空气漏入）、未冷却至室温就打开弹簧夹（瓶内气体热胀压强大）；② 进水 > 1/5 的原因：点燃红磷后伸入过慢（瓶内部分空气受热膨胀逸出）或弹簧夹未夹紧！'
    },
    {
      q: '切到「反例：改用木炭代替红磷」：木炭明明也能在瓶内燃烧消耗氧气，为什么冷却后打开弹簧夹几乎没有水倒吸进来？如果非要用木炭，瓶底的水该换成什么溶液？',
      a: '因为木炭燃烧消耗 O₂ 的同时生成了同体积的气态 CO₂（C + O₂ ==(点燃)== CO₂），冷却后瓶内气体分子总数和压强几乎不变，无法形成压强差！若改用氢氧化钠（NaOH）浓溶液吸收生成的 CO₂，才能重新形成负压。'
    }
  ],

  pitfalls: [
    { wrong: '红磷在空气中剧烈燃烧，产生大量浓厚的白色烟雾。', why: '错！P₂O₅ 是白色固体小颗粒，只能叫“白烟”；“雾”是小液滴（如浓盐酸白雾），写“白雾”或“烟雾”均扣分！' },
    { wrong: '可以用木炭代替红磷在集气瓶中燃烧来测定空气中氧气含量。', why: '错！木炭燃烧消耗 O₂ 的同时生成等体积气态 CO₂，冷却后瓶内压强几乎不减小，水无法倒吸入瓶。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      scenario: 'standard', // 'standard' | 'less-p' | 'slow-insert' | 'charcoal'
      phase: 'idle',        // 'idle' | 'burning' | 'cooling' | 'opened'
      burnProg: 0,          // 0..1
      tempC: 20.0,          // 20..190..20
      clampOpen: false,
      waterFrac: 0,         // 倒吸占原空气体积分数 0..0.35
      targetFrac: 0,
      pressureKpa: 101.3,
      timeSec: 0
    };

    var pHistory = [{ t: 0, p: 101.3 }];
    var lastSample = 0;
    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 7.6, 0), distance: 46, theta: 0.12, phi: 1.20, minDist: 24, maxDist: 86
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-scn="standard">① 标准足量红磷</button>' +
        '<button data-scn="less-p">② 误差：红磷不足</button>' +
        '<button data-scn="slow-insert">③ 误差：伸入太慢</button>' +
        '<button data-scn="charcoal">④ 反例：木炭替代</button>' +
      '</div>';

    /* ==================== 3D 五等分刻度集气瓶 + 燃烧匙 + 弹簧夹 + 烧杯 ==================== */
    var jarX = -6.2, beakerX = 7.8;
    var jarPlinth = tk.makePlinth(9.4, 0.8, 9.4, 0x0d9488);
    jarPlinth.position.set(jarX, 0, 0);
    scene.add(jarPlinth);

    // 集气瓶高 11.2（底部 1.2 为预留底水，上方 10.0 空气柱严格分为 5 等份，每份高 2.0！）
    var jarWall = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 11.4, 34, 1, true), ck.glassMaterial(0.26));
    jarWall.position.set(jarX, 6.5, 0);
    scene.add(jarWall);
    var jarBot = tk.cyl(3.4, 3.4, 0.3, 0xcbd5e1, { transparent: true, opacity: 0.55 }, 34);
    jarBot.position.set(jarX, 0.95, 0);
    scene.add(jarBot);

    // 集气瓶 1/5 ~ 5/5 刻度贴图（位于 y = 2.2 ~ 12.2 空气柱区间）
    var markTex = tk.makeCanvasTexture(160, 320, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      for (var i = 1; i <= 5; i++) {
        var py = h - (i / 5) * (h - 24) - 12;
        c.strokeStyle = i === 1 ? '#2dd4bf' : 'rgba(241, 245, 249, 0.85)';
        c.lineWidth = i === 1 ? 5 : 3;
        c.beginPath(); c.moveTo(24, py); c.lineTo(86, py); c.stroke();
        c.fillStyle = i === 1 ? '#5eead4' : '#f8fafc';
        c.font = 'bold 24px sans-serif';
        c.fillText(i + '/5', 94, py + 8);
      }
    });
    var markPatch = new T.Mesh(
      new T.CylinderGeometry(3.44, 3.44, 10.0, 18, 1, true, -0.4, 0.8),
      new T.MeshBasicMaterial({ map: markTex, transparent: true, depthWrite: false })
    );
    markPatch.position.set(jarX, 7.2, 0);
    scene.add(markPatch);

    // 瓶内水柱（初始底水高 1.1，倒吸后增加 waterFrac * 10.0！）
    var jarWaterMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, depthWrite: false });
    var jarWater = new T.Mesh(new T.CylinderGeometry(3.22, 3.22, 1, 30), jarWaterMat);
    scene.add(jarWater);

    // 双孔橡胶塞 + 燃烧匙 + 红磷/木炭固体 + 火焰 + 白烟粒子群
    var stopper = tk.cyl(3.1, 2.85, 1.3, 0x334155, { roughness: 0.7 }, 28);
    stopper.position.set(jarX, 12.4, 0);
    scene.add(stopper);

    var spoonRod = tk.cyl(0.11, 0.11, 8.2, 0x94a3b8, { metalness: 0.8 }, 10);
    spoonRod.position.set(jarX - 0.6, 9.2, 0);
    scene.add(spoonRod);
    var spoonCup = tk.cyl(0.68, 0.45, 0.55, 0x64748b, { metalness: 0.75 }, 16);
    spoonCup.position.set(jarX - 0.6, 5.1, 0);
    scene.add(spoonCup);

    var fuelMat = new T.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.8 });
    var fuelBall = new T.Mesh(new T.SphereGeometry(0.52, 14, 12), fuelMat);
    fuelBall.scale.set(1, 0.75, 1);
    fuelBall.position.set(jarX - 0.6, 5.45, 0);
    scene.add(fuelBall);

    var flameGeo = new T.SphereGeometry(0.68, 14, 14);
    flameGeo.scale(0.8, 1.7, 0.8);
    var pFlame = new T.Mesh(flameGeo, new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 }));
    pFlame.position.set(jarX - 0.6, 6.3, 0);
    pFlame.visible = false;
    scene.add(pFlame);
    var pLight = new T.PointLight(0xffaa33, 0, 22);
    pLight.position.set(jarX - 0.6, 6.5, 0);
    scene.add(pLight);

    // P₂O₅ 大量白烟微粒云
    var smokes = [];
    var smGeo = new T.SphereGeometry(0.65, 10, 10);
    for (var si = 0; si < 18; si++) {
      var smMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
      var sm = new T.Mesh(smGeo, smMat);
      sm.userData = { a: (si / 18) * Math.PI * 2, r: 0.5 + (si % 3) * 0.75, y: 4.0 + (si % 5) * 1.4, sp: 0.7 + (si % 3) * 0.3 };
      scene.add(sm);
      smokes.push(sm);
    }

    // 右侧盛水烧杯 + 导气管 + 弹簧夹
    var waterBeaker = ck.makeBeaker(3.8, 8.8);
    waterBeaker.setLiquid(6.2, 0x38bdf8, 0.44);
    waterBeaker.group.position.set(beakerX, 0.05, 0);
    scene.add(waterBeaker.group);

    var pipe = ck.makeTube([
      [jarX + 0.9, 11.8, 0], [jarX + 0.9, 14.3, 0], [0.8, 14.3, 0], [beakerX - 1.2, 13.8, 0], [beakerX - 1.2, 1.5, 0]
    ], 0.23, 0xe2e8f0, 0.65);
    scene.add(pipe.mesh);

    // 弹簧夹（夹紧时红色，打开时青绿色！）
    var clampMesh = tk.box(1.3, 1.5, 1.1, 0xdc2626, { metalness: 0.45 });
    clampMesh.position.set(0.8, 14.3, 0);
    scene.add(clampMesh);

    var siphonStream = tk.cyl(0.16, 0.16, 7.5, 0x38bdf8, { transparent: true, opacity: 0.85 }, 12);
    siphonStream.position.set(jarX + 0.9, 8.0, 0);
    siphonStream.visible = false;
    scene.add(siphonStream);

    /* ---------- 3D 标签 ---------- */
    var labJar = stage.addLabel('集气瓶（预留少量底水）', function () { return new T.Vector3(jarX, 13.6, 0); }, 'teal');
    var labClamp = stage.addLabel('弹簧夹：已夹紧', function () { return new T.Vector3(0.8, 16.0, 0); }, 'orange');
    var labBeak = stage.addLabel('烧杯足量水', function () { return new T.Vector3(beakerX, 9.8, 0); }, 'blue');

    /* ---------- 右上角数字化压强传感器 p-t 曲线窗 ---------- */
    var insetCanvas = ctx.useInset('瓶内压强 p-t 传感器曲线', '101.3 kPa');
    var ictx = insetCanvas.getContext('2d');

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      var padL = 34, padR = 12, padT = 16, padB = 22;
      var cw = w - padL - padR, ch = h - padT - padB;
      ictx.strokeStyle = '#cbd5e1';
      ictx.strokeRect(padL, padT, cw, ch);

      // 大气压基准虚线 101.3 kPa (p 范围 65 ~ 135 kPa)
      var yAtm = padT + (1 - (101.3 - 65) / 70) * ch;
      ictx.strokeStyle = '#94a3b8';
      ictx.setLineDash([3, 3]);
      ictx.beginPath(); ictx.moveTo(padL, yAtm); ictx.lineTo(padL + cw, yAtm); ictx.stroke();
      ictx.setLineDash([]);

      ictx.fillStyle = '#64748b';
      ictx.font = 'bold 9.5px sans-serif';
      ictx.fillText('130', 6, padT + 8);
      ictx.fillText('101', 6, yAtm + 3);
      ictx.fillText('75', 10, padT + ch - 4);
      ictx.fillText('时间 t →', padL + cw - 46, h - 5);

      if (pHistory.length > 1) {
        var tMin = pHistory[0].t;
        var tSpan = Math.max(8, pHistory[pHistory.length - 1].t - tMin);
        ictx.strokeStyle = '#0d9488';
        ictx.lineWidth = 2.2;
        ictx.beginPath();
        pHistory.forEach(function (pt, i) {
          var px = padL + ((pt.t - tMin) / tSpan) * cw;
          var py = padT + (1 - Math.max(0, Math.min(1, (pt.p - 65) / 70))) * ch;
          if (i === 0) ictx.moveTo(px, py); else ictx.lineTo(px, py);
        });
        ictx.stroke();
      }
      ctx.setInsetTitle('瓶内压强 p-t 曲线', S.pressureKpa.toFixed(1) + ' kPa');
    }

    function syncWaterMeshes() {
      var hJar = 1.1 + S.waterFrac * 10.0;
      jarWater.scale.set(1, hJar, 1);
      jarWater.position.set(jarX, 1.1 + hJar / 2, 0);
      waterBeaker.setLiquid(Math.max(2.2, 6.2 - S.waterFrac * 7.5), 0x38bdf8, 0.44);
      fuelMat.color.setHex(S.scenario === 'charcoal' ? 0x1e293b : 0x991b1b);
      clampMesh.material.color.setHex(S.clampOpen ? 0x0d9488 : 0xdc2626);
      labClamp.set(S.clampOpen ? '弹簧夹：已打开（水倒吸）' : '弹簧夹：已夹紧');
    }

    function syncTriad() {
      var pctStr = (S.waterFrac * 100).toFixed(1) + '%';
      ctx.setTriad({
        macro: S.phase === 'idle'
          ? ('燃烧匙装有' + (S.scenario === 'charcoal' ? '黑色木炭' : (S.scenario === 'less-p' ? '少量红磷' : '足量暗红色红磷')) + '，弹簧夹已夹紧。点击「点燃并伸入集气瓶」开始。')
          : S.phase === 'burning'
          ? (S.scenario === 'charcoal' ? '木炭发红光放热，生成无色 CO₂ 气体（无白烟）！' : '红磷剧烈燃烧放出大量热，产生大量浓厚【白烟】（P₂O₅ 固体小颗粒）！')
          : S.phase === 'cooling'
          ? ('燃烧停止，白烟逐渐沉降被底水吸收，当前瓶内温度 ' + S.tempC.toFixed(0) + '°C（切记等降回 20°C 室温再开夹，或故意提前开夹体验误差！）。')
          : ('打开弹簧夹后，烧杯中的水在外界大气压作用下倒吸入瓶，最终进水占原空气体积 ' + pctStr + '（理论约 1/5 ≈ 21%）！'),
        micro: S.scenario === 'charcoal'
          ? '每消耗 1 个 O₂ 分子，同时生成 1 个气态 CO₂ 分子补位，冷却后瓶内气体分子总数不变，压强仍为 101.3 kPa，水无法倒吸！'
          : '红磷消耗瓶内占约 1/5 的 O₂ 分子生成固态 P₂O₅（几乎不占气体体积），剩余约 4/5 的 N₂ 分子难溶于水且不支持燃烧；冷却后气体分子减少 1/5，气压降至 ~80 kPa，大气压将水等体积压入补位。',
        symbol: S.scenario === 'charcoal'
          ? '反例：C + O₂ ==(点燃)== CO₂（气态生成物导致 Δp ≈ 0，测氧失败！）'
          : ('4P + 5O₂ ==(点燃)== 2P₂O₅（白烟固体）｜ 当前实测含氧体积分数：' + (S.phase === 'opened' ? pctStr : '待开夹读数'))
      });
    }

    function addLog(modeTxt, openTemp, fracTxt, diag) {
      logs.unshift({ mode: modeTxt, temp: openTemp, frac: fracTxt, diag: diag });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>实验情境</th><th>开夹瓶温</th><th>进水比例</th><th>误差诊断</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.mode + '</td><td>' + r.temp + '</td><td><b>' + r.frac + '</b></td><td>' + r.diag + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function openClampNow() {
      if (S.phase !== 'cooling') return;
      S.clampOpen = true;
      S.phase = 'opened';
      var uncooledFactor = Math.max(0, (S.tempC - 20) / 150); // 若未冷至 20°C 提前开夹，气体热胀顶住水！
      var baseFrac = 0.206;
      var diag = '✓ 规范准确（约占 1/5）';
      if (S.scenario === 'charcoal') {
        baseFrac = 0.008;
        diag = '✗ 生成 CO₂ 气体压强不变';
        ctx.completeQuest('ao-charcoal');
      } else if (S.scenario === 'less-p') {
        baseFrac = 0.115;
        diag = '↓ 偏小(<1/5)：红磷不足未耗尽 O₂';
        ctx.completeQuest('ao-error');
      } else if (S.scenario === 'slow-insert') {
        baseFrac = 0.285;
        diag = '↑ 偏大(>1/5)：伸入过慢热空气逸出';
        ctx.completeQuest('ao-error');
      }

      if (S.scenario === 'standard' && S.tempC > 34) {
        baseFrac = Math.max(0.08, 0.206 - uncooledFactor * 0.13);
        diag = '↓ 偏小(<1/5)：未冷至室温提前开夹！';
        ctx.completeQuest('ao-error');
      } else if (S.scenario === 'standard' && S.tempC <= 34) {
        ctx.completeQuest('ao-std');
      }

      S.targetFrac = baseFrac;
      addLog(
        S.scenario === 'standard' ? '足量红磷' : S.scenario === 'less-p' ? '红磷不足' : S.scenario === 'slow-insert' ? '伸入太慢' : '木炭反例',
        S.tempC.toFixed(0) + '°C',
        (baseFrac * 100).toFixed(1) + '%',
        diag
      );
      syncWaterMeshes();
      syncTriad();
      renderControls();
    }

    function renderControls() {
      var coolDone = S.phase === 'cooling' && S.tempC <= 22;
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 点燃药品与冷却控温</h5>' +
          '<button class="btn ' + (S.phase === 'idle' ? 'primary' : '') + ' block" id="ao-ignite"' + (S.phase !== 'idle' ? ' disabled' : '') + '>' +
            (S.phase === 'idle' ? ('🔥 点燃【' + (S.scenario === 'charcoal' ? '木炭' : '红磷') + '】迅速伸入塞紧') : '已点燃反应') +
          '</button>' +
          '<div style="margin-top:8px;font-size:12.5px;display:flex;justify-content:space-between;">' +
            '<span>集气瓶内实时温度：</span><b style="color:' + (S.tempC > 32 ? 'var(--red)' : 'var(--teal)') + ';">' + S.tempC.toFixed(0) + ' °C</b>' +
          '</div>' +
          (S.phase === 'cooling' && S.tempC > 22
            ? '<button class="btn small block" style="margin-top:6px;" id="ao-fastcool">❄️ 加速冷却至室温 (20°C)</button>'
            : '') +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>② 打开弹簧夹观察水倒吸</h5>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button class="btn small ' + (coolDone ? 'teal' : '') + '" style="flex:1;" id="ao-open"' + (S.phase !== 'cooling' ? ' disabled' : '') + '>' +
              (S.phase === 'cooling' && S.tempC > 34 ? '⚠️ 不等冷却强行提前开夹！' : '🔓 冷却完毕 → 打开弹簧夹') +
            '</button>' +
            '<button class="btn small" id="ao-replay">↺ 重做本组</button>' +
          '</div>' +
          '<div class="check ' + (S.phase === 'opened' ? (Math.abs(S.targetFrac - 0.206) < 0.02 ? 'ok' : 'warn') : 'info') + '" style="margin-top:8px;">' +
            (S.phase === 'opened'
              ? ('最终水面上升至空气体积的 <b>' + (S.targetFrac * 100).toFixed(1) + '%</b>（' + (Math.abs(S.targetFrac - 0.206) < 0.02 ? '约等于 1/5 刻度线 ✓' : (S.targetFrac < 0.18 ? '明显低于 1/5 刻度线 ↓' : '明显高于 1/5 刻度线 ↑')) + '）')
              : (S.phase === 'cooling' ? '观察右上角 p-t 曲线已降至负压区，可等冷却到 20°C 开夹（或故意趁热提前开夹验证 <1/5 误差！）' : '准备就绪：弹簧夹已夹紧，先点燃伸入瓶内。')) +
          '</div>' +
        '</div>';

      var igBtn = ctx.sideLabEl.querySelector('#ao-ignite');
      if (igBtn) {
        igBtn.addEventListener('click', function () {
          S.phase = 'burning';
          S.burnProg = 0;
          syncTriad();
          renderControls();
        });
      }
      var fcBtn = ctx.sideLabEl.querySelector('#ao-fastcool');
      if (fcBtn) {
        fcBtn.addEventListener('click', function () {
          S.tempC = 20.0;
          S.pressureKpa = S.scenario === 'charcoal' ? 100.8 : (S.scenario === 'less-p' ? 89.5 : (S.scenario === 'slow-insert' ? 73.0 : 80.4));
          syncTriad();
          renderControls();
        });
      }
      var opBtn = ctx.sideLabEl.querySelector('#ao-open');
      if (opBtn) opBtn.addEventListener('click', openClampNow);
      ctx.sideLabEl.querySelector('#ao-replay').addEventListener('click', function () { resetScenario(S.scenario); });
    }

    function resetScenario(scn) {
      S.scenario = scn;
      S.phase = 'idle';
      S.burnProg = 0;
      S.tempC = 20.0;
      S.clampOpen = false;
      S.waterFrac = 0;
      S.targetFrac = 0;
      S.pressureKpa = 101.3;
      pHistory = [{ t: S.timeSec, p: 101.3 }];
      pFlame.visible = false;
      pLight.intensity = 0;
      siphonStream.visible = false;
      smokes.forEach(function (sm) { sm.material.opacity = 0; });
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.scn === scn); });
      syncWaterMeshes();
      drawInset();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { resetScenario(b.dataset.scn); });
    });

    ctx.initQuests([
      { id: 'ao-std',      short: '规范测得 1/5 含氧量', label: '在①标准足量红磷模式下冷却至室温开夹，测得水上升至 1/5 刻度线（~20.6%）' },
      { id: 'ao-error',    short: '实测 <1/5 或 >1/5 误差', label: '体验未冷却提前开夹、红磷不足或伸入太慢对进水刻度的双向偏差' },
      { id: 'ao-charcoal', short: '验证木炭替代反例',   label: '切换④木炭替代模式，验证生成 CO₂ 气体导致气压不降、无法测氧' }
    ]);

    stage.onFrame(function (dt, nowSec) {
      S.timeSec += dt;

      if (S.phase === 'burning') {
        S.burnProg = Math.min(1, S.burnProg + dt * 0.36);
        pFlame.visible = true;
        pLight.intensity = 1.3;
        var fs = 1 + Math.sin(nowSec * 20) * 0.12;
        pFlame.scale.set(0.8 * fs, 1.7 * fs, 0.8 * fs);

        // 燃烧放热升温，压强先升后降
        S.tempC = 20 + Math.sin(S.burnProg * Math.PI * 0.75) * 155;
        var o2Drop = S.scenario === 'charcoal' ? 0.5 : (S.scenario === 'less-p' ? 11.5 : (S.scenario === 'slow-insert' ? 28.0 : 20.9));
        S.pressureKpa = (101.3 - S.burnProg * o2Drop) * ((273 + S.tempC) / 293);

        // 白烟扩散（木炭无白烟！）
        var smokeOp = S.scenario === 'charcoal' ? 0 : Math.min(0.45, S.burnProg * 0.55);
        smokes.forEach(function (sm) {
          var ud = sm.userData;
          var ang = ud.a + nowSec * ud.sp;
          sm.position.set(jarX + Math.cos(ang) * ud.r, ud.y + Math.sin(nowSec * 2 + ud.a) * 0.4, Math.sin(ang) * ud.r);
          sm.material.opacity = smokeOp;
        });

        if (S.burnProg >= 1) {
          S.phase = 'cooling';
          pFlame.visible = false;
          pLight.intensity = 0;
          syncTriad();
          renderControls();
        }
      } else if (S.phase === 'cooling') {
        var prevHot = S.tempC > 34;
        var prevWarm = S.tempC > 22;
        S.tempC = Math.max(20.0, S.tempC - dt * 18.0);
        var endP = S.scenario === 'charcoal' ? 100.8 : (S.scenario === 'less-p' ? 89.5 : (S.scenario === 'slow-insert' ? 73.0 : 80.4));
        S.pressureKpa = endP * ((273 + S.tempC) / 293);

        smokes.forEach(function (sm) {
          sm.material.opacity = Math.max(0, sm.material.opacity - dt * 0.06);
        });
        if ((prevHot !== (S.tempC > 34)) || (prevWarm !== (S.tempC > 22))) {
          syncTriad();
          renderControls();
        }
      } else if (S.phase === 'opened') {
        var diff = S.targetFrac - S.waterFrac;
        siphonStream.visible = diff > 0.006;
        if (diff > 0.001) {
          S.waterFrac += diff * Math.min(1, dt * 3.6);
          syncWaterMeshes();
        }
        S.pressureKpa += (101.3 - S.pressureKpa) * Math.min(1, dt * 4.2);
        smokes.forEach(function (sm) { sm.material.opacity = Math.max(0, sm.material.opacity - dt * 0.15); });
      }

      if (S.timeSec - lastSample >= 0.25) {
        lastSample = S.timeSec;
        pHistory.push({ t: S.timeSec, p: S.pressureKpa });
        if (pHistory.length > 75) pHistory.shift();
        drawInset();
      }

      labJar.set(S.phase === 'opened' ? ('进水体积：' + (S.waterFrac * 100).toFixed(1) + '%（刻度 ' + (S.waterFrac * 5).toFixed(2) + '/5）') : ('瓶温 ' + S.tempC.toFixed(0) + '°C · 气压 ' + S.pressureKpa.toFixed(1) + ' kPa'));

      ctx.setReadouts([
        { label: '瓶内温度', value: S.tempC.toFixed(0) + ' °C' },
        { label: '瓶内气压', value: S.pressureKpa.toFixed(1) + ' kPa' },
        { label: '倒吸进水', value: (S.waterFrac * 100).toFixed(1) + '%' },
        { label: '折合刻度', value: (S.waterFrac * 5).toFixed(2) + ' / 5' }
      ]);
    });

    ctx.setHint('先点燃红磷观察大量白烟与右上角 p-t 曲线“先升后降”，等冷却到 20°C 再打开弹簧夹（也可故意趁热提前开夹或切木炭反例对比！）');
    resetScenario('standard');

    return {
      reset: function () { resetScenario('standard'); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
