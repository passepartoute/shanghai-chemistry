/* =========================================================================
   3D 互动实验 #05：质量守恒定律实验验证（八全 专题6·课题1）
   三大 3D 托盘天平对照情境：
   ① 铁钉 + 硫酸铜溶液（无气体进出：铁钉表面变紫红、蓝液变浅绿，天平始终严格平衡！）
   ② 碳酸钠 + 稀盐酸【敞口烧杯】（产生 CO₂ 气体逸散到空气中 → 左盘变轻、天平指针向右倾斜！）
   ③ 碳酸钠 + 稀盐酸【密闭锥形瓶 + 气球 / 硬质耐压瓶】（锁住生成的 CO₂ 验证总质量严格守恒，并深挖大气球受空气浮力的物理跨学科小偏差！）
   ========================================================================= */
CHEM.registerExperiment('mass-conservation', {
  questions: [
    {
      q: '在「① 铁钉 + 硫酸铜溶液」模式下点击反应：你能观察到哪三个实验现象？为什么敞口烧杯做这个实验也能直接验证质量守恒定律？',
      a: '三大现象：① 银白色铁钉表面覆盖一层【紫红色固体】（Cu）；② 溶液由【蓝色逐渐变为浅绿色】（FeSO₄）；③ 天平指针始终指在分度盘中央保持平衡！因为该反应既无气体参加也无气体生成，敞口体系总质量不变。'
    },
    {
      q: '切到「② 碳酸钠 + 稀盐酸（敞口烧杯）」混合反应后，天平指针往哪边偏转？这说明该反应违背了质量守恒定律吗？',
      a: '天平指针向【右（砝码侧）】偏转！绝不是违背了质量守恒定律，而是反应生成的 CO₂ 气体逸散到了空气中，未被左盘称量到：m(参加反应的 Na₂CO₃ + HCl) 依然严格等于 m(生成的 NaCl + H₂O) + m(逸出的 CO₂)！'
    },
    {
      q: '切到「③ 密闭锥形瓶」：有气体参加或生成的反应验证质量守恒必须在什么容器中进行？如果瓶口套的气球被 CO₂ 吹得很大，为什么天平指针仍可能轻微偏右 0.1 g？',
      a: '必须在【密闭容器】中进行！若套用大气球，气球膨胀排开空气体积增大，受到向上的【空气浮力】（阿基米德原理）增大，导致左盘对托盘压力略微减小；改用硬质耐压密闭瓶（体积不变）即可彻底消除浮力干扰！'
    },
    {
      q: '“5 g 食盐完全溶解在 50 g 水中得到 55 g 食盐水，符合质量守恒定律”——这句话为什么在中考里直接判错？',
      a: '因为食盐溶于水没有新物质生成，属于【物理变化】；而质量守恒定律只适用于解释【化学变化】！'
    }
  ],

  pitfalls: [
    { wrong: '10 g 碳酸钠粉末加到 10 g 稀盐酸中充分反应后，所得溶液质量一定等于 20 g。', why: '错！反应生成的 CO₂ 气体脱离了溶液体系，所得溶液质量 = 10 g + 10 g − m(CO₂)，一定小于 20 g！' },
    { wrong: '5 g 食盐完全溶解在 50 g 水中得到 55 g 食盐水，符合质量守恒定律。', why: '错！食盐溶于水是物理变化，质量守恒定律只能用于解释化学变化！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      mode: 'fe-cuso4',    // 'fe-cuso4' | 'open-co2' | 'closed-co2'
      reacted: false,
      prog: 0,             // 0..1
      rigidBottle: false   // 在密闭模式下：false = 气球膨胀受微弱空气浮力(-0.15g)，true = 硬质耐压密闭瓶(0.00g严格平衡)
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 8.2, 0), distance: 47, theta: 0.12, phi: 1.20, minDist: 24, maxDist: 88
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-mc="fe-cuso4">① 铁钉 + 硫酸铜（无气守恒）</button>' +
        '<button data-mc="open-co2">② 碳酸钠 + 盐酸（敞口逸气）</button>' +
        '<button data-mc="closed-co2">③ 碳酸钠 + 盐酸（密闭锁气）</button>' +
      '</div>';

    /* ==================== 3D 精密托盘天平 + 左盘反应装置 + 右盘砝码 ==================== */
    var balBase = tk.makePlinth(17, 1.4, 8.6, 0x0d9488);
    scene.add(balBase);

    var pillar = tk.cyl(0.65, 0.9, 8.2, 0x94a3b8, { metalness: 0.75, roughness: 0.25 }, 20);
    pillar.position.y = 5.5;
    scene.add(pillar);

    // 分度标尺背板
    var dialBoard = tk.box(3.4, 2.4, 0.25, 0xf8fafc, {});
    dialBoard.position.set(0, 4.6, 0.45);
    scene.add(dialBoard);

    // 可随质量差倾斜的横梁
    var beamPivot = new T.Group();
    beamPivot.position.set(0, 9.6, 0);
    scene.add(beamPivot);

    var beamBar = tk.box(18.6, 0.65, 0.8, 0xcbd5e1, { metalness: 0.82, roughness: 0.22 });
    beamPivot.add(beamBar);

    var pointerNeedle = tk.cyl(0.09, 0.16, 4.8, 0xdc2626, {}, 10);
    pointerNeedle.position.set(0, -2.5, 0.62);
    beamPivot.add(pointerNeedle);

    // 左右托盘（保持水平悬挂）
    var leftPanG = new T.Group();
    var rightPanG = new T.Group();
    scene.add(leftPanG);
    scene.add(rightPanG);

    [leftPanG, rightPanG].forEach(function (pg) {
      var stem = tk.cyl(0.22, 0.22, 1.8, 0x94a3b8, { metalness: 0.8 }, 12);
      stem.position.y = 0.9;
      pg.add(stem);
      var plate = tk.cyl(4.3, 4.1, 0.35, 0xe2e8f0, { metalness: 0.7, roughness: 0.25 }, 30);
      plate.position.y = 1.85;
      pg.add(plate);
    });

    // 右盘金属砝码组
    var wBig = tk.cyl(1.35, 1.35, 2.6, 0xd4a448, { metalness: 0.85, roughness: 0.2 }, 22);
    wBig.position.set(-0.9, 3.3, 0);
    rightPanG.add(wBig);
    var wSmall = tk.cyl(0.9, 0.9, 1.9, 0xd4a448, { metalness: 0.85, roughness: 0.2 }, 20);
    wSmall.position.set(1.3, 2.95, 0.4);
    rightPanG.add(wSmall);

    // 左盘装置 A/B 共用烧杯，装置 C 用密闭锥形瓶 + 气球
    var reactBeaker = ck.makeBeaker(3.1, 7.2);
    reactBeaker.group.position.y = 2.02;
    leftPanG.add(reactBeaker.group);

    // 情境①：铁钉 + 表面析出紫红色铜套
    var nailG = new T.Group();
    var nailShaft = tk.cyl(0.22, 0.20, 5.2, 0x94a3b8, { metalness: 0.88, roughness: 0.22 }, 14);
    nailShaft.rotation.z = 0.28;
    nailG.add(nailShaft);
    var cuCoatMat = new T.MeshStandardMaterial({ color: 0xb45309, metalness: 0.45, roughness: 0.4, transparent: true, opacity: 0 });
    var cuCoat = new T.Mesh(new T.CylinderGeometry(0.26, 0.25, 3.2, 14), cuCoatMat);
    cuCoat.rotation.z = 0.28;
    cuCoat.position.set(0.25, -0.8, 0);
    nailG.add(cuCoat);
    leftPanG.add(nailG);

    // 情境②：碳酸钠白色粉末小皿
    var powderBall = new T.Mesh(new T.SphereGeometry(0.75, 14, 12), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
    powderBall.scale.set(1.2, 0.55, 1.2);
    leftPanG.add(powderBall);

    // 情境③：密闭锥形瓶 + 内置小试管 + 顶部气球/硬塞
    var closedG = new T.Group();
    closedG.position.y = 2.02;
    closedG.visible = false;
    var cFlask = ck.makeConicalFlask(3.2, 1.05, 6.2, 2.4);
    cFlask.setLiquid(0.32, 0xe0f2fe, 0.38);
    closedG.add(cFlask.group);

    var innerVial = ck.makeTestTube(0.55, 4.2);
    innerVial.setLiquid(2.4, 0xbae6fd, 0.5);
    innerVial.group.position.set(0.3, 0.4, 0);
    closedG.add(innerVial.group);

    var stopperC = tk.cyl(1.12, 0.98, 1.0, 0x334155, {}, 18);
    stopperC.position.y = 8.9;
    closedG.add(stopperC);

    var balloonMat = new T.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.32 });
    var balloon = new T.Mesh(new T.SphereGeometry(0.75, 18, 16), balloonMat);
    balloon.position.y = 10.0;
    closedG.add(balloon);
    leftPanG.add(closedG);

    // CO₂ 气泡群
    var bubbles = [];
    var bGeo = new T.SphereGeometry(0.18, 8, 8);
    var bMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (var bi = 0; bi < 12; bi++) {
      var bm = new T.Mesh(bGeo, bMat);
      bm.userData = { ph: bi / 12, rx: (Math.random() - 0.5) * 2.4, rz: (Math.random() - 0.5) * 2.4 };
      bm.visible = false;
      leftPanG.add(bm);
      bubbles.push(bm);
    }

    /* ---------- 3D 悬浮标签 ---------- */
    var labLeft = stage.addLabel('左盘：反应装置', function () { return new T.Vector3(-8.4, 18.8, 0); }, 'teal');
    var labBeam = stage.addLabel('天平平衡：m左 = m右', function () { return new T.Vector3(0, 12.2, 0); }, 'blue');
    var labRight = stage.addLabel('右盘：标准砝码', function () { return new T.Vector3(8.4, 15.2, 0); }, 'orange');

    var insetCanvas = ctx.useInset('天平分度盘指针放大', '平衡 0.00g');
    var ictx = insetCanvas.getContext('2d');

    function calcMassState() {
      var initG = S.mode === 'fe-cuso4' ? 86.40 : (S.mode === 'open-co2' ? 88.20 : 92.00);
      var lossG = 0;
      if (S.mode === 'open-co2') {
        lossG = S.prog * 2.20; // 2.20 g CO₂ 逸散到空气中！
      } else if (S.mode === 'closed-co2' && !S.rigidBottle) {
        lossG = S.prog * 0.14; // 气球鼓起排开空气受约 0.14 g 向上浮力！
      }
      var leftApparent = initG - lossG;
      return { initG: initG, leftG: leftApparent, rightG: initG, diffG: initG - leftApparent };
    }

    function syncSceneMeshes() {
      var ms = calcMassState();
      // diffG > 0 表示右盘砝码更重 → 横梁向右倾斜（rotation.z < 0）
      var tilt = -Math.max(-0.22, Math.min(0.22, ms.diffG * 0.11));
      beamPivot.rotation.z = tilt;

      var armR = 8.4;
      leftPanG.position.set(-Math.cos(tilt) * armR, 9.6 - Math.sin(tilt) * armR, 0);
      rightPanG.position.set(Math.cos(tilt) * armR, 9.6 + Math.sin(tilt) * armR, 0);

      reactBeaker.group.visible = S.mode !== 'closed-co2';
      nailG.visible = S.mode === 'fe-cuso4';
      powderBall.visible = S.mode === 'open-co2' && S.prog < 0.85;
      closedG.visible = S.mode === 'closed-co2';

      if (S.mode === 'fe-cuso4') {
        // 溶液由深蓝 0x2563eb 渐变为浅绿 0x86efac！
        var col = new T.Color(0x2563eb).lerp(new T.Color(0x86efac), S.prog);
        reactBeaker.setLiquid(4.4, col.getHex(), 0.52);
        nailG.position.set(0, S.reacted ? 4.4 : 7.8, 0);
        cuCoatMat.opacity = Math.min(0.96, S.prog * 1.05);
      } else if (S.mode === 'open-co2') {
        reactBeaker.setLiquid(4.0, 0xbae6fd, 0.42);
        powderBall.position.set(0, S.reacted ? 2.6 : 6.8, 0);
        var pScale = Math.max(0.1, 1 - S.prog);
        powderBall.scale.set(1.2 * pScale, 0.55 * pScale, 1.2 * pScale);
      } else {
        innerVial.group.rotation.z = S.reacted ? 1.05 : 0.12;
        balloon.visible = !S.rigidBottle;
        var bScale = 0.65 + S.prog * 1.15;
        balloon.scale.set(bScale, bScale * 1.12, bScale);
        balloon.position.y = 9.5 + bScale * 0.7;
      }

      ck.drawBalanceInset(ictx, insetCanvas.width, insetCanvas.height, ms.diffG, 2.4, '质量差 ' + (-ms.diffG).toFixed(2) + 'g');
      ctx.setInsetTitle('天平分度盘放大', Math.abs(ms.diffG) < 0.03 ? '严格平衡 ✓' : ('右偏 ' + ms.diffG.toFixed(2) + 'g'));

      labLeft.set(S.mode === 'fe-cuso4' ? ('左盘：Fe + CuSO₄ (' + ms.leftG.toFixed(2) + 'g)')
        : S.mode === 'open-co2' ? ('左盘敞口：' + ms.leftG.toFixed(2) + 'g' + (ms.diffG > 0.3 ? ' (CO₂跑了!)' : ''))
        : ('左盘密闭：' + ms.leftG.toFixed(2) + 'g' + (!S.rigidBottle && S.prog > 0.6 ? ' (气球浮力!)' : '')));
      labBeam.set(Math.abs(ms.diffG) < 0.03 ? '✓ 天平严格平衡' : '⚠️ 指针偏右（左盘示数变小）');
      labRight.set('右盘砝码+游码：' + ms.rightG.toFixed(2) + 'g');
    }

    function syncTriad() {
      var ms = calcMassState();
      if (S.mode === 'fe-cuso4') {
        ctx.setTriad({
          macro: !S.reacted
            ? '反应前天平调平（86.40 g = 86.40 g）：烧杯内为蓝色硫酸铜溶液，银白色铁钉悬于上方。'
            : '铁钉浸入后表面析出一层【紫红色固体（Cu）】，溶液由【蓝色变为浅绿色（FeSO₄）】，天平指针纹丝不动保持平衡！',
          micro: '每个 Fe 原子进入溶液变成 Fe²⁺（相对原子质量 56），同时置换出 1 个 Cu²⁺ 变成 Cu 原子附着在铁钉上（64）；所有原子均留在烧杯内，总原子种类、数目、质量完全不变！',
          symbol: 'Fe + CuSO₄ == FeSO₄ + Cu ｜ 烧杯总质量不变 = 86.40 g（注意：单看“溶液质量”则因进 56 析 64 而减轻！）'
        });
      } else if (S.mode === 'open-co2') {
        ctx.setTriad({
          macro: !S.reacted
            ? '敞口烧杯盛稀盐酸与碳酸钠粉末，反应前总质量 88.20 g，天平平衡。'
            : '粉末落入盐酸剧烈冒出大量无色气泡，天平左盘上升、指针明显【向右偏转】（表观示数少了 2.20 g）！',
          micro: '反应依然 100% 遵守质量守恒定律！只是生成的 CO₂ 分子脱离敞口烧杯扩散到了大气中，未被左盘称到。',
          symbol: 'Na₂CO₃ + 2HCl == 2NaCl + H₂O + CO₂↑ ｜ m(前 88.20g) = m(杯内剩余 86.00g) + m(逸出 CO₂ 2.20g)'
        });
      } else {
        ctx.setTriad({
          macro: !S.reacted
            ? '密闭锥形瓶内小试管装稀盐酸、瓶底放碳酸钠，反应前总重 92.00 g，天平平衡。'
            : (S.rigidBottle
              ? '倾斜锥形瓶混合后产生气泡，在硬质耐压密闭瓶中无体积膨胀，天平指针【严格指在中央（92.00 g = 92.00 g）】！'
              : '混合产气将瓶口红气球吹大！虽然气体没跑掉，但胀大气球受到空气向上浮力约 0.14 g，导致指针轻微右偏（勾选“改用硬质耐压密闭瓶”即可彻底归零）！'),
          micro: '密闭体系锁住了全部生成物 CO₂ 分子，体系内外无任何原子进出，反应前后 C、Na、H、O、Cl 原子个数与总质量恒等。',
          symbol: '有气体参加或生成的反应验证质量守恒定律，必须在【体积基本不变的密闭容器】中进行！'
        });
      }
    }

    function addLog(scName, beforeG, afterG, note) {
      logs.unshift({ sc: scName, b: beforeG, a: afterG, note: note });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>对照装置</th><th>反应前</th><th>反应后示数</th><th>结论分析</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.sc + '</td><td>' + r.b + 'g</td><td>' + r.a + 'g</td><td>' + r.note + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      var ms = calcMassState();
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 触发化学反应观察天平</h5>' +
          '<button class="btn ' + (S.reacted ? '' : 'primary') + ' block" id="mc-act">' +
            (S.reacted
              ? '↺ 复原反应前状态'
              : (S.mode === 'fe-cuso4' ? '🔩 将打磨铁钉浸入蓝色 CuSO₄ 溶液'
                : S.mode === 'open-co2' ? '🧪 敞口混合碳酸钠与稀盐酸'
                : '🔄 倾斜密闭锥形瓶混合反应')) +
          '</button>' +
          (S.mode === 'closed-co2'
            ? '<label class="toggle" style="margin-top:8px;"><span>改用硬质耐压密闭瓶（消除气球空气浮力干扰！）</span><input type="checkbox" id="mc-rigid" ' + (S.rigidBottle ? 'checked' : '') + '></label>'
            : '') +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>② 定量称量结果对比</h5>' +
          '<div style="font-size:12.5px;line-height:1.8;">' +
            '<div>反应前总质量：<b>' + ms.initG.toFixed(2) + ' g</b></div>' +
            '<div>当前左盘表观示数：<b>' + ms.leftG.toFixed(2) + ' g</b></div>' +
          '</div>' +
          '<div class="check ' + (Math.abs(ms.diffG) < 0.03 ? 'ok' : 'warn') + '" style="margin-top:6px;">' +
            (Math.abs(ms.diffG) < 0.03
              ? '✓ 天平严格平衡：反应前后物质总质量相等！'
              : (S.mode === 'open-co2' ? '⚠️ 指针偏右：2.20 g CO₂ 逸散到空气中（并非违背质量守恒！）' : '💡 跨学科细节：气球胀大受空气浮力 0.14 g，勾选上方硬质密闭瓶即可消除！')) +
          '</div>' +
        '</div>';

      ctx.sideLabEl.querySelector('#mc-act').addEventListener('click', function () {
        S.reacted = !S.reacted;
        if (!S.reacted) S.prog = 0;
        syncSceneMeshes();
        syncTriad();
        renderControls();
      });

      var rgChk = ctx.sideLabEl.querySelector('#mc-rigid');
      if (rgChk) {
        rgChk.addEventListener('change', function (e) {
          S.rigidBottle = e.target.checked;
          if (S.reacted && S.prog >= 0.95 && S.rigidBottle) ctx.completeQuest('mc-closed');
          syncSceneMeshes();
          syncTriad();
          renderControls();
        });
      }
    }

    function switchMode(m) {
      S.mode = m;
      S.reacted = false;
      S.prog = 0;
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.mc === m); });
      syncSceneMeshes();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchMode(b.dataset.mc); });
    });

    ctx.initQuests([
      { id: 'mc-fe',     short: '铁+硫酸铜守恒',   label: '情境① 观察铁钉变红、溶液变浅绿且天平始终平衡' },
      { id: 'mc-open',   short: '敞口逸气失衡排坑', label: '情境② 观察敞口烧杯中 CO₂ 逸散导致天平指针向右倾斜' },
      { id: 'mc-closed', short: '密闭体系严格守恒', label: '情境③ 在密闭锥形瓶（并体验消除气球浮力）中验证总质量严格不变' }
    ]);

    stage.onFrame(function (dt) {
      if (S.reacted && S.prog < 1) {
        S.prog = Math.min(1, S.prog + dt * 0.48);
        syncSceneMeshes();
        if (S.prog >= 1) {
          var ms = calcMassState();
          if (S.mode === 'fe-cuso4') {
            ctx.completeQuest('mc-fe');
            addLog('Fe+CuSO₄(敞口)', ms.initG.toFixed(2), ms.leftG.toFixed(2), '无气体进出，天平平衡');
          } else if (S.mode === 'open-co2') {
            ctx.completeQuest('mc-open');
            addLog('Na₂CO₃+HCl(敞口)', ms.initG.toFixed(2), ms.leftG.toFixed(2), 'CO₂ 逸散失重 2.20g');
          } else {
            ctx.completeQuest('mc-closed');
            addLog('Na₂CO₃+HCl(密闭)', ms.initG.toFixed(2), ms.leftG.toFixed(2), S.rigidBottle ? '硬质密闭严格守恒' : '锁住气体(含气球微浮力)');
          }
          syncTriad();
          renderControls();
        }
      }

      var bubbling = S.mode !== 'fe-cuso4' && S.reacted && S.prog < 0.96;
      bubbles.forEach(function (bm) {
        if (!bubbling) { bm.visible = false; return; }
        bm.visible = true;
        bm.userData.ph = (bm.userData.ph + dt * 1.6) % 1;
        var baseY = S.mode === 'open-co2' ? 2.4 : 2.5;
        var spanY = S.mode === 'open-co2' ? 5.8 : 3.2;
        bm.position.set(bm.userData.rx * 0.65, baseY + bm.userData.ph * spanY, bm.userData.rz * 0.65);
      });

      var cur = calcMassState();
      ctx.setReadouts([
        { label: '实验体系', value: S.mode === 'fe-cuso4' ? '无气体置换' : (S.mode === 'open-co2' ? '敞口产气' : '密闭锁气') },
        { label: '反应前质量', value: cur.initG.toFixed(2) + ' g' },
        { label: '左盘示数', value: cur.leftG.toFixed(2) + ' g' },
        { label: '天平状态', value: Math.abs(cur.diffG) < 0.03 ? '平衡 ✓' : ('右偏 ' + cur.diffG.toFixed(2) + 'g') }
      ]);
    });

    ctx.setHint('依次对比①无气体置换、②敞口产气逸散与③密闭锁气（含气球浮力开关）三组天平实验，彻底吃透质量守恒验证条件');
    switchMode('fe-cuso4');

    return {
      reset: function () { S.rigidBottle = false; switchMode('fe-cuso4'); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
