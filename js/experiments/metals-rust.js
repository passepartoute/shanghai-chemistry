/* =========================================================================
   3D 互动实验 #12：金属活动性与铁生锈条件探究（九全 专题9·课题3）
   三大 3D 探究工位：
   ① Mg / Zn / Fe / Cu 四种金属 + 等浓度稀盐酸产氢速率梯度 PK（右上角实时绘制上海中考高频 m(H₂)-t 曲线 + Fe²⁺ 变浅绿！）
   ② “三取中（两金夹一盐）”最优方案验证 Fe > Cu > Ag（铁丝、银丝分别浸入蓝色 CuSO₄ 溶液对照）
   ③ 铁钉生锈三支试管 7 天延时对照（①水+空气水面交界重锈 vs ②煮沸水+植物油封不锈 vs ③CaCl₂ 干燥密封不锈）
   ========================================================================= */
CHEM.registerExperiment('metals-rust', {
  questions: [
    {
      q: '在「① 四种金属 + 稀盐酸」工位观察右上角 m(H₂)-t 产氢曲线与试管颜色：为什么 Mg 曲线最陡、Cu 贴在横轴为 0？铁钉反应后的溶液变成了什么颜色、生成物化学式怎么写？',
      a: '① 曲线斜率越陡代表金属越活泼（反应速率 Mg > Zn > Fe），Cu 排在 (H) 之后不与稀盐酸反应故产氢为 0；② 单质铁与稀盐酸发生置换反应一律生成【+2 价氯化亚铁（FeCl₂）】，溶液呈特征【浅绿色】（绝不能写成黄色 FeCl₃！）。'
    },
    {
      q: '同样观察右上角“等质量金属 + 足量稀盐酸”最终产氢高度：为什么最终平台高度是 Mg > Fe > Zn（锌比铁活泼，但等质量锌最终产氢反而比铁少）？',
      a: '因为 Mg、Fe、Zn 在该反应中均显 +2 价！等质量 +2 价金属与足量酸完全反应时，相对原子质量 Ar 越小，物质的量越多、产生 H₂ 质量越大：Ar(Mg)=24 < Ar(Fe)=56 < Ar(Zn)=65，故最终产氢量 Mg > Fe > Zn（“越陡越活泼，越轻产氢多”）！'
    },
    {
      q: '切到「② 三取中验证 Fe > Cu > Ag」：要证明三种金属活动性顺序，最少只需哪三种试剂？能不能把中间的 CuSO₄ 溶液换成难溶的 Cu(OH)₂ 固体？',
      a: '采用“两金夹一可溶盐”（Fe 丝、Ag 丝 + CuSO₄ 溶液）或“两盐夹一金”（FeSO₄ 溶液、AgNO₃ 溶液 + Cu 丝）！绝对不能用 Cu(OH)₂，因为金属置换盐要求盐【必须可溶于水】（且 Cu(OH)₂ 是难溶碱不是盐）！'
    },
    {
      q: '切到「③ 铁钉生锈三试管对照」拖动到第 7 天：为什么试管①铁钉在水面交界处生锈最严重？试管②为什么要先把蒸馏水“煮沸迅速冷却”再滴植物油封住液面？',
      a: '铁生锈是铁与【氧气（O₂）和水（H₂O）同时接触】发生的缓慢氧化，水面交界处水和氧气同时最充足故锈蚀最严重！普通水中溶有少量氧气，试管②必须先把水煮沸赶走水中溶解氧，再用植物油隔绝空气中氧气重新溶入，才能严格控制“有水无氧”！'
    }
  ],

  pitfalls: [
    { wrong: '验证铁、铜、银活动性顺序时，选用 Fe、Ag 和 Cu(OH)₂ 固体加水混合即可完成。', why: '错！Cu(OH)₂ 是难溶性碱（也不是可溶性铜盐），铁无法从难溶物中置换出铜，中间必须选可溶性铜盐溶液（如 CuSO₄ 或 Cu(NO₃)₂）！' },
    { wrong: '铁钉浸入硫酸铜溶液充分反应后，溶液质量变大。', why: '错！Fe(56) + CuSO₄ == FeSO₄ + Cu(64)，每进入溶液 56 份质量的铁，析出 64 份质量的铜固体，故反应后溶液质量反而减轻！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      station: 'acid',     // 'acid' (四金属+酸) | 'mid3' (三取中 Fe>Cu>Ag) | 'rust' (铁钉生锈三试管)
      // 工位①
      acidRunning: false,
      acidTime: 0,         // 0 ~ 10 s
      unpolishedErr: false,// 未打磨氧化膜导致初期不冒泡反常
      // 工位②
      midImmersed: false,
      midProg: 0,
      // 工位③
      days: 0,             // 0 ~ 7 天
      unboiledErr: false,  // 试管②未煮沸自来水导致微锈反例
      saltAccel: false     // 试管①加食盐水/酸雨加速锈蚀
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 6.6, 0), distance: 45, theta: 0.10, phi: 1.18, minDist: 24, maxDist: 86
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-st="acid">① 四金属+酸产氢速率 PK</button>' +
        '<button data-st="mid3">② “三取中”证 Fe&gt;Cu&gt;Ag</button>' +
        '<button data-st="rust">③ 铁钉生锈三试管 7 天对照</button>' +
      '</div>';

    /* ==================== 工位 ①：Mg / Zn / Fe / Cu 四试管产氢 PK ==================== */
    var gAcid = new T.Group();
    scene.add(gAcid);

    var rack1 = tk.makePlinth(22, 0.9, 6.8, 0xd97706);
    gAcid.add(rack1);

    var METAL_DEFS = [
      { sym: 'Mg', name: '镁片', x: -7.5, color: 0xe2e8f0, rate: 0.55, maxH2: 1.00, bubbles: 10 },
      { sym: 'Zn', name: '锌粒', x: -2.5, color: 0x94a3b8, rate: 0.28, maxH2: 0.37, bubbles: 6 },
      { sym: 'Fe', name: '铁钉', x:  2.5, color: 0x64748b, rate: 0.13, maxH2: 0.43, bubbles: 3 },
      { sym: 'Cu', name: '铜片', x:  7.5, color: 0xd97706, rate: 0.00, maxH2: 0.00, bubbles: 0 }
    ];

    var acidTubes = [];
    var acidBubbles = [];
    var bGeo = new T.SphereGeometry(0.16, 8, 8);
    var bMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86 });

    METAL_DEFS.forEach(function (md, idx) {
      var tt = ck.makeTestTube(1.22, 10.6);
      tt.setLiquid(5.2, 0xe0f2fe, 0.40);
      tt.group.position.set(md.x, 0.95, 0);
      gAcid.add(tt.group);

      var strip = tk.box(0.55, 2.4, 0.22, md.color, { metalness: 0.8, roughness: 0.25 });
      strip.rotation.z = 0.18;
      strip.position.set(md.x, 2.4, 0);
      gAcid.add(strip);

      acidTubes.push(tt);
      for (var k = 0; k < md.bubbles; k++) {
        var bm = new T.Mesh(bGeo, bMat);
        bm.userData = { mIdx: idx, ph: k / Math.max(1, md.bubbles), rx: (Math.random() - 0.5) * 0.9, rz: (Math.random() - 0.5) * 0.9 };
        bm.visible = false;
        gAcid.add(bm);
        acidBubbles.push(bm);
      }
    });

    /* ==================== 工位 ②：“两金夹一盐”（Fe 丝、Ag 丝 + 两杯蓝色 CuSO₄ 溶液） ==================== */
    var gMid = new T.Group();
    gMid.visible = false;
    scene.add(gMid);

    var bkFe = ck.makeBeaker(3.6, 8.6);
    bkFe.setLiquid(5.0, 0x2563eb, 0.52);
    bkFe.group.position.set(-5.8, 0.05, 0);
    gMid.add(bkFe.group);

    var bkAg = ck.makeBeaker(3.6, 8.6);
    bkAg.setLiquid(5.0, 0x2563eb, 0.52);
    bkAg.group.position.set(5.8, 0.05, 0);
    gMid.add(bkAg.group);

    var wireFeG = new T.Group();
    var rodFe = tk.cyl(0.24, 0.24, 7.2, 0x64748b, { metalness: 0.85 }, 14);
    wireFeG.add(rodFe);
    var coatCuMat = new T.MeshStandardMaterial({ color: 0xb45309, roughness: 0.38, transparent: true, opacity: 0 });
    var coatCu = new T.Mesh(new T.CylinderGeometry(0.29, 0.29, 4.2, 14), coatCuMat);
    coatCu.position.y = -1.3;
    wireFeG.add(coatCu);
    gMid.add(wireFeG);

    var rodAg = tk.cyl(0.24, 0.24, 7.2, 0xf1f5f9, { metalness: 0.95, roughness: 0.12 }, 14);
    gMid.add(rodAg);

    /* ==================== 工位 ③：铁钉生锈三支试管对照 ==================== */
    var gRust = new T.Group();
    gRust.visible = false;
    scene.add(gRust);

    var rack3 = tk.makePlinth(20, 0.9, 6.8, 0x0d9488);
    gRust.add(rack3);

    var rustXs = [-6.5, 0, 6.5];
    var rustTubes = [];
    var rustLayers = [];

    rustXs.forEach(function (rx, idx) {
      var tt = ck.makeTestTube(1.25, 11.0);
      if (idx === 0) {
        tt.setLiquid(4.4, 0x38bdf8, 0.42); // 半浸没：水 + 空气
      } else if (idx === 1) {
        tt.setLiquid(7.2, 0x38bdf8, 0.42); // 全浸没煮沸水 + 黄色植物油封！
        tt.setOil(true);
      } else {
        tt.setLiquid(0); // 干燥空气 + 底部无水 CaCl₂ 白色干燥剂 + 橡皮塞！
        tt.setSolid(true, 0xffffff, 0.75);
        var stp = tk.cyl(1.28, 1.12, 0.9, 0x334155, {}, 18);
        stp.position.set(rx, 12.0, 0);
        gRust.add(stp);
      }
      tt.group.position.set(rx, 0.95, 0);
      gRust.add(tt.group);
      rustTubes.push(tt);

      // 铁钉本体
      var nail = tk.cyl(0.20, 0.16, 5.6, 0x94a3b8, { metalness: 0.88, roughness: 0.22 }, 14);
      nail.position.set(rx, idx === 2 ? 5.6 : 4.2, 0);
      nail.rotation.z = 0.12;
      gRust.add(nail);

      // 红棕色铁锈层（试管①在水面交界处 y≈5.2 最厚！）
      var rustMat = new T.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.92, transparent: true, opacity: 0 });
      var rustSleeve = new T.Mesh(new T.CylinderGeometry(0.34, 0.28, idx === 0 ? 2.2 : 3.6, 14), rustMat);
      rustSleeve.position.set(rx + 0.05, idx === 0 ? 5.1 : 4.2, 0);
      rustSleeve.rotation.z = 0.12;
      gRust.add(rustSleeve);
      rustLayers.push(rustMat);
    });

    /* ---------- 3D 悬浮标签 ---------- */
    var labL = stage.addLabel('', function () {
      return S.station === 'acid' ? new T.Vector3(-5.0, 12.4, 0)
        : S.station === 'mid3' ? new T.Vector3(-5.8, 10.6, 0)
        : new T.Vector3(-7.2, 13.6, 0);
    }, 'orange');
    var labR = stage.addLabel('', function () {
      return S.station === 'acid' ? new T.Vector3(5.0, 12.4, 0)
        : S.station === 'mid3' ? new T.Vector3(5.8, 10.6, 0)
        : new T.Vector3(4.2, 11.6, 2.2);
    }, 'teal');

    /* ---------- 右上角 m(H₂)-t 图像 / 对照矩阵放大窗 ---------- */
    var insetCanvas = ctx.useInset('等量金属+足量酸 H₂-t 图像', '越陡越活泼');
    var ictx = insetCanvas.getContext('2d');

    function calcH2At(md, t) {
      if (md.rate === 0) return 0;
      var effT = S.unpolishedErr ? Math.max(0, t - 2.2) : t;
      return Math.min(md.maxH2, effT * md.rate);
    }

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      if (S.station === 'acid') {
        var padL = 30, padR = 14, padT = 18, padB = 22;
        var cw = w - padL - padR, ch = h - padT - padB;
        ictx.strokeStyle = '#cbd5e1';
        ictx.strokeRect(padL, padT, cw, ch);
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 10.5px sans-serif';
        ictx.fillText('m(H₂) ↑（等质量金属 + 足量稀盐酸）', 10, 13);
        ictx.fillText('反应时间 t →', padL + cw - 68, h - 5);

        var cols = ['#ef4444', '#2563eb', '#16a34a', '#d97706'];
        METAL_DEFS.forEach(function (md, idx) {
          ictx.strokeStyle = cols[idx];
          ictx.lineWidth = 2.1;
          ictx.beginPath();
          var maxStep = Math.max(1, Math.round((S.acidTime / 10) * 50));
          for (var s = 0; s <= maxStep; s++) {
            var tt = (s / 50) * 10;
            var yVal = calcH2At(md, tt);
            var px = padL + (tt / 10) * cw;
            var py = padT + ch - yVal * (ch - 10);
            if (s === 0) ictx.moveTo(px, py); else ictx.lineTo(px, py);
          }
          ictx.stroke();
          var endY = padT + ch - calcH2At(md, S.acidTime) * (ch - 10);
          ictx.fillStyle = cols[idx];
          ictx.font = 'bold 10px sans-serif';
          ictx.fillText(md.sym, padL + Math.min(cw - 18, (S.acidTime / 10) * cw + 3), Math.max(padT + 10, endY - 2));
        });
      } else if (S.station === 'mid3') {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('“三取中（两金夹一盐）”推理链', 16, 20);
        ictx.fillStyle = '#f0fdf4';
        ictx.fillRect(12, 32, w - 24, 56);
        ictx.fillStyle = '#166534';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText('左杯：Fe 丝 + CuSO₄ 蓝色溶液', 18, 50);
        ictx.font = '10.5px sans-serif';
        ictx.fillText(S.midProg > 0.5 ? '✓ 析出紫红 Cu、变浅绿 ⇒ Fe > Cu' : '待浸入观察置换现象', 18, 72);

        ictx.fillStyle = '#f8fafc';
        ictx.fillRect(12, 98, w - 24, 56);
        ictx.fillStyle = '#334155';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText('右杯：Ag 丝 + CuSO₄ 蓝色溶液', 18, 116);
        ictx.font = '10.5px sans-serif';
        ictx.fillText(S.midProg > 0.5 ? '✓ 无明显变化（不反应） ⇒ Cu > Ag' : '待浸入观察对照现象', 18, 138);
      } else {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11px sans-serif';
        ictx.fillText('铁钉生锈控制变量表（第 ' + S.days.toFixed(0) + ' 天）', 14, 19);
        var rRows = [
          ['Ⅰ 水 + 空气', '✓有H₂O  ✓有O₂', S.days >= 3 ? '★ 重度红棕铁锈' : '开始氧化', '#dc2626'],
          ['Ⅱ 煮沸水+油封', '✓有H₂O  ' + (S.unboiledErr ? '⚠溶氧' : '✕无O₂'), S.unboiledErr && S.days >= 3 ? '⚠ 未煮沸微锈!' : '✓ 光亮不生锈', S.unboiledErr ? '#d97706' : '#0d9488'],
          ['Ⅲ CaCl₂干燥塞', '✕无H₂O  ✓有O₂', '✓ 光亮不生锈', '#0d9488']
        ];
        rRows.forEach(function (r, idx) {
          var y = 46 + idx * 40;
          ictx.fillStyle = '#f8fafc';
          ictx.fillRect(10, y - 15, w - 20, 32);
          ictx.fillStyle = '#334155';
          ictx.font = 'bold 10px sans-serif';
          ictx.fillText(r[0], 14, y - 1);
          ictx.fillText(r[1], 14, y + 12);
          ictx.fillStyle = r[3];
          ictx.fillText(r[2], 136, y + 5);
        });
      }
    }

    function syncVisuals() {
      // 工位①：Fe 试管随反应进行逐渐变成浅绿色 FeCl₂！
      var feFrac = Math.min(1, calcH2At(METAL_DEFS[2], S.acidTime) / 0.43);
      var feCol = new T.Color(0xe0f2fe).lerp(new T.Color(0x86efac), feFrac);
      acidTubes[2].setLiquid(5.2, feCol.getHex(), 0.46);

      // 工位②：两金夹一盐
      wireFeG.position.set(-5.8, S.midImmersed ? 4.4 : 10.6, 0);
      rodAg.position.set(5.8, S.midImmersed ? 4.4 : 10.6, 0);
      coatCuMat.opacity = Math.min(0.95, S.midProg * 1.1);
      var midCol = new T.Color(0x2563eb).lerp(new T.Color(0x86efac), S.midProg);
      bkFe.setLiquid(5.0, midCol.getHex(), 0.52);

      // 工位③：铁钉生锈度
      var rust1 = Math.min(0.96, (S.days / 7) * (S.saltAccel ? 1.5 : 1.0));
      rustLayers[0].opacity = rust1;
      rustLayers[1].opacity = S.unboiledErr ? Math.min(0.42, (S.days / 7) * 0.45) : 0;
      rustLayers[2].opacity = 0;

      if (S.station === 'acid') {
        labL.set('Mg(极快)  ｜  Zn(适中)');
        labR.set('Fe(慢·变浅绿 FeCl₂!)  ｜  Cu(无气泡)');
        ctx.setInsetTitle('等量金属+足量酸 H₂-t 图像', 't = ' + S.acidTime.toFixed(1) + 's');
      } else if (S.station === 'mid3') {
        labL.set('Fe 丝 + CuSO₄：' + (S.midProg > 0.5 ? '覆紫红 Cu·液变浅绿 (Fe>Cu)' : '待浸入'));
        labR.set('Ag 丝 + CuSO₄：' + (S.midProg > 0.5 ? '无现象 (Cu>Ag)' : '待浸入'));
        ctx.setInsetTitle('三取中方案对照', 'Fe > Cu > Ag');
      } else {
        labL.set('Ⅰ 水+空气：' + (S.days >= 3 ? '水面交界处重度生锈!' : '观察中'));
        labR.set('Ⅱ 煮沸水+油封(无O₂)  ｜  Ⅲ 干燥CaCl₂(无H₂O)');
        ctx.setInsetTitle('铁钉锈蚀 7 天对照', '第 ' + S.days.toFixed(0) + ' 天');
      }
      drawInset();
    }

    function syncTriad() {
      if (S.station === 'acid') {
        ctx.setTriad({
          macro: S.unpolishedErr && S.acidTime > 0 && S.acidTime < 2.3
            ? '⚠️ 反常细节出现：未打磨的金属片表面覆盖致密氧化膜（如 MgO / Al₂O₃），酸先溶解氧化膜无气体产生，膜溶完后才开始剧烈冒泡！'
            : '四支试管冒泡剧烈程度：Mg（极剧烈放热）> Zn（适中均匀）> Fe（缓慢冒泡，无色溶液渐变为【浅绿色】）> Cu（完全不冒泡）！',
          micro: '排在 (H) 前的金属原子失去电子变成金属阳离子进入溶液（Fe 失去 2 个电子形成 +2 价亚铁离子 Fe²⁺ 显浅绿色），溶液中的 H⁺ 得到电子结合成 H₂ 分子逸出。',
          symbol: 'Mg+2HCl==MgCl₂+H₂↑ ｜ Zn+2HCl==ZnCl₂+H₂↑ ｜ Fe+2HCl==FeCl₂+H₂↑（+2价！）｜ Cu+HCl→不反应'
        });
      } else if (S.station === 'mid3') {
        ctx.setTriad({
          macro: S.midProg > 0.5
            ? '左杯铁丝表面析出紫红色铜、蓝色溶液变浅绿（证明 Fe > Cu）；右杯银丝无任何变化（证明 Cu > Ag）⇒ 仅用三种试剂一次锁死 Fe > Cu > Ag！'
            : '“三取中”设计精髓：把活动性排中间的金属做成【可溶性盐溶液（CuSO₄）】，两边金属用单质丝（Fe、Ag）分别伸入测试！',
          micro: '还原性更强的 Fe 原子能将溶液中的 Cu²⁺ 置换为 Cu 原子（进 56 析 64，溶液质量减轻）；而 Ag 原子失电子能力弱于 Cu，与 Cu²⁺ 不发生电子转移。',
          symbol: '左杯：Fe + CuSO₄ == FeSO₄ + Cu ｜ 右杯：Ag + CuSO₄ → 不反应 ⇒ 活动性 Fe > Cu > Ag'
        });
      } else {
        ctx.setTriad({
          macro: S.days < 1
            ? '拖动天数滑块或点击「加速至第 7 天」，对比三支控制变量试管中铁钉的变化。'
            : ('第 ' + S.days.toFixed(0) + ' 天：试管Ⅰ铁钉在【水面与空气交界处】生出厚厚红棕色铁锈' + (S.saltAccel ? '（食盐水显著加速锈蚀！）' : '') + '；试管Ⅱ（隔氧）和试管Ⅲ（隔水）铁钉依然光亮如新！'),
          micro: '铁生锈是 Fe 原子在 O₂ 分子和 H₂O 分子共同参与下发生的复杂缓慢氧化，生成疏松多孔的红棕色 Fe₂O₃·xH₂O（不能阻碍内层铁继续生锈，故须刷漆/涂油/镀金属隔绝水和氧气！）。',
          symbol: '铁生锈条件：同时与 O₂ 和 H₂O 接触 ｜ 稀盐酸除铁锈（复分解得+3价黄液）：Fe₂O₃ + 6HCl == 2FeCl₃ + 3H₂O'
        });
      }
    }

    function addLog(stName, detail, concl) {
      logs.unshift({ s: stName, d: detail, c: concl });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>探究项目</th><th>实验现象</th><th>核心结论</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.s + '</td><td>' + r.d + '</td><td>' + r.c + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      if (S.station === 'acid') {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>① 四种金属 + 10% 稀盐酸平行实验</h5>' +
            '<button class="btn ' + (S.acidRunning ? '' : 'primary') + ' block" id="mr-acid-btn">' +
              (S.acidTime >= 9.8 ? '↺ 更换新金属片重测' : (S.acidRunning ? '⏸ 暂停反应计时' : '🧪 同时加入等体积稀盐酸（绘 H₂-t 图）')) +
            '</button>' +
            '<label class="toggle" style="margin-top:8px;"><span>模拟未用砂纸打磨（初期先溶氧化膜不冒泡！）</span><input type="checkbox" id="mr-unpol" ' + (S.unpolishedErr ? 'checked' : '') + '></label>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>上海中考 H₂-t 图像秒杀口诀</h5>' +
            '<div class="check ok"><b>“越陡越活泼，越轻产氢多”</b>：斜率 Mg &gt; Zn &gt; Fe；等质量+2价金属足量酸最终产氢 Mg(24) &gt; Fe(56) &gt; Zn(65)！</div>' +
          '</div>';

        ctx.sideLabEl.querySelector('#mr-acid-btn').addEventListener('click', function () {
          if (S.acidTime >= 9.8) { S.acidTime = 0; S.acidRunning = true; }
          else { S.acidRunning = !S.acidRunning; }
          syncVisuals(); syncTriad(); renderControls();
        });
        ctx.sideLabEl.querySelector('#mr-unpol').addEventListener('change', function (e) {
          S.unpolishedErr = e.target.checked;
          S.acidTime = 0; S.acidRunning = true;
          syncVisuals(); syncTriad(); renderControls();
        });
      } else if (S.station === 'mid3') {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>② “两金夹一盐”验证 Fe &gt; Cu &gt; Ag</h5>' +
            '<button class="btn ' + (S.midImmersed ? '' : 'teal') + ' block" id="mr-mid-btn">' +
              (S.midImmersed ? '↺ 取出金属丝复原' : '🔩 将打磨铁丝与银丝同时浸入 CuSO₄ 溶液') +
            '</button>' +
            '<div class="check ' + (S.midProg > 0.7 ? 'ok' : 'info') + '" style="margin-top:8px;">' +
              (S.midProg > 0.7 ? '✓ 左杯置换变浅绿 (Fe>Cu)，右杯无变化 (Cu>Ag) ⇒ Fe > Cu > Ag！' : '观察左右两杯蓝色硫酸铜溶液的鲜明对比') +
            '</div>' +
          '</div>';

        ctx.sideLabEl.querySelector('#mr-mid-btn').addEventListener('click', function () {
          S.midImmersed = !S.midImmersed;
          if (!S.midImmersed) S.midProg = 0;
          syncVisuals(); syncTriad(); renderControls();
        });
      } else {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>③ 铁钉生锈 7 天延时观察控制</h5>' +
            '<div class="ctrl-row"><span>搁置天数</span><div class="slider-wrap"><input type="range" id="mr-days" min="0" max="7" step="1" value="' + S.days + '"><output>第 ' + S.days + ' 天</output></div></div>' +
            '<button class="btn small teal block" style="margin-top:6px;" id="mr-day7">⏩ 快进到第 7 天看三管铁锈对比</button>' +
            '<label class="toggle" style="margin-top:8px;"><span>试管Ⅰ改用食盐水环境（电解质加速铁锈蚀！）</span><input type="checkbox" id="mr-salt" ' + (S.saltAccel ? 'checked' : '') + '></label>' +
            '<label class="toggle"><span>模拟失误：试管Ⅱ水未煮沸就直接油封</span><input type="checkbox" id="mr-unboil" ' + (S.unboiledErr ? 'checked' : '') + '></label>' +
          '</div>';

        ctx.sideLabEl.querySelector('#mr-days').addEventListener('input', function (e) {
          S.days = +e.target.value;
          if (S.days >= 5 && !S.unboiledErr) ctx.completeQuest('mr-rust');
          syncVisuals(); syncTriad(); renderControls();
        });
        ctx.sideLabEl.querySelector('#mr-day7').addEventListener('click', function () {
          S.days = 7;
          if (!S.unboiledErr) ctx.completeQuest('mr-rust');
          addLog('铁钉生锈7天对照', '仅试管Ⅰ水空交界处重锈', '生锈需同时接触 O₂ 和 H₂O');
          syncVisuals(); syncTriad(); renderControls();
        });
        ctx.sideLabEl.querySelector('#mr-salt').addEventListener('change', function (e) {
          S.saltAccel = e.target.checked;
          syncVisuals(); syncTriad();
        });
        ctx.sideLabEl.querySelector('#mr-unboil').addEventListener('change', function (e) {
          S.unboiledErr = e.target.checked;
          syncVisuals(); syncTriad(); renderControls();
        });
      }
    }

    function switchStation(st) {
      S.station = st;
      gAcid.visible = st === 'acid';
      gMid.visible = st === 'mid3';
      gRust.visible = st === 'rust';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.st === st); });
      syncVisuals();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchStation(b.dataset.st); });
    });

    ctx.initQuests([
      { id: 'mr-acid', short: '四金属+酸 H₂-t 图像', label: '在工位①完成 Mg/Zn/Fe/Cu 与稀盐酸反应，观察冒泡梯度、FeCl₂ 浅绿与 H₂-t 曲线' },
      { id: 'mr-mid3', short: '三取中证 Fe>Cu>Ag',   label: '在工位②用“两金夹一盐”验证 Fe > Cu > Ag' },
      { id: 'mr-rust', short: '三试管破铁生锈条件',   label: '在工位③快进至第 7 天，通过三支对照试管证明铁生锈需同时接触水和氧气' }
    ]);

    stage.onFrame(function (dt) {
      if (S.station === 'acid' && S.acidRunning && S.acidTime < 10.0) {
        S.acidTime = Math.min(10.0, S.acidTime + dt * 1.45);
        syncVisuals();
        if (S.acidTime >= 6.5) ctx.completeQuest('mr-acid');
        if (S.acidTime >= 10.0) {
          S.acidRunning = false;
          addLog('Mg/Zn/Fe/Cu + 稀HCl', '冒泡 Mg>Zn>Fe(变浅绿)，Cu无', '活动性 Mg > Zn > Fe > (H) > Cu');
          renderControls();
        }
      }

      acidBubbles.forEach(function (bm) {
        var md = METAL_DEFS[bm.userData.mIdx];
        var delayed = S.unpolishedErr && S.acidTime < 2.2;
        var active = S.station === 'acid' && S.acidRunning && !delayed && calcH2At(md, S.acidTime) < md.maxH2;
        if (!active) { bm.visible = false; return; }
        bm.visible = true;
        var spd = md.sym === 'Mg' ? 2.4 : (md.sym === 'Zn' ? 1.5 : 0.85);
        bm.userData.ph = (bm.userData.ph + dt * spd) % 1;
        bm.position.set(md.x + bm.userData.rx * 0.7, 2.0 + bm.userData.ph * 3.8, bm.userData.rz * 0.7);
      });

      if (S.station === 'mid3' && S.midImmersed && S.midProg < 1) {
        S.midProg = Math.min(1, S.midProg + dt * 0.45);
        syncVisuals();
        if (S.midProg >= 1) {
          ctx.completeQuest('mr-mid3');
          addLog('两金夹一盐(Fe/Ag+CuSO₄)', 'Fe覆红铜变浅绿，Ag无变化', '最小试剂证明 Fe > Cu > Ag');
          syncTriad();
          renderControls();
        }
      }

      ctx.setReadouts([
        { label: '当前工位', value: S.station === 'acid' ? '四金属+稀酸' : S.station === 'mid3' ? '三取中方案' : '铁钉生锈对照' },
        { label: '产氢计时', value: S.acidTime.toFixed(1) + ' s' },
        { label: 'Fe盐颜色', value: (S.acidTime > 3 || S.midProg > 0.5) ? '浅绿色 (Fe²⁺)' : '待反应' },
        { label: '锈蚀观察', value: '第 ' + S.days + ' 天' }
      ]);
    });

    ctx.setHint('工位①看四金属冒泡快慢与右上角 H₂-t 曲线；工位②演练“两金夹一盐”证 Fe>Cu>Ag；工位③快进 7 天看三试管铁生锈控制变量');
    switchStation('acid');

    return {
      reset: function () {
        S.acidRunning = false; S.acidTime = 0; S.unpolishedErr = false;
        S.midImmersed = false; S.midProg = 0;
        S.days = 0; S.unboiledErr = false; S.saltAccel = false;
        switchStation('acid');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
