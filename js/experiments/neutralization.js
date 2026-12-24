/* =========================================================================
   3D 互动实验 #09：酸碱中和反应与 pH / 温度双传感器滴定曲线（九全 专题8·课题2）
   - 支持双向滴定切换：「稀盐酸滴入 NaOH 溶液（pH 13 → 7 → 1）」vs「NaOH 溶液滴入稀盐酸（pH 1 → 7 → 13）」
   - 支持切换指示剂：「无色酚酞（红↔无色）」vs「紫色石蕊（蓝↔紫↔红）」vs「不加指示剂（无明显现象反例！）」
   - 3D 滴定台 + 磁力搅拌器旋转搅拌子 + 数字化 pH 电极 & 温度探头 + 烧杯内微观离子球（H⁺/OH⁻/Na⁺/Cl⁻）实时消长！
   - 右上角同步绘制经典的 S 型 pH 突跃曲线 + 中和放热温度峰值（20.0 mL 处达最高温！）双曲线
   ========================================================================= */
CHEM.registerExperiment('neutralization', {
  questions: [
    {
      q: '把指示剂切到「不加指示剂」，滴加稀盐酸进入氢氧化钠溶液：肉眼能看到气泡、沉淀或变色吗？为什么要先滴加几滴无色酚酞试液？',
      a: '不加指示剂时肉眼完全看不到明显现象！所以无法直接判断反应是否发生或酸是否过量。先在 NaOH 溶液中滴加酚酞（变红），当滴入稀盐酸至“溶液由红色恰好变为无色”时，证明 NaOH 已被恰好完全中和！'
    },
    {
      q: '观察右上角 pH 曲线与橙色温度 T 曲线：当滴入体积达到 20.0 mL（pH = 7.0）恰好完全中和时，溶液温度处于什么位置？这说明中和反应有什么能量变化？',
      a: '在 V = 20.0 mL 恰好完全反应时，溶液温度达到整个过程的最高峰值（约 26.8°C，之后继续加常温酸液反而冷却下降）！铁证酸碱中和反应是放热反应。'
    },
    {
      q: '在「稀盐酸滴入 NaOH 溶液」模式下，分别拖动滴加体积到 V = 10 mL（pH > 7）、V = 20 mL（pH = 7）和 V = 30 mL（pH < 7），观察右侧「溶液中溶质成分（除指示剂外）」各是什么？',
      a: '① V = 10 mL（pH > 7 碱剩余）：溶质为生成的 NaCl 和剩余的 NaOH；② V = 20 mL（pH = 7 恰好中和）：溶质只有 NaCl；③ V = 30 mL（pH < 7 酸过量）：溶质为生成的 NaCl 和过量的 HCl！'
    },
    {
      q: '观察烧杯中悬浮的四种微观离子小球（Na⁺、Cl⁻、OH⁻、H⁺）：在恰好完全中和（V = 20.0 mL）时，谁消失生成了水分子？谁始终留在溶液里没变？中和反应的微观实质是什么？',
      a: 'OH⁻ 与滴入的 H⁺ 结合生成了 H₂O 分子而消失，Na⁺ 和 Cl⁻ 始终游离在溶液中！因此酸碱中和反应的微观实质是：H⁺ + OH⁻ == H₂O。'
    },
    {
      q: '把左上角模式切到「② NaOH 滴入稀盐酸」：观察右上角 pH 曲线的起点和走势发生了什么翻转？在很多中考选择题里怎么一眼区分“酸入碱”和“碱入酸”图像？',
      a: '看 pH 曲线的纵轴起点（V = 0 时）！起点 pH > 7 逐渐下降到 < 7，说明原烧杯里是碱，即“将酸滴入碱中”；起点 pH < 7 逐渐上升到 > 7，说明原烧杯里是酸，即“将碱滴入酸中”！'
    },
    {
      q: '如果滴加稀盐酸后发现酚酞溶液已经是无色了，怎么设计一个简单实验，证明此时是“恰好完全反应（pH=7）”还是“稀盐酸已经加过量了（pH<7）”？',
      a: '取少量反应后的无色溶液，加入：① 紫色石蕊试液（变红则酸过量）；或 ② 碳酸钠粉末 / 活泼金属锌粒（产生气泡则酸过量）；或 ③ 用 pH 试纸测 pH（pH < 7 则酸过量）！（注意：加 AgNO₃ 无效，因为 NaCl 也会产生白色 AgCl 沉淀！）'
    }
  ],

  pitfalls: [
    { wrong: '把 pH 起点为 13、终点为 2 的滴定曲线判读为“向稀盐酸中逐滴加入氢氧化钠溶液”。', why: '看反了！V = 0 起点 pH = 13 > 7，说明烧杯中初始溶液呈碱性（NaOH），是将稀盐酸滴入氢氧化钠溶液中！' },
    { wrong: '向滴有酚酞的 NaOH 溶液中滴加稀盐酸至无色后，滴入 AgNO₃ 溶液产生白色沉淀，证明稀盐酸过量。', why: '经典大坑！即使恰好完全反应，生成的 NaCl 也能与 AgNO₃ 反应生成 AgCl 白色沉淀，因此完全不能证明 HCl 是否过量！应加石蕊、锌粒或碳酸钠检验 H⁺。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    // 烧杯初始 20.0 mL 0.1 mol/L 溶液，滴定管同浓度 0.1 mol/L 滴定液，当量点严格在 V = 20.0 mL！
    var S = {
      direction: 'acid-to-base', // 'acid-to-base' (HCl -> NaOH) | 'base-to-acid' (NaOH -> HCl)
      indicator: 'phenol',       // 'phenol' (酚酞) | 'litmus' (石蕊) | 'none' (无指示剂)
      volMl: 0.0,                // 已滴加体积 0.0 ~ 40.0 mL (当量点 20.0 mL)
      autoDrip: false,
      showIons: true
    };

    var sampledRows = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 10.5, 0), distance: 50, theta: 0.15, phi: 1.23, minDist: 26, maxDist: 92
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-dir="acid-to-base">① 稀盐酸滴入 NaOH (pH 13→1)</button>' +
        '<button data-dir="base-to-acid">② NaOH 滴入稀盐酸 (pH 1→13)</button>' +
      '</div>';

    /* ---------- 化学定量 pH 与放热温度模型（20.0 mL 真实 S 型突跃！） ---------- */
    function calcPhAt(v, dir) {
      var v0 = 20.0, c0 = 0.1;
      var totalV = v0 + v;
      var ph;
      if (Math.abs(v - v0) < 0.04) {
        ph = 7.00;
      } else if (dir === 'acid-to-base') {
        if (v < v0) {
          var oh = ((v0 - v) * c0) / totalV;
          ph = 14 + Math.log10(Math.max(1e-7, oh));
        } else {
          var h = ((v - v0) * c0) / totalV;
          ph = -Math.log10(Math.max(1e-7, h));
        }
      } else {
        if (v < v0) {
          var h2 = ((v0 - v) * c0) / totalV;
          ph = -Math.log10(Math.max(1e-7, h2));
        } else {
          var oh2 = ((v - v0) * c0) / totalV;
          ph = 14 + Math.log10(Math.max(1e-7, oh2));
        }
      }
      return Math.max(1.0, Math.min(13.0, ph));
    }

    function calcTempAt(v) {
      // 室温 20.0°C，中和生成水放热，在 v=20.0 mL 处达到最高 26.8°C，之后被继续加入的 20°C 溶液稀释降温！
      var reactedMl = Math.min(20.0, v);
      var heatRise = (reactedMl / 20.0) * 6.8 * (40.0 / (20.0 + v));
      return 20.0 + heatRise;
    }

    function solutionHex(ph) {
      if (S.indicator === 'none') return { hex: 0xe0f2fe, op: 0.28, desc: '无色透明（无指示剂）' };
      if (S.indicator === 'phenol') {
        if (ph >= 8.2) return { hex: 0xec4899, op: 0.56, desc: '粉红色（酚酞遇碱显红）' };
        if (ph > 7.05) return { hex: 0xf9a8d4, op: 0.42, desc: '浅粉红色（接近终点！）' };
        return { hex: 0xe0f2fe, op: 0.28, desc: '无色（酚酞在中/酸性中无色）' };
      }
      // 紫色石蕊
      if (ph > 7.3) return { hex: 0x2563eb, op: 0.52, desc: '蓝色（石蕊遇碱变蓝）' };
      if (ph < 6.7) return { hex: 0xef4444, op: 0.52, desc: '红色（石蕊遇酸变红）' };
      return { hex: 0x8b5cf6, op: 0.50, desc: '紫色（石蕊中性本色！）' };
    }

    /* ==================== 3D 磁力搅拌滴定台 + 传感器探头 ==================== */
    var stand = ck.makeStand(31, { baseW: 13.5, baseD: 10, rodX: -5.2, accent: 0xe11d48 });
    scene.add(stand);

    // 白色磁力搅拌器主机台座
    var stirrerBase = tk.makeRoundedSlab(10.2, 2.0, 9.2, 0.9, 0.16, new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 }));
    stirrerBase.position.set(1.2, 0, 0);
    scene.add(stirrerBase);
    var plateTop = tk.cyl(3.8, 3.8, 0.18, 0xcbd5e1, { metalness: 0.5, roughness: 0.25 }, 32);
    plateTop.position.set(1.2, 2.05, 0);
    scene.add(plateTop);

    // 反应烧杯 + 磁力旋转搅拌子
    var beaker = ck.makeBeaker(3.6, 8.8);
    beaker.group.position.set(1.2, 2.15, 0);
    scene.add(beaker.group);

    var stirBar = tk.cyl(0.22, 0.22, 2.1, 0xffffff, { roughness: 0.2 }, 12);
    stirBar.rotation.z = Math.PI / 2;
    stirBar.position.set(1.2, 2.75, 0);
    scene.add(stirBar);

    // 滴定管固定夹 + 3D 刻度滴定管 + 旋转活塞 + 液滴
    var bClamp = tk.box(6.4, 0.5, 0.7, 0x475569, { metalness: 0.7 });
    bClamp.position.set(-2.0, 21.0, 0);
    scene.add(bClamp);

    var buretteG = new T.Group();
    buretteG.position.set(1.2, 13.5, 0);
    var bTube = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 15.0, 22, 1, true), ck.glassMaterial(0.34));
    bTube.position.y = 7.5;
    buretteG.add(bTube);
    var bTip = tk.cyl(0.52, 0.12, 1.8, 0xe2e8f0, { transparent: true, opacity: 0.55 }, 16);
    bTip.position.y = -0.9;
    buretteG.add(bTip);
    var bValve = tk.cyl(0.22, 0.22, 1.5, 0x0d9488, { roughness: 0.3 }, 14);
    bValve.rotation.x = Math.PI / 2;
    bValve.position.y = -0.2;
    buretteG.add(bValve);
    var bInnerLiq = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 1, 18), new T.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55 }));
    buretteG.add(bInnerLiq);
    scene.add(buretteG);

    var dropSphere = new T.Mesh(new T.SphereGeometry(0.22, 10, 10), new T.MeshBasicMaterial({ color: 0xbae6fd }));
    dropSphere.visible = false;
    scene.add(dropSphere);

    // 数字化 pH 电极（蓝帽）+ 温度传感器探头（橙帽）浸入烧杯！
    var phProbe = tk.cyl(0.28, 0.28, 8.6, 0x1e293b, { roughness: 0.35 }, 14);
    phProbe.position.set(3.2, 8.2, -1.0);
    scene.add(phProbe);
    var phCap = tk.cyl(0.42, 0.42, 1.1, 0x2563eb, {}, 14);
    phCap.position.set(3.2, 12.6, -1.0);
    scene.add(phCap);

    var tempProbe = tk.cyl(0.18, 0.18, 8.4, 0xcbd5e1, { metalness: 0.85 }, 12);
    tempProbe.position.set(-0.7, 8.1, -1.1);
    scene.add(tempProbe);
    var tempCap = tk.cyl(0.35, 0.35, 1.0, 0xea7a12, {}, 12);
    tempCap.position.set(-0.7, 12.4, -1.1);
    scene.add(tempCap);

    /* ---------- 烧杯内微观离子球可视化池（OH⁻蓝 / H⁺红 / Na⁺黄 / Cl⁻绿） ---------- */
    var ionGroup = new T.Group();
    ionGroup.position.set(1.2, 2.5, 0);
    scene.add(ionGroup);

    var ionSpheres = [];
    var ionGeo = new T.SphereGeometry(0.32, 12, 12);
    var ION_COLORS = { na: 0xfbbf24, cl: 0x34d399, oh: 0x38bdf8, h: 0xf43f5e };
    for (var ii = 0; ii < 16; ii++) {
      var im = new T.Mesh(ionGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
      im.userData = { ang: (ii / 16) * Math.PI * 2, rad: 0.7 + (ii % 3) * 0.82, yOff: 0.6 + (ii % 4) * 0.85, spd: 0.8 + (ii % 3) * 0.35 };
      ionGroup.add(im);
      ionSpheres.push(im);
    }

    function updateIonsVisual() {
      ionGroup.visible = S.showIons;
      if (!S.showIons) return;
      // 4 个主溶质旁观离子 + 动态剩余/过量 H⁺ 或 OH⁻
      var frac = S.volMl / 20.0; // 0..1..2
      ionSpheres.forEach(function (im, idx) {
        if (idx < 4) {
          // 始终存在的 4 个原被滴定旁观离子（酸入碱时为 Na⁺，碱入酸时为 Cl⁻）
          im.visible = true;
          im.material.color.setHex(S.direction === 'acid-to-base' ? ION_COLORS.na : ION_COLORS.cl);
        } else if (idx < 8) {
          // 随滴加体积进入的旁观离子（酸入碱时为 Cl⁻，碱入酸时为 Na⁺）
          var needed = Math.floor((S.volMl / 40) * 4 + 0.5);
          im.visible = (idx - 4) < needed;
          im.material.color.setHex(S.direction === 'acid-to-base' ? ION_COLORS.cl : ION_COLORS.na);
        } else if (idx < 12) {
          // 被中和消耗的原始 OH⁻（或原始 H⁺），到 V=20.0 mL 全部变成水消失！
          var rem = Math.max(0, Math.round((1 - frac) * 4));
          im.visible = (idx - 8) < rem;
          im.material.color.setHex(S.direction === 'acid-to-base' ? ION_COLORS.oh : ION_COLORS.h);
        } else {
          // V > 20.0 mL 过量后新出现的 H⁺（或 OH⁻）
          var exc = Math.max(0, Math.round((frac - 1) * 4));
          im.visible = (idx - 12) < exc;
          im.material.color.setHex(S.direction === 'acid-to-base' ? ION_COLORS.h : ION_COLORS.oh);
        }
      });
    }

    /* ---------- 3D 悬浮标签 ---------- */
    var labBur = stage.addLabel('', function () { return new T.Vector3(2.2, 22.5, 0); }, 'blue');
    var labPh = stage.addLabel('', function () { return new T.Vector3(4.6, 14.2, -1.0); }, 'teal');
    var labBeak = stage.addLabel('', function () { return new T.Vector3(1.2, 7.2, 3.8); }, 'pink');

    /* ---------- 右上角 2D pH 突跃 & 温度峰值双曲线窗 ---------- */
    var insetCanvas = ctx.useInset('pH 滴定曲线 & 温度变化', 'pH = 13.0');
    insetCanvas.width = 240;
    insetCanvas.height = 178;
    var insetCtx = insetCanvas.getContext('2d');

    function drawTitrationInset() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);

      var pad = { l: 28, r: 30, t: 18, b: 25 };
      var pw = w - pad.l - pad.r, phH = h - pad.t - pad.b;

      // pH = 7 中性水平虚线 + V = 20 mL 垂直当量线
      var y7 = pad.t + (1 - 7 / 14) * phH;
      var x20 = pad.l + (20 / 40) * pw;
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 1; c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(pad.l, y7); c.lineTo(pad.l + pw, y7);
      c.moveTo(x20, pad.t); c.lineTo(x20, pad.t + phH);
      c.stroke();
      c.setLineDash([]);

      // 坐标轴
      c.strokeStyle = '#334155'; c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(pad.l, pad.t); c.lineTo(pad.l, pad.t + phH); c.lineTo(pad.l + pw, pad.t + phH);
      c.stroke();

      c.fillStyle = '#2563eb'; c.font = 'bold 9.5px sans-serif'; c.textAlign = 'left';
      c.fillText('pH', 6, 12);
      c.fillStyle = '#ea7a12'; c.textAlign = 'right';
      c.fillText('T/°C', w - 6, 12);

      c.fillStyle = '#64748b'; c.font = '9px sans-serif'; c.textAlign = 'right';
      [0, 7, 14].forEach(function (pVal) {
        c.fillText(String(pVal), pad.l - 4, pad.t + (1 - pVal / 14) * phH + 3);
      });
      c.textAlign = 'left';
      [20, 24, 28].forEach(function (tVal) {
        c.fillText(String(tVal), pad.l + pw + 4, pad.t + (1 - (tVal - 20) / 8) * phH + 3);
      });
      c.textAlign = 'center';
      [0, 10, 20, 30, 40].forEach(function (vVal) {
        c.fillText(vVal + '', pad.l + (vVal / 40) * pw, pad.t + phH + 12);
      });
      c.fillText('滴加体积 V / mL', pad.l + pw / 2, h - 2);

      // 完整参考浅灰底线（方便学生看清全貌）
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 1.4;
      c.beginPath();
      for (var sv = 0; sv <= 40; sv += 0.5) {
        var sx = pad.l + (sv / 40) * pw;
        var sy = pad.t + (1 - calcPhAt(sv, S.direction) / 14) * phH;
        if (sv === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.stroke();

      // 已滴加区间的实测 S 型 pH 曲线（宝蓝）与 温度峰值曲线（橙色）
      c.strokeStyle = '#2563eb'; c.lineWidth = 2.4;
      c.beginPath();
      for (var v1 = 0; v1 <= S.volMl + 0.01; v1 += 0.25) {
        var cv1 = Math.min(S.volMl, v1);
        var px1 = pad.l + (cv1 / 40) * pw;
        var py1 = pad.t + (1 - calcPhAt(cv1, S.direction) / 14) * phH;
        if (v1 === 0) c.moveTo(px1, py1); else c.lineTo(px1, py1);
      }
      c.stroke();

      c.strokeStyle = '#ea7a12'; c.lineWidth = 1.8; c.setLineDash([4, 2]);
      c.beginPath();
      for (var v2 = 0; v2 <= S.volMl + 0.01; v2 += 0.5) {
        var cv2 = Math.min(S.volMl, v2);
        var px2 = pad.l + (cv2 / 40) * pw;
        var py2 = pad.t + (1 - (calcTempAt(cv2) - 20) / 8) * phH;
        if (v2 === 0) c.moveTo(px2, py2); else c.lineTo(px2, py2);
      }
      c.stroke();
      c.setLineDash([]);

      // 当前工作点圆点
      var curPh = calcPhAt(S.volMl, S.direction);
      var curT = calcTempAt(S.volMl);
      var dotX = pad.l + (S.volMl / 40) * pw;
      var dotY = pad.t + (1 - curPh / 14) * phH;
      c.fillStyle = Math.abs(S.volMl - 20) < 0.25 ? '#0d9488' : '#2563eb';
      c.beginPath(); c.arc(dotX, dotY, 4, 0, Math.PI * 2); c.fill();

      var dotTY = pad.t + (1 - (curT - 20) / 8) * phH;
      c.fillStyle = '#ea7a12';
      c.beginPath(); c.arc(dotX, dotTY, 3.2, 0, Math.PI * 2); c.fill();
    }

    function getSoluteSummary() {
      var eq = Math.abs(S.volMl - 20.0) < 0.2;
      if (eq) return { stage: '恰好完全中和 (pH = 7.00)', solutes: 'NaCl（单一溶质！）', cls: 'ok' };
      if (S.direction === 'acid-to-base') {
        if (S.volMl < 20) return { stage: '碱有剩余 (pH > 7 碱性)', solutes: 'NaCl、NaOH（两种溶质）', cls: 'info' };
        return { stage: '稀盐酸过量 (pH < 7 酸性)', solutes: 'NaCl、HCl（两种溶质）', cls: 'warn' };
      } else {
        if (S.volMl < 20) return { stage: '酸有剩余 (pH < 7 酸性)', solutes: 'NaCl、HCl（两种溶质）', cls: 'warn' };
        return { stage: 'NaOH 过量 (pH > 7 碱性)', solutes: 'NaCl、NaOH（两种溶质）', cls: 'info' };
      }
    }

    function syncAll() {
      var ph = calcPhAt(S.volMl, S.direction);
      var temp = calcTempAt(S.volMl);
      var col = solutionHex(ph);

      // 烧杯液位随滴加体积（初始 20mL → 最多 60mL）真实上升！
      var beakerLvl = 2.8 + (S.volMl / 40) * 3.8;
      beaker.setLiquid(beakerLvl, col.hex, col.op);

      // 滴定管液柱随滴加下降
      var remBuretteH = Math.max(0.4, (1 - S.volMl / 40) * 13.5);
      bInnerLiq.scale.set(1, remBuretteH, 1);
      bInnerLiq.position.y = 0.6 + remBuretteH / 2;

      updateIonsVisual();
      ctx.setInsetTitle('pH & 温度双传感器曲线', 'pH ' + ph.toFixed(2));
      drawTitrationInset();

      labBur.set(S.direction === 'acid-to-base' ? '滴定管：稀盐酸 HCl (已滴 ' + S.volMl.toFixed(1) + ' mL)' : '滴定管：NaOH 溶液 (已滴 ' + S.volMl.toFixed(1) + ' mL)');
      labPh.set('pH = ' + ph.toFixed(2) + ' · T = ' + temp.toFixed(1) + ' °C');
      labBeak.set(col.desc);

      ctx.setReadouts([
        { label: '已滴体积 V', value: S.volMl.toFixed(1) + ' mL' },
        { label: '实时 pH', value: ph.toFixed(2) },
        { label: '溶液温度 T', value: temp.toFixed(1) + ' °C' },
        { label: '颜色', value: col.desc.split('（')[0] }
      ]);
    }

    function renderDataTable() {
      ctx.setDataCount(sampledRows.length);
      var rows = sampledRows.map(function (r) {
        return '<tr><td>' + r.v + ' mL</td><td><b>' + r.ph + '</b></td><td>' + r.t + ' °C</td><td>' + r.color + '</td><td>' + r.solutes + '</td></tr>';
      }).join('');
      ctx.sideDataEl.innerHTML =
        '<strong style="font-size:13px;display:block;margin-bottom:8px;">酸碱中和滴定采点记录表（初始底液 20.0 mL）</strong>' +
        (sampledRows.length
          ? '<table class="data-table"><thead><tr><th>滴入V</th><th>pH</th><th>温度</th><th>显色</th><th>烧杯内溶质</th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<p class="muted" style="font-size:12.5px;">点击右侧「采点记入数据表」或启动连续滴定，自动捕捉反应前、终点与过量点。</p>');
    }

    function recordPoint() {
      var ph = calcPhAt(S.volMl, S.direction);
      var temp = calcTempAt(S.volMl);
      var col = solutionHex(ph);
      var sol = getSoluteSummary();
      sampledRows.unshift({
        v: S.volMl.toFixed(1),
        ph: ph.toFixed(2),
        t: temp.toFixed(1),
        color: col.desc.split('（')[0],
        solutes: sol.solutes.split('（')[0]
      });
      if (sampledRows.length > 16) sampledRows.pop();
      renderDataTable();
    }

    function renderControls() {
      var ph = calcPhAt(S.volMl, S.direction);
      var temp = calcTempAt(S.volMl);
      var sol = getSoluteSummary();

      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>滴定操控台 <span>当量点 V = 20.0 mL</span></h5>' +
          '<div class="ctrl-row"><span>滴加体积</span>' +
            '<div class="slider-wrap"><input type="range" id="nt-vol" min="0" max="40" step="0.5" value="' + S.volMl + '"><output id="nt-vol-out">' + S.volMl.toFixed(1) + 'mL</output></div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:7px;">' +
            '<button class="btn small ' + (S.autoDrip ? 'teal' : 'primary') + '" id="nt-auto">' + (S.autoDrip ? '⏸ 暂停滴定' : '▶ 自动滴定') + '</button>' +
            '<button class="btn small" id="nt-drop">+0.5mL 精滴</button>' +
            '<button class="btn small" id="nt-eq">🎯 直达20mL终点</button>' +
          '</div>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>酸碱指示剂与微观粒子透视</h5>' +
          '<div class="seg" id="nt-ind" style="width:100%;margin-bottom:6px;">' +
            '<button style="flex:1;" class="' + (S.indicator === 'phenol' ? 'active' : '') + '" data-ind="phenol">无色酚酞</button>' +
            '<button style="flex:1;" class="' + (S.indicator === 'litmus' ? 'active' : '') + '" data-ind="litmus">紫色石蕊</button>' +
            '<button style="flex:1;" class="' + (S.indicator === 'none' ? 'active' : '') + '" data-ind="none">不加指示剂</button>' +
          '</div>' +
          '<label class="toggle"><span>显示烧杯内微观离子消长（🟡Na⁺ 🟢Cl⁻ 🔵OH⁻ 🔴H⁺）</span><input type="checkbox" id="nt-ions" ' + (S.showIons ? 'checked' : '') + '></label>' +
          '<button class="btn small block" style="margin-top:6px;" id="nt-rec">📝 采点记入实验数据表</button>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>当前阶段溶质组成 &amp; 微观实质</h5>' +
          '<div class="check ' + sol.cls + '">' +
            '<div><b>' + sol.stage + '</b><br>烧杯内溶质（除指示剂）：<b>' + sol.solutes + '</b></div>' +
          '</div>' +
          '<div class="result-box">' +
            '<div>化学方程式：<code>NaOH + HCl == NaCl + H₂O</code></div>' +
            '<div>微观实质：<b>H⁺ + OH⁻ == H₂O</b>（放热，当前 T = <b>' + temp.toFixed(1) + ' °C</b>，pH = <b>' + ph.toFixed(2) + '</b>）</div>' +
          '</div>' +
        '</div>';

      var slider = ctx.sideLabEl.querySelector('#nt-vol');
      slider.addEventListener('input', function (e) {
        S.autoDrip = false;
        S.volMl = +e.target.value;
        syncAll();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#nt-auto').addEventListener('click', function () {
        if (S.volMl >= 40) S.volMl = 0;
        S.autoDrip = !S.autoDrip;
        renderControls();
      });

      ctx.sideLabEl.querySelector('#nt-drop').addEventListener('click', function () {
        S.autoDrip = false;
        S.volMl = Math.min(40, Math.round((S.volMl + 0.5) * 2) / 2);
        syncAll();
        recordPoint();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#nt-eq').addEventListener('click', function () {
        S.autoDrip = false;
        S.volMl = 20.0;
        syncAll();
        recordPoint();
        renderControls();
      });

      ctx.sideLabEl.querySelectorAll('#nt-ind button').forEach(function (b) {
        b.addEventListener('click', function () {
          S.indicator = b.dataset.ind;
          syncAll();
          renderControls();
        });
      });

      ctx.sideLabEl.querySelector('#nt-ions').addEventListener('change', function (e) {
        S.showIons = e.target.checked;
        updateIonsVisual();
      });

      ctx.sideLabEl.querySelector('#nt-rec').addEventListener('click', function () {
        recordPoint();
        ctx.toast('已采集 V = ' + S.volMl.toFixed(1) + ' mL 数据点');
      });
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.direction = b.dataset.dir;
        S.volMl = 0;
        S.autoDrip = false;
        sampledRows = [];
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
        syncAll();
        renderControls();
        renderDataTable();
      });
    });

    var lastUiRefreshVol = -1;
    stage.onFrame(function (dt, nowSec) {
      // 磁力搅拌子高速旋转
      stirBar.rotation.y = nowSec * 11;

      // 微观离子球在烧杯液面内环绕热运动
      if (S.showIons) {
        var maxIonY = 1.6 + (S.volMl / 40) * 3.0;
        ionSpheres.forEach(function (im) {
          if (!im.visible) return;
          var ud = im.userData;
          var a = ud.ang + nowSec * ud.spd;
          im.position.set(
            Math.cos(a) * ud.rad,
            0.5 + (ud.yOff % maxIonY),
            Math.sin(a) * ud.rad
          );
        });
      }

      // 自动滴定动画
      bValve.rotation.z = S.autoDrip ? 0 : Math.PI / 2;
      dropSphere.visible = S.autoDrip && S.volMl < 40;
      if (S.autoDrip) {
        S.volMl = Math.min(40, S.volMl + dt * 3.2);
        dropSphere.position.set(1.2, 12.1 - ((nowSec * 4.5) % 1) * 5.2, 0);
        syncAll();
        if (Math.abs(S.volMl - lastUiRefreshVol) >= 0.5 || S.volMl >= 40) {
          lastUiRefreshVol = S.volMl;
          if (S.volMl >= 40) S.autoDrip = false;
          renderControls();
        }
      }
    });

    ctx.initQuests([
      { id: 'nt-eq',  short: '捕捉 pH=7 与最高温', label: '滴定至 V = 20.0 mL 附近捕捉颜色突变、pH=7.00 突跃与温度峰值 26.8°C' },
      { id: 'nt-rev', short: '翻转碱入酸曲线',     label: '切换左上角「② NaOH 滴入稀盐酸」，观察 pH 曲线起点由 >7 反转为 <7' },
      { id: 'nt-non', short: '验证无指示剂无现象', label: '切换「不加指示剂」体会为什么中和反应必须借助指示剂或 pH 传感器证明反应发生' }
    ]);

    var origSyncNt = syncAll;
    syncAll = function () {
      origSyncNt();
      var ph = calcPhAt(S.volMl, S.direction);
      var temp = calcTempAt(S.volMl);
      var sh = solutionHex(ph);
      var exact = Math.abs(S.volMl - 20.0) <= 0.55;
      if (exact) ctx.completeQuest('nt-eq');
      if (S.direction === 'base-to-acid') ctx.completeQuest('nt-rev');
      if (S.indicator === 'none') ctx.completeQuest('nt-non');

      var solutesTxt = exact ? '只有 NaCl（恰好完全中和）'
        : ((S.direction === 'acid-to-base' && S.volMl < 20) || (S.direction === 'base-to-acid' && S.volMl > 20))
        ? 'NaCl 和 NaOH（碱过量/剩余，pH > 7）'
        : 'NaCl 和 HCl（酸过量/剩余，pH < 7）';

      ctx.setTriad({
        macro: '已滴加 ' + S.volMl.toFixed(1) + ' mL，烧杯溶液呈【' + sh.desc + '】；pH 传感器读数 ' + ph.toFixed(2) + '，温度传感器读数 ' + temp.toFixed(1) + '°C' + (exact ? '（达全场最高温，铁证中和反应放热！）。' : '。'),
        micro: '微观实质：H⁺ + OH⁻ == H₂O！Na⁺ 与 Cl⁻ 始终在水中自由游离（旁观离子）。' + (exact ? '此时 H⁺ 与 OH⁻ 恰好全部结合成水分子！' : (ph > 7 ? '当前溶液中仍有游离 OH⁻。' : '当前溶液中存在游离 H⁺（加石蕊/碳酸钠/锌粒可检出，加 AgNO₃ 无效！）。')),
        symbol: 'NaOH + HCl == NaCl + H₂O ｜ 当前烧杯溶质（除指示剂）：' + solutesTxt
      });
    };

    ctx.setHint('点击「▶ 自动滴定」或「+0.5mL 精滴」，观察 V=20.0 mL 处酚酞由红恰好变无色、pH 突跃至 7.00 且温度达到最高峰 26.8°C');
    syncAll();
    renderControls();
    renderDataTable();

    return {
      reset: function () {
        S.direction = 'acid-to-base';
        S.indicator = 'phenol';
        S.volMl = 0;
        S.autoDrip = false;
        S.showIons = true;
        sampledRows = [];
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x.dataset.dir === 'acid-to-base'); });
        syncAll();
        renderControls();
        renderDataTable();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
