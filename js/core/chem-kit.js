/* =========================================================================
   chem-kit：上海初中化学专属 3D 玻璃仪器库 & 2D 精密读数放大窗
   - 3D 仪器：铁架台（带可调铁圈/铁夹）、高硼硅透明烧杯（液面+颜色+未溶晶体层）、
              锥形瓶、酒精灯（双层动态外焰/内焰+灯帽）、普通玻璃漏斗（含圆锥滤纸+泥沙层）、
              陶瓷蒸发皿、玻璃棒、导管（CatmullRom 3D 弯管）、集气瓶+毛玻璃片
   - 2D 放大窗：量筒凹液面放大（支持平视/俯视/仰视误差实时对照）、托盘天平分度盘+游码放大
   ========================================================================= */
window.CHEM = window.CHEM || {};

CHEM.kit = (function () {
  var T = window.THREE;
  var tk = CHEM.three;

  function glassMaterial(opacity, tint) {
    return new T.MeshPhysicalMaterial({
      color: tint || 0xe0f2fe,
      transparent: true,
      opacity: opacity != null ? opacity : 0.27,
      roughness: 0.08,
      metalness: 0.04,
      side: T.DoubleSide,
      depthWrite: false
    });
  }

  /* ---------- 化学铁架台（底座 + 立杆 + 可选铁圈） ---------- */
  function makeStand(height, opts) {
    opts = opts || {};
    var h = height || 28;
    var g = new T.Group();
    g.add(tk.makePlinth(opts.baseW || 12, 1.1, opts.baseD || 9, opts.accent || 0x14b8a6));
    var rodX = opts.rodX != null ? opts.rodX : -3.8;
    var collar = tk.cyl(0.85, 0.98, 1.1, 0xd4a448, { metalness: 0.78, roughness: 0.24 }, 18);
    collar.position.set(rodX, 1.65, 0);
    g.add(collar);
    var rod = tk.cyl(0.40, 0.40, h, 0xdbe3ed, { metalness: 0.85, roughness: 0.2 }, 18);
    rod.position.set(rodX, h / 2 + 1.1, 0);
    g.add(rod);

    function addRing(y, radius, ringCenterX) {
      var r = radius || 3.8;
      var cx = ringCenterX != null ? ringCenterX : 0.8;
      var rg = new T.Group();
      var clamp = tk.box(1.5, 1.3, 1.5, 0x334155, { metalness: 0.6, roughness: 0.3 });
      clamp.position.set(rodX, y, 0);
      rg.add(clamp);
      var armLen = Math.max(0.5, (cx - r) - rodX);
      var arm = tk.cyl(0.22, 0.22, armLen, 0x94a3b8, { metalness: 0.8 }, 12);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(rodX + armLen / 2, y, 0);
      rg.add(arm);
      var torus = new T.Mesh(new T.TorusGeometry(r, 0.22, 10, 32), new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.25 }));
      torus.rotation.x = Math.PI / 2;
      torus.position.set(cx, y, 0);
      rg.add(torus);
      g.add(rg);
      return rg;
    }

    g.addRing = addRing;
    return g;
  }

  /* ---------- 3D 透明高硼硅烧杯（支持动态液面、颜色、混浊度、杯底固体层） ---------- */
  function makeBeaker(radius, height) {
    var r = radius || 4.0, h = height || 9.6;
    var g = new T.Group();
    var wall = new T.Mesh(new T.CylinderGeometry(r, r, h, 36, 1, true), glassMaterial(0.26));
    wall.position.y = h / 2;
    g.add(wall);

    var bottom = new T.Mesh(new T.CylinderGeometry(r, r, 0.35, 36), new T.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.52 }));
    bottom.position.y = 0.18;
    g.add(bottom);

    var rim = new T.Mesh(new T.TorusGeometry(r, 0.15, 10, 36), new T.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = h;
    g.add(rim);

    // 烧杯正面刻度线贴图
    var scaleTex = tk.makeCanvasTexture(128, 256, function (c, w, hgt) {
      c.clearRect(0, 0, w, hgt);
      c.strokeStyle = 'rgba(226, 232, 240, 0.75)';
      c.fillStyle = 'rgba(226, 232, 240, 0.85)';
      c.font = 'bold 20px sans-serif';
      for (var i = 1; i <= 4; i++) {
        var py = hgt - (i / 5) * (hgt - 24) - 10;
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(28, py); c.lineTo(74, py); c.stroke();
        c.fillText(String(i * 25), 80, py + 7);
      }
    });
    var scalePatch = new T.Mesh(
      new T.CylinderGeometry(r + 0.03, r + 0.03, h * 0.82, 16, 1, true, -0.35, 0.7),
      new T.MeshBasicMaterial({ map: scaleTex, transparent: true, depthWrite: false })
    );
    scalePatch.position.y = h * 0.46;
    g.add(scalePatch);

    var liqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, roughness: 0.16, depthWrite: false });
    var liq = new T.Mesh(new T.CylinderGeometry(r - 0.18, r - 0.18, 1, 32), liqMat);
    g.add(liq);

    var surfMat = new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.56, side: T.DoubleSide });
    var surf = new T.Mesh(new T.CircleGeometry(r - 0.18, 32), surfMat);
    surf.rotation.x = -Math.PI / 2;
    g.add(surf);

    var solidMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });
    var solid = new T.Mesh(new T.CylinderGeometry(r - 0.35, r - 0.25, 1, 24), solidMat);
    solid.visible = false;
    g.add(solid);

    function setLiquid(level, colorHex, opacity) {
      if (level <= 0.05) {
        liq.visible = false; surf.visible = false;
        return;
      }
      liq.visible = true; surf.visible = true;
      var lh = Math.max(0.15, Math.min(h - 0.5, level));
      liq.scale.set(1, lh, 1);
      liq.position.y = 0.35 + lh / 2;
      surf.position.y = 0.35 + lh;
      if (colorHex != null) {
        liqMat.color.setHex(colorHex);
        surfMat.color.setHex(colorHex);
      }
      if (opacity != null) {
        liqMat.opacity = opacity;
        surfMat.opacity = Math.min(0.88, opacity + 0.14);
      }
    }

    function setSolid(solidHeight, colorHex) {
      if (solidHeight <= 0.02) { solid.visible = false; return; }
      solid.visible = true;
      solid.scale.set(1, solidHeight, 1);
      solid.position.y = 0.35 + solidHeight / 2;
      if (colorHex != null) solidMat.color.setHex(colorHex);
    }

    setLiquid(h * 0.5, 0x38bdf8, 0.38);
    return { group: g, setLiquid: setLiquid, setSolid: setSolid, radius: r, height: h };
  }

  /* ---------- 3D 锥形瓶（圆台瓶身 + 圆柱瓶颈 + 液面） ---------- */
  function makeConicalFlask(rBot, rNeck, hBody, hNeck) {
    var rb = rBot || 4.4, rn = rNeck || 1.35, hb = hBody || 8.2, hn = hNeck || 3.2;
    var g = new T.Group();
    var gm = glassMaterial(0.28);

    var body = new T.Mesh(new T.CylinderGeometry(rn, rb, hb, 36, 1, true), gm);
    body.position.y = hb / 2 + 0.3;
    g.add(body);

    var neck = new T.Mesh(new T.CylinderGeometry(rn, rn, hn, 28, 1, true), gm);
    neck.position.y = hb + hn / 2 + 0.3;
    g.add(neck);

    var lip = new T.Mesh(new T.TorusGeometry(rn + 0.08, 0.15, 10, 28), new T.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22 }));
    lip.rotation.x = Math.PI / 2;
    lip.position.y = hb + hn + 0.3;
    g.add(lip);

    var bot = new T.Mesh(new T.CylinderGeometry(rb, rb, 0.3, 36), new T.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.5 }));
    bot.position.y = 0.15;
    g.add(bot);

    var liqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, roughness: 0.16, depthWrite: false });
    var liqMesh = null;

    function setLiquid(fillFrac, colorHex, opacity) {
      if (liqMesh) { g.remove(liqMesh); liqMesh.geometry.dispose(); liqMesh = null; }
      var f = Math.max(0, Math.min(0.92, fillFrac));
      if (f <= 0.01) return;
      var lh = hb * f;
      var rTop = rb - (rb - rn) * f;
      if (colorHex != null) liqMat.color.setHex(colorHex);
      if (opacity != null) liqMat.opacity = opacity;
      liqMesh = new T.Mesh(new T.CylinderGeometry(Math.max(0.3, rTop - 0.18), rb - 0.18, lh, 32), liqMat);
      liqMesh.position.y = 0.3 + lh / 2;
      g.add(liqMesh);
    }

    setLiquid(0.38, 0x7dd3fc, 0.36);
    return { group: g, setLiquid: setLiquid, topY: hb + hn + 0.3, rNeck: rn, rBot: rb, hBody: hb };
  }

  /* ---------- 3D 酒精灯（含外焰/内焰闪烁动画 + 灯帽盖灭） ---------- */
  function makeAlcoholLamp() {
    var g = new T.Group();
    var base = tk.cyl(2.4, 3.1, 3.8, 0xe2e8f0, { transparent: true, opacity: 0.58, roughness: 0.15 }, 28);
    base.position.y = 1.9;
    g.add(base);

    var alcohol = tk.cyl(2.1, 2.75, 2.2, 0x93c5fd, { transparent: true, opacity: 0.46 }, 24);
    alcohol.position.y = 1.25;
    g.add(alcohol);

    var holder = tk.cyl(0.8, 0.95, 0.95, 0xf8fafc, { roughness: 0.35 }, 18);
    holder.position.y = 4.2;
    g.add(holder);

    var wick = tk.cyl(0.22, 0.24, 1.1, 0xfef3c7, { roughness: 0.9 }, 12);
    wick.position.y = 4.9;
    g.add(wick);

    // 外焰（橙黄）+ 内焰（亮蓝黄）
    var outerGeo = new T.SphereGeometry(0.85, 16, 16);
    outerGeo.scale(0.78, 2.25, 0.78);
    var outerFlame = new T.Mesh(outerGeo, new T.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.88 }));
    outerFlame.position.y = 6.5;
    g.add(outerFlame);

    var innerGeo = new T.SphereGeometry(0.48, 12, 12);
    innerGeo.scale(0.75, 1.7, 0.75);
    var innerFlame = new T.Mesh(innerGeo, new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 }));
    innerFlame.position.y = 5.95;
    g.add(innerFlame);

    var light = new T.PointLight(0xff9933, 1.3, 28);
    light.position.y = 6.8;
    g.add(light);

    // 灯帽（点燃时放在旁边台面上，熄灭时盖在灯口上！）
    var cap = tk.cyl(0.95, 1.12, 2.1, 0x334155, { roughness: 0.45 }, 18);
    cap.position.set(4.2, 1.05, 1.2);
    g.add(cap);

    var lit = true;
    function setLit(v) {
      lit = !!v;
      outerFlame.visible = lit;
      innerFlame.visible = lit;
      light.intensity = lit ? 1.35 : 0;
      if (lit) {
        cap.position.set(4.2, 1.05, 1.2);
      } else {
        cap.position.set(0, 5.1, 0);
      }
    }

    function tick(nowSec) {
      if (!lit) return;
      var s = 1 + Math.sin(nowSec * 15) * 0.06 + Math.cos(nowSec * 23) * 0.04;
      outerFlame.scale.set(0.96 + (1 - s) * 0.3, s, 0.96 + (1 - s) * 0.3);
      outerFlame.rotation.z = Math.sin(nowSec * 9) * 0.06;
    }

    return { group: g, setLit: setLit, tick: tick, isLit: function () { return lit; } };
  }

  /* ---------- 3D 弯曲玻璃导管 / 乳胶管 ---------- */
  function makeTube(pts, radius, hexColor, opacity) {
    var vectors = pts.map(function (p) { return p.isVector3 ? p : new T.Vector3(p[0], p[1], p[2]); });
    var curve = new T.CatmullRomCurve3(vectors);
    var geo = new T.TubeGeometry(curve, 44, radius || 0.22, 12, false);
    var mat = new T.MeshPhysicalMaterial({
      color: hexColor != null ? hexColor : 0xe2e8f0,
      transparent: true,
      opacity: opacity != null ? opacity : 0.62,
      roughness: 0.15
    });
    return { mesh: new T.Mesh(geo, mat), curve: curve };
  }

  /* ---------- 2D 放大窗 A：量筒凹液面读数放大（支持平视 / 俯视 / 仰视误差可视化！） ---------- */
  function drawCylinderMeniscusInset(c, w, h, actualMl, maxMl, eyeMode, targetMl) {
    var maxV = maxMl || 50;
    c.save();
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);

    var lx = 46, rw = 82, top = 22, bot = h - 26, span = bot - top;
    c.fillStyle = '#f8fafc';
    c.fillRect(lx, top, rw, span);
    c.strokeStyle = '#64748b';
    c.lineWidth = 2;
    c.strokeRect(lx, top, rw, span);

    // 真实液面位置
    var frac = Math.max(0.04, Math.min(0.96, actualMl / maxV));
    var liqY = bot - frac * span;

    // 水柱 + 真实凹液面
    c.fillStyle = 'rgba(56, 189, 248, 0.38)';
    c.beginPath();
    c.moveTo(lx + 1, liqY - 6);
    c.quadraticCurveTo(lx + rw / 2, liqY + 5, lx + rw - 1, liqY - 6);
    c.lineTo(lx + rw - 1, bot - 1);
    c.lineTo(lx + 1, bot - 1);
    c.closePath();
    c.fill();
    c.strokeStyle = '#0284c7';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(lx + 2, liqY - 6);
    c.quadraticCurveTo(lx + rw / 2, liqY + 5, lx + rw - 2, liqY - 6);
    c.stroke();

    // 刻度线
    var step = maxV <= 50 ? 2 : 5;
    var majStep = 10;
    for (var v = 0; v <= maxV; v += step) {
      var py = bot - (v / maxV) * span;
      var maj = v % majStep === 0;
      c.strokeStyle = maj ? '#0f172a' : '#94a3b8';
      c.lineWidth = maj ? 1.6 : 1;
      c.beginPath();
      c.moveTo(lx + rw - (maj ? 20 : 10), py);
      c.lineTo(lx + rw, py);
      c.stroke();
      if (maj && v > 0 && v <= maxV) {
        c.fillStyle = '#334155';
        c.font = 'bold 10px sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText(String(v), lx + rw - 23, py);
      }
    }

    // 视线（平视 level / 俯视 down / 仰视 up）
    var eyeX = lx + rw + 48;
    var eyeY = liqY;
    var readY = liqY;
    var eyeColor = '#0d9488';
    var eyeLabel = '👁 平视（准确）';
    if (eyeMode === 'down') {
      eyeY = Math.max(16, liqY - 26);
      readY = liqY - 9; // 视线穿过前壁更高刻度 → 读大实少
      eyeColor = '#dc2626';
      eyeLabel = '👁↘ 俯视(读大实少)';
    } else if (eyeMode === 'up') {
      eyeY = Math.min(h - 24, liqY + 26);
      readY = liqY + 9; // 视线穿过前壁更低刻度 → 读小实多
      eyeColor = '#ea7a12';
      eyeLabel = '👁↗ 仰视(读小实多)';
    }

    c.strokeStyle = eyeColor;
    c.lineWidth = 1.6;
    c.setLineDash([4, 3]);
    c.beginPath();
    c.moveTo(eyeX, eyeY);
    c.lineTo(lx + rw / 2, liqY);
    c.lineTo(lx + 4, readY + (readY - eyeY) * 0.25);
    c.stroke();
    c.setLineDash([]);

    c.fillStyle = eyeColor;
    c.font = 'bold 10.5px sans-serif';
    c.textAlign = 'left';
    c.fillText(eyeLabel, lx + rw + 6, Math.max(14, Math.min(h - 28, eyeY - 4)));

    // 底部汇总
    var readMl = targetMl != null ? targetMl : actualMl;
    c.fillStyle = '#0f172a';
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    c.fillText('视角读数 ' + readMl.toFixed(1) + ' mL · 实取水 ' + actualMl.toFixed(1) + ' mL', w / 2, h - 8);
    c.restore();
  }

  /* ---------- 2D 放大窗 B：托盘天平分度盘 + 游码（0~5g，分度值 0.1g） ---------- */
  function drawBalanceInset(c, w, h, diffG, riderG, note) {
    c.save();
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);

    var cx = w / 2, cy = 72, r = 48;
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.22); c.stroke();
    for (var i = -4; i <= 4; i++) {
      var a = -Math.PI / 2 + i * 0.15;
      c.strokeStyle = i === 0 ? '#0d9488' : '#64748b';
      c.lineWidth = i === 0 ? 2.5 : 1.2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
      c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.stroke();
    }
    var balanced = Math.abs(diffG) < 0.05;
    // 左重则指针偏左(diffG < 0)，右重则指针偏右(diffG > 0)
    var pAng = -Math.PI / 2 + Math.max(-0.55, Math.min(0.55, diffG * 0.28));
    c.strokeStyle = balanced ? '#0d9488' : '#ef4444';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(pAng) * (r - 4), cy + Math.sin(pAng) * (r - 4));
    c.stroke();
    c.fillStyle = '#1e293b';
    c.beginPath(); c.arc(cx, cy, 3.8, 0, Math.PI * 2); c.fill();

    c.fillStyle = balanced ? '#0d9488' : '#ea7a12';
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    c.fillText(balanced ? '✓ 天平已平衡（指针指中央）' : (diffG > 0 ? '指针偏右（右盘砝码+游码偏重）' : '指针偏左（左盘偏重）'), cx, 15);

    // 游码标尺（0 ~ 5 g）
    var rx = 18, rw = w - 36, ry = 98;
    c.fillStyle = '#f8fafc'; c.fillRect(rx, ry, rw, 26);
    c.strokeStyle = '#94a3b8'; c.lineWidth = 1.2; c.strokeRect(rx, ry, rw, 26);
    for (var j = 0; j <= 25; j++) {
      var px = rx + (j / 25) * rw;
      var maj = j % 5 === 0;
      c.strokeStyle = maj ? '#0f172a' : '#94a3b8';
      c.lineWidth = maj ? 1.5 : 1;
      c.beginPath(); c.moveTo(px, ry); c.lineTo(px, ry + (maj ? 12 : 7)); c.stroke();
      if (maj) {
        c.fillStyle = '#334155'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
        c.fillText(String(j / 5), px, ry + 22);
      }
    }
    var riderX = rx + (Math.max(0, Math.min(5, riderG)) / 5) * rw;
    c.fillStyle = 'rgba(37, 99, 235, 0.85)';
    c.fillRect(riderX, ry - 6, 11, 13);
    c.strokeStyle = '#ef4444';
    c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(riderX, ry - 8); c.lineTo(riderX, ry + 14); c.stroke();

    c.fillStyle = '#2563eb';
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    c.fillText((note ? note + ' · ' : '') + '游码左端读数：' + riderG.toFixed(1) + ' g', w / 2, h - 8);
    c.restore();
  }

  /* ---------- 3D 高硼硅圆底试管（支持动态液柱、颜色、管底固体颗粒、液面油封层） ---------- */
  function makeTestTube(radius, height) {
    var r = radius || 1.15, h = height || 10.5;
    var g = new T.Group();
    var gm = glassMaterial(0.28);

    var wall = new T.Mesh(new T.CylinderGeometry(r, r, h - r, 26, 1, true), gm);
    wall.position.y = r + (h - r) / 2;
    g.add(wall);

    var hemi = new T.Mesh(new T.SphereGeometry(r, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), gm);
    hemi.position.y = r;
    g.add(hemi);

    var lip = new T.Mesh(new T.TorusGeometry(r + 0.05, 0.1, 8, 26), new T.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22 }));
    lip.rotation.x = Math.PI / 2;
    lip.position.y = h;
    g.add(lip);

    var liqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, roughness: 0.16, depthWrite: false });
    var liqCyl = new T.Mesh(new T.CylinderGeometry(r - 0.12, r - 0.12, 1, 22), liqMat);
    var liqBot = new T.Mesh(new T.SphereGeometry(r - 0.12, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), liqMat);
    liqBot.position.y = r;
    g.add(liqCyl);
    g.add(liqBot);

    var oilMat = new T.MeshStandardMaterial({ color: 0xfacc15, transparent: true, opacity: 0.78, roughness: 0.2 });
    var oilLayer = new T.Mesh(new T.CylinderGeometry(r - 0.12, r - 0.12, 0.45, 22), oilMat);
    oilLayer.visible = false;
    g.add(oilLayer);

    var solidMat = new T.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
    var solidBall = new T.Mesh(new T.SphereGeometry(r - 0.22, 16, 12), solidMat);
    solidBall.scale.set(1, 0.65, 1);
    solidBall.position.y = r * 0.75;
    solidBall.visible = false;
    g.add(solidBall);

    function setLiquid(level, colorHex, opacity) {
      if (level <= 0.05) {
        liqCyl.visible = false;
        liqBot.visible = false;
        oilLayer.visible = false;
        return;
      }
      liqBot.visible = true;
      var cylH = Math.max(0.05, Math.min(h - r - 0.4, level - r * 0.7));
      liqCyl.visible = cylH > 0.06;
      liqCyl.scale.set(1, cylH, 1);
      liqCyl.position.y = r + cylH / 2;
      if (colorHex != null) liqMat.color.setHex(colorHex);
      if (opacity != null) liqMat.opacity = opacity;
      oilLayer.position.y = r + cylH + 0.23;
    }

    function setOil(visible) {
      oilLayer.visible = !!visible;
    }

    function setSolid(visible, colorHex, scaleY) {
      solidBall.visible = !!visible;
      if (colorHex != null) solidMat.color.setHex(colorHex);
      if (scaleY != null) solidBall.scale.set(1, scaleY, 1);
    }

    setLiquid(h * 0.45, 0x7dd3fc, 0.42);
    return { group: g, setLiquid: setLiquid, setOil: setOil, setSolid: setSolid, radius: r, height: h };
  }

  return {
    glassMaterial: glassMaterial,
    makeStand: makeStand,
    makeBeaker: makeBeaker,
    makeConicalFlask: makeConicalFlask,
    makeAlcoholLamp: makeAlcoholLamp,
    makeTube: makeTube,
    makeTestTube: makeTestTube,
    drawCylinderMeniscusInset: drawCylinderMeniscusInset,
    drawBalanceInset: drawBalanceInset
  };
})();
