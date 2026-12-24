/* =========================================================================
   3D 互动实验 #04：水的组成验证 — 霍夫曼水电解器（八全 专题4·课题3）
   - 3D 霍夫曼三管连通水电解器（左正极+、右负极−、中央球形漏斗液位自动抬升）+ 直流稳压电源
   - 支持测试“纯水导电极弱 vs 加入少量 Na₂SO₄ 增强导电性”以及“O₂ 略溶于水导致实测体积比略小于 1:2”
   - 支持打开两极活塞分别用「带火星木条（正极复燃）」与「燃着木条（负极淡蓝色火焰）」检验气体身份
   - 右上角同步展示水分子微观拆分重组动画与「体积比 1:2 vs 质量比 8:1」定量对比！
   ========================================================================= */
CHEM.registerExperiment('water-electrolysis', {
  questions: [
    {
      q: '把右侧「加入少量 Na₂SO₄ 增强导电性」关掉再通电：为什么纯水几乎不冒气泡？实验必须使用直流电（DC）还是交流电（AC）？',
      a: '纯水几乎不解离出自由移动的离子，导电性极弱；加入少量硫酸钠（Na₂SO₄）或氢氧化钠是为了增强水的导电性（其本身不消耗）。此外电解水必须使用【直流电源（DC）】，否则正负极不断交替无法分别收集纯氧气和氢气！'
    },
    {
      q: '通电收集一段时间后，读出左管（连接电源正极 +）与右管（连接电源负极 −）收集到的气体体积比是多少？怎么用八字口诀一秒锁死？',
      a: '正极气体体积 : 负极气体体积 ≈ 1 : 2！必背八字口诀：“正氧负氢，氢二氧一”（注意：1 : 2 是体积比，而正极 O₂ 与负极 H₂ 的【质量比】是 32 : 4 = 8 : 1，千万别混淆！）。'
    },
    {
      q: '分别点击「带火星木条检验正极(+)」和「燃着木条检验负极(−)」：两管尖嘴处各出现什么现象？为什么这就能证明水是由氢、氧两种元素组成的？',
      a: '① 正极气体使带火星的木条【复燃】，证明是氧气（O₂，由氧元素组成）；② 负极气体本身能被点燃，发出【淡蓝色火焰】，证明是氢气（H₂，由氢元素组成）。依据化学反应前后元素种类不变，证明水由氢、氧两种元素组成！'
    },
    {
      q: '开启右侧「模拟真实溶解度微小偏差」开关：为什么真实课堂实验中，测得正极氧气与负极氢气的体积比往往略小于 1 : 2（例如 9.6 mL : 20.0 mL）？',
      a: '两大真实原因：① 氧气在水中的溶解度比氢气稍大（一部分 O₂ 溶解在了水里）；② 部分氧气可能与电极发生了轻微氧化反应被消耗了！'
    }
  ],

  pitfalls: [
    { wrong: '电解水实验中，正极产生的氧气与负极产生的氢气质量比为 1 : 2。', why: '错！1 : 2 是正负极气体的体积比；由 2H₂O == 2H₂↑ + O₂↑ 可知氧气与氢气的质量比为 32 : 4 = 8 : 1！' },
    { wrong: '电解水生成氢气和氧气，说明水中原本就含有氢分子和氧分子。', why: '错！水是纯净物，只由水分子构成，不含 H₂ 分子和 O₂ 分子；通电后水分子破裂成氢、氧原子再重组成新分子。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var tk = CHEM.three;
    var ck = CHEM.kit;

    var S = {
      powerOn: false,
      hasElectrolyte: true,
      realSolubilityBias: false,
      h2Ml: 0.0,     // 0 ~ 20.0 mL (负极)
      o2Ml: 0.0,     // 0 ~ 10.0 mL (正极)
      testMode: 'none' // 'none' | 'pos' (带火星木条验正极) | 'neg' (燃着木条验负极)
    };

    var logs = [];

    var stage = tk.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 11.2, 0), distance: 50, theta: 0.10, phi: 1.22, minDist: 26, maxDist: 92
    });
    stage.addDefaultLights();
    var scene = stage.scene;
    scene.add(tk.makeChemBench(50, 28));

    ctx.scenesEl.innerHTML =
      '<div class="seg">' +
        '<button class="active" data-em="std">⚡ 标准霍夫曼电解（加少量 Na₂SO₄）</button>' +
        '<button data-em="pure">💧 对照：纯蒸馏水（导电极弱）</button>' +
      '</div>';

    /* ==================== 3D 霍夫曼水电解器（左正极+ / 中漏斗管 / 右负极−） ==================== */
    var standBase = tk.makePlinth(16, 1.0, 9, 0x0284c7);
    standBase.position.set(-2.5, 0, 0);
    scene.add(standBase);

    var posX = -7.0, midX = -2.5, negX = 2.0;
    var gm = ck.glassMaterial(0.28);

    // 三支竖直玻璃管 + 底部横向连通管
    var tubePos = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 15.0, 24, 1, true), gm);
    tubePos.position.set(posX, 10.5, 0);
    scene.add(tubePos);

    var tubeNeg = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 15.0, 24, 1, true), gm);
    tubeNeg.position.set(negX, 10.5, 0);
    scene.add(tubeNeg);

    var tubeMid = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 17.5, 20, 1, true), gm);
    tubeMid.position.set(midX, 11.7, 0);
    scene.add(tubeMid);

    var bulbMid = new T.Mesh(new T.SphereGeometry(2.1, 24, 18), gm);
    bulbMid.position.set(midX, 20.8, 0);
    scene.add(bulbMid);

    var crossBar = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 10.2, 20), ck.glassMaterial(0.35));
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(midX, 3.4, 0);
    scene.add(crossBar);

    // 两管顶部活塞与尖嘴
    [posX, negX].forEach(function (tx, i) {
      var tip = tk.cyl(0.25, 0.95, 1.4, 0xe2e8f0, { transparent: true, opacity: 0.6 }, 18);
      tip.position.set(tx, 18.7, 0);
      scene.add(tip);
      var valve = tk.cyl(0.22, 0.22, 1.5, i === 0 ? 0xe11d48 : 0x2563eb, {}, 14);
      valve.rotation.x = Math.PI / 2;
      valve.position.set(tx, 18.4, 0);
      scene.add(valve);
      // 铂电极片
      var elec = tk.cyl(0.24, 0.24, 2.2, 0x94a3b8, { metalness: 0.9, roughness: 0.2 }, 12);
      elec.position.set(tx, 2.4, 0);
      scene.add(elec);
    });

    // 三管内部动态水柱
    var waterMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.50, depthWrite: false });
    var wColPos = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 1, 20), waterMat);
    var wColNeg = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 1, 20), waterMat);
    var wColMid = new T.Mesh(new T.CylinderGeometry(0.54, 0.54, 1, 16), waterMat);
    var wBulbMid = new T.Mesh(new T.SphereGeometry(1.92, 20, 14), waterMat);
    scene.add(wColPos); scene.add(wColNeg); scene.add(wColMid); scene.add(wBulbMid);

    // 直流电源主机 + 红正黑负导线
    var dcBox = tk.makeRoundedSlab(7.2, 5.2, 5.4, 0.6, 0.14, new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
    dcBox.position.set(10.8, 0.05, 0);
    scene.add(dcBox);
    var led = new T.Mesh(new T.SphereGeometry(0.32, 12, 12), new T.MeshBasicMaterial({ color: 0x475569 }));
    led.position.set(10.8, 3.8, 2.72);
    scene.add(led);

    var wirePos = ck.makeTube([[9.2, 2.0, 2.5], [3.5, 1.0, 3.2], [posX, 1.3, 0.2]], 0.14, 0xef4444, 0.95);
    var wireNeg = ck.makeTube([[12.2, 2.0, 2.5], [6.5, 1.0, 2.0], [negX, 1.3, 0.2]], 0.14, 0x3b82f6, 0.95);
    scene.add(wirePos.mesh);
    scene.add(wireNeg.mesh);

    // 气泡粒子池（负极气泡密度是正极的 2 倍！）
    var bubbles = [];
    var bGeo = new T.SphereGeometry(0.17, 8, 8);
    var bMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
    for (var bi = 0; bi < 18; bi++) {
      var bm = new T.Mesh(bGeo, bMat);
      bm.userData = { isNeg: bi >= 6, ph: (bi * 0.17) % 1, rx: (Math.random() - 0.5) * 0.7, rz: (Math.random() - 0.5) * 0.7 };
      bm.visible = false;
      scene.add(bm);
      bubbles.push(bm);
    }

    // 顶部气体检验木条与火焰（正极复燃亮橙焰 / 负极氢气淡蓝火焰）
    var splintStick = tk.cyl(0.1, 0.1, 4.4, 0xd97706, {}, 8);
    splintStick.rotation.z = 0.9;
    splintStick.visible = false;
    scene.add(splintStick);

    var testFlameGeo = new T.SphereGeometry(0.55, 12, 12);
    testFlameGeo.scale(0.75, 1.8, 0.75);
    var testFlameMat = new T.MeshBasicMaterial({ color: 0xff9800, transparent: true, opacity: 0.9 });
    var testFlame = new T.Mesh(testFlameGeo, testFlameMat);
    testFlame.visible = false;
    scene.add(testFlame);

    /* ---------- 3D 悬浮标签 ---------- */
    var labPos = stage.addLabel('正极(+) O₂：0.0 mL', function () { return new T.Vector3(posX - 1.5, 15.8, 0); }, 'pink');
    var labNeg = stage.addLabel('负极(−) H₂：0.0 mL', function () { return new T.Vector3(negX + 1.5, 15.8, 0); }, 'blue');
    var labDc  = stage.addLabel('12V 直流电源 (DC)', function () { return new T.Vector3(10.8, 6.4, 0); }, 'teal');

    /* ---------- 右上角微观分子拆分 & 体积/质量比放大窗 ---------- */
    var insetCanvas = ctx.useInset('微观分子重组 & 体积/质量比', '正氧负氢 1:2');
    var ictx = insetCanvas.getContext('2d');

    function drawAtom(x, y, r, fill, txt) {
      ictx.fillStyle = fill;
      ictx.beginPath(); ictx.arc(x, y, r, 0, Math.PI * 2); ictx.fill();
      ictx.fillStyle = '#fff';
      ictx.font = 'bold ' + Math.round(r * 1.05) + 'px sans-serif';
      ictx.textAlign = 'center'; ictx.textBaseline = 'middle';
      ictx.fillText(txt, x, y + 0.5);
    }

    function drawInset() {
      var w = insetCanvas.width, h = insetCanvas.height;
      ictx.clearRect(0, 0, w, h);
      ictx.fillStyle = '#ffffff';
      ictx.fillRect(0, 0, w, h);

      ictx.fillStyle = '#0f172a';
      ictx.font = 'bold 11px sans-serif';
      ictx.textAlign = 'left';
      ictx.fillText('微观实质：2H₂O → 4H + 2O → 2H₂↑ + O₂↑', 10, 16);

      // 左：2个水分子；右：2个氢分子 + 1个氧分子
      drawAtom(38, 46, 10, '#ef4444', 'O');
      drawAtom(26, 56, 6.5, '#3b82f6', 'H');
      drawAtom(50, 56, 6.5, '#3b82f6', 'H');

      drawAtom(38, 82, 10, '#ef4444', 'O');
      drawAtom(26, 92, 6.5, '#3b82f6', 'H');
      drawAtom(50, 92, 6.5, '#3b82f6', 'H');

      ictx.fillStyle = '#0d9488';
      ictx.font = 'bold 12px sans-serif';
      ictx.fillText(S.powerOn && S.hasElectrolyte ? '⚡通电⇒' : '──⇒', 72, 68);

      // 2H₂
      drawAtom(144, 45, 7, '#3b82f6', 'H'); drawAtom(157, 45, 7, '#3b82f6', 'H');
      drawAtom(188, 45, 7, '#3b82f6', 'H'); drawAtom(201, 45, 7, '#3b82f6', 'H');
      // 1O₂
      drawAtom(162, 84, 10, '#ef4444', 'O'); drawAtom(181, 84, 10, '#ef4444', 'O');

      // 底部：体积比 1:2 vs 质量比 8:1 对比条
      ictx.fillStyle = '#f8fafc';
      ictx.fillRect(10, 110, w - 20, 58);
      ictx.strokeStyle = '#e2e8f0';
      ictx.strokeRect(10, 110, w - 20, 58);

      ictx.fillStyle = '#334155';
      ictx.font = 'bold 10.5px sans-serif';
      ictx.fillText('• 气体体积比 V(正O₂) : V(负H₂) ≈ 1 : 2', 16, 128);
      ictx.fillStyle = '#dc2626';
      ictx.fillText('• 气体质量比 m(正O₂) : m(负H₂) = 8 : 1（必考！）', 16, 146);
      ictx.fillStyle = '#0d9488';
      ictx.fillText('实测：O₂ ' + S.o2Ml.toFixed(1) + ' mL ｜ H₂ ' + S.h2Ml.toFixed(1) + ' mL', 16, 162);
    }

    function syncColumns() {
      // 满水时高度 14.6（从 y=3.4 到 y=18.0）；20 mL 对应液面下降 10.0 单位！
      var dropPos = (S.o2Ml / 20.0) * 10.2;
      var dropNeg = (S.h2Ml / 20.0) * 10.2;
      var hPos = Math.max(2.0, 14.6 - dropPos);
      var hNeg = Math.max(2.0, 14.6 - dropNeg);
      wColPos.scale.set(1, hPos, 1);
      wColPos.position.set(posX, 3.4 + hPos / 2, 0);
      wColNeg.scale.set(1, hNeg, 1);
      wColNeg.position.set(negX, 3.4 + hNeg / 2, 0);

      wColMid.scale.set(1, 16.5, 1);
      wColMid.position.set(midX, 3.4 + 16.5 / 2, 0);
      var bulbScale = 0.62 + ((S.o2Ml + S.h2Ml) / 30.0) * 0.36;
      wBulbMid.scale.set(bulbScale, bulbScale, bulbScale);
      wBulbMid.position.set(midX, 20.2, 0);

      led.material.color.setHex(S.powerOn ? 0x10b981 : 0x475569);

      if (S.testMode === 'pos') {
        splintStick.visible = true;
        splintStick.position.set(posX - 1.5, 20.2, 0);
        testFlame.visible = true;
        testFlameMat.color.setHex(0xff8c00); // 带火星木条剧烈复燃橙亮焰
        testFlame.position.set(posX, 19.9, 0);
      } else if (S.testMode === 'neg') {
        splintStick.visible = true;
        splintStick.position.set(negX + 1.5, 20.2, 0);
        testFlame.visible = true;
        testFlameMat.color.setHex(0x60a5fa); // 氢气纯净淡蓝色火焰！
        testFlame.position.set(negX, 19.9, 0);
      } else {
        splintStick.visible = false;
        testFlame.visible = false;
      }

      labPos.set(S.testMode === 'pos' ? '正极(+)：带火星木条复燃 → O₂!' : ('正极(+) O₂：' + S.o2Ml.toFixed(1) + ' mL'));
      labNeg.set(S.testMode === 'neg' ? '负极(−)：淡蓝色火焰燃烧 → H₂!' : ('负极(−) H₂：' + S.h2Ml.toFixed(1) + ' mL'));
    }

    function syncTriad() {
      ctx.setTriad({
        macro: !S.hasElectrolyte && S.powerOn
          ? '纯水导电性极弱，接通直流电后两极几乎看不到气泡！请勾选加入少量 Na₂SO₄ 溶液。'
          : S.testMode === 'pos'
          ? '打开左管（正极 +）活塞，将带火星的木条靠近尖嘴：木条立刻剧烈【复燃】，证明正极产生的是氧气（O₂）！'
          : S.testMode === 'neg'
          ? '打开右管（负极 −）活塞，用燃着的木条靠近尖嘴：气体本身被点燃，产生【淡蓝色火焰】，证明负极产生的是氢气（H₂）！'
          : ('接通直流电后两极均冒出无色气泡，负极冒泡速率约为正极的 2 倍（当前 V正:V负 = ' + S.o2Ml.toFixed(1) + ' : ' + S.h2Ml.toFixed(1) + ' mL），中间漏斗液面随之上升。'),
        micro: '在直流电作用下，水分子（H₂O）分裂成氢原子（H）和氧原子（O）；每 2 个 H 原子结合成 1 个 H₂ 分子，每 2 个 O 原子结合成 1 个 O₂ 分子——生成的 H₂ 与 O₂ 分子个数比为 2 : 1，故同温同压下气体体积比为 2 : 1！',
        symbol: '2H₂O ==(通电)== 2H₂↑ + O₂↑（分解反应）｜ 结论：化学反应前后元素种类不变 ⇒ 水由【氢元素和氧元素】组成！'
      });
    }

    function addLog(vPos, vNeg, testInfo) {
      logs.unshift({ pos: vPos, neg: vNeg, info: testInfo });
      ctx.setDataCount(logs.length);
      ctx.sideDataEl.innerHTML =
        '<table class="data-table"><thead><tr><th>正极(+)体积</th><th>负极(−)体积</th><th>检验现象与结论</th></tr></thead><tbody>' +
        logs.map(function (r) {
          return '<tr><td>' + r.pos + ' mL</td><td>' + r.neg + ' mL</td><td>' + r.info + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function renderControls() {
      var enoughGas = S.h2Ml >= 6.0;
      ctx.sideLabEl.innerHTML =
        '<div class="panel-sec">' +
          '<h5>① 直流电源与导电性控制</h5>' +
          '<button class="btn ' + (S.powerOn ? '' : 'teal') + ' block" id="we-pwr">' +
            (S.powerOn ? '⏸ 断开直流电源' : (S.h2Ml >= 19.8 ? '↺ 排空集气管重新电解' : '⚡ 接通 12V 直流电源（DC）')) +
          '</button>' +
          '<label class="toggle" style="margin-top:8px;"><span>水中加入少量 Na₂SO₄ 溶液增强导电性</span><input type="checkbox" id="we-elec" ' + (S.hasElectrolyte ? 'checked' : '') + '></label>' +
          '<label class="toggle"><span>模拟真实溶解度偏差（O₂ 略溶于水偏少）</span><input type="checkbox" id="we-bias" ' + (S.realSolubilityBias ? 'checked' : '') + '></label>' +
        '</div>' +

        '<div class="panel-sec">' +
          '<h5>② 打开活塞检验两极气体（集满 6mL 后可用）</h5>' +
          '<div style="display:flex;flex-direction:column;gap:6px;">' +
            '<button class="btn small ' + (S.testMode === 'pos' ? 'primary' : '') + '" id="we-tpos"' + (!enoughGas ? ' disabled' : '') + '>🔥 用带火星木条检验【正极 + 气体】</button>' +
            '<button class="btn small ' + (S.testMode === 'neg' ? 'primary' : '') + '" id="we-tneg"' + (!enoughGas ? ' disabled' : '') + '>🕯️ 用燃着木条点燃【负极 − 气体】</button>' +
          '</div>' +
          '<div class="check ' + (S.testMode !== 'none' ? 'ok' : 'info') + '" style="margin-top:8px;">' +
            (S.testMode === 'pos' ? '✓ 正极气体使带火星木条复燃 ⇒ 氧气 O₂！'
              : S.testMode === 'neg' ? '✓ 负极气体燃烧呈淡蓝色火焰 ⇒ 氢气 H₂！'
              : (enoughGas ? '气体已够检验！请分别点击上方两个检验按钮验证“正氧负氢”。' : '请先接通直流电源收集至少 6 mL 氢气后再做木条检验。')) +
          '</div>' +
        '</div>';

      ctx.sideLabEl.querySelector('#we-pwr').addEventListener('click', function () {
        if (!S.powerOn && S.h2Ml >= 19.8) {
          S.h2Ml = 0; S.o2Ml = 0; S.testMode = 'none';
        }
        S.powerOn = !S.powerOn;
        if (S.powerOn) S.testMode = 'none';
        syncColumns();
        drawInset();
        syncTriad();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#we-elec').addEventListener('change', function (e) {
        S.hasElectrolyte = e.target.checked;
        ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('active', (b.dataset.em === 'std') === S.hasElectrolyte);
        });
        syncTriad();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#we-bias').addEventListener('change', function (e) {
        S.realSolubilityBias = e.target.checked;
        if (S.h2Ml > 0) {
          S.o2Ml = S.h2Ml * (S.realSolubilityBias ? 0.475 : 0.5);
          syncColumns();
          drawInset();
        }
      });

      ctx.sideLabEl.querySelector('#we-tpos').addEventListener('click', function () {
        S.powerOn = false;
        S.testMode = 'pos';
        ctx.completeQuest('we-o2');
        addLog(S.o2Ml.toFixed(1), S.h2Ml.toFixed(1), '正极(+)带火星木条复燃 → O₂');
        syncColumns();
        syncTriad();
        renderControls();
      });

      ctx.sideLabEl.querySelector('#we-tneg').addEventListener('click', function () {
        S.powerOn = false;
        S.testMode = 'neg';
        ctx.completeQuest('we-h2');
        addLog(S.o2Ml.toFixed(1), S.h2Ml.toFixed(1), '负极(−)气体燃烧淡蓝火焰 → H₂');
        syncColumns();
        syncTriad();
        renderControls();
      });
    }

    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.hasElectrolyte = b.dataset.em === 'std';
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
        syncTriad();
        renderControls();
      });
    });

    ctx.initQuests([
      { id: 'we-1to2', short: '收集正负 1:2 气体', label: '接通直流电观察正极与负极收集气体体积比约为 1 : 2' },
      { id: 'we-o2',   short: '带火星木条验正极 O₂', label: '用带火星木条检验正极(+)气体观察复燃' },
      { id: 'we-h2',   short: '点燃负极 H₂ 淡蓝火焰', label: '用燃着木条点燃负极(−)气体观察淡蓝色火焰' }
    ]);

    stage.onFrame(function (dt, nowSec) {
      var activeRate = S.powerOn ? (S.hasElectrolyte ? 3.4 : 0.06) : 0;

      if (activeRate > 0 && S.h2Ml < 20.0) {
        var prevReady = S.h2Ml >= 6.0;
        S.h2Ml = Math.min(20.0, S.h2Ml + activeRate * dt);
        S.o2Ml = S.h2Ml * (S.realSolubilityBias ? 0.475 : 0.5);
        if (S.h2Ml >= 8.0 && S.hasElectrolyte) ctx.completeQuest('we-1to2');
        if (S.h2Ml >= 20.0) {
          S.powerOn = false;
          renderControls();
        } else if (!prevReady && S.h2Ml >= 6.0) {
          renderControls();
        }
        syncColumns();
        drawInset();
      }

      if (testFlame.visible) {
        var fs = 1 + Math.sin(nowSec * 18) * 0.1;
        testFlame.scale.set(0.75, 1.8 * fs, 0.75);
      }

      bubbles.forEach(function (bm) {
        if (!S.powerOn || (!S.hasElectrolyte && !bm.userData.isNeg)) {
          bm.visible = false;
          return;
        }
        if (!S.hasElectrolyte && bm.userData.ph > 0.25) { bm.visible = false; return; }
        bm.visible = true;
        var spd = S.hasElectrolyte ? (bm.userData.isNeg ? 1.5 : 0.95) : 0.15;
        bm.userData.ph = (bm.userData.ph + dt * spd) % 1;
        var tx = bm.userData.isNeg ? negX : posX;
        var maxH = bm.userData.isNeg ? Math.max(2, 14.2 - (S.h2Ml / 20) * 10) : Math.max(2, 14.2 - (S.o2Ml / 20) * 10);
        bm.position.set(tx + bm.userData.rx, 3.6 + bm.userData.ph * maxH, bm.userData.rz);
      });

      ctx.setReadouts([
        { label: '电源状态', value: S.powerOn ? 'DC 12V 通电中' : '已断电' },
        { label: '正极(+) O₂', value: S.o2Ml.toFixed(1) + ' mL' },
        { label: '负极(−) H₂', value: S.h2Ml.toFixed(1) + ' mL' },
        { label: 'V(正) : V(负)', value: S.h2Ml > 0.5 ? ('1 : ' + (S.h2Ml / Math.max(0.1, S.o2Ml)).toFixed(2)) : '—' }
      ]);
    });

    ctx.setHint('接通 12V 直流电观察两极气泡快慢与液面下降 1:2 比例；集气达 6 mL 后分别点击正、负极木条检验验证“正氧负氢”');
    syncColumns();
    drawInset();
    syncTriad();
    renderControls();

    return {
      reset: function () {
        S.powerOn = false; S.hasElectrolyte = true; S.realSolubilityBias = false;
        S.h2Ml = 0; S.o2Ml = 0; S.testMode = 'none';
        ctx.scenesEl.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x.dataset.em === 'std'); });
        syncColumns(); drawInset(); syncTriad(); renderControls();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
