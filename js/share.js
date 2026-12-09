// 分享成果圖：簡潔活潑的手繪色塊風（平塗色塊＋網點＋深咖啡線條），羊咩咩＋各種愛心，可自由選要放哪些元素
'use strict';

const Share = (() => {
  const INK = '#4A2A1F', PAPER = '#FFF7EC';
  const CJK = '"PingFang TC", "Noto Sans TC", -apple-system, sans-serif';

  // 數字字體（iPhone 內建，離線可用）；大小全部統一，只換字型
  const FONTS = {
    round: { name: '圓圓可愛', css: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif', w: 900 },
    hand:  { name: '手寫塗鴉', css: '"Chalkboard SE", Noteworthy, "Comic Sans MS", cursive', w: 700 },
    sport: { name: '俐落運動', css: 'Futura, "Avenir Next", "Century Gothic", sans-serif', w: 800 },
  };

  // 配色：bg 中間底色、top 上方色塊、bottom 下方色塊、route 路線、wool 羊毛色
  const THEMES = {
    berry:  { name: '莓果紫', bg: '#E9C6E0', top: '#F6D86B', bottom: '#BFE6E8', route: '#E8502E', dots: 'rgba(74,42,31,.16)', wool: ['#FFFDF8', '#F4A6C8', '#F6D86B'] },
    mint:   { name: '薄荷綠', bg: '#BFE6E8', top: '#F4A6C8', bottom: '#3FA37A', route: '#E8502E', dots: 'rgba(46,154,142,.35)', wool: ['#FFFDF8', '#F6D86B', '#E9C6E0'] },
    butter: { name: '奶油黃', bg: '#F6D86B', top: '#E8502E', bottom: '#E9C6E0', route: '#C0507E', dots: 'rgba(74,42,31,.14)', wool: ['#FFFDF8', '#BFE6E8', '#F4A6C8'] },
    grass:  { name: '草地綠', bg: '#9ED6A8', top: '#FFF7EC', bottom: '#F6D86B', route: '#E8502E', dots: 'rgba(63,163,122,.4)', wool: ['#FFFDF8', '#F4A6C8', '#E9C6E0'] },
    tomato: { name: '番茄紅', bg: '#F4A6C8', top: '#E8502E', bottom: '#F6D86B', route: '#4A2A1F', dots: 'rgba(232,80,46,.3)', wool: ['#FFFDF8', '#BFE6E8', '#F6D86B'] },
  };

  // 可以自由勾選的元素
  const PARTS = { route: '路線', dist: '距離', time: '時間', pace: '配速', hr: '心率', date: '日期', title: '課表名稱' };
  const MASCOTS = { flock: '一群羊', one: '一隻羊', none: '不要' };

  function rand(seed) { let s = seed || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function dots(ctx, x, y, w, h, color) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = color;
    for (let yy = y + 8; yy < y + h; yy += 22) for (let xx = x + 8 + ((yy / 22) % 2) * 11; xx < x + w; xx += 22) { ctx.beginPath(); ctx.arc(xx, yy, 3.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function heartPath(ctx, x, y, s) { // 中心 x,y，寬約 s
    const h = s / 2;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.9);
    ctx.bezierCurveTo(x - h * 1.25, y + h * 0.05, x - h * 1.05, y - h * 1.05, x - h * 0.45, y - h * 0.95);
    ctx.bezierCurveTo(x - h * 0.12, y - h * 0.9, x, y - h * 0.6, x, y - h * 0.45);
    ctx.bezierCurveTo(x, y - h * 0.6, x + h * 0.12, y - h * 0.9, x + h * 0.45, y - h * 0.95);
    ctx.bezierCurveTo(x + h * 1.05, y - h * 1.05, x + h * 1.25, y + h * 0.05, x, y + h * 0.9);
    ctx.closePath();
  }
  // 各種愛心：kind 0 實心、1 笑臉、2 空心、3 雙心、4 帶光芒（怦怦跳）
  function heart(ctx, x, y, s, fill, kind, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    const lw = Math.max(3, s * 0.08);
    ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK;
    if (kind === 3) { heartPath(ctx, s * 0.32, -s * 0.18, s * 0.6); ctx.fillStyle = PAPER; ctx.fill(); ctx.stroke(); }
    heartPath(ctx, 0, 0, s);
    if (kind !== 2) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.stroke();
    if (kind === 1) {
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-s * 0.16, -s * 0.06, s * 0.05, 0, 7); ctx.arc(s * 0.16, -s * 0.06, s * 0.05, 0, 7); ctx.fill();
      ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.arc(0, s * 0.04, s * 0.09, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    if (kind === 2) { ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.2); ctx.quadraticCurveTo(-s * 0.3, 0, -s * 0.12, s * 0.15); ctx.stroke(); }
    if (kind === 4) {
      ctx.lineWidth = lw * 0.8;
      [[-0.75, -0.5, -0.95, -0.7], [0.75, -0.5, 0.95, -0.7], [-0.82, 0.05, -1.05, 0.05], [0.82, 0.05, 1.05, 0.05]].forEach(([a, b, c, d]) => {
        ctx.beginPath(); ctx.moveTo(a * s, b * s); ctx.lineTo(c * s, d * s); ctx.stroke();
      });
    }
    if (kind === 0) { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.18, s * 0.07, s * 0.11, -0.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // 心電圖：心臟怦怦跳的線
  function ecg(ctx, x1, x2, y, amp, color) {
    const mid = (x1 + x2) / 2;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const path = () => {
      ctx.beginPath(); ctx.moveTo(x1, y);
      [[-150, 0], [-120, 0], [-108, -0.35], [-96, 0], [-70, 0], [-58, 0.35], [-44, -1], [-28, 0.55], [-16, 0], [16, 0], [28, 0.55], [44, -1], [58, 0.35], [70, 0], [96, 0], [108, -0.35], [120, 0]]
        .forEach(([dx, k]) => ctx.lineTo(mid + dx * amp / 40 * 3, y + k * amp));
      ctx.lineTo(x2, y);
    };
    path(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke();
    path(); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
  }

  // 羊咩咩：一團捲捲的毛＋深色臉＋小短腿，毛有條紋／格子／點點
  function sheep(ctx, x, y, s, wool, pat, flip, R) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK;
    const lw = Math.max(3.5, s * 0.045);
    ctx.lineWidth = s * 0.075;
    [[-0.28, 0], [-0.12, 0.02], [0.12, 0.02], [0.28, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * s, 0.12 * s); ctx.lineTo(dx * s, (0.36 + dy) * s); ctx.stroke(); });
    const puffs = [];
    for (let i = 0; i < 12; i++) { const a = (Math.PI * 2 * i) / 12; puffs.push([Math.cos(a) * 0.36 * s, Math.sin(a) * 0.2 * s, 0.13 * s]); }
    puffs.push([0, 0, 0.26 * s]);
    const blob = () => { ctx.beginPath(); puffs.forEach(([px, py, r]) => { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 7); }); };
    blob(); ctx.lineWidth = lw * 2; ctx.stroke();
    blob(); ctx.fillStyle = wool; ctx.fill();
    ctx.save(); blob(); ctx.clip();
    ctx.strokeStyle = 'rgba(74,42,31,.28)'; ctx.fillStyle = 'rgba(74,42,31,.22)'; ctx.lineWidth = s * 0.035;
    if (pat === 0) for (let i = -6; i < 7; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.09, -0.4 * s); ctx.lineTo(i * s * 0.09 + 0.2 * s, 0.4 * s); ctx.stroke(); }
    if (pat === 1) { for (let i = -5; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.1, -0.4 * s); ctx.lineTo(i * s * 0.1, 0.4 * s); ctx.moveTo(-0.6 * s, i * s * 0.1); ctx.lineTo(0.6 * s, i * s * 0.1); ctx.stroke(); } }
    if (pat === 2) for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc((R() - 0.5) * 0.8 * s, (R() - 0.5) * 0.45 * s, s * 0.03, 0, 7); ctx.fill(); }
    if (pat === 3) for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc((R() - 0.5) * 0.7 * s, (R() - 0.5) * 0.4 * s, s * 0.06, 0, Math.PI); ctx.stroke(); }
    ctx.restore();
    ctx.lineWidth = lw;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(0.43 * s, -0.12 * s, 0.11 * s, 0.05 * s, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.42 * s, -0.02 * s, 0.13 * s, 0.16 * s, 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0.46 * s, -0.05 * s, s * 0.026, 0, 7); ctx.fill();
    ctx.fillStyle = '#F4A6C8'; ctx.beginPath(); ctx.arc(0.5 * s, 0.04 * s, s * 0.03, 0, 7); ctx.fill();
    ctx.fillStyle = wool; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(0.36 * s, -0.17 * s, 0.07 * s, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }


  function project(points, box) {
    const lat0 = points.reduce((a, p) => a + p[0], 0) / points.length, k = Math.cos(lat0 * Math.PI / 180);
    const xy = points.map(p => [p[1] * k, -p[0]]);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    xy.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const sc = Math.min(box.w / ((x1 - x0) || 1e-9), box.h / ((y1 - y0) || 1e-9));
    const ox = box.x + (box.w - (x1 - x0) * sc) / 2, oy = box.y + (box.h - (y1 - y0) * sc) / 2;
    const step = Math.max(1, Math.floor(xy.length / 1500));
    return xy.filter((_, i) => i % step === 0 || i === xy.length - 1).map(([x, y]) => [ox + (x - x0) * sc, oy + (y - y0) * sc]);
  }
  function drawRoute(ctx, pts, color) {
    const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    line(); ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.stroke();
    line(); ctx.strokeStyle = PAPER; ctx.lineWidth = 22; ctx.stroke();
    line(); ctx.strokeStyle = color; ctx.lineWidth = 11; ctx.stroke();
    const [sx, sy] = pts[0];
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, 7); ctx.fill();
    ctx.restore();
    const [ex, ey] = pts[pts.length - 1];
    heart(ctx, ex, ey - 6, 62, '#F4A6C8', 1, 0);
  }

  // 小圖示：距離旗子、時間時鐘、配速閃電、心率愛心
  function statIcon(ctx, k, x, y, s, th) {
    if (k === 'hr') { heart(ctx, x, y, s * 1.05, '#E8502E', 4, 0); return; }
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    if (k === 'dist') { ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.5); ctx.lineTo(-s * 0.3, -s * 0.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.48); ctx.lineTo(s * 0.45, -s * 0.28); ctx.lineTo(-s * 0.3, -s * 0.05); ctx.closePath(); ctx.fillStyle = th.route; ctx.fill(); ctx.stroke(); }
    if (k === 'time') { ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, 7); ctx.fillStyle = '#BFE6E8'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.lineTo(0, 0); ctx.lineTo(s * 0.18, s * 0.12); ctx.stroke(); }
    if (k === 'pace') { ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.5); ctx.lineTo(-s * 0.3, s * 0.06); ctx.lineTo(0, s * 0.06); ctx.lineTo(-s * 0.1, s * 0.5); ctx.lineTo(s * 0.32, -s * 0.08); ctx.lineTo(s * 0.02, -s * 0.08); ctx.closePath(); ctx.fillStyle = '#F6D86B'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  function txt(ctx, s, x, y, size, font, align, color, weight) {
    ctx.save(); ctx.font = `${weight || 800} ${size}px ${font}, ${CJK}`; ctx.textAlign = align || 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color || INK; ctx.fillText(s, x, y); ctx.restore();
  }
  function fitSize(ctx, list, font, weight, max, maxW) { // 所有數字共用同一個字級
    let size = max;
    list.forEach(s => { ctx.font = `${weight} ${size}px ${font}, ${CJK}`; const w = ctx.measureText(s).width; if (w > maxW) size = Math.floor(size * maxW / w); });
    return size;
  }

  function render(canvas, o) {
    const card = o.layout !== 'sticker';
    const W = 1080, H = card ? 1350 : 1080;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const th = THEMES[o.theme] || THEMES.berry, F = FONTS[o.font] || FONTS.round, show = o.show || {};
    const R = rand((o.seed || 1) * 97 + 11);
    const pad = 56, LABEL = 30, BIG = 88; // 統一字級

    const stats = [
      ['dist', '距離 km', o.km ? (+o.km).toFixed(2) : ''],
      ['time', '時間', o.time || ''],
      ['pace', '配速 /km', o.pace || ''],
      ['hr', '平均心率', o.hr ? String(o.hr) : ''],
    ].filter(([k, , v]) => show[k] && v);
    const hasRoute = show.route && o.points && o.points.length > 1;
    const header = (show.date && o.dateLabel) || (show.title && o.title);

    const headH = header ? 190 : 0;
    const cols = stats.length === 4 ? 2 : Math.max(1, stats.length), rows = stats.length === 4 ? 2 : (stats.length ? 1 : 0);
    const pillH = 200, gap = 22;
    const footH = 96;
    const statsH = rows ? rows * pillH + (rows - 1) * gap + 2 * 36 : 0;
    const botH = statsH + footH;
    const mid = { x: 0, y: headH, w: W, h: H - headH - botH };

    if (card) {
      ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H); dots(ctx, 0, mid.y, W, mid.h, th.dots);
      if (headH) { ctx.fillStyle = th.top; ctx.fillRect(0, 0, W, headH); }
      ctx.fillStyle = th.bottom; ctx.fillRect(0, H - botH, W, botH);
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      [headH, H - botH].forEach(y => { if (y > 0 && y < H) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } });
      ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
    }

    const avoid = [];
    if (header) {
      const hb = { x: pad, y: 40, w: W - pad * 2, h: headH - 70 };
      if (!card) { ctx.fillStyle = PAPER; rr(ctx, hb.x, hb.y, hb.w, hb.h, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
      const two = show.date && o.dateLabel && show.title && o.title;
      if (show.title && o.title) txt(ctx, o.title, hb.x + 40, hb.y + (two ? 62 : 82), 50, F.css, 'left', INK, 900);
      if (show.date && o.dateLabel) txt(ctx, o.dateLabel, hb.x + 40, hb.y + (two ? 104 : 82), two ? LABEL : 50, F.css, 'left', INK, 700);
      heart(ctx, hb.x + hb.w - 70, hb.y + hb.h / 2, 66, '#F4A6C8', 1, 0.15);
      heart(ctx, hb.x + hb.w - 150, hb.y + hb.h / 2 + 6, 40, th.route === INK ? '#E8502E' : th.route, 0, -0.2);
      avoid.push({ x: 0, y: 0, w: W, h: headH + 10 });
    }

    const statBoxes = [];
    if (stats.length) {
      const top = H - botH + 36, bw = (W - pad * 2 - gap * (cols - 1)) / cols;
      stats.forEach((s, i) => { const r = Math.floor(i / cols), c = i % cols; statBoxes.push({ x: pad + c * (bw + gap), y: top + r * (pillH + gap), w: bw, h: pillH, s }); });
      const size = fitSize(ctx, stats.map(s => s[2]), F.css, F.w, BIG, bw - 60);
      statBoxes.forEach(b => {
        ctx.fillStyle = PAPER; rr(ctx, b.x, b.y, b.w, b.h, 36); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        const [k, label, v] = b.s;
        statIcon(ctx, k, b.x + 50, b.y + 52, 46, th);
        txt(ctx, label, b.x + 86, b.y + 63, LABEL, CJK, 'left', INK, 700);
        txt(ctx, v, b.x + b.w / 2, b.y + b.h - 40, size, F.css, 'center', k === 'hr' ? '#E8502E' : INK, F.w);
      });
      avoid.push({ x: 0, y: H - botH - 10, w: W, h: botH });
    }

    const fy = H - footH / 2 - (card ? 6 : 0);
    if (card) {
      ecg(ctx, 60, W - 60, fy, 26, th.route === INK ? '#E8502E' : th.route);
      ctx.fillStyle = th.bottom; rr(ctx, W / 2 - 200, fy - 34, 400, 68, 34); ctx.fill();
    } else {
      ctx.fillStyle = PAPER; rr(ctx, W / 2 - 220, fy - 38, 440, 76, 38); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      avoid.push({ x: 0, y: H - footH, w: W, h: footH });
    }
    heart(ctx, W / 2 - 150, fy, 42, '#E8502E', 4, 0);
    txt(ctx, 'Run Run Baa', W / 2 + 30, fy + 13, 38, F.css, 'center', INK, 900);

    const mascot = MASCOTS[o.mascot] ? o.mascot : 'flock';
    const inner = { x: mid.x + 90, y: mid.y + 70, w: mid.w - 180, h: mid.h - 140 };
    let pts = [];
    if (hasRoute) { pts = project(o.points, inner); drawRoute(ctx, pts, th.route); }

    const big = !hasRoute;
    let pos = big
      ? [[W * 0.4, mid.y + mid.h * 0.56, Math.min(380, mid.h * 0.75), false], [W * 0.78, mid.y + mid.h * 0.32, 180, true], [W * 0.8, mid.y + mid.h * 0.8, 140, true]]
      : [];
    if (mascot === 'one' && big) pos = [[W / 2, mid.y + mid.h * 0.55, Math.min(460, mid.h * 0.8), false]];
    if (mascot === 'none') pos = [];
    if (!big && mascot !== 'none') { // 有路線：自動找不會壓到路線的空位
      const want = mascot === 'one' ? [200] : [200, 150, 120];
      const free = (b) => !avoid.some(a => hit(a, b)) && !pts.some(([px, py]) => px > b.x - 24 && px < b.x + b.w + 24 && py > b.y - 24 && py < b.y + b.h + 24)
        && !pos.some(([x, y, s]) => hit(b, { x: x - s * 0.55, y: y - s * 0.4, w: s * 1.1, h: s * 0.85 }));
      want.forEach(s0 => {
        for (let s = s0; s >= 90; s -= 20) {
          const cands = [];
          for (let gy = mid.y + mid.h - s * 0.5 - 20; gy > mid.y + s * 0.4 + 10; gy -= 24)
            for (let gx = mid.x + s * 0.6 + 20; gx < mid.x + mid.w - s * 0.6 - 20; gx += 24) cands.push([gx, gy]);
          const hitPos = cands.find(([x, y]) => free({ x: x - s * 0.55, y: y - s * 0.4, w: s * 1.1, h: s * 0.85 }));
          if (hitPos) { pos.push([hitPos[0], hitPos[1], s, hitPos[0] > W / 2]); break; }
        }
      });
    }
    pos.forEach(([x, y, s, f], i) => {
      sheep(ctx, x, y, s, th.wool[i % th.wool.length], (i + (o.seed || 1)) % 4, f, R);
      avoid.push({ x: x - s * 0.55, y: y - s * 0.4, w: s * 1.1, h: s * 0.85 });
    });

    // 愛心散落在空白處（避開路線、文字和角色）
    const near = (x, y, r) => pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < r * r);
    const colors = ['#F4A6C8', '#E8502E', '#FFFDF8', '#F6D86B', '#E9C6E0'];
    let placed = 0;
    for (let t = 0; t < 500 && placed < (big ? 9 : 11); t++) {
      const s = 34 + R() * 46, x = mid.x + 40 + R() * (mid.w - 80), y = mid.y + 40 + R() * (mid.h - 80);
      const box = { x: x - s * 0.7, y: y - s * 0.7, w: s * 1.4, h: s * 1.4 };
      if (avoid.some(b => hit(box, b)) || near(x, y, s + 26)) continue;
      const c = colors[placed % colors.length];
      heart(ctx, x, y, s, c === th.bg ? '#FFFDF8' : c, placed % 5, (R() - 0.5) * 0.6);
      avoid.push(box); placed++;
    }
  }

  async function toBlob(canvas) { return new Promise(res => canvas.toBlob(res, 'image/png')); }

  return { render, toBlob, FONTS, THEMES, PARTS, MASCOTS };
})();
