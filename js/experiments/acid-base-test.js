/* =========================================================================
   3D 互动实验 #08：溶液酸碱性与 pH 测定（九全 专题8·课题1）
   两大 3D 操作考工位：
   ① 6 孔白色陶瓷点滴板平行显色（稀盐酸 / 白醋 / 食盐水 / 石灰水 / 纯碱 Na₂CO₃ / 烧碱 NaOH × 石蕊/酚酞）
   ② 玻璃棒蘸液测 pH + 「干燥标准试纸 vs 先用水润湿试纸」同屏双试纸误差实测！
   ========================================================================= */
CHEM.registerExperiment('acid-base-test', {
  questions: [
    {
      q: '在「① 6 孔白色点滴板」上切到「无色酚酞试液」并一键滴加 6 孔：稀盐酸、白醋和食盐水三孔都是无色！这说明“滴酚酞不变色就是中性溶液”对吗？',
      a: '绝对不对！无色酚酞在【酸性】和【中性】溶液中均保持无色。因此滴酚酞不变色只能证明溶液“不显碱性（pH ≤ 7）”，要区分酸性和中性必须改用紫色石蕊试液、pH 试纸、活泼金属或碳酸盐！'
    },
    {
      q: '观察点滴板第 5 孔「纯碱（碳酸钠 Na₂CO₃）溶液」：滴入石蕊变蓝、滴入酚酞变红！那碳酸钠属于“碱”还是“盐”？',
      a: '碳酸钠（Na₂CO₃）由金属阳离子 Na⁺ 和酸根阴离子 CO₃²⁻ 构成，在物质分类上严格属于【盐】！只是它的水溶液显碱性——牢记中考金句：“碱的溶液若可溶一定显碱性，但显碱性的溶液不一定是碱溶液！”'
    },
    {
      q: '切到「② pH 试纸测定工位」：为什么严禁把 pH 试纸直接伸入待测液试剂瓶？广泛 pH 试纸能不能读出“pH = 2.5”或“pH = 11.4”？',
      a: '① 直接伸入待测液会污染整瓶试剂！规范做法是把干燥试纸放在洁净玻璃片/白瓷板上，用洁净干燥的玻璃棒蘸取待测液滴在试纸上；② 广泛 pH 试纸对照标准比色卡只能读出 1~14 的【整数】，读出小数一律判零分！'
    },
    {
      q: '在 pH 测定工位分别测试稀盐酸、食盐水和氢氧化钠，对比左（干燥试纸）与右（先用蒸馏水润湿的试纸）读数发生了什么偏差？',
      a: '先用水润湿试纸相当于稀释了待测液：① 测酸性溶液（稀盐酸）酸性减弱，pH【偏大】（2 → 3）；② 测碱性溶液（NaOH）碱性减弱，pH【偏小】（13 → 12）；③ 测中性溶液（食盐水）稀释后仍呈中性，pH = 7【不变】！'
    }
  ],

  pitfalls: [
    { wrong: '测某溶液酸碱度时，直接把 pH 试纸浸入试剂瓶待测液中，对比比色卡读出 pH = 3.5。', why: '连踩两坑！① 试纸直接浸入待测液会污染整瓶试剂；② 广泛 pH 试纸只能读出 1~14 的整数，不可能读出 3.5！' },
    { wrong: '用蒸馏水润湿 pH 试纸后测某未知溶液，测得 pH 一定偏大。', why: '错！需分情况：测酸性溶液稀释后酸性减弱 pH 偏大；测碱性溶液稀释后碱性减弱 pH 偏小；测中性溶液 pH 仍为 7 不变！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var SAMPLES = [
      { id: 'hcl',    name: '① 稀盐酸',   f: 'HCl',      kind: '强酸',     phDry: 2,  phWet: 3,  litHex: 0xef4444, pheHex: 0xe2e8f0, pos: [-5.5, -2.5] },
      { id: 'vinegar',name: '② 白醋',     f: 'CH₃COOH',  kind: '弱酸',     phDry: 3,  phWet: 4,  litHex: 0xf43f5e, pheHex: 0xe2e8f0, pos: [ 0.0, -2.5] },
      { id: 'nacl',   name: '③ 食盐水',   f: 'NaCl',     kind: '中性盐',   phDry: 7,  phWet: 7,  litHex: 0x8b5cf6, pheHex: 0xe2e8f0, pos: [ 5.5, -2.5] },
      { id: 'caoh2',  name: '④ 石灰水',   f: 'Ca(OH)₂',  kind: '碱',       phDry: 12, phWet: 11, litHex: 0x2563eb, pheHex: 0xf472b6, pos: [-5.5,  2.5] },
      { id: 'na2co3', name: '⑤ 纯碱溶液', f: 'Na₂CO₃',   kind: '盐·显碱性!',phDry: 11, phWet: 10, litHex: 0x2563eb, pheHex: 0xec4899, pos: [ 0.0,  2.5] },
      { id: 'naoh',   name: '⑥ 烧碱溶液', f: 'NaOH',     kind: '强碱',     phDry: 13, phWet: 12, litHex: 0x1d4ed8, pheHex: 0xdb2777, pos: [ 5.5,  2.5] }
    ];

    var PH_PALETTE = {
      1: 0xdc2626, 2: 0xef4444, 3: 0xf97316, 4: 0xf59e0b, 5: 0xeab308, 6: 0xa3e635,
      7: 0x22c55e,
      8: 0x14b8a6, 9: 0x06b6d4, 10: 0x0284c7, 11: 0x2563eb, 12: 0x4f46e5, 13: 0x6d28d9, 14: 0x581c87
    };

    var S = {
      station: 'plate',    // 'plate' | 'ph'
      indicator: 'litmus', // 'litmus' | 'phenol'
      selIdx: 4,           // 默认聚焦 ⑤ 纯碱 Na₂CO₃
      wellState: [null, null, null, null, null, null], // null | 'litmus' | 'phenol'
      phTested: false,
      dripAnim: 0
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 3.2, 0), distance: 34, theta: 0.06, phi: 0.92, minDist: 20, maxDist: 72
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(46, 26));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-st="plate">① 6 孔白色点滴板（石蕊 / 酚酞）</button>' +
        '<button data-st="ph">② pH 试纸规范测定 &amp; 润湿误差</button>' +
      '</div>';

    /* ==================== 工位 ①：3D 白色 6 孔陶瓷点滴板 + 悬空胶头滴管 ==================== */
    var gPlate = new T.Group();
    scene.add(gPlate);

    var plateSlab = tk.makeRoundedSlab(18.5, 1.3, 11.2, 1.1, 0.18, new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 }));
    plateSlab.position.y = 0.05;
    gPlate.add(plateSlab);

    var wellMeshes = [];
    SAMPLES.forEach(function (sp) {
      var wx = sp.pos[0], wz = sp.pos[1];
      var rim = new T.Mesh(new T.TorusGeometry(1.75, 0.12, 10, 28), new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }));
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 1.38, wz);
      gPlate.add(rim);

      var liqMat = new T.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.15, transparent: true, opacity: 0.86 });
      var liqDisc = new T.Mesh(new T.CylinderGeometry(1.62, 1.35, 0.32, 28), liqMat);
      liqDisc.position.set(wx, 1.24, wz);
      gPlate.add(liqDisc);
      wellMeshes.push({ mat: liqMat, x: wx, z: wz });
    });

    // 选中孔位高亮环
    var selRing = new T.Mesh(new T.TorusGeometry(2.02, 0.11, 10, 32), new T.MeshBasicMaterial({ color: 0x0d9488 }));
    selRing.rotation.x = Math.PI / 2;
    selRing.position.y = 1.44;
    gPlate.add(selRing);

    // 垂直悬空的胶头滴管
    var dropperG = new T.Group();
    var bulb = new T.Mesh(new T.SphereGeometry(0.62, 16, 14), new T.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 }));
    bulb.scale.set(0.85, 1.45, 0.85);
    bulb.position.y = 4.5;
    dropperG.add(bulb);
    var dGlass = tk.cyl(0.28, 0.11, 3.6, 0xe2e8f0, { transparent: true, opacity: 0.6 }, 16);
    dGlass.position.y = 2.0;
    dropperG.add(dGlass);
    var dropBall = new T.Mesh(new T.SphereGeometry(0.22, 10, 10), new T.MeshBasicMaterial({ color: 0x7c3aed }));
    dropBall.visible = false;
    dropperG.add(dropBall);
    gPlate.add(dropperG);

    /* ==================== 工位 ②：玻璃片双 pH 试纸（干燥 vs 润湿）+ 玻璃棒 + 标准比色卡 ==================== */
    var gPh = new T.Group();
    gPh.visible = false;
    scene.add(gPh);

    var tileBase = tk.makeRoundedSlab(18.0, 0.9, 11.5, 0.8, 0.12, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
    tileBase.position.y = 0.05;
    gPh.add(tileBase);

    // 1~14 标准比色卡立牌
    var chartTex = tk.makeCanvasTexture(512, 128, function (c, w, h) {
      c.fillStyle = '#0f172a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f8fafc';
      c.font = 'bold 20px sans-serif';
      c.fillText('广泛 pH 标准比色卡（仅读 1~14 整数！）', 18, 28);
      var hexStrs = ['#dc2626','#ef4444','#f97316','#f59e0b','#eab308','#a3e635','#22c55e','#14b8a6','#06b6d4','#0284c7','#2563eb','#4f46e5','#6d28d9','#581c87'];
      for (var i = 0; i < 14; i++) {
        var bx = 16 + i * 34.5;
        c.fillStyle = hexStrs[i];
        c.fillRect(bx, 42, 30, 48);
        c.fillStyle = '#ffffff';
        c.font = 'bold 18px sans-serif';
        c.textAlign = 'center';
        c.fillText(String(i + 1), bx + 15, 114);
      }
    });
    var chartBoard = new T.Mesh(new T.BoxGeometry(16.4, 4.2, 0.35), new T.MeshBasicMaterial({ map: chartTex }));
    chartBoard.position.set(0, 3.6, -4.2);
    gPh.add(chartBoard);

    // 左：干燥 pH 试纸；右：先用水润湿的 pH 试纸
    function makePhStrip(x) {
      var sg = new T.Group();
      sg.position.set(x, 1.02, 1.4);
      var slide = tk.box(5.6, 0.16, 3.2, 0xcbd5e1, { transparent: true, opacity: 0.48 });
      sg.add(slide);
      var paper = tk.box(3.8, 0.08, 1.25, 0xfde047, { roughness: 0.85 });
      paper.position.y = 0.12;
      sg.add(paper);
      var spotMat = new T.MeshBasicMaterial({ color: 0xfde047 });
      var spot = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.10, 22), spotMat);
      spot.position.y = 0.14;
      spot.visible = false;
      sg.add(spot);
      gPh.add(sg);
      return { group: sg, spot: spot, mat: spotMat };
    }

    var dryStrip = makePhStrip(-4.2);
    var wetStrip = makePhStrip(4.2);

    // 洁净玻璃棒蘸液
    var phRod = tk.cyl(0.14, 0.14, 7.6, 0xe0f2fe, { transparent: true, opacity: 0.72 }, 14);
    phRod.rotation.z = 0.65;
    phRod.position.set(-2.2, 4.0, 1.4);
    gPh.add(phRod);

    /* ---------- 3D 标签 ---------- */
    var labA = stage.addLabel('', function () {
      var sp = SAMPLES[S.selIdx];
      return S.station === 'plate' ? new T.Vector3(sp.pos[0], 2.2, sp.pos[1]) : new T.Vector3(-4.2, 2.3, 1.4);
    }, 'teal');
    var labB = stage.addLabel('', function () {
      var sp = SAMPLES[S.selIdx];
      return S.station === 'plate' ? new T.Vector3(sp.pos[0], 7.2, sp.pos[1]) : new T.Vector3(4.2, 2.3, 1.4);
    }, 'pink');

    var insetCanvas = ctx.useInset('点滴板 / pH 比色读数窗', '平行对照');
    var ictx = insetCanvas.getContext('2d');

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      var sp = SAMPLES[S.selIdx];
      if (S.station === 'plate') {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('6 孔点滴板显色总览（' + (S.indicator === 'litmus' ? '紫色石蕊' : '无色酚酞') + '）', 12, 18);

        SAMPLES.forEach(function (item, idx) {
          var col = idx % 3, row = Math.floor(idx / 3);
          var cx = 46 + col * 74, cy = 62 + row * 68;
          var st = S.wellState[idx];
          var hex = '#e0f2fe';
          if (st === 'litmus') hex = '#' + item.litHex.toString(16).padStart(6, '0');
          if (st === 'phenol') hex = '#' + item.pheHex.toString(16).padStart(6, '0');

          ictx.fillStyle = hex;
          ictx.beginPath(); ictx.arc(cx, cy, 17, 0, Math.PI * 2); ictx.fill();
          ictx.strokeStyle = idx === S.selIdx ? '#0d9488' : '#94a3b8';
          ictx.lineWidth = idx === S.selIdx ? 2.5 : 1.2;
          ictx.stroke();

          ictx.fillStyle = '#334155';
          ictx.font = 'bold 10px sans-serif';
          ictx.textAlign = 'center';
          ictx.fillText(item.name.slice(2), cx, cy + 30);
        });
        ictx.textAlign = 'left';
      } else {
        ictx.fillStyle = '#0f172a';
        ictx.font = 'bold 11.5px sans-serif';
        ictx.fillText('待测液：' + sp.name + ' (' + sp.f + ')', 14, 20);

        ictx.fillStyle = '#f0fdf4';
        ictx.fillRect(14, 34, w - 28, 54);
        ictx.strokeStyle = '#86efac';
        ictx.strokeRect(14, 34, w - 28, 54);
        ictx.fillStyle = '#166534';
        ictx.font = 'bold 12px sans-serif';
        ictx.fillText('✓ 干燥试纸标准读数：' + (S.phTested ? ('pH = ' + sp.phDry) : '待蘸滴'), 22, 56);
        ictx.font = '10.5px sans-serif';
        ictx.fillText('广泛 pH 试纸严格读整数（分度值 1）', 22, 76);

        ictx.fillStyle = '#fff1f2';
        ictx.fillRect(14, 100, w - 28, 62);
        ictx.strokeStyle = '#fda4af';
        ictx.strokeRect(14, 100, w - 28, 62);
        ictx.fillStyle = '#be123c';
        ictx.font = 'bold 12px sans-serif';
        ictx.fillText('✕ 先用水润湿试纸：' + (S.phTested ? ('pH = ' + sp.phWet) : '待对照'), 22, 122);
        ictx.font = '10.5px sans-serif';
        var diffMsg = sp.phDry === sp.phWet ? '中性溶液稀释后 pH 仍为 7 不变！'
          : (sp.phDry < 7 ? '稀释酸性减弱 → 测得 pH 偏大 ↑' : '稀释碱性减弱 → 测得 pH 偏小 ↓');
        ictx.fillText(S.phTested ? diffMsg : '思考：水稀释后 pH 往哪个方向偏？', 22, 144);
      }
    }

    function syncVisuals() {
      var sp = SAMPLES[S.selIdx];
      selRing.position.x = sp.pos[0];
      selRing.position.z = sp.pos[1];
      dropperG.position.set(sp.pos[0], 3.1, sp.pos[1]);
      bulb.material.color.setHex(S.indicator === 'litmus' ? 0x7c3aed : 0xf43f5e);
      dropBall.material.color.setHex(S.indicator === 'litmus' ? 0x7c3aed : 0xf8fafc);

      SAMPLES.forEach(function (item, i) {
        var st = S.wellState[i];
        if (!st) wellMeshes[i].mat.color.setHex(0xe0f2fe);
        else if (st === 'litmus') wellMeshes[i].mat.color.setHex(item.litHex);
        else wellMeshes[i].mat.color.setHex(item.pheHex);
      });

      dryStrip.spot.visible = S.phTested;
      wetStrip.spot.visible = S.phTested;
      if (S.phTested) {
        dryStrip.mat.color.setHex(PH_PALETTE[sp.phDry]);
        wetStrip.mat.color.setHex(PH_PALETTE[sp.phWet]);
      }

      if (S.station === 'plate') {
        labA.set(sp.name + ' (' + sp.f + ')');
        labB.set('胶头滴管：' + (S.indicator === 'litmus' ? '紫色石蕊' : '无色酚酞') + '（垂直悬空）');
      } else {
        labA.set('干燥试纸：' + (S.phTested ? ('pH = ' + sp.phDry + ' ✓') : '待滴液'));
        labB.set('湿润试纸：' + (S.phTested ? ('pH = ' + sp.phWet + (sp.phWet === sp.phDry ? ' (不变)' : sp.phWet > sp.phDry ? ' (偏大↑)' : ' (偏小↓)')) : '已滴蒸馏水'));
      }
      drawInset();
    }

    function syncTriad() {
      var sp = SAMPLES[S.selIdx];
      if (S.station === 'plate') {
        var st = S.wellState[S.selIdx];
        ctx.setTriad({
          macro: !st
            ? ('当前选中 ' + sp.name + '（' + sp.f + '），点击「滴加到当前孔」或「一键滴满 6 孔」观察显色。')
            : (st === 'litmus'
              ? (sp.name + '滴加紫色石蕊后呈【' + (sp.phDry < 7 ? '红色' : sp.phDry > 7 ? '蓝色' : '紫色本色') + '】！')
              : (sp.name + '滴加无色酚酞后呈【' + (sp.phDry > 7 ? '粉红/紫红色' : '无色（注意酸性和中性均无色！）') + '】！')),
          micro: sp.id === 'na2co3'
            ? 'Na₂CO₃ 属于【盐】（由 Na⁺ 和 CO₃²⁻ 构成），但 CO₃²⁻ 在水中水解释放出少量 OH⁻，使溶液中 c(OH⁻) > c(H⁺) 而显碱性！'
            : (sp.phDry < 7 ? '酸在水中解离出 H⁺，使石蕊分子结构改变显红色（酚酞遇 H⁺ 不变色）。'
              : sp.phDry > 7 ? '碱在水中解离出 OH⁻，使石蕊显蓝色、使无色酚酞显红色。'
              : 'NaCl 溶液中只有 Na⁺、Cl⁻ 和极微量等数目的 H⁺/OH⁻，呈电中性（pH = 7）。'),
          symbol: '当前试剂：' + sp.f + '（类别：' + sp.kind + '，标准 pH = ' + sp.phDry + '）'
        });
      } else {
        ctx.setTriad({
          macro: S.phTested
            ? ('玻璃棒蘸取 ' + sp.name + ' 滴上双试纸：左干燥标准试纸 pH = ' + sp.phDry + '；右先润湿试纸 pH = ' + sp.phWet + '！')
            : ('准备测定 ' + sp.name + ' 的酸碱度：点击「玻璃棒蘸液滴测 pH」对比干燥与润湿试纸色差。'),
          micro: 'pH 衡量溶液中 H⁺ 浓度高低（H⁺ 越浓酸性越强、pH 越小）。湿试纸上的水分子稀释了液滴：酸中 H⁺ 浓度降低使 pH 偏大；碱中 OH⁻ 浓度降低使 pH 偏小；中性溶液 c(H⁺)=c(OH⁻) 仍为 7。',
          symbol: 'pH < 7 酸性 ｜ pH = 7 中性 ｜ pH > 7 碱性（广泛 pH 试纸读数必须为整数！）'
        });
      }
    }

    function addLog(sampleTxt, toolTxt, resTxt) {
      logs.unshift({ s: sampleTxt, t: toolTxt, r: resTxt });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>待测溶液</th><th>检测方式</th><th>测定结果</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.s + '</td><td>' + r.t + '</td><td>' + r.r + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 选择待测溶液（共 6 种典型代表）</h5>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">' +
            SAMPLES.map(function (s, idx) {
              return '<button class="btn small ' + (idx === S.selIdx ? 'primary' : '') + '" data-sp="' + idx + '">' + s.name + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        (S.station === 'plate'
          ? '<div class="panel-sec">' +
              '<h5>② 选择指示剂并悬空滴加</h5>' +
              '<div class="seg" style="width:100%;display:flex;margin-bottom:8px;">' +
                '<button style="flex:1;" class="' + (S.indicator === 'litmus' ? 'active' : '') + '" data-ind="litmus">紫色石蕊试液</button>' +
                '<button style="flex:1;" class="' + (S.indicator === 'phenol' ? 'active' : '') + '" data-ind="phenol">无色酚酞试液</button>' +
              '</div>' +
              '<div style="display:flex;gap:6px;">' +
                '<button class="btn small teal" style="flex:1;" id="ab-drip1">💧 滴入当前孔</button>' +
                '<button class="btn small primary" style="flex:1;" id="ab-drip6">⚡ 一键滴满 6 孔对比</button>' +
              '</div>' +
            '</div>'
          : '<div class="panel-sec">' +
              '<h5>② 玻璃棒蘸液测定 pH（对比润湿误差）</h5>' +
              '<button class="btn teal block" id="ab-ph-act">🧪 洁净干燥玻璃棒蘸液滴上试纸</button>' +
              '<div class="check ' + (S.phTested ? 'ok' : 'info') + '" style="margin-top:8px;">' +
                (S.phTested
                  ? ('干燥标准 pH = <b>' + SAMPLES[S.selIdx].phDry + '</b> ｜ 润湿误差 pH = <b>' + SAMPLES[S.selIdx].phWet + '</b>')
                  : '对比观察左侧干燥试纸与右侧湿润试纸的色块差异') +
              '</div>' +
            '</div>');

      ctx.sideLabEl.querySelectorAll('[data-sp]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.selIdx = +b.dataset.sp;
          if (S.station === 'ph') S.phTested = false;
          syncVisuals();
          syncTriad();
          renderControls();
        });
      });

      if (S.station === 'plate') {
        ctx.sideLabEl.querySelectorAll('[data-ind]').forEach(function (b) {
          b.addEventListener('click', function () {
            S.indicator = b.dataset.ind;
            syncVisuals();
            syncTriad();
            renderControls();
          });
        });
        ctx.sideLabEl.querySelector('#ab-drip1').addEventListener('click', function () {
          S.wellState[S.selIdx] = S.indicator;
          S.dripAnim = 1.0;
          if (S.selIdx === 4) ctx.completeQuest('ab-na2co3');
          if (S.wellState.every(Boolean)) ctx.completeQuest('ab-plate6');
          addLog(SAMPLES[S.selIdx].name, S.indicator === 'litmus' ? '紫色石蕊' : '无色酚酞', SAMPLES[S.selIdx].phDry < 7 ? (S.indicator === 'litmus' ? '变红' : '无色') : SAMPLES[S.selIdx].phDry > 7 ? (S.indicator === 'litmus' ? '变蓝' : '变红') : (S.indicator === 'litmus' ? '紫色' : '无色'));
          syncVisuals();
          syncTriad();
          renderControls();
        });
        ctx.sideLabEl.querySelector('#ab-drip6').addEventListener('click', function () {
          S.wellState = [S.indicator, S.indicator, S.indicator, S.indicator, S.indicator, S.indicator];
          S.dripAnim = 1.0;
          ctx.completeQuest('ab-plate6');
          ctx.completeQuest('ab-na2co3');
          addLog('6孔平行对比', S.indicator === 'litmus' ? '紫色石蕊' : '无色酚酞', S.indicator === 'litmus' ? '酸红、中紫、碱(含纯碱)蓝' : '酸与中性均无色、碱(含纯碱)红');
          syncVisuals();
          syncTriad();
          renderControls();
        });
      } else {
        ctx.sideLabEl.querySelector('#ab-ph-act').addEventListener('click', function () {
          S.phTested = true;
          var sp = SAMPLES[S.selIdx];
          if (sp.phDry !== sp.phWet) ctx.completeQuest('ab-wetph');
          addLog(sp.name, 'pH试纸(干 vs 湿)', '标准 pH=' + sp.phDry + ' / 润湿 pH=' + sp.phWet);
          syncVisuals();
          syncTriad();
          renderControls();
        });
      }
    }

    function switchStation(st) {
      S.station = st;
      gPlate.visible = st === 'plate';
      gPh.visible = st === 'ph';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.st === st); });
      syncVisuals();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchStation(b.dataset.st); });
    });

    ctx.initQuests([
      { id: 'ab-plate6', short: '6 孔点滴板平行显色', label: '在工位①完成 6 孔白色点滴板的石蕊或酚酞平行显色对比' },
      { id: 'ab-na2co3', short: '验证纯碱盐显碱性',   label: '测试⑤纯碱（Na₂CO₃）溶液，验证盐溶液也能使酚酞变红/石蕊变蓝' },
      { id: 'ab-wetph',  short: '实测湿 pH 试纸误差', label: '在工位②对比干燥与润湿 pH 试纸测酸或碱的整数读数偏差' }
    ]);

    stage.onFrame(function (dt) {
      if (S.dripAnim > 0) {
        S.dripAnim = Math.max(0, S.dripAnim - dt * 2.4);
        dropBall.visible = S.dripAnim > 0.05;
        dropBall.position.y = -1.6 + S.dripAnim * 1.8;
      } else {
        dropBall.visible = false;
      }

      var sp = SAMPLES[S.selIdx];
      ctx.setReadouts([
        { label: '当前工位', value: S.station === 'plate' ? '6孔点滴板' : 'pH试纸测定' },
        { label: '选中试剂', value: sp.name.slice(2) + ' (' + sp.f + ')' },
        { label: '物质类别', value: sp.kind },
        { label: '标准 pH', value: S.station === 'ph' && S.phTested ? String(sp.phDry) : '整数读数' }
      ]);
    });

    ctx.setHint('工位①在 6 孔白色点滴板上对比石蕊与酚酞（重点看纯碱 Na₂CO₃ 和酚酞无色区）；工位②用玻璃棒蘸液实测润湿 pH 试纸误差');
    switchStation('plate');

    return {
      reset: function () {
        S.indicator = 'litmus'; S.selIdx = 4;
        S.wellState = [null, null, null, null, null, null];
        S.phTested = false;
        switchStation('plate');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
