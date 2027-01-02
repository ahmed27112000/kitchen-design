/* KITCHEN STUDIO PRO v1.4.0 — Engineering Reliability
   مصدر واحد للحقيقة للقياسات الهندسية: 2D و3D والمخططات وقائمة التصنيع
   كلها تقرأ من ENG ومن دوال هذا الملف. يعمل أوفلاين بالكامل، بدون أي API.
   قابل للاختبار في Node (UMD) وفي المتصفح. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) { root.KitchenEngineering = api; api.installBrowser(root); }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  /* ===== 1) مصدر الحقيقة الواحد للقياسات (سم) ===== */
  var ENG = {
    version: '1.4.0',
    board: 1.8,          // سماكة جسم/ضلفة افتراضية (تُستبدل من الإعدادات)
    back: 0.6,           // ظهر رفيع
    plinth: 10,          // قاعدة/أرجل الوحدة السفلية
    counter: 4,          // سماكة سطح العمل
    counterOverhang: 2,  // بروز الكونتر عن وش الوحدة
    doorGap: 0.3,        // خلوص الضلفة من كل جهة
    drawerGap: 0.3,      // خلوص وش الدرج
    slideClearance: 1.3, // خلوص مجرى الدرج من كل جهة
    drawerBoxDrop: 4,    // صندوق الدرج أقصر من الوش
    shelfSetback: 4,     // الرف أقصر من عمق الجسم
    backInset: 2,        // دخول الظهر داخل الجسم
    upperBottom: 150,    // منسوب أسفل العلوي الافتراضي
    minUpperClearance: 45, // أقل خلوص بين سطح العمل وأسفل العلوي
    ceiling: 280,
    doorClear: 90,       // خلوص قدام الباب
    windowClear: 60,     // خلوص قدام الشباك (سفلي)
    openingClearUpper: 35,
    frontClearLower: 60, // سحب درج/فتح ضلفة سفلية
    frontClearUpper: 35,
    islandClear: 90,
    kerf: 0.4,           // عرض شفرة المنشار
    sheetTrim: 1,        // هامش قص حوالين اللوح من كل جهة
    edgeBand: 0.2,       // سماكة شريط PVC (2مم) — تُخصم من مقاس القص عند التفعيل
    tol: 0.6             // سماحية هندسية سم
  };
  function cfg(settings) {
    var s = settings || {};
    return {
      board: num(s.thickness, ENG.board), back: num(s.backThickness, ENG.back),
      sheetW: num(s.sheetW, 244), sheetH: num(s.sheetH, 122),
      kerf: num(s.kerf, ENG.kerf), trim: num(s.sheetTrim, ENG.sheetTrim),
      material: s.materialName || 'جسم', frontMaterial: s.frontMaterial || 'ضلفة'
    };
  }
  function num(v, d) { var n = Number(v); return isFinite(n) && n > 0 ? n : d; }
  function r1(v) { return Math.round(v * 10) / 10; }

  /* ===== 2) هندسة حقيقية: مضلعات مدوّرة، مش مستطيلات بس ===== */
  // أركان القطعة في إحداثيات الغرفة (سم، الأصل ركن شمال-غرب)
  function piecePolygon(design, p) {
    var W = design.walls.N, D = design.walls.E;
    var cx = p.x * 100 + W / 2, cz = p.z * 100 + D / 2;
    var hw = p.w / 2, hd = p.d / 2, a = (p.rot || 0) * Math.PI / 180;
    var cos = Math.cos(a), sin = Math.sin(a);
    var local = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    if (p.diag) { // وحدة ركن مشطوفة: قص الركن الأمامي الأيمن
      var dg = Math.min(p.diag, p.w - 5, p.d - 5);
      local = [[-hw, -hd], [hw, -hd], [hw, hd - dg], [hw - dg, hd], [-hw, hd]];
    }
    return local.map(function (q) {
      return [cx + q[0] * cos - q[1] * sin, cz + q[0] * sin + q[1] * cos];
    });
  }
  function roomPolygon(design) {
    var W = design.walls.N, D = design.walls.E;
    if (design.wallPoly && design.wallPoly.length > 2)
      return design.wallPoly.map(function (q) { return [q[0] * 100 + W / 2, q[1] * 100 + D / 2]; });
    var co = design.cornerOffset || 0;
    return [[co, 0], [W, 0], [W - co, D], [0, D]];
  }
  function pointInPoly(pt, poly) {
    var x = pt[0], z = pt[1], inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      // على الحد = داخل
      var cross = (x - xi) * (zj - zi) - (z - zi) * (xj - xi);
      var dot = (x - xi) * (x - xj) + (z - zi) * (z - zj);
      if (Math.abs(cross) < 1e-6 && dot <= 1e-6) return true;
      if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) inside = !inside;
    }
    return inside;
  }
  function segIntersect(a, b, c, d) {
    function cr(o, p, q) { return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]); }
    var d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  // تداخل مضلعين محدبين بطريقة SAT (يفهم التدوير 45° والشطف)
  function polyOverlap(A, B, shrink) {
    var polys = [A, B];
    for (var k = 0; k < 2; k++) {
      var P = polys[k];
      for (var i = 0; i < P.length; i++) {
        var p1 = P[i], p2 = P[(i + 1) % P.length];
        var ax = -(p2[1] - p1[1]), az = (p2[0] - p1[0]);
        var len = Math.hypot(ax, az) || 1; ax /= len; az /= len;
        function proj(Q) {
          var mn = 1e18, mx = -1e18;
          Q.forEach(function (q) { var v = q[0] * ax + q[1] * az; if (v < mn) mn = v; if (v > mx) mx = v; });
          return [mn, mx];
        }
        var pa = proj(A), pb = proj(B);
        if (pa[1] <= pb[0] + (shrink || 0) || pb[1] <= pa[0] + (shrink || 0)) return false;
      }
    }
    return true;
  }
  function polyInsideRoom(design, poly) {
    var room = roomPolygon(design);
    for (var i = 0; i < poly.length; i++) if (!pointInPoly(poly[i], room)) return false;
    // ضلع يقطع حيطة في غرفة مقعرة حتى لو الأركان جوه
    for (var a = 0; a < poly.length; a++)
      for (var b = 0; b < room.length; b++)
        if (segIntersect(poly[a], poly[(a + 1) % poly.length], room[b], room[(b + 1) % room.length])) return false;
    return true;
  }
  function openingZone(design, o, clear) {
    var W = design.walls.N, D = design.walls.E, a = o.pos - o.w / 2, b = o.pos + o.w / 2;
    if (o.wall === 'N') return [[a, 0], [b, 0], [b, clear], [a, clear]];
    if (o.wall === 'S') return [[a, D - clear], [b, D - clear], [b, D], [a, D]];
    if (o.wall === 'E') return [[W - clear, a], [W, a], [W, b], [W - clear, b]];
    return [[0, a], [clear, a], [clear, b], [0, b]];
  }
  // منطقة فتح الضلفة (قطاع دائري تقريبي) أو سحب الدرج (مستطيل) قدام الوحدة
  function swingZone(design, p) {
    var W = design.walls.N, D = design.walls.E;
    var cx = p.x * 100 + W / 2, cz = p.z * 100 + D / 2;
    var a = (p.rot || 0) * Math.PI / 180;
    // اتجاه الوش: محلي +z بعد التدوير
    var fx = -Math.sin(a), fz = Math.cos(a);
    var rx = Math.cos(a), rz = Math.sin(a);
    var isDrawer = /drawers|drawerDoors/.test(p.kind);
    var reach = isDrawer ? Math.min(p.d, ENG.frontClearLower) : Math.min(p.w, 60);
    if (p.y >= 100) reach = Math.min(reach, ENG.frontClearUpper + 25);
    var hw = p.w / 2, hd = p.d / 2, pts = [];
    if (isDrawer || /sliding|lift|fold/.test(p.kind)) {
      [[-hw, hd], [hw, hd], [hw, hd + reach], [-hw, hd + reach]].forEach(function (q) {
        pts.push([cx + q[0] * rx + q[1] * fx, cz + q[0] * rz + q[1] * fz]);
      });
    } else { // ضلفة مفصلية: قوس من المفصلة الشمال
      var hx = cx - hw * rx + hd * fx, hz = cz - hw * rz + hd * fz;
      pts.push([hx, hz]);
      for (var i = 0; i <= 6; i++) {
        var t = i / 6 * Math.PI / 2;
        var lx = -hw + p.w * Math.cos(t), lz = hd + p.w * Math.sin(t);
        if (lx > hw + reach) lx = hw + reach;
        pts.push([cx + lx * rx + lz * fx, cz + lx * rz + lz * fz]);
      }
    }
    return pts;
  }
  function yOv(a, b) { return Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); }

  /* ===== 3) فحص هندسي شامل لأي تصميم (يدوي أو مولّد) ===== */
  function validateEngineering(design, opts) {
    opts = opts || {};
    var errors = [], warnings = [];
    if (!design || !design.walls || !Array.isArray(design.pieces))
      return { ok: false, errors: [{ code: 'STRUCTURE', msg: 'بنية التصميم ناقصة' }], warnings: warnings };
    var polys = design.pieces.map(function (p) { return piecePolygon(design, p); });
    design.pieces.forEach(function (p, i) {
      if (!(p.w > 0 && p.d > 0 && p.h > 0)) errors.push({ code: 'SIZE', id: p.id, msg: p.name + ': مقاس غير صالح' });
      if (p.y < 0 || p.y + p.h > ENG.ceiling + 1) errors.push({ code: 'HEIGHT', id: p.id, msg: p.name + ': خارج ارتفاع الغرفة (' + ENG.ceiling + ' سم)' });
      if (!polyInsideRoom(design, polys[i])) errors.push({ code: 'OUTSIDE', id: p.id, msg: p.name + ': خارج حدود الغرفة أو مخترقة حيطة' });
      (design.openings || []).forEach(function (o) {
        if (o.type === 'فتحة شفاط' && /hood/.test(p.kind)) return;
        var clear = o.type === 'باب' ? ENG.doorClear : (p.y >= 100 ? ENG.openingClearUpper : ENG.windowClear);
        var zone = openingZone(design, o, clear);
        // وحدة علوية فوق شباك مسموحة لو أسفلها فوق منسوب الشباك التقريبي
        if (o.type === 'شباك' && p.y >= 235) return;
        if (polyOverlap(polys[i], zone, ENG.tol))
          errors.push({ code: 'OPENING', id: p.id, msg: p.name + ' في منطقة خلوص ' + o.type + ' حيطة ' + o.wall });
      });
      (design.columns || []).concat(design.cuts || []).forEach(function (c) {
        var zone = openingZone(design, { wall: c.wall, pos: c.pos, w: c.w || 30 }, 35);
        if (polyOverlap(polys[i], zone, ENG.tol))
          errors.push({ code: 'COLUMN', id: p.id, msg: p.name + ' خابطة في عمود/شطرة حيطة ' + c.wall });
      });
      for (var j = i + 1; j < design.pieces.length; j++) {
        var q = design.pieces[j];
        if (yOv(p, q) > 1 && polyOverlap(polys[i], polys[j], ENG.tol))
          errors.push({ code: 'OVERLAP', id: p.id, msg: p.name + ' خابطة في ' + q.name });
      }
      // فتح الضلف/الأدراج
      if (!/fridge|stove|washer|sink|hood|island|shelves|fixed/.test(p.kind)) {
        var zone2 = swingZone(design, p);
        design.pieces.forEach(function (q, k) {
          if (k === i || yOv(p, q) <= 1) return;
          if (polyOverlap(zone2, polys[k], ENG.tol))
            warnings.push({ code: 'SWING', id: p.id, msg: 'فتح ' + p.name + ' ممكن يخبط في ' + q.name });
        });
      }
      // خلوص علوي/سفلي
      if (p.y >= 100 && !/hood|led/.test(p.kind)) {
        var counterTop = 90 + ENG.counter;
        if (p.y - counterTop < ENG.minUpperClearance)
          warnings.push({ code: 'UPPER_CLEAR', id: p.id, msg: p.name + ': خلوصها فوق الكونتر ' + Math.round(p.y - counterTop) + ' سم بس (المطلوب ' + ENG.minUpperClearance + '+)' });
      }
    });
    // أجهزة متلاصقة خطرة
    function find(re) { return design.pieces.find(function (p) { return re.test(p.kind); }); }
    var stove = find(/stove|range|hob|induction/), sink = find(/sink/), fridge = find(/fridge/);
    function gap(a, b) {
      if (!a || !b) return 999;
      var pa = piecePolygon(design, a), pb = piecePolygon(design, b), best = 1e9;
      pa.forEach(function (x) { pb.forEach(function (y) { best = Math.min(best, Math.hypot(x[0] - y[0], x[1] - y[1])); }); });
      return polyOverlap(pa, pb, 0) ? 0 : best;
    }
    if (gap(stove, fridge) < 10) warnings.push({ code: 'HEAT', msg: 'البوتاجاز لازق في التلاجة — سيب وحدة فاصلة 10 سم على الأقل' });
    if (gap(stove, sink) < 10) warnings.push({ code: 'WET', msg: 'الحوض لازق في البوتاجاز — خطر طرطشة' });
    if (opts.requireAppliances) {
      if (!sink) errors.push({ code: 'NO_SINK', msg: 'مفيش حوض' });
      if (!stove) errors.push({ code: 'NO_STOVE', msg: 'مفيش بوتاجاز/مسطح' });
      if (!fridge) errors.push({ code: 'NO_FRIDGE', msg: 'مفيش تلاجة' });
      if (stove && !find(/hood/)) errors.push({ code: 'NO_HOOD', msg: 'بوتاجاز من غير شفاط' });
    }
    return { ok: errors.length === 0, errors: errors, warnings: warnings };
  }

  /* ===== 4) تصنيع: قائمة قطع كاملة بهوية وحواف وعروق وملاحظات ===== */
  var APPLIANCE = /fridge|stove|range|hob|induction|washer|dishwasher|sink|hood|oven(?!Unit)|microwave|heater|led|potRack|ladder|wine|spice|blind/;
  function isCabinet(p) { return p.price > 0 && !APPLIANCE.test(p.kind); }
  function cutListV2(design, settings) {
    var c = cfg(settings), t = c.board, parts = [], problems = [];
    var units = design.pieces.filter(isCabinet);
    if (!units.length) problems.push('مفيش وحدات قابلة للتصنيع في التصميم');
    units.forEach(function (p, ui) {
      var uid = 'U' + ('0' + (ui + 1)).slice(-2);
      var unit = uid + ' ' + p.name + ' (' + p.w + '×' + p.d + '×' + p.h + ')';
      var plinth = (p.y === 0 && p.h >= 70 && !/tall|pantry|ovenUnit/.test(p.kind)) ? ENG.plinth : 0;
      var carcassH = p.h - plinth;
      var innerW = p.w - 2 * t, innerD = p.d - ENG.backInset;
      function add(part, qty, L, Wd, mat, thick, grain, edges, note) {
        if (!(qty > 0 && L > 3 && Wd > 3)) { problems.push(unit + ' — ' + part + ': مقاس غير صالح ' + r1(L) + '×' + r1(Wd)); return; }
        parts.push({
          id: uid + '-P' + ('0' + (parts.filter(function (x) { return x.unitId === uid; }).length + 1)).slice(-2),
          unitId: uid, unit: unit, part: part, qty: qty,
          length: r1(L), width: r1(Wd), thickness: thick,
          material: mat, grain: grain || 'بدون اتجاه',
          edges: edges || { top: 0, bottom: 0, left: 0, right: 0 },
          note: note || ''
        });
      }
      var E1 = { top: 2, bottom: 0, left: 0, right: 2 }; // حرف أمامي + علوي PVC 2مم
      add('جنب', 2, carcassH, innerD, c.material, t, 'طولي', E1, plinth ? 'ارتفاع الجسم بعد خصم القاعدة ' + plinth + ' سم' : '');
      add('قاعدة/سقف داخلي', 2, innerW, innerD, c.material, t, 'عرضي', { top: 0, bottom: 0, left: 0, right: 2 }, 'بين الجنبين');
      add('ظهر', 1, innerW, carcassH - 2 * t, 'ظهر رفيع', c.back, 'بدون اتجاه', null, 'يدخل ' + ENG.backInset + ' سم داخل الجسم');
      if (plinth) add('قاعدة أمامية (وزرة)', 1, p.w - 2 * t, plinth, c.material, t, 'عرضي', { top: 0, bottom: 0, left: 0, right: 2 }, 'أو أرجل قابلة للضبط');
      var drawers = /drawers(\d)/.test(p.kind) ? Number(p.kind.match(/drawers(\d)/)[1]) : (p.kind === 'drawerDoors' ? 1 : 0);
      if (drawers) {
        var fh = (carcassH - ENG.drawerGap * (drawers + 1)) / drawers;
        add('وش درج', drawers, p.w - 2 * ENG.drawerGap, fh, c.frontMaterial, t, 'عرضي',
          { top: 2, bottom: 2, left: 2, right: 2 }, 'خلوص ' + ENG.drawerGap + ' سم حوالين الوش');
        var boxW = innerW - 2 * ENG.slideClearance;
        add('جنب صندوق درج', drawers * 2, p.d - 8, fh - ENG.drawerBoxDrop, 'درج', t, 'طولي', { top: 2, bottom: 0, left: 0, right: 0 }, 'مجرى بخلوص ' + ENG.slideClearance + ' سم/جهة');
        add('ظهر صندوق درج', drawers, boxW - 2 * t, fh - ENG.drawerBoxDrop, 'درج', t, 'عرضي', null, '');
        add('قاعدة صندوق درج', drawers, boxW, p.d - 8, 'ظهر رفيع', c.back, 'بدون اتجاه', null, '');
      }
      var hasDoors = !drawers || p.kind === 'drawerDoors';
      if (hasDoors && !/shelves|dish|glass/.test(p.kind)) {
        var doors = p.w >= 70 ? 2 : 1;
        var doorH = p.kind === 'drawerDoors' ? carcassH - (carcassH / 3) : carcassH;
        add('ضلفة', doors, (p.w - ENG.doorGap * (doors + 1)) / doors, doorH - 2 * ENG.doorGap,
          c.frontMaterial, t, 'طولي', { top: 2, bottom: 2, left: 2, right: 2 },
          doors + ' ضلفة، خلوص ' + ENG.doorGap + ' سم، مفصلتين/ضلفة');
      }
      var shelves = p.h > 150 ? 4 : (/shelves|dish/.test(p.kind) ? 3 : 1);
      if (!drawers) add('رف داخلي', shelves, innerW - 0.2, innerD - ENG.shelfSetback, c.material, t, 'عرضي',
        { top: 0, bottom: 0, left: 0, right: 2 }, 'قابل للضبط على كوابيل');
      if (p.cut) add('شطرة/فيلر', 1, p.cut, carcassH, c.frontMaterial, t, 'طولي',
        { top: 2, bottom: 2, left: 2, right: 2 }, 'راجع مقاس الشطرة على الطبيعة قبل القص');
      if (/corner|chamfer/.test(p.kind))
        problems.push(unit + ': وحدة ركن — راجع تفصيلة الركن والضلفة المشطوفة على الطبيعة قبل اعتماد القص');
    });
    // تجميع المتطابق مع الحفاظ على الهوية الأولى
    var merged = [], seen = {};
    parts.forEach(function (p) {
      var k = [p.part, p.length, p.width, p.thickness, p.material, p.grain].join('|');
      if (seen[k] && p.part !== 'ضلفة' && p.part !== 'وش درج') { seen[k].qty += p.qty; seen[k].note = (seen[k].note + ' • يشمل ' + p.unitId).trim(); }
      else { seen[k] = p; merged.push(p); }
    });
    var edgeMeters = merged.reduce(function (a, p) {
      var e = p.edges, per = ((e.top ? p.length : 0) + (e.bottom ? p.length : 0) + (e.left ? p.width : 0) + (e.right ? p.width : 0)) / 100;
      return a + per * p.qty;
    }, 0);
    return { parts: merged, problems: problems, edgeMeters: r1(edgeMeters), units: units.length, config: c };
  }

  /* ===== 5) توزيع ألواح: Kerf + هامش + عروق + كشف تجاوز اللوح ===== */
  function nestingV2(cut, settings) {
    var c = cfg(settings);
    var W = c.sheetW - 2 * c.trim, H = c.sheetH - 2 * c.trim;
    var items = [], oversize = [];
    (cut.parts || []).filter(function (p) { return p.material !== 'ظهر رفيع'; }).forEach(function (p) {
      for (var i = 0; i < p.qty; i++) {
        var grainLocked = p.grain === 'طولي'; // العروق على الطول: ممنوع التدوير
        var fits = (p.length <= W && p.width <= H) || (!grainLocked && p.width <= W && p.length <= H);
        if (!fits) oversize.push(p.id + ' ' + p.part + ' ' + p.length + '×' + p.width + ' أكبر من اللوح الصافي ' + r1(W) + '×' + r1(H));
        else items.push({ id: p.id, w: p.length, h: p.width, grainLocked: grainLocked });
      }
    });
    items.sort(function (a, b) { return Math.max(b.w, b.h) - Math.max(a.w, a.h); });
    var sheets = [], used = 0;
    items.forEach(function (it) {
      var placed = false;
      var opts = it.grainLocked ? [[it.w, it.h]] : [[it.w, it.h], [it.h, it.w]];
      for (var s = 0; s < sheets.length && !placed; s++) {
        var sh = sheets[s];
        for (var r = 0; r < sh.rows.length && !placed; r++) {
          var row = sh.rows[r];
          for (var o = 0; o < opts.length; o++) {
            if (opts[o][1] <= row.h && row.x + opts[o][0] <= W) {
              row.x += opts[o][0] + c.kerf; sh.placements.push({ id: it.id, x: r1(row.x - opts[o][0] - c.kerf), y: r1(row.y), w: opts[o][0], h: opts[o][1] });
              placed = true; break;
            }
          }
        }
        if (!placed) {
          for (var o2 = 0; o2 < opts.length; o2++) {
            if (opts[o2][0] <= W && sh.y + opts[o2][1] <= H) {
              sh.rows.push({ y: sh.y, h: opts[o2][1], x: opts[o2][0] + c.kerf });
              sh.placements.push({ id: it.id, x: 0, y: r1(sh.y), w: opts[o2][0], h: opts[o2][1] });
              sh.y += opts[o2][1] + c.kerf; placed = true; break;
            }
          }
        }
      }
      if (!placed) {
        var o3 = opts.find(function (o) { return o[0] <= W && o[1] <= H; }) || opts[0];
        sheets.push({ y: o3[1] + c.kerf, rows: [{ y: 0, h: o3[1], x: o3[0] + c.kerf }],
          placements: [{ id: it.id, x: 0, y: 0, w: o3[0], h: o3[1] }] });
      }
      used += it.w * it.h;
    });
    var sheetArea = c.sheetW * c.sheetH * Math.max(1, sheets.length);
    return {
      sheets: sheets.length, placements: sheets.map(function (s) { return s.placements; }),
      pieces: items.length, oversize: oversize,
      usedArea: r1(used / 10000),
      waste: sheets.length ? r1(Math.max(0, 100 - used / sheetArea * 100)) : 0,
      kerf: c.kerf, trim: c.trim, netSheet: [r1(W), r1(H)],
      ready: oversize.length === 0 && !(cut.problems && cut.problems.length)
    };
  }

  /* ===== 6) مخططات تنفيذية: قطاعات وتفاصيل من نفس القياسات ===== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function sectionSVG(design, settings, axis) {
    // قطاع رأسي (axis='V': على عمق الغرفة) أو أفقي على عرضها، بمناسيب حقيقية
    var c = cfg(settings);
    var horiz = axis === 'H';
    var span = horiz ? design.walls.N : design.walls.E;
    var sc = 780 / Math.max(span, ENG.ceiling), w = span * sc, h = ENG.ceiling * sc, x0 = 90, y0 = 40;
    function X(cm) { return x0 + (cm + span / 2) * sc; }
    function Y(cm) { return y0 + (ENG.ceiling - cm) * sc; }
    var s = '<svg viewBox="0 0 ' + (w + 150) + ' ' + (h + 110) + '" style="width:100%;background:#f7f4ec;border-radius:10px">';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="#efe9dc" stroke="#0d1b33" stroke-width="4"/>';
    [0, ENG.plinth, 90, 90 + ENG.counter, ENG.upperBottom, 210, ENG.ceiling].forEach(function (lv) {
      s += '<line x1="' + x0 + '" y1="' + Y(lv) + '" x2="' + (x0 + w) + '" y2="' + Y(lv) + '" stroke="#c9bfa5" stroke-dasharray="5 4"/>' +
        '<text x="' + (x0 - 8) + '" y="' + (Y(lv) + 4) + '" font-size="12" text-anchor="end" fill="#7a2d1a">' + lv + '</text>';
    });
    design.pieces.forEach(function (p) {
      var center = (horiz ? p.x : p.z) * 100;
      var size = horiz ? ((Math.abs(((p.rot || 0) % 180)) === 90) ? p.d : p.w)
                       : ((Math.abs(((p.rot || 0) % 180)) === 90) ? p.w : p.d);
      var fill = p.y >= 100 ? '#bcd0e8' : (/fridge|stove|washer|sink|hood/.test(p.kind) ? '#f2c48d' : '#9db98a');
      s += '<rect x="' + X(center - size / 2) + '" y="' + Y(p.y + p.h) + '" width="' + size * sc + '" height="' + p.h * sc +
        '" fill="' + fill + '" stroke="#445" opacity="0.92"/>' +
        (size * sc > 70 ? '<text x="' + X(center) + '" y="' + (Y(p.y + p.h / 2) + 4) + '" font-size="11" text-anchor="middle" fill="#16233c">' + esc(p.name) + ' ' + p.w + '×' + p.h + '</text>' : '');
      if (p.y === 0 && p.h >= 80 && p.h <= 95)
        s += '<rect x="' + X(center - size / 2 - ENG.counterOverhang) + '" y="' + Y(90 + ENG.counter) + '" width="' + (size + 2 * ENG.counterOverhang) * sc +
          '" height="' + ENG.counter * sc + '" fill="#5a4632"/>';
    });
    s += '<text x="' + (x0 + w / 2) + '" y="' + (y0 + h + 34) + '" font-size="14" font-weight="bold" text-anchor="middle" fill="#16233c">' +
      (horiz ? 'قطاع رأسي على العرض' : 'قطاع رأسي على العمق') + ' — المناسيب بالسم من الأرض، سمك الجسم ' + c.board + ' سم</text></svg>';
    return s;
  }
  function detailSVG(design, settings) {
    var c = cfg(settings);
    var corner = design.pieces.find(function (p) { return /corner|chamfer/.test(p.kind); });
    var drawer = design.pieces.find(function (p) { return /drawers|drawerDoors/.test(p.kind); });
    var s = '<svg viewBox="0 0 920 430" style="width:100%;background:#f7f4ec;border-radius:10px">';
    s += '<text x="230" y="34" font-size="16" font-weight="bold" text-anchor="middle" fill="#16233c">تفصيلة وحدة ركن</text>';
    if (corner) {
      var sc = 300 / Math.max(corner.w, corner.d);
      s += '<polygon points="80,80 ' + (80 + corner.w * sc) + ',80 ' + (80 + corner.w * sc) + ',' + (80 + (corner.d - (corner.diag || 30)) * sc) +
        ' ' + (80 + (corner.w - (corner.diag || 30)) * sc) + ',' + (80 + corner.d * sc) + ' 80,' + (80 + corner.d * sc) +
        '" fill="#9db98a" stroke="#0d1b33" stroke-width="3"/>' +
        '<text x="230" y="400" font-size="13" text-anchor="middle">' + esc(corner.name) + ' ' + corner.w + '×' + corner.d +
        ' — شطف ' + (corner.diag || 30) + ' سم، جنب ' + c.board + ' سم، راجع على الطبيعة</text>';
    } else s += '<text x="230" y="220" font-size="14" text-anchor="middle" fill="#5a6a84">مفيش وحدة ركن في التصميم الحالي</text>';
    s += '<text x="690" y="34" font-size="16" font-weight="bold" text-anchor="middle" fill="#16233c">تفصيلة درج وضلفة</text>';
    var dw = drawer ? drawer.w : 60, dh = drawer ? drawer.h : 86;
    s += '<rect x="560" y="70" width="260" height="280" fill="#efe9dc" stroke="#0d1b33" stroke-width="3"/>' +
      '<rect x="' + (560 + ENG.doorGap * 4) + '" y="' + (70 + ENG.doorGap * 4) + '" width="' + (260 - ENG.doorGap * 8) + '" height="86" fill="#bcd0e8" stroke="#445"/>' +
      '<rect x="580" y="180" width="220" height="60" fill="#fff" stroke="#445" stroke-dasharray="6 4"/>' +
      '<text x="690" y="390" font-size="13" text-anchor="middle">وحدة ' + dw + '×' + dh + ' — وش بخلوص ' + ENG.doorGap +
      ' سم، صندوق بمجرى ' + ENG.slideClearance + ' سم/جهة، جنب ' + c.board + ' سم</text></svg>';
    return s;
  }

  /* ===== 7) اختبارات قبول هندسي آلية قابلة للتكرار ===== */
  function baseDesign() {
    return { walls: { N: 400, E: 320, S: 400, W: 320 }, cornerOffset: 0, openings: [], columns: [], cuts: [], pieces: [] };
  }
  function mk(design, name, kind, x, z, rot, w, d, h, y) {
    var p = { id: design.pieces.length + 1, name: name, kind: kind, x: x, z: z, rot: rot || 0,
      w: w, d: d, h: h, y: y || 0, price: 5000, cut: 0 };
    design.pieces.push(p); return p;
  }
  function engineeringTests() {
    var out = [];
    function check(n, c) { out.push((c ? 'PASS' : 'FAIL') + ' ' + n); }
    // تطابق 2D/3D: نفس المضلع من نفس الأبعاد
    var d1 = baseDesign(); var p1 = mk(d1, 'وحدة', 'base', -1.2, -1.3, 0, 80, 60, 86, 0);
    var poly = piecePolygon(d1, p1);
    check('2D/3D dims match (80x60 polygon)', Math.abs((poly[1][0] - poly[0][0]) - 80) < 0.01 && Math.abs((poly[2][1] - poly[1][1]) - 60) < 0.01);
    var p45 = mk(baseDesign(), 'مدوّرة', 'base', 0, 0, 45, 80, 60, 86, 0);
    var d45 = baseDesign(); d45.pieces = [p45];
    var xs = piecePolygon(d45, p45).map(function (q) { return q[0]; });
    check('rotated 45 bbox > width', Math.max.apply(null, xs) - Math.min.apply(null, xs) > 95);
    // تداخل
    var d2 = baseDesign(); mk(d2, 'أ', 'base', -1, -1.3, 0, 80, 60, 86, 0); mk(d2, 'ب', 'base', -0.7, -1.3, 0, 80, 60, 86, 0);
    check('overlap detected', validateEngineering(d2).errors.some(function (e) { return e.code === 'OVERLAP'; }));
    var d3 = baseDesign(); mk(d3, 'أ', 'base', -1.6, -1.3, 0, 80, 60, 86, 0); mk(d3, 'ب', 'base', -0.8, -1.3, 0, 80, 60, 86, 0);
    check('flush neighbours ok', !validateEngineering(d3).errors.some(function (e) { return e.code === 'OVERLAP'; }));
    // حدود غرفة غير منتظمة
    var d4 = baseDesign(); d4.wallPoly = [[-2, -1.6], [2, -1.6], [2, 1.6], [-0.5, 1.6], [-2, 0]];
    mk(d4, 'بره', 'base', -1.7, 1.3, 0, 60, 60, 86, 0);
    check('irregular room outside detected', validateEngineering(d4).errors.some(function (e) { return e.code === 'OUTSIDE'; }));
    // فتحات
    var d5 = baseDesign(); d5.openings = [{ type: 'باب', wall: 'S', pos: 200, w: 90 }];
    mk(d5, 'قدام باب', 'base', 0, 1.3, 180, 80, 60, 86, 0);
    check('door clearance enforced', validateEngineering(d5).errors.some(function (e) { return e.code === 'OPENING'; }));
    // ركن مشطوف لا يتداخل وهميًا
    var d6 = baseDesign(); var cp = mk(d6, 'ركن', 'chamferBase', -1.55, -1.15, 0, 90, 90, 86, 0); cp.diag = 30;
    check('chamfer polygon 5 points', piecePolygon(d6, cp).length === 5);
    // فتح ضلفة
    var d7 = baseDesign(); mk(d7, 'سفلية', 'base', -1.2, -1.3, 0, 80, 60, 86, 0); mk(d7, 'جزيرة قريبة', 'island', -1.2, -0.55, 0, 120, 70, 90, 0);
    check('swing warning', validateEngineering(d7).warnings.some(function (e) { return e.code === 'SWING'; }));
    // تصنيع
    var d8 = baseDesign(); mk(d8, 'وحدة أدراج', 'drawers3', -1.2, -1.3, 0, 60, 56, 86, 0);
    mk(d8, 'علوية', 'wall', -1.2, -1.42, 0, 80, 35, 72, 150);
    mk(d8, 'تلاجة', 'fridge', 1.6, -1.25, 0, 70, 70, 180, 0);
    var cut = cutListV2(d8, { thickness: 1.8, sheetW: 244, sheetH: 122 });
    check('cut list ids+edges+grain', cut.parts.every(function (p) { return p.id && p.edges && p.grain && p.thickness > 0; }));
    check('appliance excluded from cut list', !cut.parts.some(function (p) { return /تلاجة/.test(p.unit); }));
    var side = cut.parts.find(function (p) { return p.part === 'جنب'; });
    check('carcass height = h-plinth', side && Math.abs(side.length - (86 - ENG.plinth)) < 0.11);
    var nest = nestingV2(cut, { thickness: 1.8, sheetW: 244, sheetH: 122 });
    check('nesting kerf+trim applied', nest.kerf === ENG.kerf && nest.netSheet[0] === 242 && nest.sheets >= 1);
    var big = { parts: [{ id: 'X1', part: 'ضلفة', qty: 1, length: 260, width: 60, thickness: 1.8, material: 'ضلفة', grain: 'طولي', edges: {} }], problems: [] };
    var nestBig = nestingV2(big, {});
    check('oversize grain-locked part blocked, not ready', nestBig.oversize.length === 1 && nestBig.ready === false);
    // قطاعات
    check('section svg levels', sectionSVG(d8, {}, 'V').indexOf('150') >= 0 && detailSVG(d8, {}).indexOf('تفصيلة') >= 0);
    // أداء: 200 وحدة
    var d9 = baseDesign(); d9.walls = { N: 900, E: 900, S: 900, W: 900 };
    for (var i = 0; i < 200; i++) mk(d9, 'و' + i, 'base', -4 + (i % 14) * 0.62, -4 + Math.floor(i / 14) * 0.62, 0, 60, 60, 86, 0);
    var t0 = Date.now(); validateEngineering(d9); var ms = Date.now() - t0;
    check('perf 200 units validate <3000ms (' + ms + 'ms)', ms < 3000);
    return out;
  }

  /* ===== 8) ربط المتصفح: واجهة بدون حذف أي ميزة ===== */
  function installBrowser(win) {
    if (!win || !win.document) return;
    win.ENG = ENG;
    win.__engineeringTests = engineeringTests;
    win.__engineering = { ENG: ENG, validate: validateEngineering, cutList: cutListV2, nesting: nestingV2,
      sectionSVG: sectionSVG, detailSVG: detailSVG, piecePolygon: piecePolygon };
    function ready() {
      // فحص هندسي موسّع بدل الفحص القديم (نفس الزر، نتيجة أعمق)
      var oldValidation = win.showValidation;
      win.showValidation = function () {
        if (!win.S) return oldValidation && oldValidation();
        var r = validateEngineering(win.S);
        var old = (win.__studio && win.__studio.validateDesign) ? win.__studio.validateDesign() : [];
        var h = '<h2>✅ فحص هندسي — v1.4.0</h2>';
        if (!r.errors.length && !r.warnings.length && !old.length)
          h += '<p style="font-size:18px">مفيش مشاكل — صفر تداخل، صفر خروج عن الحوائط، خلوص فتحات وفتح ضلف تمام.</p>';
        else {
          h += '<table><tr><th>النوع</th><th>المشكلة</th><th></th></tr>';
          r.errors.forEach(function (e) { h += '<tr><td style="color:#b00;font-weight:700">خطأ هندسي</td><td>' + esc(e.msg) + '</td><td>' + (e.id ? '<button onclick="selectPieceById(' + e.id + ')">ورّيني</button>' : '') + '</td></tr>'; });
          r.warnings.forEach(function (e) { h += '<tr><td>تنبيه</td><td>' + esc(e.msg) + '</td><td>' + (e.id ? '<button onclick="selectPieceById(' + e.id + ')">ورّيني</button>' : '') + '</td></tr>'; });
          old.forEach(function (e) { h += '<tr><td>' + esc(e.sev) + '</td><td>' + esc(e.msg) + '</td><td></td></tr>'; });
          h += '</table>';
        }
        h += '<div class="row"><button class="gold" onclick="snapAll(0.15);renderAll();showValidation()">🧲 اقفل الفراغات باللزق</button>' +
          '<button onclick="showEngineering()">📐 قطاعات وتفاصيل تنفيذية</button>' +
          '<button onclick="showEngTests()">🧪 اختبارات قبول هندسي</button></div>';
        win.showModal(h);
      };
      // قائمة تصنيع v1.4 بهوية وحواف وعروق وبوابة اعتماد
      win.showCuttingStudio = function () {
        var cut = cutListV2(win.S, Object.assign({}, win.settings, { materialName: win.S.materialName }));
        var nest = nestingV2(cut, win.settings);
        var h = '<h2>🪚 قائمة القطع والتصنيع — v1.4.0</h2><p>سمك الجسم ' + cut.config.board +
          ' سم • ظهر ' + cut.config.back + ' سم • لوح ' + cut.config.sheetW + '×' + cut.config.sheetH +
          ' (صافي ' + nest.netSheet.join('×') + ' بعد هامش ' + nest.trim + ') • Kerf ' + nest.kerf + ' سم</p>';
        if (nest.ready) h += '<p style="color:#137a43;font-weight:700">✅ اجتازت فحص القياسات والقص — جاهزة للمراجعة النهائية في الورشة</p>';
        else h += '<p style="color:#b00;font-weight:700">⛔ مش معتمدة للقص بعد: ' +
          esc(cut.problems.concat(nest.oversize).join(' • ') || 'بيانات ناقصة') + '</p>';
        h += '<table><tr><th>رقم</th><th>الوحدة</th><th>القطعة</th><th>عدد</th><th>طول×عرض×سمك</th><th>خامة</th><th>عروق</th><th>حواف PVC</th><th>ملاحظات</th></tr>' +
          cut.parts.map(function (p) {
            var e = p.edges, es = [e.top && 'علوي', e.bottom && 'سفلي', e.left && 'شمال', e.right && 'يمين'].filter(Boolean).join('+') || '—';
            return '<tr><td>' + p.id + '</td><td>' + esc(p.unit) + '</td><td>' + esc(p.part) + '</td><td>' + p.qty +
              '</td><td>' + p.length + '×' + p.width + '×' + p.thickness + '</td><td>' + esc(p.material) + '</td><td>' +
              esc(p.grain) + '</td><td>' + es + '</td><td>' + esc(p.note) + '</td></tr>';
          }).join('') + '</table>';
        h += '<h3>توزيع الألواح</h3><p>قطع: ' + nest.pieces + ' • ألواح: <b>' + nest.sheets + '</b> • مساحة مستخدمة ' +
          nest.usedArea + ' م² • هالك متوقع ' + nest.waste + '% (شامل Kerf والهوامش) • شريط حرف PVC تقريبي ' + cut.edgeMeters + ' متر</p>';
        h += '<p class="small" style="color:#b00">⚠ راجع المقاسات على الطبيعة قبل التقطيع الفعلي — الاعتماد النهائي مسؤولية الورشة بعد المعاينة.</p>';
        h += '<div class="row"><button class="gold" onclick="exportCutCSV()">⬇ تنزيل CSV للورشة</button>' +
          '<button onclick="showEngineering()">📐 قطاعات وتفاصيل</button><button onclick="showSettings()">⚙ سمك الخامة ومقاس اللوح</button></div>';
        win.showModal(h);
      };
      win.showCutting = win.showCuttingStudio;
      win.exportCutCSV = function () {
        var cut = cutListV2(win.S, Object.assign({}, win.settings, { materialName: win.S.materialName }));
        var nest = nestingV2(cut, win.settings);
        var head = 'رقم,الوحدة,القطعة,العدد,الطول سم,العرض سم,السمك سم,الخامة,اتجاه العروق,حواف PVC,ملاحظات,حالة الاعتماد';
        var csv = '﻿' + head + '\n' + cut.parts.map(function (p) {
          var e = p.edges, es = [e.top && 'علوي ' + e.top, e.bottom && 'سفلي ' + e.bottom, e.left && 'شمال ' + e.left, e.right && 'يمين ' + e.right].filter(Boolean).join('+');
          return [p.id, p.unit, p.part, p.qty, p.length, p.width, p.thickness, p.material, p.grain, es, p.note,
            nest.ready ? 'جاهز للمراجعة' : 'غير معتمد للقص'].map(function (v) {
            return '"' + String(v).replace(/"/g, '""') + '"';
          }).join(',');
        }).join('\n');
        win.download('قائمة-قطع-هندسية-' + Date.now() + '.csv', new win.Blob([csv], { type: 'text/csv;charset=utf-8' }));
        win.toast(nest.ready ? 'نزلت قائمة القطع CSV' : 'نزلت CSV مكتوب عليها غير معتمدة للقص — راجع المشاكل الأول');
      };
      win.showEngineering = function () {
        var h = '<h2>📐 مخططات تنفيذية — v1.4.0</h2><h3>قطاع رأسي على العمق</h3>' + sectionSVG(win.S, win.settings, 'V') +
          '<h3>قطاع رأسي على العرض</h3>' + sectionSVG(win.S, win.settings, 'H') +
          '<h3>تفاصيل ركن ودرج/ضلفة</h3>' + detailSVG(win.S, win.settings) +
          '<div class="row"><button class="gold" onclick="exportEngineeringSVG()">⬇ تنزيل القطاعات SVG</button>' +
          '<button onclick="showPlan2D()">المسقط الأفقي</button><button onclick="showElevations()">واجهات الحوائط</button></div>';
        win.showModal(h);
      };
      win.exportEngineeringSVG = function () {
        var svg = sectionSVG(win.S, win.settings, 'V') + sectionSVG(win.S, win.settings, 'H') + detailSVG(win.S, win.settings);
        win.download('قطاعات-تنفيذية-' + Date.now() + '.svg', new win.Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
        win.toast('نزلت القطاعات SVG');
      };
      win.showEngTests = function () {
        var r = engineeringTests();
        var gen = win.__generatorTests ? win.__generatorTests() : [];
        var all = r.concat(gen);
        win.showModal('<h2>🧪 اختبارات قبول هندسي</h2><p>' +
          all.filter(function (x) { return x.indexOf('PASS') === 0; }).length + '/' + all.length + ' ناجح</p><pre style="white-space:pre-wrap;direction:ltr;text-align:left">' +
          esc(all.join('\n')) + '</pre>');
      };
      // زر في شريط الأدوات + تحديث رقم النسخة
      var bar = win.document.getElementById('stageBar');
      if (bar && !win.document.getElementById('engBtn')) {
        var b = win.document.createElement('button');
        b.id = 'engBtn'; b.textContent = '📐 هندسي v1.4'; b.onclick = win.showEngineering;
        bar.appendChild(b);
      }
      var ver = win.document.getElementById('ver');
      if (ver && !/\/api\//.test(win.location.href)) ver.textContent = ENG.version;
      try {
        var q = new win.URLSearchParams(win.location.search);
        if (q.get('engTest')) {
          var r2 = engineeringTests();
          var div = win.document.createElement('div');
          div.id = 'engTestResults'; div.textContent = r2.join('\n');
          win.document.body.appendChild(div);
          win.document.title = 'ENG-TEST ' + (r2.some(function (x) { return x.indexOf('FAIL') === 0; }) ? 'FAIL' : 'PASS');
        }
        if (q.get('genReport') && win.__generator) {
          var src = win.emptyDesign(); src.walls = { N: 460, E: 380, S: 460, W: 380 };
          src.openings = [{ type: 'شباك', wall: 'N', pos: 150, w: 120 }, { type: 'باب', wall: 'S', pos: 70, w: 90 }];
          src.columns = [{ wall: 'E', pos: 320, w: 30 }];
          var out = win.__generator.generate(src, { count: 10, shape: 'auto', style: 'diverse', dishwasher: true, tall: true, island: true });
          var d2 = win.document.createElement('div'); d2.id = 'genReport';
          d2.textContent = 'RESULTS ' + out.results.length + ' VALID ' + out.validCount + ' REJ ' + JSON.stringify(out.rejections);
          win.document.body.appendChild(d2);
        }
        if (q.get('open') === 'engineering') { win.hideStart && win.hideStart(); setTimeout(win.showEngineering, 900); }
      } catch (e) {}
    }
    if (win.document.readyState === 'loading') win.document.addEventListener('DOMContentLoaded', ready);
    else ready();
  }

  return { ENG: ENG, cfg: cfg, piecePolygon: piecePolygon, roomPolygon: roomPolygon, pointInPoly: pointInPoly,
    polyOverlap: polyOverlap, polyInsideRoom: polyInsideRoom, openingZone: openingZone, swingZone: swingZone,
    validateEngineering: validateEngineering, cutListV2: cutListV2, nestingV2: nestingV2,
    sectionSVG: sectionSVG, detailSVG: detailSVG, engineeringTests: engineeringTests, installBrowser: installBrowser };
});
