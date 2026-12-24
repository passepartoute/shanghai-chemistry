/* =========================================================================
   3D 互动实验 #11：燃烧条件与灭火原理探究（九全 专题9·课题1–2）
   两大 3D 对照装置：
   ① 经典薄铜片 + 热水烧杯三点对照（铜片白磷 40°C vs 铜片红磷 240°C vs 热水底白磷）+ 水下通 O₂“水火相容”！
   ② 上海中考绿色化环保改进：密闭双试管 + 缓冲小气球水浴装置（彻底锁住有毒 P₂O₅ 白烟！）+ 三大灭火方法实测
   ========================================================================= */
CHEM.registerExperiment('combustion', {
  questions: [
    {
      q: '在「① 经典薄铜片对照」下把水温调到 80°C：为什么铜片上的白磷（着火点 40°C）燃烧了，而同在铜片上的红磷（着火点 240°C）和水底的白磷都不燃烧？分别构成哪两组控制变量对照？',
      a: '① 铜片白磷 vs 铜片红磷（均与空气中 O₂ 接触、同为 80°C）：证明燃烧需要【温度达到可燃物的着火点】；② 铜片白磷 vs 热水底白磷（温度均达 80°C > 40°C 着火点）：证明燃烧需要可燃物【与氧气（或空气）接触】！'
    },
    {
      q: '在这个实验里，烧杯中的 80°C 热水一共起到了哪两个关键作用？（答漏一个就扣一半的分！）',
      a: '双重作用：① 为薄铜片上的白磷和红磷【提供热量】（使温度升至 80°C，超过白磷着火点）；② 为沉在烧杯底部的白磷【隔绝氧气（空气）】！'
    },
    {
      q: '点击「向 80°C 热水底白磷通入氧气」：水下发生了什么震撼现象？切到「② 密闭双试管气球改进装置」相比敞口铜片有什么突出优点？',
      a: '通入 O₂ 后水底白磷立即在热水中剧烈燃烧（“水火相容”），反向铁证燃烧必须满足三个条件同时具备！改进为套有小气球的密闭试管后，能防止剧毒的五氧化二磷（P₂O₅）白烟逸散到空气中，更加【绿色环保安全】（气球还能缓冲升温膨胀气压防冲塞）！'
    },
    {
      q: '测试右侧灭火按钮：用水浇灭火焰时，能不能在试卷上写“水降低了可燃物的着火点”？',
      a: '绝对不能！着火点是物质的固有属性，一般不可改变！唯一满分规范表述是：“使环境温度降低到可燃物的着火点以下”（破坏燃烧三条件之一即可灭火）。'
    }
  ],

  pitfalls: [
    { wrong: '消防员用高压水枪灭火，主要是为了降低木材的着火点。', why: '错！木材的着火点是固有物理属性，不会降低；水蒸发吸热是为了使环境温度降低到木材的着火点以下！' },
    { wrong: '在燃烧条件实验中，80°C 热水的作用仅仅是给铜片导热升温。', why: '漏了一半关键作用！80°C 热水既为铜片上的白磷提供热量使其达到着火点，同时又为水底的白磷起到“隔绝氧气（空气）”的作用！' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      apparatus: 'classic', // 'classic' (薄铜片+水下通氧) | 'green' (密闭双试管+气球环保改进)
      waterTempC: 80,       // 25 ~ 90 °C（白磷着火点 40°C，红磷着火点 240°C）
      underwaterO2: false,  // 是否向水下白磷通入氧气
      sandCover: false      // 是否用细沙/灯帽隔绝铜片白磷的氧气（灭火演示！）
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 6.8, 0), distance: 43, theta: 0.14, phi: 1.18, minDist: 22, maxDist: 82
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(46, 26));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-ap="classic">① 经典薄铜片对照 &amp; 水下通氧</button>' +
        '<button data-ap="green">② 中考绿色改进：密闭双试管+气球</button>' +
      '</div>';

    /* ==================== 共用大热水浴烧杯 ==================== */
    var bathPlinth = tk.makePlinth(13.5, 0.9, 13.5, 0xea7a12);
    scene.add(bathPlinth);

    var bathBeaker = ck.makeBeaker(5.0, 10.2);
    bathBeaker.setLiquid(7.2, 0x38bdf8, 0.36);
    bathBeaker.group.position.y = 0.9;
    scene.add(bathBeaker.group);

    /* ==================== 装置 ①：薄铜片 + 铜片白磷/红磷 + 水底白磷 + 通氧导管 ==================== */
    var gClassic = new T.Group();
    scene.add(gClassic);

    var copperSheet = tk.box(12.8, 0.22, 4.4, 0xd97706, { metalness: 0.78, roughness: 0.26 });
    copperSheet.position.set(0, 11.25, 0);
    gClassic.add(copperSheet);

    // 铜片左侧：白磷（黄白色蜡状固体，着火点 40°C）
    var wpTop = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), new T.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.4 }));
    wpTop.scale.set(1, 0.65, 1);
    wpTop.position.set(-3.4, 11.6, 0);
    gClassic.add(wpTop);

    // 隔绝氧气灭火罩（灭火演练）
    var extinguisherCap = tk.cyl(1.1, 1.3, 1.8, 0x475569, { metalness: 0.5 }, 20);
    extinguisherCap.position.set(-3.4, 12.2, 0);
    extinguisherCap.visible = false;
    gClassic.add(extinguisherCap);

    // 铜片右侧：红磷（暗红色粉末，着火点 240°C）
    var rpTop = new T.Mesh(new T.SphereGeometry(0.6, 14, 12), new T.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 }));
    rpTop.scale.set(1.1, 0.55, 1.1);
    rpTop.position.set(3.4, 11.55, 0);
    gClassic.add(rpTop);

    // 热水底中央：水底白磷液滴（80°C 已超熔点 44°C 与着火点 40°C，但缺氧！）
    var wpUnder = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), new T.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 }));
    wpUnder.scale.set(1.1, 0.6, 1.1);
    wpUnder.position.set(0.4, 1.5, 0);
    gClassic.add(wpUnder);

    // 水下通氧弯导管（通氧时贴近水下白磷！）
    var o2Pipe = ck.makeTube([[10.5, 15.5, 0], [5.8, 15.5, 0], [1.6, 13.8, 0], [0.6, 2.2, 0]], 0.22, 0xe0f2fe, 0.72);
    o2Pipe.mesh.visible = false;
    gClassic.add(o2Pipe.mesh);

    function makeFireGroup(x, y, z) {
      var fg = new T.Group();
      fg.position.set(x, y, z);
      var fGeo = new T.SphereGeometry(0.65, 12, 12);
      fGeo.scale(0.75, 1.85, 0.75);
      var flame = new T.Mesh(fGeo, new T.MeshBasicMaterial({ color: 0xff9800, transparent: true, opacity: 0.92 }));
      flame.position.y = 0.8;
      fg.add(flame);
      var core = new T.Mesh(new T.SphereGeometry(0.38, 10, 10), new T.MeshBasicMaterial({ color: 0xfef08a }));
      core.position.y = 0.5;
      fg.add(core);
      var pt = new T.PointLight(0xffaa33, 1.2, 18);
      pt.position.y = 1.0;
      fg.add(pt);
      return { group: fg, flame: flame, light: pt };
    }

    var fireTop = makeFireGroup(-3.4, 11.6, 0);
    gClassic.add(fireTop.group);

    var fireUnder = makeFireGroup(0.4, 1.5, 0);
    gClassic.add(fireUnder.group);

    /* ==================== 装置 ②：密闭双试管（左白磷 + 右红磷）+ 橡胶塞气球 ==================== */
    var gGreen = new T.Group();
    gGreen.visible = false;
    scene.add(gGreen);

    var tubeLeft = ck.makeTestTube(1.18, 11.2);
    tubeLeft.setLiquid(0);
    tubeLeft.setSolid(true, 0xfef08a, 0.55); // 管底白磷
    tubeLeft.group.position.set(-2.1, 2.2, 0);
    gGreen.add(tubeLeft.group);

    var tubeRight = ck.makeTestTube(1.18, 11.2);
    tubeRight.setLiquid(0);
    tubeRight.setSolid(true, 0x991b1b, 0.55); // 管底红磷
    tubeRight.group.position.set(2.1, 2.2, 0);
    gGreen.add(tubeRight.group);

    [-2.1, 2.1].forEach(function (tx) {
      var stp = tk.cyl(1.22, 1.06, 0.9, 0x334155, {}, 18);
      stp.position.set(tx, 13.5, 0);
      gGreen.add(stp);
    });

    var balLeft = new T.Mesh(new T.SphereGeometry(0.95, 16, 14), new T.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 }));
    balLeft.position.set(-2.1, 14.8, 0);
    gGreen.add(balLeft);

    var balRight = new T.Mesh(new T.SphereGeometry(0.75, 16, 14), new T.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 }));
    balRight.position.set(2.1, 14.6, 0);
    gGreen.add(balRight);

    var fireGreen = makeFireGroup(-2.1, 2.9, 0);
    gGreen.add(fireGreen.group);

    // P₂O₅ 白烟粒子（敞口模式下飘散到空气中，绿色改进模式下严格锁在左试管内部！）
    var smokes = [];
    for (var si = 0; si < 14; si++) {
      var sm = new T.Mesh(new T.SphereGeometry(0.45, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      sm.userData = { ph: si / 14, ox: (Math.random() - 0.5) * 1.4, oz: (Math.random() - 0.5) * 1.4 };
      scene.add(sm);
      smokes.push(sm);
    }

    /* ---------- 3D 标签 ---------- */
    var labWp = stage.addLabel('', function () {
      return S.apparatus === 'classic' ? new T.Vector3(-3.8, 14.2, 0) : new T.Vector3(-2.4, 16.5, 0);
    }, 'orange');
    var labRp = stage.addLabel('', function () {
      return S.apparatus === 'classic' ? new T.Vector3(3.8, 13.0, 0) : new T.Vector3(2.4, 16.0, 0);
    }, 'pink');
    var labUw = stage.addLabel('', function () {
      return new T.Vector3(0.4, 4.4, 3.8);
    }, 'teal');

    /* ---------- 右上角控制变量三条件矩阵 ---------- */
    var insetCanvas = ctx.useInset('燃烧三条件对照矩阵', '80°C 热水');
    var ictx = insetCanvas.getContext('2d');

    function calcBurnStates() {
      var hotEnoughWp = S.waterTempC >= 40;
      var topWpBurns = hotEnoughWp && !S.sandCover;
      var topRpBurns = false; // 水温最高 90°C < 红磷着火点 240°C
      var underWpBurns = S.apparatus === 'classic' && hotEnoughWp && S.underwaterO2;
      return { hotWp: hotEnoughWp, topWp: topWpBurns, topRp: topRpBurns, underWp: underWpBurns };
    }

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      var bs = calcBurnStates();
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      ictx.fillStyle = '#0f172a';
      ictx.font = 'bold 11px sans-serif';
      ictx.fillText('可燃物  ｜ 氧气O₂ ｜ 达着火点 ｜ 现象', 10, 18);

      var rows = [
        ['上·白磷(40°)', S.sandCover ? '✕隔绝' : '✓有', bs.hotWp ? '✓达标' : '✕低温', bs.topWp ? '🔥 燃烧' : '不燃', bs.topWp],
        ['上·红磷(240°)', '✓有', '✕未达', '不燃', false],
        ['水底白磷(40°)', S.underwaterO2 ? '✓通O₂' : '✕水隔氧', bs.hotWp ? '✓达标' : '✕低温', bs.underWp ? '🔥 水下燃!' : '不燃', bs.underWp]
      ];
      rows.forEach(function (r, i) {
        var y = 44 + i * 38;
        ictx.fillStyle = r[4] ? '#fff7ed' : '#f8fafc';
        ictx.fillRect(8, y - 15, w - 16, 30);
        ictx.fillStyle = '#334155';
        ictx.font = 'bold 10px sans-serif';
        ictx.fillText(r[0], 12, y + 3);
        ictx.fillText(r[1], 86, y + 3);
        ictx.fillText(r[2], 134, y + 3);
        ictx.fillStyle = r[4] ? '#ea580c' : '#64748b';
        ictx.fillText(r[3], 182, y + 3);
      });

      ictx.fillStyle = S.apparatus === 'green' ? '#0d9488' : '#b45309';
      ictx.font = 'bold 10.5px sans-serif';
      ictx.fillText(S.apparatus === 'green' ? '✓ 密闭气球改进：有毒 P₂O₅ 白烟零外泄！' : '铁律：三个条件必须【同时满足】缺一不可！', 12, 164);
      ctx.setInsetTitle('燃烧三条件对照表', '水温 ' + S.waterTempC + '°C');
    }

    function syncVisuals() {
      var bs = calcBurnStates();
      gClassic.visible = S.apparatus === 'classic';
      gGreen.visible = S.apparatus === 'green';

      extinguisherCap.visible = S.apparatus === 'classic' && S.sandCover;
      o2Pipe.mesh.visible = S.apparatus === 'classic' && S.underwaterO2;

      fireTop.group.visible = S.apparatus === 'classic' && bs.topWp;
      fireUnder.group.visible = S.apparatus === 'classic' && bs.underWp;
      fireGreen.group.visible = S.apparatus === 'green' && bs.topWp;

      var bScale = (S.apparatus === 'green' && bs.topWp) ? 1.35 : 0.85;
      balLeft.scale.set(bScale, bScale * 1.15, bScale);

      // 水温颜色微调
      var warmTint = S.waterTempC >= 40 ? 0x38bdf8 : 0x93c5fd;
      bathBeaker.setLiquid(7.2, warmTint, 0.34);

      if (S.apparatus === 'classic') {
        labWp.set('铜片白磷(40°C)：' + (bs.topWp ? '🔥 剧烈燃烧冒白烟' : (S.sandCover ? '已隔氧熄灭!' : '温度未达 40°C 不燃')));
        labRp.set('铜片红磷(240°C)：不燃烧');
        labUw.show(true);
        labUw.set('热水底白磷：' + (bs.underWp ? '🔥 通 O₂ 水火相容燃烧!' : '缺 O₂ 不燃烧'));
      } else {
        labWp.set('密闭白磷管：' + (bs.topWp ? '🔥 燃烧·气球锁住白烟!' : '降温熄灭'));
        labRp.set('密闭红磷管：不燃烧（对照）');
        labUw.show(false);
      }

      if (S.apparatus === 'classic' && bs.topWp && !S.underwaterO2) ctx.completeQuest('cb-three');
      if (S.apparatus === 'classic' && bs.underWp) ctx.completeQuest('cb-under');
      if (S.apparatus === 'green' && bs.topWp) ctx.completeQuest('cb-green');

      drawInset();
    }

    function syncTriad() {
      var bs = calcBurnStates();
      ctx.setTriad({
        macro: S.apparatus === 'green'
          ? ('80°C 热水浴中，左密闭试管内白磷燃烧产生白烟将绿色小气球吹鼓（有毒 P₂O₅ 零外泄！），右试管红磷不燃烧。')
          : (bs.underWp
            ? '【水火相容】导管向 80°C 热水底熔化的白磷通入氧气，水下瞬间亮起明亮火焰！铁证只要三条件齐备，水下照样燃烧！'
            : (!bs.hotWp
              ? '当前水温 ' + S.waterTempC + '°C 低于白磷着火点（40°C），铜片与水底白磷均不燃烧（这正是“降温至着火点以下”灭火的原理！）。'
              : (S.sandCover
                ? '用灭火罩盖住铜片白磷【隔绝氧气】，火焰立即熄灭——破坏燃烧三条件中的任意一个即可灭火！'
                : '80°C 热水使铜片白磷（着火点 40°C）剧烈燃烧冒出大量白烟，而铜片红磷（240°C）和水底白磷（缺 O₂）均不燃烧！'))),
        micro: '燃烧是可燃物分子与 O₂ 分子在温度达到活化门槛（着火点）时发生的剧烈发光放热氧化反应；80°C 热水中水分子紧密包围水底白磷，阻断了 O₂ 分子接触。',
        symbol: '4P + 5O₂ ==(点燃)== 2P₂O₅（白烟固体）｜ 燃烧三条件：可燃物 + O₂(或空气) + 温度达到着火点（缺一不可！）'
      });
    }

    function addLog(scTxt, condTxt, resTxt) {
      logs.unshift({ s: scTxt, c: condTxt, r: resTxt });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>对照操作</th><th>变量控制</th><th>现象与结论</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.s + '</td><td>' + r.c + '</td><td>' + r.r + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 调节烧杯水浴温度（白磷着火点 40°C）</h5>' +
          '<div class="ctrl-row"><span>热水温度</span><div class="slider-wrap"><input type="range" id="cb-temp" min="25" max="90" step="5" value="' + S.waterTempC + '"><output>' + S.waterTempC + ' °C</output></div></div>' +
          '<div class="pill-row" style="margin-top:6px;">' +
            '<button class="btn small ' + (S.waterTempC === 80 ? 'primary' : '') + '" id="cb-t80">🔥 80°C 标准热水</button>' +
            '<button class="btn small ' + (S.waterTempC === 25 ? 'teal' : '') + '" id="cb-t25">❄️ 加冷水降温至 25°C (灭火)</button>' +
          '</div>' +
        '</div>' +

        (S.apparatus === 'classic'
          ? '<div class="panel-sec">' +
              '<h5>② 水下通氧反证 &amp; 隔氧灭火实测</h5>' +
              '<button class="btn small ' + (S.underwaterO2 ? 'teal' : 'primary') + ' block" id="cb-o2">' +
                (S.underwaterO2 ? '✓ 正在向水底白磷通 O₂（水火相容！）' : '🫧 向热水底白磷通入氧气 O₂') +
              '</button>' +
              '<label class="toggle" style="margin-top:8px;"><span>盖上隔氧罩扑灭铜片白磷（隔绝氧气灭火）</span><input type="checkbox" id="cb-cap" ' + (S.sandCover ? 'checked' : '') + '></label>' +
            '</div>'
          : '<div class="panel-sec">' +
              '<h5>② 上海中考绿色化学装置评价要点</h5>' +
              '<div class="check ok">✓ 1. 密闭体系防止有毒 P₂O₅ 白烟污染空气；<br>✓ 2. 气球缓冲管内气体受热膨胀压强，防止橡皮塞冲出！</div>' +
            '</div>');

      ctx.sideLabEl.querySelector('#cb-temp').addEventListener('input', function (e) {
        S.waterTempC = +e.target.value;
        syncVisuals();
        syncTriad();
        renderControls();
      });
      ctx.sideLabEl.querySelector('#cb-t80').addEventListener('click', function () {
        S.waterTempC = 80;
        syncVisuals(); syncTriad(); renderControls();
      });
      ctx.sideLabEl.querySelector('#cb-t25').addEventListener('click', function () {
        S.waterTempC = 25;
        addLog('冷水降温至 25°C', '温度 < 40°C 着火点', '火焰熄灭（非降低着火点！）');
        syncVisuals(); syncTriad(); renderControls();
      });

      if (S.apparatus === 'classic') {
        ctx.sideLabEl.querySelector('#cb-o2').addEventListener('click', function () {
          S.underwaterO2 = !S.underwaterO2;
          if (S.underwaterO2 && S.waterTempC >= 40) {
            addLog('向 80°C 水底白磷通 O₂', '补齐氧气条件', '水底白磷剧烈燃烧（水火相容）');
          }
          syncVisuals(); syncTriad(); renderControls();
        });
        ctx.sideLabEl.querySelector('#cb-cap').addEventListener('change', function (e) {
          S.sandCover = e.target.checked;
          if (S.sandCover) addLog('罩住燃着白磷', '隔绝氧气（空气）', '破坏单一条件即灭火');
          syncVisuals(); syncTriad(); renderControls();
        });
      }
    }

    function switchApparatus(ap) {
      S.apparatus = ap;
      S.sandCover = false;
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.ap === ap); });
      if (ap === 'green') addLog('切换密闭气球试管', '密封锁住白烟', '绿色环保零污染改进');
      syncVisuals();
      syncTriad();
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { switchApparatus(b.dataset.ap); });
    });

    ctx.initQuests([
      { id: 'cb-three', short: '80°C 铜片三点对照', label: '在①经典铜片装置 80°C 下观察铜片白磷燃烧而红磷与水底白磷不燃' },
      { id: 'cb-under', short: '水下通氧水火相容', label: '向 80°C 热水底白磷通入氧气，实现水下燃烧反向验证需氧条件' },
      { id: 'cb-green', short: '密闭气球绿色化改进', label: '切换②密闭双试管气球水浴装置，掌握防有毒 P₂O₅ 白烟逸散改进方案' }
    ]);

    stage.onFrame(function (dt, nowSec) {
      var bs = calcBurnStates();
      [fireTop, fireUnder, fireGreen].forEach(function (fg, idx) {
        if (!fg.group.visible) return;
        var s = 1 + Math.sin(nowSec * 19 + idx * 3) * 0.12;
        fg.flame.scale.set(0.75 * s, 1.85 * s, 0.75 * s);
      });

      smokes.forEach(function (sm) {
        var active = bs.topWp;
        if (!active) { sm.material.opacity = 0; return; }
        sm.userData.ph = (sm.userData.ph + dt * 0.75) % 1;
        var p = sm.userData.ph;
        if (S.apparatus === 'classic') {
          sm.position.set(-3.4 + sm.userData.ox * p * 1.6, 12.6 + p * 5.4, sm.userData.oz * p * 1.6);
          sm.material.opacity = (1 - p) * 0.34;
        } else {
          // 密闭在左试管内部！
          sm.position.set(-2.1 + sm.userData.ox * 0.35, 3.8 + p * 8.2, sm.userData.oz * 0.35);
          sm.material.opacity = 0.28;
        }
      });

      ctx.setReadouts([
        { label: '水浴温度', value: S.waterTempC + ' °C' },
        { label: '上层白磷(40°C)', value: bs.topWp ? '燃烧中 🔥' : '未燃' },
        { label: '上层红磷(240°C)', value: '未燃' },
        { label: '水底白磷', value: bs.underWp ? '水下燃烧 🔥' : '缺氧未燃' }
      ]);
    });

    ctx.setHint('先观察 80°C 铜片三处对照，再点「向热水底白磷通入氧气」上演水火相容；最后切到「② 密闭双试管+气球」掌握环保改进考点');
    switchApparatus('classic');

    return {
      reset: function () {
        S.waterTempC = 80; S.underwaterO2 = false; S.sandCover = false;
        switchApparatus('classic');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
