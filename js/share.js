// 分享成果圖：透明背景、無框、英文為主的可愛現代風；羊咩咩＋愛心＋心電圖，可自由選要放哪些元素
'use strict';

const Share = (() => {
  const INK = '#4A2A1F', PAPER = '#FFF7EC';
  const CJK = '"PingFang TC", "Noto Sans TC", -apple-system, sans-serif';

  // 數字字體（iPhone 內建，離線可用）；大小全部統一，只換字型
  const FONTS = {
    round: { name: 'Rounded', css: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif', w: 800 },
    sport: { name: 'Futura', css: 'Futura, "Avenir Next", "Century Gothic", sans-serif', w: 700 },
    serif: { name: 'Serif', css: 'ui-serif, "New York", Didot, "Songti TC", Georgia, serif', w: 700 },
    hand:  { name: 'Chalk', css: '"Chalkboard SE", Noteworthy, "Comic Sans MS", cursive', w: 700 },
  };

  // 配色：bg 中間底色、top 上方色塊、bottom 下方色塊、route 路線、wool 羊毛色
  const THEMES = { // 文字色、次要文字、路線、路線外圈、愛心、羊毛
    cocoa:  { name: '可可', ink: '#4A2A1F', soft: 'rgba(74,42,31,.62)', accent: '#E8502E', route: '#E8502E', halo: '#FFFFFF', hearts: ['#F4A6C8', '#E8502E', '#F6D86B'], wool: ['#FFFDF8', '#F4A6C8', '#F6D86B'] },
    berry:  { name: '莓果', ink: '#8E2F5B', soft: 'rgba(142,47,91,.62)', accent: '#E8502E', route: '#F07AA8', halo: '#FFFFFF', hearts: ['#F4A6C8', '#F07AA8', '#FFFDF8'], wool: ['#FFFDF8', '#F4A6C8', '#E9C6E0'] },
    mint:   { name: '薄荷', ink: '#1F6F67', soft: 'rgba(31,111,103,.62)', accent: '#E8502E', route: '#3FB8A0', halo: '#FFFFFF', hearts: ['#F4A6C8', '#3FB8A0', '#F6D86B'], wool: ['#FFFDF8', '#BFE6E8', '#F6D86B'] },
    white:  { name: '白字', ink: '#FFFFFF', soft: 'rgba(255,255,255,.8)', accent: '#FFB3CC', route: '#F4A6C8', halo: 'rgba(74,42,31,.85)', hearts: ['#F4A6C8', '#FF8FB1', '#FFFDF8'], wool: ['#FFFDF8', '#F4A6C8', '#F6D86B'] },
  };

  // 可以自由勾選的元素
  const PARTS = { route: '路線', dist: '距離', time: '時間', pace: '配速', hr: '心率', date: '日期', title: '課表類型' };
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

  // ===== 各種風格的愛心（全部手寫程式畫，不用圖片）=====
  const HEARTS = { button: '扣子', jelly: '果凍塑膠', paper: '剪紙', crayon: '蠟筆', lace: '蕾絲', cat: '貓咪', doodle: '手繪' };
  const SIZES = { s: '小', m: '中', l: '大' };
  function hp(ctx, x, y, s, k) { // 參數式愛心，寬約 s
    const u = s / 34 * (k || 1);
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const t = (Math.PI * 2 * i) / 72;
      const px = 16 * Math.sin(t) ** 3, py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      i ? ctx.lineTo(x + px * u, y + (py + 2) * u) : ctx.moveTo(x + px * u, y + (py + 2) * u);
    }
    ctx.closePath();
  }
  function hpPts(x, y, s, n) {
    const u = s / 34, out = [];
    for (let i = 0; i < n; i++) { const t = (Math.PI * 2 * i) / n; out.push([x + 16 * Math.sin(t) ** 3 * u, y + (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) + 2) * u]); }
    return out;
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  function sparkle(ctx, x, y, r, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore(); }

  function fancyHeart(ctx, x, y, s, style, color, rot, R, withText) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const c = color || '#F4A6C8';
    if (style === 'button') {
      hp(ctx, 0, s * 0.03, s); ctx.fillStyle = shade(c, 0.78); ctx.fill();
      hp(ctx, 0, 0, s); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = s * 0.025; ctx.strokeStyle = shade(c, 0.75); ctx.stroke();
      hp(ctx, 0, s * 0.02, s * 0.74); ctx.lineWidth = s * 0.045; ctx.strokeStyle = shade(c, 0.86); ctx.stroke();
      hp(ctx, 0, s * 0.02, s * 0.7); ctx.fillStyle = shade(c, 0.95); ctx.fill();
      ctx.fillStyle = shade(c, 0.62);
      const hk = withText ? 0.45 : 1, hy = withText ? s * 0.27 : 0;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a * s * 0.085 * hk, hy + b * s * 0.085 * hk, s * 0.042 * hk, 0, 7); ctx.fill(); });
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-s * 0.24, -s * 0.2, s * 0.09, s * 0.05, -0.7, 0, 7); ctx.fill();
    } else if (style === 'jelly') {
      const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      g.addColorStop(0, '#FFD3E6'); g.addColorStop(0.45, c); g.addColorStop(1, '#B79CF0');
      hp(ctx, 0, 0, s); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(2, s * 0.02); ctx.strokeStyle = 'rgba(74,42,31,.55)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = s * 0.05;
      ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.12, s * 0.14, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(-s * 0.31, -s * 0.05, s * 0.025, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(s * 0.12, s * 0.15, s * 0.12, s * 0.06, -0.6, 0, 7); ctx.fill();
      sparkle(ctx, s * 0.34, -s * 0.34, s * 0.09, '#FFFFFF');
    } else if (style === 'paper') {
      hp(ctx, s * 0.035, s * 0.045, s); ctx.fillStyle = 'rgba(74,42,31,.22)'; ctx.fill();
      hp(ctx, 0, 0, s); ctx.fillStyle = '#FFFDF8'; ctx.fill();
      hp(ctx, 0, s * 0.01, s * 0.82); ctx.fillStyle = c; ctx.fill();
      ctx.save(); hp(ctx, 0, s * 0.01, s * 0.82); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = Math.max(1, s * 0.008);
      for (let i = -10; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.06, -s); ctx.lineTo(i * s * 0.06 + s * 0.3, s); ctx.stroke(); }
      ctx.restore();
    } else if (style === 'crayon') {
      const rays = ['#F6D86B', '#9ED6A8', '#BFE6E8', '#F4A6C8'];
      ctx.lineWidth = Math.max(2, s * 0.03);
      for (let i = 0; i < 18; i++) { const a = (Math.PI * 2 * i) / 18; ctx.strokeStyle = rays[i % 4]; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.58); ctx.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.76); ctx.stroke(); }
      hp(ctx, 0, 0, s); ctx.fillStyle = c; ctx.fill();
      ctx.save(); hp(ctx, 0, 0, s); ctx.clip(); ctx.strokeStyle = shade(c, 0.8); ctx.lineWidth = Math.max(1.5, s * 0.018);
      ctx.beginPath(); for (let i = -14; i < 14; i++) { ctx.moveTo(i * s * 0.05, -s * 0.6); ctx.lineTo(i * s * 0.05 + s * 0.25, s * 0.6); } ctx.stroke(); ctx.restore();
      ctx.strokeStyle = shade(c, 0.6); ctx.lineWidth = Math.max(2, s * 0.022);
      hp(ctx, 0, 0, s); ctx.stroke(); hp(ctx, s * 0.01, -s * 0.008, s * 1.01); ctx.stroke();
    } else if (style === 'lace') {
      const pts = hpPts(0, 0, s, 34);
      ctx.fillStyle = '#FFF7EC'; ctx.strokeStyle = c; ctx.lineWidth = Math.max(2, s * 0.02);
      pts.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, s * 0.045, 0, 7); ctx.fill(); ctx.stroke(); });
      hp(ctx, 0, 0, s); ctx.fill();
      hp(ctx, 0, 0, s * 0.86); ctx.lineWidth = Math.max(1.5, s * 0.014); ctx.setLineDash([s * 0.03, s * 0.03]); ctx.stroke(); ctx.setLineDash([]);
      hp(ctx, 0, s * 0.02, s * 0.5); ctx.fillStyle = c; ctx.fill();
    } else if (style === 'cat') {
      hp(ctx, 0, 0, s); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = Math.max(2.5, s * 0.03); ctx.strokeStyle = INK; ctx.stroke();
      const f = s * 0.2; ctx.fillStyle = '#FFFDF8'; ctx.lineWidth = Math.max(2, s * 0.02);
      ctx.beginPath(); ctx.moveTo(-f, -f * 0.2); ctx.lineTo(-f * 0.85, -f * 1.05); ctx.lineTo(-f * 0.35, -f * 0.6); ctx.lineTo(f * 0.35, -f * 0.6); ctx.lineTo(f * 0.85, -f * 1.05); ctx.lineTo(f, -f * 0.2);
      ctx.quadraticCurveTo(f * 1.05, f * 0.8, 0, f * 0.85); ctx.quadraticCurveTo(-f * 1.05, f * 0.8, -f, -f * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-f * 0.42, f * 0.05, f * 0.1, 0, 7); ctx.arc(f * 0.42, f * 0.05, f * 0.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#F4A6C8'; ctx.beginPath(); ctx.ellipse(-f * 0.6, f * 0.38, f * 0.15, f * 0.09, 0, 0, 7); ctx.ellipse(f * 0.6, f * 0.38, f * 0.15, f * 0.09, 0, 0, 7); ctx.fill();
    } else {
      ctx.restore(); heart(ctx, x, y, s, c, 1, rot); return;
    }
    ctx.restore();
  }

  const EN_TITLE = { long: 'LONG RUN', recovery: 'RECOVERY RUN', interval: 'INTERVALS', easy: 'EASY RUN', tempo: 'TEMPO RUN', hike: 'HIKE DAY', mid: 'MEDIUM LONG RUN', race: 'MARATHON', rest: 'REST DAY', peak: 'PEAK RUN' };
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  function enDate(iso) { const [y, m, d] = iso.split(/[-.]/).map(Number); const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return `${DOW[w]} · ${MON[m - 1]} ${String(d).padStart(2, '0')} ${y}`; }

  function spaced(ctx, s, x, y, size, font, weight, color, align, track) { // 字距拉開的小標
    ctx.save(); ctx.font = `${weight} ${size}px ${font}, ${CJK}`; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) { ctx.letterSpacing = `${track}px`; ctx.textAlign = align; ctx.fillText(s, x + (align === 'center' ? track / 2 : 0), y); }
    else { ctx.textAlign = align; ctx.fillText(s.split('').join(' '), x, y); }
    ctx.restore();
  }

  function render(canvas, o) {
    const W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const th = THEMES[o.theme] || THEMES.cocoa, F = FONTS[o.font] || FONTS.round, show = o.show || {};
    const R = rand((o.seed || 1) * 97 + 11);
    const pad = 80, LABEL = 26, BIG = 100;
    const hs = HEARTS[o.heart] ? o.heart : 'button';
    const HC = { button: '#F4A6C8', jelly: '#F07AA8', paper: '#E8502E', crayon: '#E8502E', lace: '#E8502E', cat: '#E8502E', doodle: '#F4A6C8' }[hs];
    const fh = (x, y, sz, col, rot, wt) => fancyHeart(ctx, x, y, sz, hs, col || HC, rot, R, wt);

    const stats = [
      ['dist', 'DISTANCE', o.km ? (+o.km).toFixed(2) : '', 'km'],
      ['time', 'TIME', o.time || '', ''],
      ['pace', 'PACE', o.pace || '', '/km'],
      ['hr', 'AVG HR', o.hr ? String(o.hr) : '', 'bpm'],
    ].filter(([k, , v]) => show[k] && v);
    const hasRoute = show.route && o.points && o.points.length > 1;
    const title = show.title ? (EN_TITLE[o.tType] || 'RUN') : '';
    const date = show.date && o.dateLabel ? enDate(o.dateLabel) : '';
    const avoid = [];

    // 上：課表名稱＋日期（英文）
    let headB = 40;
    if (title || date) {
      let y = 130;
      if (title) {
        const ts = fitSize(ctx, [title], F.css, F.w, 76, W - pad * 2 - 140);
        txt(ctx, title, pad, y, ts, F.css, 'left', th.ink, F.w);
        ctx.font = `${F.w} ${ts}px ${F.css}`; const tw = ctx.measureText(title).width;
        fh(pad + tw + 50, y - ts * 0.36, 58, null, 0.12);
        y += 52;
      }
      if (date) { spaced(ctx, date, pad + 2, title ? y : y, LABEL, F.css, 700, th.soft, 'left', 4); y += 10; }
      headB = y + 30; avoid.push({ x: 0, y: 0, w: W, h: headB });
    }

    // 下：品牌＋心電圖
    const brandY = H - 70;
    const ecgY = brandY - 70;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = th.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(pad, ecgY);
    const c = W / 2;
    [[-190, 0], [-170, -14], [-156, 0], [-120, 0], [-106, 18], [-92, -46], [-76, 24], [-62, 0]].forEach(([dx, dy]) => ctx.lineTo(c + dx, ecgY + dy));
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c + 62, ecgY);
    [[76, 24], [92, -46], [106, 18], [120, 0], [156, 0], [170, -14], [190, 0]].forEach(([dx, dy]) => ctx.lineTo(c + dx, ecgY + dy));
    ctx.lineTo(W - pad, ecgY); ctx.stroke(); ctx.restore();
    fh(c, ecgY - 2, 80, null, 0);
    spaced(ctx, 'RUN RUN BAA', c, brandY, LABEL, F.css, 800, th.soft, 'center', 8);
    avoid.push({ x: 0, y: ecgY - 60, w: W, h: H - ecgY + 60 });

    // 數據：大數字＋小標，不加框；心率變成超大愛心
    let statsTop = ecgY - 60;
    const hrOn = stats.some(x => x[0] === 'hr'), others = stats.filter(x => x[0] !== 'hr');
    const statBlock = (list, x0, top, cw, cols, rowH, size) => list.forEach(([k, label, v, unit], i) => {
      const r = Math.floor(i / cols), x = x0 + (i % cols) * cw, y = top + r * rowH;
      spaced(ctx, label, x, y + 44, LABEL, F.css, 800, th.soft, 'left', 5);
      txt(ctx, v, x - 4, y + 44 + size * 0.95, size, F.css, 'left', th.ink, F.w);
      if (unit) { ctx.font = `${F.w} ${size}px ${F.css}`; const vw = ctx.measureText(v).width; txt(ctx, unit, x + vw + 6, y + 44 + size * 0.95, LABEL + 4, F.css, 'left', th.soft, 700); }
    });
    if (hrOn) {
      const hSize = others.length ? 380 : 440, rowH = 140;
      const regionH = Math.max(hSize * 0.98, others.length * rowH + 10);
      statsTop = ecgY - 70 - regionH;
      const cx = others.length ? W - pad - hSize / 2 + 10 : W / 2, cy = statsTop + regionH / 2 + 10;
      fh(cx, cy, hSize, null, others.length ? 0.06 : 0, true);
      const numC = { button: '#8E2F5B', lace: '#E8502E', doodle: INK }[hs] || '#FFFFFF';
      const ny = hs === 'cat' ? cy + hSize * 0.3 : cy + hSize * (hs === 'button' ? 0.02 : 0.05);
      const ns = hs === 'cat' ? hSize * 0.16 : hSize * 0.27;
      if (hs === 'jelly' || hs === 'paper' || hs === 'crayon' || hs === 'cat') { ctx.save(); ctx.lineJoin = 'round'; ctx.font = `${F.w} ${ns}px ${F.css}`; ctx.textAlign = 'center'; ctx.lineWidth = ns * 0.12; ctx.strokeStyle = 'rgba(74,42,31,.35)'; ctx.strokeText(o.hr, cx, ny); ctx.restore(); }
      txt(ctx, String(o.hr), cx, ny, ns, F.css, 'center', numC, F.w);
      if (hs !== 'cat' && hs !== 'button') spaced(ctx, 'BPM', cx, ny + hSize * 0.1, Math.round(hSize * 0.06), F.css, 800, numC, 'center', 4);
      if (others.length) {
        const cw = W - pad * 2 - hSize - 10;
        const size = fitSize(ctx, others.map(x => x[2]), F.css, F.w, 92, cw - 30);
        const top = statsTop + (regionH - others.length * rowH) / 2;
        statBlock(others, pad, top, cw, 1, rowH, size);
      }
      avoid.push({ x: 0, y: statsTop - 20, w: W, h: ecgY - statsTop + 20 });
    } else if (stats.length) {
      const cols = stats.length, rowH = 176, cw = (W - pad * 2) / cols;
      statsTop = ecgY - 60 - rowH;
      statBlock(stats, pad, statsTop, cw, cols, rowH, fitSize(ctx, stats.map(x => x[2]), F.css, F.w, BIG, cw - 40));
      avoid.push({ x: 0, y: statsTop - 10, w: W, h: ecgY - statsTop });
    }

    // 中：路線
    const mid = { x: pad, y: headB + 20, w: W - pad * 2, h: statsTop - headB - 50 };
    let pts = [];
    if (hasRoute) {
      const flockRoom = o.mascot === 'none' || mid.h < 620 ? 0 : (o.mascot === 'one' ? 150 : 170);
      pts = project(o.points, { x: mid.x + 40, y: mid.y + 20, w: mid.w - 80, h: mid.h - 40 - flockRoom });
      const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      line(); ctx.strokeStyle = th.halo; ctx.lineWidth = 30; ctx.stroke();
      line(); ctx.strokeStyle = th.route; ctx.lineWidth = 14; ctx.stroke();
      const [sx, sy] = pts[0];
      ctx.fillStyle = th.halo; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, 7); ctx.fill();
      ctx.fillStyle = th.ink; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, 7); ctx.fill();
      ctx.restore();
      const [ex, ey] = pts[pts.length - 1];
      fh(ex, ey - 4, 70, null, 0);
    }

    // 小羊：有路線就找空位，沒路線就站中間
    const mascot = MASCOTS[o.mascot] ? o.mascot : 'flock';
    const pos = [];
    if (mascot !== 'none') {
      if (!hasRoute) {
        const s = Math.min(mascot === 'one' ? 440 : 340, mid.h * 0.8);
        pos.push([W / 2 - (mascot === 'one' ? 0 : 90), mid.y + mid.h * 0.55, s, false]);
        if (mascot === 'flock') { pos.push([W / 2 + s * 0.62, mid.y + mid.h * 0.34, s * 0.5, true]); pos.push([W / 2 + s * 0.7, mid.y + mid.h * 0.82, s * 0.4, true]); }
      } else {
        const want = mascot === 'one' ? [170] : [150, 120, 100];
        const free = (b) => !avoid.some(a => hit(a, b)) && !pts.some(([px, py]) => px > b.x - 24 && px < b.x + b.w + 24 && py > b.y - 24 && py < b.y + b.h + 24)
          && !pos.some(([x, y, s]) => hit(b, { x: x - s * 0.55, y: y - s * 0.4, w: s * 1.1, h: s * 0.85 }));
        want.forEach(s0 => {
          for (let s = s0; s >= 80; s -= 20) {
            let found = null;
            for (let gy = mid.y + mid.h - s * 0.5; gy > mid.y + s * 0.4 && !found; gy -= 24)
              for (let gx = s * 0.6 + 20; gx < W - s * 0.6 - 20 && !found; gx += 24) if (free({ x: gx - s * 0.55, y: gy - s * 0.4, w: s * 1.1, h: s * 0.85 })) found = [gx, gy];
            if (found) { pos.push([found[0], found[1], s, found[0] > W / 2]); break; }
          }
        });
      }
    }
    pos.forEach(([x, y, s, f], i) => {
      sheep(ctx, x, y, s, th.wool[i % th.wool.length], (i + (o.seed || 1)) % 4, f, R);
      avoid.push({ x: x - s * 0.55, y: y - s * 0.4, w: s * 1.1, h: s * 0.85 });
    });

    // 小愛心點綴（少量、不擋字）
    const near = (x, y, r) => pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < r * r);
    const base = { s: 26, m: 44, l: 72 }[o.heartSize] || 44, count = { s: 10, m: 7, l: 4 }[o.heartSize] || 7;
    let placed = 0;
    for (let t = 0; t < 600 && placed < count; t++) {
      const s = base * (0.75 + R() * 0.6), x = 40 + R() * (W - 80), y = mid.y + R() * mid.h;
      const box = { x: x - s * 0.8, y: y - s * 0.8, w: s * 1.6, h: s * 1.6 };
      if (avoid.some(b => hit(box, b)) || near(x, y, s + 30)) continue;
      fh(x, y, s, placed % 3 === 2 ? th.hearts[placed % th.hearts.length] : null, (R() - 0.5) * 0.5);
      avoid.push(box); placed++;
    }
  }

  async function toBlob(canvas) { return new Promise(res => canvas.toBlob(res, 'image/png')); }

  const drawHeart = (ctx, x, y, s, style) => fancyHeart(ctx, x, y, s, style, { button: '#F4A6C8', jelly: '#F07AA8', doodle: '#F4A6C8' }[style] || '#E8502E', 0, rand(3));
  return { render, toBlob, drawHeart, FONTS, THEMES, PARTS, MASCOTS, HEARTS, SIZES };
})();
