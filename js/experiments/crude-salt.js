/* =========================================================================
   3D 互动实验 #06：粗盐中难溶性杂质的去除（九全 专题7·课题2 · 课标必做）
   三工位同台全流程 3D 模拟：
     工位 ① 溶解（烧杯 + 玻璃棒圆周搅拌加速溶解）
     工位 ② 过滤（铁架台漏斗“一贴、二低、三靠” + 玻璃棒引流 vs 不引流/滤纸破损反例）
     工位 ③ 蒸发结晶（陶瓷蒸发皿 + 酒精灯加热 + 玻璃棒防飞溅搅拌 + “较多固体停火余热蒸干”黄金窗口）
   右上角实时展示：精盐产率计算仪表盘 & 三步玻璃棒作用对照卡
   ========================================================================= */
CHEM.registerExperiment('crude-salt', {
  questions: [
    {
      q: '在粗盐提纯的「①溶解 → ②过滤 → ③蒸发」三个核心步骤中，每一步都用到了玻璃棒，它的三个作用分别是什么？',
      a: '① 溶解时：搅拌，加速粗盐固体溶解；② 过滤时：引流，防止液体冲破滤纸或溅出漏斗外；③ 蒸发时：搅拌，防止局部温度过高造成液滴飞溅（外加实验结束转移精盐固体）！'
    },
    {
      q: '切到工位「② 过滤」：操作考评分细则常说的“一贴、二低、三靠”具体指哪六个动作规范？',
      a: '一贴：滤纸紧贴漏斗内壁（无气泡，否则过滤极慢）；二低：滤纸边缘低于漏斗口、漏斗内液面低于滤纸边缘；三靠：倾倒烧杯尖嘴紧靠玻璃棒、玻璃棒下端轻靠三层滤纸一侧、漏斗下端管口紧靠承接烧杯内壁！'
    },
    {
      q: '在「② 过滤」工位打开「模拟滤纸破损 / 液面高于滤纸边缘」，看到下方烧杯滤液依然浑浊！此时应该怎么补救？',
      a: '应先查明浑浊原因（更换破损滤纸、清洗承接烧杯），然后对浑浊滤液重新进行第二次过滤，直到滤液澄清透明为止。'
    },
    {
      q: '切到工位「③ 蒸发结晶」：观察蒸发皿内析出晶体——应该一直加热到水分完全蒸干才熄灭酒精灯吗？为什么？',
      a: '绝对不能加热到完全蒸干！当蒸发皿中“出现较多固体”时就应立即停止加热（盖灭酒精灯），利用蒸发皿的余热将剩余水分蒸干；若烧到全干会导致食盐晶体受热四处飞溅烫伤且产率降低！'
    },
    {
      q: '实验测得粗盐 5.0 g，最终称得精盐产率明显“偏低”（如仅 62%），可能有哪些操作失误导致精盐少了？',
      a: '产率偏低（精盐少了或没溶完）：① 溶解时加水太少，粗盐未完全溶解就被当成泥沙滤掉了；② 过滤或倾倒时液体溅出损耗；③ 蒸发时未及时搅拌或过晚停火导致晶体飞溅；④ 精盐未完全从蒸发皿转移到称量纸上。'
    },
    {
      q: '反过来，如果算出的精盐产率竟然“偏高”（例如高达 92%，超过真实含盐量 80%），最可能是什么原因？',
      a: '产率偏高（称得的固体虚重）：① 过滤时滤纸破损或液面高于滤纸边缘，泥沙杂质混入滤液未除净；② 蒸发时停火太早，精盐晶体还比较潮湿（含有未蒸干的水分）就拿去称量了！'
    }
  ],

  pitfalls: [
    { wrong: '过滤粗盐水速度太慢时，用玻璃棒在漏斗内轻轻搅拌加快过滤。', why: '严禁在漏斗内搅拌！湿润的滤纸极脆弱，用玻璃棒搅拌极易戳破滤纸导致泥沙漏下，过滤彻底失败！' },
    { wrong: '蒸发滤液时，待蒸发皿内水分全部蒸干后再熄灭酒精灯。', why: '错！应在蒸发皿中“出现较多固体”时立即停止加热，利用余热蒸干剩余液体，否则晶体剧烈飞溅。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    // 5.0 g 粗盐（真实含纯 NaCl 4.0 g + 泥沙 1.0 g，理论真实产率 80.0%）
    var S = {
      station: 'dissolve',  // 'dissolve' | 'filter' | 'evaporate'
      dissolvePct: 0,       // 0 ~ 100%
      stirring1: true,
      waterEnough: true,    // false = 加水过少未溶完（产率偏低演示）

      filterPct: 0,         // 0 ~ 100%
      filtering: false,
      useGuideRod: true,    // 玻璃棒引流
      paperIntact: true,    // 滤纸完好且液面低于滤纸边缘

      evapPct: 0,           // 0 ~ 100% 水分蒸发进度
      lampOn: false,
      stirring3: true,
      splattered: false,    // >94% 仍未熄灯或未搅拌导致飞溅损耗！
      overWet: false
    };

    var records = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(-14, 7.5, 0), distance: 46, theta: 0.12, phi: 1.22, minDist: 24, maxDist: 95
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(62, 30));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-st="dissolve">① 溶解工位</button>' +
        '<button data-st="filter">② 过滤（一贴二低三靠）</button>' +
        '<button data-st="evaporate">③ 蒸发结晶工位</button>' +
        '<button data-st="all">🔭 全景同屏</button>' +
      '</div>';

    /* ==================== 工位 ①：烧杯溶解（x = -17） ==================== */
    var st1 = new T.Group();
    st1.position.set(-17, 0, 0);
    var beaker1 = ck.makeBeaker(3.8, 9.0);
    beaker1.setLiquid(5.2, 0xb49a78, 0.58); // 初始含泥沙浑浊液
    beaker1.setSolid(0.95, 0xd6cfc2);
    st1.add(beaker1.group);

    var rod1Pivot = new T.Group();
    rod1Pivot.position.set(0, 6.2, 0);
    var rod1 = tk.cyl(0.16, 0.16, 12.2, 0xe0f2fe, { transparent: true, opacity: 0.72, roughness: 0.1 }, 12);
    rod1.position.set(1.2, 1.4, 0);
    rod1.rotation.z = -0.15;
    rod1Pivot.add(rod1);
    st1.add(rod1Pivot);
    scene.add(st1);

    /* ==================== 工位 ②：铁架台过滤（x = 0） ==================== */
    var st2 = new T.Group();
    st2.position.set(0, 0, 0);
    var stand2 = ck.makeStand(25, { baseW: 11.5, baseD: 9, rodX: -4.2 });
    stand2.addRing(13.2, 2.5, 0.4);
    st2.add(stand2);

    // 下方承接滤液烧杯（漏斗下端紧靠烧杯内壁 x = 0.4 + 0.15 -> 烧杯偏置让漏斗斜尖紧贴右壁！）
    var recBeaker = ck.makeBeaker(3.4, 8.2);
    recBeaker.group.position.set(-1.3, 1.1, 0); // 烧杯右内壁位于 -1.3 + 3.22 = +1.92，此处让漏斗管口在 x=0.4 贴近左/右内壁：设烧杯在 x = 3.35 - 2.95 => 烧杯在 x = -2.65 则右内壁在 +0.55！
    recBeaker.group.position.set(-2.65, 1.1, 0); // 右内壁 x = -2.65 + 3.22 = +0.57，刚好紧贴 x=0.4 漏斗下端斜口（三靠之三！）
    recBeaker.setLiquid(0.01);
    st2.add(recBeaker.group);

    // 3D 玻璃漏斗 + 白色圆锥滤纸
    var funnelGroup = new T.Group();
    funnelGroup.position.set(0.4, 13.2, 0);
    var funnelCone = new T.Mesh(new T.CylinderGeometry(2.7, 0.34, 4.2, 32, 1, true), ck.glassMaterial(0.32));
    funnelCone.position.y = 1.6;
    funnelGroup.add(funnelCone);
    var funnelStem = new T.Mesh(new T.CylinderGeometry(0.32, 0.26, 5.2, 20, 1, true), ck.glassMaterial(0.34));
    funnelStem.position.y = -3.0; // 下端至 13.2 - 5.6 = 7.6，深入下方烧杯口(1.1+8.2=9.3)内部且紧贴右壁！
    funnelGroup.add(funnelStem);
    // 紧贴内壁的滤纸（低于漏斗边缘——二低之一！）
    var filterPaper = new T.Mesh(
      new T.CylinderGeometry(2.38, 0.30, 3.65, 32, 1, true),
      new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: T.DoubleSide })
    );
    filterPaper.position.y = 1.42;
    funnelGroup.add(filterPaper);
    // 滤纸内截留的泥沙滤渣层
    var mudResidue = new T.Mesh(
      new T.CylinderGeometry(1.35, 0.32, 1.5, 24),
      new T.MeshStandardMaterial({ color: 0x785a3a, roughness: 0.95 })
    );
    mudResidue.position.y = 0.6;
    mudResidue.visible = false;
    funnelGroup.add(mudResidue);
    st2.add(funnelGroup);

    // 引流玻璃棒（下端轻靠三层滤纸，上端承接倾倒烧杯尖嘴）
    var guideRod = tk.cyl(0.15, 0.15, 11.5, 0xe0f2fe, { transparent: true, opacity: 0.78 }, 12);
    guideRod.position.set(1.9, 17.6, 0);
    guideRod.rotation.z = -0.36;
    st2.add(guideRod);

    // 上方倾斜倾倒粗盐水的烧杯
    var pourBeaker = ck.makeBeaker(2.5, 6.0);
    pourBeaker.setLiquid(3.2, 0xb49a78, 0.56);
    pourBeaker.group.position.set(4.5, 19.6, 0);
    pourBeaker.group.rotation.z = 1.02;
    st2.add(pourBeaker.group);

    // 引流液流细线 & 滤液下滴水珠
    var streamMesh = tk.cyl(0.11, 0.11, 5.2, 0xc2a882, { transparent: true, opacity: 0.7 }, 10);
    streamMesh.position.set(1.65, 16.8, 0);
    streamMesh.rotation.z = -0.36;
    streamMesh.visible = false;
    st2.add(streamMesh);

    var filtrateDrop = new T.Mesh(new T.SphereGeometry(0.20, 10, 10), new T.MeshBasicMaterial({ color: 0x7dd3fc }));
    filtrateDrop.visible = false;
    st2.add(filtrateDrop);
    scene.add(st2);

    /* ==================== 工位 ③：铁架台 + 陶瓷蒸发皿 + 酒精灯（x = +17） ==================== */
    var st3 = new T.Group();
    st3.position.set(17, 0, 0);
    var stand3 = ck.makeStand(23, { baseW: 11.5, baseD: 9, rodX: -4.2 });
    stand3.addRing(10.2, 3.0, 0.5);
    st3.add(stand3);

    var lamp3 = ck.makeAlcoholLamp();
    lamp3.group.position.set(0.5, 0, 0);
    lamp3.setLit(false);
    st3.add(lamp3.group);

    // 3D 白色陶瓷蒸发皿（半球碗状）
    var dishGroup = new T.Group();
    dishGroup.position.set(0.5, 12.6, 0);
    var dishShell = new T.Mesh(
      new T.SphereGeometry(3.4, 32, 18, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
      new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, side: T.DoubleSide })
    );
    dishGroup.add(dishShell);
    var dishRim = new T.Mesh(new T.TorusGeometry(3.38, 0.16, 10, 32), new T.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }));
    dishRim.rotation.x = Math.PI / 2;
    dishRim.position.y = -0.2;
    dishGroup.add(dishRim);

    // 蒸发皿内澄清滤液面
    var brineSurf = new T.Mesh(
      new T.CircleGeometry(2.95, 32),
      new T.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, roughness: 0.15 })
    );
    brineSurf.rotation.x = -Math.PI / 2;
    brineSurf.position.y = -1.1;
    dishGroup.add(brineSurf);

    // 析出的洁白精盐晶体层
    var saltCrystalMesh = new T.Mesh(
      new T.CylinderGeometry(2.3, 1.1, 0.9, 28),
      new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 })
    );
    saltCrystalMesh.position.y = -2.45;
    saltCrystalMesh.visible = false;
    dishGroup.add(saltCrystalMesh);
    st3.add(dishGroup);

    // 蒸发皿搅拌玻璃棒
    var rod3Pivot = new T.Group();
    rod3Pivot.position.set(0.5, 12.2, 0);
    var rod3 = tk.cyl(0.15, 0.15, 10.5, 0xe0f2fe, { transparent: true, opacity: 0.78 }, 12);
    rod3.position.set(0.9, 2.8, 0);
    rod3.rotation.z = -0.22;
    rod3Pivot.add(rod3);
    st3.add(rod3Pivot);

    // 水蒸气粒子
    var steams = [];
    var stGeo = new T.SphereGeometry(0.75, 10, 10);
    for (var si = 0; si < 8; si++) {
      var sm = new T.Mesh(stGeo, new T.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.25, depthWrite: false }));
      sm.userData = { h: Math.random(), dx: (Math.random() - 0.5) * 2.4, dz: (Math.random() - 0.5) * 2.4 };
      sm.visible = false;
      st3.add(sm);
      steams.push(sm);
    }
    scene.add(st3);

    /* ---------- 3D 标签 ---------- */
    var lab1 = stage.addLabel('① 溶解：玻璃棒搅拌促溶', function () { return new T.Vector3(-17, 13.5, 0); }, 'blue');
    var lab2 = stage.addLabel('② 过滤：一贴二低三靠 · 引流', function () { return new T.Vector3(0, 23.5, 0); }, 'teal');
    var lab3 = stage.addLabel('③ 蒸发：搅拌防溅 · 较多固体停火', function () { return new T.Vector3(17, 19.2, 0); }, 'orange');

    /* ---------- 右上角 2D 产率仪表盘 & 玻璃棒三作用核查窗 ---------- */
    var insetCanvas = ctx.useInset('精盐产率 & 玻璃棒三作用', '粗盐 5.0g');
    insetCanvas.width = 240;
    insetCanvas.height = 178;
    var insetCtx = insetCanvas.getContext('2d');

    function calcPurifiedMass() {
      // 理论含盐 4.00 g (80%)
      var m = S.waterEnough ? 4.00 : 2.85; // 水不足少溶 1.15g
      if (!S.useGuideRod) m -= 0.42;        // 不引流溅出损耗
      if (!S.paperIntact) m += 0.65;        // 滤纸破损混入泥沙（产率虚高！）
      if (S.splattered) m -= 0.58;          // 烧干或未搅拌飞溅损耗
      if (S.evapPct >= 55 && S.evapPct < 80 && !S.lampOn) {
        S.overWet = true;
        m += 0.52;                          // 停火太早含水潮湿（产率虚高！）
      } else {
        S.overWet = false;
      }
      return Math.max(0, m);
    }

    function drawInset() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w, h);

      var mSalt = calcPurifiedMass();
      var yieldPct = (mSalt / 5.0) * 100;
      var doneEvap = S.evapPct >= 96 || (S.evapPct >= 75 && !S.lampOn);

      // 顶部三步进度条
      var steps = [
        { name: '①溶解(促溶)', pct: S.dissolvePct, col: '#2563eb' },
        { name: '②过滤(引流)', pct: S.filterPct, col: '#0d9488' },
        { name: '③蒸发(防溅)', pct: S.evapPct, col: '#ea7a12' }
      ];
      steps.forEach(function (st, idx) {
        var y = 14 + idx * 28;
        c.fillStyle = '#334155'; c.font = 'bold 10.5px sans-serif'; c.textAlign = 'left';
        c.fillText(st.name, 10, y + 9);
        c.fillStyle = '#e2e8f0';
        c.fillRect(86, y, 112, 11);
        c.fillStyle = st.col;
        c.fillRect(86, y, 1.12 * Math.min(100, st.pct), 11);
        c.fillStyle = '#475569'; c.font = 'bold 10px sans-serif'; c.textAlign = 'right';
        c.fillText(st.pct.toFixed(0) + '%', w - 8, y + 9);
      });

      // 下半部分：产率公式与实时评估卡片
      c.fillStyle = '#f8fafc';
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 1;
      c.fillRect(10, 102, w - 20, 66);
      c.strokeRect(10, 102, w - 20, 66);

      c.fillStyle = '#0f172a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left';
      c.fillText('粗盐样品：5.00 g（理论纯NaCl 4.00 g）', 16, 118);

      if (S.evapPct < 55) {
        c.fillStyle = '#64748b'; c.font = '10.5px sans-serif';
        c.fillText('完成①溶解→②过滤→③蒸发结晶后', 16, 138);
        c.fillText('将自动核算精盐质量与产率误差！', 16, 155);
      } else {
        var yColor = Math.abs(yieldPct - 80) < 2 ? '#0d9488' : (yieldPct > 80 ? '#ea7a12' : '#dc2626');
        c.fillStyle = yColor; c.font = 'bold 12px sans-serif';
        c.fillText('实得精盐 ' + mSalt.toFixed(2) + ' g · 产率 ' + yieldPct.toFixed(1) + '%', 16, 139);
        c.fillStyle = '#475569'; c.font = 'bold 10px sans-serif';
        var reason = Math.abs(yieldPct - 80) < 2 ? '✓ 规范满分（等于真实含盐率 80%）'
          : (yieldPct > 80 ? '↑ 产率偏高：' + (!S.paperIntact ? '滤纸破损混泥沙' : '精盐未干含水分')
          : '↓ 产率偏低：' + (!S.waterEnough ? '水少粗盐未全溶' : (S.splattered ? '过干晶体飞溅' : '未引流液体溅出')));
        c.fillText(reason, 16, 158);
      }
      if (doneEvap) { /* keep display */ }
    }

    function focusStation(st) {
      S.station = st;
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.st === st); });
      if (st === 'dissolve') stage.setView({ target: new T.Vector3(-16, 6.5, 0), dist: 34, theta: 0.15, phi: 1.2 }, true);
      else if (st === 'filter') stage.setView({ target: new T.Vector3(0.5, 11.5, 0), dist: 38, theta: 0.16, phi: 1.22 }, true);
      else if (st === 'evaporate') stage.setView({ target: new T.Vector3(17, 9.5, 0), dist: 34, theta: 0.14, phi: 1.18 }, true);
      else stage.setView({ target: new T.Vector3(0, 9.5, 0), dist: 64, theta: 0.08, phi: 1.24 }, true);
      renderControls();
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { focusStation(b.dataset.st); });
    });

    function renderDataTable() {
      ctx.setDataCount(records.length);
      var rows = records.map(function (r, idx) {
        return '<tr><td>#' + (idx + 1) + '</td><td>5.00 g</td><td><b>' + r.mass + ' g</b></td><td><b>' + r.yield + '%</b></td><td style="text-align:left;">' + r.diag + '</td></tr>';
      }).join('');
      ctx.sideDataEl.innerHTML =
        '<strong style="font-size:13px;display:block;margin-bottom:8px;">粗盐提纯产率对比记录表（理论值 80.0%）</strong>' +
        (records.length
          ? '<table class="data-table"><thead><tr><th>组次</th><th>粗盐</th><th>精盐</th><th>产率</th><th>误差诊断</th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<p class="muted" style="font-size:12.5px;">完成蒸发结晶后点击「记录本组产率数据」，即可对比规范操作与偏高/偏低反例。</p>');
    }

    function renderControls() {
      var goldenStop = S.evapPct >= 78 && S.evapPct <= 93;
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 溶解工位（玻璃棒：搅拌加速溶解）</h5>' +
          '<div style="display:flex;gap:6px;margin-bottom:4px;">' +
            '<button class="btn small ' + (S.stirring1 ? 'teal' : 'primary') + '" style="flex:1;" id="cs-stir1">' + (S.stirring1 ? '🔄 正在搅拌溶解 (' + S.dissolvePct.toFixed(0) + '%)' : '▶ 启动玻璃棒搅拌') + '</button>' +
            '<button class="btn small" id="cs-to2">去过滤 →</button>' +
          '</div>' +
          '<label class="toggle"><span>加入足量水（关掉模拟“水太少未溶完→产率偏低”）</span><input type="checkbox" id="cs-water" ' + (S.waterEnough ? 'checked' : '') + '></label>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>② 过滤工位（一贴二低三靠 · 引流）</h5>' +
          '<div style="display:flex;gap:6px;margin-bottom:4px;">' +
            '<button class="btn small ' + (S.filtering ? 'teal' : 'primary') + '" style="flex:1;" id="cs-filt">' + (S.filtering ? '💧 正在引流过滤 (' + S.filterPct.toFixed(0) + '%)' : '▶ 开始倾倒过滤') + '</button>' +
            '<button class="btn small" id="cs-to3">去蒸发 →</button>' +
          '</div>' +
          '<label class="toggle"><span>使用玻璃棒引流（关掉模拟液体飞溅损耗）</span><input type="checkbox" id="cs-guide" ' + (S.useGuideRod ? 'checked' : '') + '></label>' +
          '<label class="toggle"><span>滤纸完好且液面低于滤纸边缘（关掉模拟滤液浑浊！）</span><input type="checkbox" id="cs-paper" ' + (S.paperIntact ? 'checked' : '') + '></label>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>③ 蒸发结晶（较多固体即停火余热蒸干！）</h5>' +
          '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<button class="btn small ' + (S.lampOn ? 'primary' : 'teal') + '" style="flex:1;" id="cs-lamp">' +
              (S.lampOn ? (goldenStop ? '🛑 较多固体！立即熄灯余热蒸干' : '🔥 盖灭酒精灯（停火）') : '🔥 点燃酒精灯加热蒸发') +
            '</button>' +
          '</div>' +
          '<label class="toggle"><span>玻璃棒持续搅拌防液滴飞溅</span><input type="checkbox" id="cs-stir3" ' + (S.stirring3 ? 'checked' : '') + '></label>' +
          '<button class="btn small block" style="margin-top:6px;" id="cs-rec">📝 称量精盐并记入产率记录表</button>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>实时操作考诊断</h5>' +
          '<div class="check-list">' +
            (!S.paperIntact && S.filterPct > 10
              ? '<div class="check bad">✗ 滤液浑浊警告：滤纸破损或液面高于滤纸边缘，泥沙直接漏入下方烧杯（需重新过滤，否则产率虚高）！</div>'
              : (S.filterPct >= 95 ? '<div class="check ok">✓ 过滤完成：泥沙截留在滤纸上，下方得到无色澄清透明滤液！</div>' : '')) +
            (goldenStop && S.lampOn
              ? '<div class="check warn">⚡ 最佳停火时机（蒸发度 ' + S.evapPct.toFixed(0) + '%）：蒸发皿已析出较多白色 NaCl 固体，请立即点上方按钮盖灭酒精灯靠余热蒸干！</div>'
              : '') +
            (S.splattered
              ? '<div class="check bad">🚨 晶体飞溅扣分：水分蒸至全干仍未停火（或未用玻璃棒搅拌），精盐受热迸溅损耗，产率偏低！</div>'
              : (S.evapPct >= 98 && !S.splattered ? '<div class="check ok">🏆 完美余热蒸干：及时停火无飞溅，获得洁白干燥精盐晶体！</div>' : '')) +
          '</div>' +
        '</div>';

      ctx.sideLabEl.querySelector('#cs-stir1').addEventListener('click', function () {
        S.stirring1 = !S.stirring1;
        focusStation('dissolve');
      });
      ctx.sideLabEl.querySelector('#cs-to2').addEventListener('click', function () {
        S.filtering = true;
        focusStation('filter');
      });
      ctx.sideLabEl.querySelector('#cs-water').addEventListener('change', function (e) {
        S.waterEnough = e.target.checked;
        drawInset();
      });

      ctx.sideLabEl.querySelector('#cs-filt').addEventListener('click', function () {
        if (S.dissolvePct < 40) S.dissolvePct = 100;
        S.filtering = !S.filtering;
        focusStation('filter');
      });
      ctx.sideLabEl.querySelector('#cs-to3').addEventListener('click', function () {
        if (S.filterPct < 80) S.filterPct = 100;
        S.filtering = false;
        S.lampOn = true;
        lamp3.setLit(true);
        focusStation('evaporate');
      });
      ctx.sideLabEl.querySelector('#cs-guide').addEventListener('change', function (e) {
        S.useGuideRod = e.target.checked;
        guideRod.visible = S.useGuideRod;
        drawInset();
      });
      ctx.sideLabEl.querySelector('#cs-paper').addEventListener('change', function (e) {
        S.paperIntact = e.target.checked;
        renderControls();
        drawInset();
      });

      ctx.sideLabEl.querySelector('#cs-lamp').addEventListener('click', function () {
        if (S.filterPct < 50) S.filterPct = 100;
        S.lampOn = !S.lampOn;
        lamp3.setLit(S.lampOn);
        focusStation('evaporate');
      });
      ctx.sideLabEl.querySelector('#cs-stir3').addEventListener('change', function (e) {
        S.stirring3 = e.target.checked;
      });
      ctx.sideLabEl.querySelector('#cs-rec').addEventListener('click', function () {
        if (S.evapPct < 55) {
          ctx.toast('请先在③蒸发工位点燃酒精灯蒸发浓缩出精盐晶体');
          return;
        }
        var m = calcPurifiedMass();
        var y = (m / 5.0 * 100).toFixed(1);
        var diag = Math.abs(y - 80) < 2 ? '规范操作（满分）'
          : (y > 80 ? (!S.paperIntact ? '滤纸破损混入泥沙(偏高)' : '停火过早含水分(偏高)')
          : (!S.waterEnough ? '水过少未溶完(偏低)' : (S.splattered ? '蒸太干/未搅拌飞溅(偏低)' : '未用玻璃棒引流溅出(偏低)')));
        records.unshift({ mass: m.toFixed(2), yield: y, diag: diag });
        renderDataTable();
        ctx.toast('已记录本组精盐产率：' + y + '%');
      });
    }

    stage.onFrame(function (dt, nowSec) {
      lamp3.tick(nowSec);

      // 工位①：搅拌溶解动画
      if (S.stirring1) {
        rod1Pivot.rotation.y = nowSec * 4.2;
        if (S.dissolvePct < 100) {
          S.dissolvePct = Math.min(100, S.dissolvePct + dt * 22);
        }
      }
      var remSolid = S.waterEnough ? Math.max(0.22, 0.95 - S.dissolvePct * 0.0073) : Math.max(0.52, 0.95 - S.dissolvePct * 0.004);
      beaker1.setSolid(remSolid, 0x8b6f4e); // 剩余难溶泥沙

      // 工位②：引流过滤动画
      var activeFilter = S.filtering && S.filterPct < 100;
      streamMesh.visible = activeFilter;
      filtrateDrop.visible = activeFilter;
      if (activeFilter) {
        S.filterPct = Math.min(100, S.filterPct + dt * 20);
        filtrateDrop.position.set(0.4, 7.6 - ((nowSec * 3.5) % 1) * 4.5, 0);
      }
      mudResidue.visible = S.filterPct > 12;
      mudResidue.scale.set(1, Math.max(0.2, S.filterPct / 100), 1);
      // 下方滤液：若滤纸完好则为清澈透明水蓝色；若滤纸破损则为浑浊泥黄色！
      if (S.filterPct > 2) {
        recBeaker.setLiquid(
          (S.filterPct / 100) * 4.4,
          S.paperIntact ? 0x7dd3fc : 0xb49a78,
          S.paperIntact ? 0.34 : 0.62
        );
      } else {
        recBeaker.setLiquid(0.01);
      }
      pourBeaker.setLiquid(Math.max(0.15, 3.2 * (1 - S.filterPct / 100)), 0xb49a78, 0.56);

      // 工位③：蒸发结晶与“余热蒸干”物理过程！
      if (S.stirring3 && (S.lampOn || (S.evapPct > 76 && S.evapPct < 100))) {
        rod3Pivot.rotation.y = nowSec * 4.0;
      }
      var prevGolden = S.evapPct >= 78 && S.evapPct <= 93;
      if (S.lampOn) {
        S.evapPct = Math.min(100, S.evapPct + dt * 11.5);
        if ((S.evapPct > 94) || (S.evapPct > 65 && !S.stirring3)) {
          if (!S.splattered) {
            S.splattered = true;
            renderControls();
          }
        }
      } else if (S.evapPct >= 78 && S.evapPct < 100) {
        // 已在“出现较多固体”窗口及时盖灭酒精灯 → 利用蒸发皿余热平缓蒸干至 100%！
        S.evapPct = Math.min(100, S.evapPct + dt * 5.5);
      }
      var nowGolden = S.evapPct >= 78 && S.evapPct <= 93;
      if (prevGolden !== nowGolden) renderControls();

      // 蒸发皿内液面下降 & 白色精盐析出
      var remBrine = Math.max(0, 1 - S.evapPct / 96);
      brineSurf.visible = remBrine > 0.03;
      var surfScale = 0.45 + 0.55 * remBrine;
      brineSurf.scale.set(surfScale, surfScale, 1);
      brineSurf.position.y = -2.3 + remBrine * 1.25;

      saltCrystalMesh.visible = S.evapPct > 42;
      if (saltCrystalMesh.visible) {
        var cFrac = Math.min(1, (S.evapPct - 42) / 55);
        saltCrystalMesh.scale.set(0.5 + 0.5 * cFrac, 0.3 + 0.7 * cFrac, 0.5 + 0.5 * cFrac);
      }

      // 水蒸气
      var steaming = (S.lampOn && S.evapPct < 98) || (!S.lampOn && S.evapPct >= 78 && S.evapPct < 99);
      steams.forEach(function (sm) {
        if (!steaming) { sm.visible = false; return; }
        sm.visible = true;
        sm.userData.h = (sm.userData.h + dt * 0.65) % 1;
        var hh = sm.userData.h;
        sm.position.set(0.5 + sm.userData.dx * hh, 13.0 + hh * 5.2, sm.userData.dz * hh);
        sm.material.opacity = (1 - hh) * 0.26;
      });

      drawInset();

      lab1.set('① 溶解 ' + S.dissolvePct.toFixed(0) + '%');
      lab2.set('② 过滤 ' + S.filterPct.toFixed(0) + '%' + (!S.paperIntact && S.filterPct > 10 ? ' · 滤液浑浊!' : ''));
      lab3.set('③ 蒸发 ' + S.evapPct.toFixed(0) + '%' + (nowGolden && S.lampOn ? ' · 快停火!' : ''));

      var curM = calcPurifiedMass();
      ctx.setReadouts([
        { label: '溶解进度', value: S.dissolvePct.toFixed(0) + '%' },
        { label: '过滤进度', value: S.filterPct.toFixed(0) + '%' },
        { label: '蒸发结晶', value: S.evapPct.toFixed(0) + '%' },
        { label: '预计产率', value: S.evapPct >= 55 ? ((curM / 5) * 100).toFixed(1) + '%' : '待结晶' }
      ]);

      if (S.dissolvePct >= 95 && S.waterEnough) ctx.completeQuest('cs-dissolve');
      if (S.filterPct >= 95 && S.paperIntact && S.useGuideRod) ctx.completeQuest('cs-filter');
      if (!S.lampOn && S.evapPct >= 78 && !S.splattered) ctx.completeQuest('cs-evap');
    });

    ctx.initQuests([
      { id: 'cs-dissolve', short: '搅拌溶解粗盐',   label: '工位① 足量水并用玻璃棒搅拌完成粗盐溶解' },
      { id: 'cs-filter',   short: '一贴二低三靠过滤', label: '工位② 滤纸完好、玻璃棒引流得到清澈透明滤液' },
      { id: 'cs-evap',     short: '较多固体停火余热蒸干', label: '工位③ 在蒸发度 78%~93% 出现较多固体时及时熄灯，利用余热无飞溅蒸干' }
    ]);

    function syncSaltTriad() {
      ctx.setTriad({
        macro: S.station === 'dissolve'
          ? '工位① 溶解：黄褐色粗盐投入水中，玻璃棒搅拌加速食盐晶体溶解，难溶泥沙沉于杯底（玻璃棒作用：搅拌，加速溶解）。'
          : S.station === 'filter'
          ? ('工位② 过滤：粗盐水沿玻璃棒引流进入三层滤纸侧，泥沙留在滤纸上，下方烧杯得到' + (S.paperIntact ? '无色澄清滤液' : '浑浊液体（滤纸破损！）') + '（玻璃棒作用：引流）。')
          : ('工位③ 蒸发：酒精灯加热蒸发皿并不断搅拌防飞溅，水分析出大量白色 NaCl 晶体，出现较多固体即停火靠余热蒸干（玻璃棒作用：搅拌防液滴飞溅）。'),
        micro: '全流程均为【物理变化】！溶解时水分子包围 Na⁺、Cl⁻ 扩散成均一溶液；过滤靠滤纸微孔按颗粒大小拦截泥沙大颗粒，水合 Na⁺、Cl⁻ 自由穿过滤纸；蒸发时 H₂O 分子受热逸出，Na⁺ 与 Cl⁻ 重新堆积成晶体。',
        symbol: '精盐产率 = [m(精盐) / m(粗盐 5.00g)] × 100% ｜ 理论值 80.0%（偏低常见因：未溶完/未引流溅出/飞溅；偏高因：滤纸破损/未蒸干含水）'
      });
    }

    var origRenderSalt = renderControls;
    renderControls = function () {
      origRenderSalt();
      syncSaltTriad();
    };

    ctx.setHint('点击左上角可聚焦①溶解、②过滤（一贴二低三靠）、③蒸发结晶工位；在蒸发度 80% 左右及时盖灭酒精灯体验“余热蒸干”满分操作');
    renderControls();
    renderDataTable();
    drawInset();

    return {
      reset: function () {
        S.dissolvePct = 0; S.stirring1 = true; S.waterEnough = true;
        S.filterPct = 0; S.filtering = false; S.useGuideRod = true; S.paperIntact = true;
        S.evapPct = 0; S.lampOn = false; S.stirring3 = true; S.splattered = false; S.overWet = false;
        guideRod.visible = true;
        lamp3.setLit(false);
        focusStation('dissolve');
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
