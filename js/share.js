// 分享成果圖：透明背景、無框、英文為主的可愛現代風；羊咩咩＋愛心＋心電圖，可自由選要放哪些元素
'use strict';

const Share = (() => {
  const INK0 = '#4A2A1F', PAPER = '#FFF7EC';
  let INK = INK0; // 隨配色改變的線條色
  let SPORT = 'run', ACC = '#E8502E'; // 小羊配件：依運動
  const CJK = '"PingFang TC", "Noto Sans TC", -apple-system, sans-serif';

  // 數字字體（iPhone 內建，離線可用）；大小全部統一，只換字型
  const FONTS = {
    round: { name: 'Rounded', css: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif', w: 800 },
    sport: { name: 'Futura', css: 'Futura, "Avenir Next", "Century Gothic", sans-serif', w: 700 },
    serif: { name: 'Serif', css: 'ui-serif, "New York", Didot, "Songti TC", Georgia, serif', w: 700 },
    hand:  { name: 'Chalk', css: '"Chalkboard SE", Noteworthy, "Comic Sans MS", cursive', w: 700 },
  };

  // 配色：bg 中間底色、top 上方色塊、bottom 下方色塊、route 路線、wool 羊毛色
  const THEMES = { // 參考 Pantone 年度代表色；一個配色同時改：文字、路線、愛心、羊毛、線條
    bw: { bg: '#FFFFFF', name: '黑白', yr: '', grp: 'style', ink: '#111111', soft: '#111111A0', route: '#111111', halo: '#FFFFFF', heart: '#111111', hearts: ['#111111', '#FFFFFF', '#9A9A9A'], wool: ['#FFFFFF', '#EDEDED', '#D0D0D0'], line: '#111111' },
    blackpink: { bg: '#FFE6F0', name: '黑粉', yr: '', grp: 'style', ink: '#111111', soft: '#111111A0', route: '#111111', halo: '#FFFFFF', heart: '#FF4F9A', hearts: ['#FF4F9A', '#111111', '#FFC2DB'], wool: ['#FFD6E7', '#FFFFFF', '#FF9CC4'], line: '#111111' },
    whitepink: { bg: '#1A1A1A', name: '白粉', yr: '', grp: 'style', ink: '#FFFFFF', soft: 'rgba(255,255,255,.85)', route: '#FFFFFF', halo: 'rgba(0,0,0,.30)', heart: '#FF4F9A', hearts: ['#FFFFFF', '#FF4F9A', '#FFC2DB'], wool: ['#FFFFFF', '#FFD6E7', '#FFE9F2'], line: '#111111' },
    white: { bg: '#1E1E1E', name: '純白', yr: '', grp: 'style', ink: '#FFFFFF', soft: 'rgba(255,255,255,.85)', route: '#FFFFFF', halo: 'rgba(0,0,0,.30)', heart: '#FFFFFF', hearts: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], wool: ['#FFFFFF', '#F2F2F2', '#E4E4E4'], line: '#111111' },
    blackgold: { bg: '#FBF6E9', name: '黑金', yr: '', grp: 'style', ink: '#111111', soft: '#111111A0', route: '#111111', halo: '#FFFFFF', heart: '#C9A227', hearts: ['#C9A227', '#111111', '#E8D9A0'], wool: ['#F5EBD0', '#FFFFFF', '#E8D9A0'], line: '#111111' },
    hotpink: { bg: '#FFE8F3', name: '桃紅', yr: '', grp: 'style', ink: '#C2185B', soft: '#C2185BA0', route: '#E6007E', halo: '#FFFFFF', heart: '#E6007E', hearts: ['#E6007E', '#FF8CC6', '#FFFFFF'], wool: ['#FFD1E8', '#FFFFFF', '#FF8CC6'], line: '#C2185B' },
    orange: { bg: '#FFF1E6', name: '精品橘', yr: '', grp: 'style', ink: '#3B2314', soft: '#3B2314A0', route: '#F37021', halo: '#FFFFFF', heart: '#F37021', hearts: ['#F37021', '#3B2314', '#FFD1B0'], wool: ['#FFE2CC', '#FFFFFF', '#F7B58A'], line: '#3B2314' },
    green: { bg: '#E8F6EF', name: '鸚鵡綠', yr: '', grp: 'style', ink: '#0F2A1C', soft: '#0F2A1CA0', route: '#00A86B', halo: '#FFFFFF', heart: '#00A86B', hearts: ['#00A86B', '#0F2A1C', '#BFEBD8'], wool: ['#D9F5E8', '#FFFFFF', '#8FDAB8'], line: '#0F2A1C' },
    trench: { bg: '#F4ECDF', name: '風衣卡其', yr: '', grp: 'style', ink: '#2A2018', soft: '#2A2018A0', route: '#B08D5B', halo: '#FFFFFF', heart: '#B08D5B', hearts: ['#B08D5B', '#2A2018', '#EADBC0'], wool: ['#EADBC0', '#FFFFFF', '#D4BD94'], line: '#2A2018' },
    navyred: { bg: '#F2F5FA', name: '海軍紅', yr: '', grp: 'style', ink: '#12233F', soft: '#12233FA0', route: '#12233F', halo: '#FFFFFF', heart: '#12233F', hearts: ['#12233F', '#D7263D', '#FFFFFF'], wool: ['#FFFFFF', '#DDE4F0', '#F5C6CC'], line: '#12233F' },
    cocoa: { bg: '#FFF7EC', name: '小咩原色', yr: '', grp: 'style', ink: '#4A2A1F', soft: '#4A2A1FA0', route: '#4A2A1F', halo: '#FFFFFF', heart: '#F4A6C8', hearts: ['#F4A6C8', '#F6D86B', '#FFFFFF'], wool: ['#FFFDF8', '#F4A6C8', '#F6D86B'], line: '#4A2A1F' },
    aqua: { bg: '#E4F5F3', name: '水漾藍綠', yr: '2027', grp: 'pantone', ink: '#12403D', soft: '#12403DA0', route: '#3FB5AE', halo: '#FFFFFF', heart: '#3FB5AE', hearts: ['#3FB5AE', '#A8E3DE', '#FFFFFF'], wool: ['#DDF4F1', '#FFFDF8', '#A8E3DE'], line: '#12403D' },
    cloud: { bg: '#F0EEE9', name: '雲白', yr: '2026', grp: 'pantone', ink: '#3A3A3A', soft: '#3A3A3AA0', route: '#3A3A3A', halo: '#FFFFFF', heart: '#FFFFFF', hearts: ['#FFFFFF', '#3A3A3A', '#E4E0D8'], wool: ['#F0EEE9', '#FFFDF8', '#E4E0D8'], line: '#3A3A3A' },
    mocha: { bg: '#F3E8E0', name: '摩卡慕斯', yr: '2025', grp: 'pantone', ink: '#4A2E24', soft: '#4A2E24A0', route: '#A47864', halo: '#FFFFFF', heart: '#A47864', hearts: ['#A47864', '#E8C8B8', '#FFFFFF'], wool: ['#EAD9CD', '#FFFDF8', '#C9A68F'], line: '#4A2E24' },
    peach: { bg: '#FFF0E6', name: '蜜桃', yr: '2024', grp: 'pantone', ink: '#6B3A2A', soft: '#6B3A2AA0', route: '#FF9E6E', halo: '#FFFFFF', heart: '#FFBE98', hearts: ['#FFBE98', '#FFFFFF', '#FFE3D3'], wool: ['#FFE3D3', '#FFFDF8', '#FFBE98'], line: '#6B3A2A' },
    magenta: { bg: '#FBE8ED', name: '洋紅', yr: '2023', grp: 'pantone', ink: '#5A0F24', soft: '#5A0F24A0', route: '#BB2649', halo: '#FFFFFF', heart: '#BB2649', hearts: ['#E89AAE', '#BB2649', '#F6D0DA'], wool: ['#F6D0DA', '#FFFDF8', '#E89AAE'], line: '#5A0F24' },
    peri: { bg: '#ECECF8', name: '長春花', yr: '2022', grp: 'pantone', ink: '#2B2B5E', soft: '#2B2B5EA0', route: '#6667AB', halo: '#FFFFFF', heart: '#6667AB', hearts: ['#6667AB', '#B5B6E0', '#FFFFFF'], wool: ['#DCDCF2', '#FFFDF8', '#B5B6E0'], line: '#2B2B5E' },
    lumi: { bg: '#F1F1EF', name: '亮黃灰', yr: '2021', grp: 'pantone', ink: '#3C3D3F', soft: '#3C3D3FA0', route: '#939597', halo: '#FFFFFF', heart: '#F5DF4D', hearts: ['#F5DF4D', '#939597', '#FFF6BF'], wool: ['#FFF6BF', '#FFFDF8', '#D9D9DA'], line: '#3C3D3F' },
    classic: { bg: '#E6EEF6', name: '經典藍', yr: '2020', grp: 'pantone', ink: '#0F4C81', soft: '#0F4C81A0', route: '#0F4C81', halo: '#FFFFFF', heart: '#0F4C81', hearts: ['#0F4C81', '#A9C3DD', '#FFFFFF'], wool: ['#D4E2F0', '#FFFDF8', '#A9C3DD'], line: '#0F4C81' },
    coral: { bg: '#FFECE9', name: '珊瑚', yr: '2019', grp: 'pantone', ink: '#5C2320', soft: '#5C2320A0', route: '#FF6F61', halo: '#FFFFFF', heart: '#FF6F61', hearts: ['#FFB3AA', '#FF6F61', '#FFD9D4'], wool: ['#FFD9D4', '#FFFDF8', '#FFB3AA'], line: '#5C2320' },
    quartz: { bg: '#F4EEF3', name: '粉晶靜藍', yr: '2016', grp: 'pantone', ink: '#3D4A6B', soft: '#3D4A6BA0', route: '#92A8D1', halo: '#FFFFFF', heart: '#92A8D1', hearts: ['#92A8D1', '#F7CAC9', '#FFFFFF'], wool: ['#F7CAC9', '#FFFDF8', '#C9D6EE'], line: '#3D4A6B' },
  };

  // 可以自由勾選的元素
  const PARTS = { route: '路線', dist: '距離', time: '時間', pace: '配速', hr: '心率', date: '日期', title: '課表類型' };
  const MASCOTS = { flock: '要', none: '不要' };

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
  // 小羊運動配件：跑步頭帶、爬山漁夫帽、游泳泳帽、攀岩頭盔、騎車安全帽、重訓汗帶
  function gear(ctx, cx, topY, w, lw, flip) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.fillStyle = ACC;
    const band = () => { ctx.beginPath(); ctx.ellipse(cx, topY + w * 0.2, w * 0.52, w * 0.13, 0, 0, 7); ctx.fill(); ctx.stroke(); };
    const dome = (hh) => { ctx.beginPath(); ctx.ellipse(cx, topY + w * 0.14, w * 0.5, w * hh, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (SPORT === 'yoga') { // 頭頂小丸子
      band(); ctx.beginPath(); ctx.arc(cx, topY - w * 0.12, w * 0.17, 0, 7); ctx.fill(); ctx.stroke();
    } else if (SPORT === 'dance') { // 大蝴蝶結
      const bx = cx + (flip ? -1 : 1) * w * 0.34, by = topY + w * 0.02;
      ctx.translate(bx, by); ctx.rotate((flip ? -1 : 1) * 0.5); ctx.fillStyle = '#F4A6C8';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * w * 0.3, -w * 0.24, sd * w * 0.3, 0); ctx.quadraticCurveTo(sd * w * 0.3, w * 0.24, 0, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = ACC; ctx.beginPath(); ctx.arc(0, 0, w * 0.075, 0, 7); ctx.fill(); ctx.stroke();
    } else if (SPORT === 'walk' || SPORT === 'ball') { // 遮陽帽：帽頂＋前帽簷
      dome(0.34); ctx.beginPath(); ctx.ellipse(cx + (flip ? -1 : 1) * w * 0.38, topY + w * 0.15, w * 0.34, w * 0.08, 0, 0, 7); ctx.fill(); ctx.stroke();
      if (SPORT === 'ball') { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx, topY - w * 0.1, w * 0.07, 0, 7); ctx.fill(); ctx.stroke(); }
    } else if (SPORT === 'run' || SPORT === 'gym' || SPORT === 'trail') {
      band(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx - w * 0.5, topY + w * 0.2, w * 0.07, 0, 7); ctx.fill(); ctx.stroke();
    } else if (SPORT === 'hike' || SPORT === 'paddle') {
      dome(0.36); ctx.beginPath(); ctx.ellipse(cx, topY + w * 0.15, w * 0.72, w * 0.1, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - w * 0.45, topY + w * 0.02); ctx.lineTo(cx + w * 0.45, topY + w * 0.02); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = lw * 1.4; ctx.stroke();
    } else if (SPORT === 'swim') {
      dome(0.42); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.18, topY - w * 0.08, w * 0.1, w * 0.05, -0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#BFE6E8'; ctx.beginPath(); ctx.arc(cx + w * 0.12, topY + w * 0.34, w * 0.13, 0, 7); ctx.fill(); ctx.stroke();
    } else if (SPORT === 'climb' || SPORT === 'bike') {
      dome(0.4); ctx.beginPath(); ctx.moveTo(cx - w * 0.58, topY + w * 0.15); ctx.lineTo(cx + w * 0.58, topY + w * 0.15); ctx.lineWidth = lw * 1.6; ctx.stroke();
      ctx.lineWidth = lw * 0.8; ctx.strokeStyle = 'rgba(255,255,255,.85)';
      if (SPORT === 'bike') { for (const dx of [-0.18, 0, 0.18]) { ctx.beginPath(); ctx.moveTo(cx + dx * w, topY - w * 0.18); ctx.lineTo(cx + dx * w * 1.4, topY + w * 0.08); ctx.stroke(); } }
      else { ctx.fillStyle = '#FFF6BF'; ctx.beginPath(); ctx.arc(cx + w * 0.3, topY + w * 0.02, w * 0.07, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  // 皇冠
  function crown(ctx, x, y, w, col) { // (x,y) = 底部中心
    const h = w * 0.62, b = y, t = y - h;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, w * 0.07);
    ctx.fillStyle = col || '#F6C744';
    ctx.beginPath(); ctx.moveTo(x - w / 2, b); ctx.lineTo(x - w / 2, t + h * 0.25); ctx.lineTo(x - w * 0.25, t + h * 0.55); ctx.lineTo(x, t);
    ctx.lineTo(x + w * 0.25, t + h * 0.55); ctx.lineTo(x + w / 2, t + h * 0.25); ctx.lineTo(x + w / 2, b); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = col || '#F6C744';
    [[-0.5, 0.25], [0, 0], [0.5, 0.25]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx * w, t + dy * h - w * 0.06, w * 0.075, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = '#F4A6C8'; ctx.beginPath(); ctx.arc(x, b - h * 0.32, w * 0.08, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#BFE6E8'; [-0.28, 0.28].forEach(dx => { ctx.beginPath(); ctx.arc(x + dx * w, b - h * 0.28, w * 0.055, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  }
  // 路線：線條／毛線／攀岩繩，progress 0–1 可做動畫
  function samples(pts, step) {
    const out = []; let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0); if (!d) continue;
      const tx = (x1 - x0) / d, ty = (y1 - y0) / d;
      while (acc <= d) { out.push([x0 + tx * acc, y0 + ty * acc, tx, ty]); acc += step; }
      acc -= d;
    }
    return out;
  }
  function routeDraw(ctx, pts, style, th, lw) {
    const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const thick = style === 'line' ? lw : lw * 1.45;
    line(); ctx.strokeStyle = th.halo; ctx.lineWidth = thick + lw * 1.1; ctx.stroke();
    line(); ctx.strokeStyle = th.route; ctx.lineWidth = thick; ctx.stroke();
    const isHex = /^#[0-9a-f]{6}$/i.test(th.route);
    if (style === 'yarn') { // 毛線：斜向扭轉紋＋細亮線
      const dark = isHex ? shade(th.route, th.route === '#FFFFFF' ? 0.8 : 0.7) : 'rgba(0,0,0,.25)', lite = 'rgba(255,255,255,.45)';
      const sm = samples(pts, thick * 0.62);
      ctx.lineWidth = thick * 0.2; ctx.strokeStyle = dark;
      sm.forEach(([x, y, tx, ty]) => { const nx = -ty, ny = tx, a = thick * 0.42; ctx.beginPath(); ctx.moveTo(x + nx * a + tx * a * 0.7, y + ny * a + ty * a * 0.7); ctx.lineTo(x - nx * a - tx * a * 0.7, y - ny * a - ty * a * 0.7); ctx.stroke(); });
      ctx.lineWidth = thick * 0.1; ctx.strokeStyle = lite;
      sm.forEach(([x, y, tx, ty], i) => { if (i % 2) return; const nx = -ty, ny = tx, a = thick * 0.25; ctx.beginPath(); ctx.moveTo(x + nx * a, y + ny * a); ctx.lineTo(x + tx * a, y + ty * a); ctx.stroke(); });
    } else if (style === 'rope') { // 攀岩繩：雙色編織
      const b = th.heart !== th.route ? th.heart : (th.route === '#FFFFFF' ? '#FF4F9A' : '#FFFFFF');
      const sm = samples(pts, thick * 0.55);
      ctx.lineWidth = thick * 0.26;
      sm.forEach(([x, y, tx, ty], i) => { const nx = -ty, ny = tx, a = thick * 0.4, sg = i % 2 ? 1 : -1; ctx.strokeStyle = i % 4 < 2 ? b : (isHex ? shade(th.route, 0.75) : th.route); ctx.beginPath(); ctx.moveTo(x + nx * a + tx * a * 0.6 * sg, y + ny * a + ty * a * 0.6 * sg); ctx.lineTo(x - nx * a - tx * a * 0.6 * sg, y - ny * a - ty * a * 0.6 * sg); ctx.stroke(); });
    }
    const [sx, sy] = pts[0];
    if (style === 'yarn') { // 起點毛線球
      const r = thick * 1.25; ctx.fillStyle = th.route; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, lw * 0.3);
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isHex ? shade(th.route, 0.68) : INK; ctx.lineWidth = Math.max(2, lw * 0.22);
      [[-0.9, 0.5], [-0.3, 0.9], [0.4, 0.7]].forEach(([a0, k]) => { ctx.beginPath(); ctx.arc(sx, sy, r * k, a0, a0 + 2.2); ctx.stroke(); });
    } else if (style === 'rope') { // 起點鉤環
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.5); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.9; ctx.fillStyle = 'transparent';
      rr(ctx, -lw * 0.9, -lw * 1.7, lw * 1.8, lw * 3.4, lw * 0.9); ctx.stroke();
      ctx.strokeStyle = '#C9CDD3'; ctx.lineWidth = lw * 0.5; rr(ctx, -lw * 0.9, -lw * 1.7, lw * 1.8, lw * 3.4, lw * 0.9); ctx.stroke(); ctx.restore();
    } else {
      ctx.fillStyle = th.halo; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, 7); ctx.fill();
      ctx.fillStyle = th.ink; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function sheep(ctx, x, y, s, wool, pat, flip, R, face) {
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
    if (face) { // 自拍頭套：照片臉＋羊毛帽＋耳朵
      const hx = 0.46 * s, hy = -0.16 * s, r = 0.27 * s;
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(hx - r * 1.05, hy - r * 0.1, r * 0.42, r * 0.18, 0.5, 0, 7); ctx.ellipse(hx + r * 1.05, hy - r * 0.1, r * 0.42, r * 0.18, -0.5, 0, 7); ctx.fill();
      const ring = []; for (let i = 0; i < 11; i++) { const a = Math.PI * (0.92 + i * 0.116); ring.push([hx + Math.cos(a) * r * 1.02, hy + Math.sin(a) * r * 1.02, r * 0.3]); }
      const hood = () => { ctx.beginPath(); ring.forEach(([px, py, rr]) => { ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, 7); }); ctx.moveTo(hx + r * 1.08, hy); ctx.arc(hx, hy, r * 1.08, 0, 7); };
      hood(); ctx.lineWidth = lw * 2; ctx.stroke(); hood(); ctx.fillStyle = wool; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(hx, hy + r * 0.05, r * 0.9, 0, 7); ctx.clip();
      if (flip) ctx.scale(-1, 1);
      const fx = flip ? -hx : hx, d = r * 1.8;
      ctx.drawImage(face, fx - d / 2, hy + r * 0.05 - d / 2, d, d); ctx.restore();
      ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(hx, hy + r * 0.05, r * 0.9, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(244,166,200,.75)'; ctx.beginPath(); ctx.arc(hx - r * 0.5, hy + r * 0.45, r * 0.13, 0, 7); ctx.arc(hx + r * 0.5, hy + r * 0.45, r * 0.13, 0, 7); ctx.fill();
      if (SPORT !== 'swim') gear(ctx, hx, hy - r * 1.32, r * 1.5, lw, flip);
      ctx.restore(); return;
    }
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(0.43 * s, -0.12 * s, 0.11 * s, 0.05 * s, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.42 * s, -0.02 * s, 0.13 * s, 0.16 * s, 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0.46 * s, -0.05 * s, s * 0.026, 0, 7); ctx.fill();
    ctx.fillStyle = '#F4A6C8'; ctx.beginPath(); ctx.arc(0.5 * s, 0.04 * s, s * 0.03, 0, 7); ctx.fill();
    ctx.fillStyle = wool; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(0.36 * s, -0.17 * s, 0.07 * s, 0, 7); ctx.fill(); ctx.stroke();
    gear(ctx, 0.41 * s, -0.2 * s, 0.3 * s, lw * 0.9, flip);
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
  const HEARTS = { jelly: '閃亮果凍', plain: '純色', sticker: '貼紙', offset: '錯位色塊', balloon: '氣球', paper: '剪紙', stripe: '糖果條紋', dots: '點點' };
  const HCOLORS = { theme: '跟配色', white: '純白' };
  const STICKERS = { none: { name: '不要', text: '' }, proud: { name: '羊羊得意', text: '羊羊得意' }, gone: { name: '去動了，勿念', text: '去動了，勿念' }, legs: { name: '腿已讀不回', text: '腿已讀不回' }, sheep: { name: 'Sheep happens', text: 'Sheep happens' }, custom: { name: '✏ 自己寫', text: '' } };
  const RSTYLES = { line: '線條', yarn: '毛線', rope: '攀岩繩' };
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
  // 沿著愛心邊緣「等距」取點（不會擠在尖端）
  function hpEven(x, y, s, n) {
    const raw = hpPts(x, y, s, 480), L = [0];
    for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const tot = L[L.length - 1], out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = (k + 0.5) * tot / n; while (L[j + 1] < d) j++; const a = raw[j], b = raw[(j + 1) % raw.length], f = (d - L[j]) / (L[j + 1] - L[j] || 1); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
    return out;
  }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  function sparkle(ctx, x, y, r, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore(); }

  // 愛心：不畫粗外框，靠色塊、光澤、花紋做出風格；中間保持乾淨好放心率數字
  // color 愛心主色；edge 白色愛心時用的強調色
  function fancyHeart(ctx, x, y, s, style, color, rot, R, withText, edge) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const c = color || '#F4A6C8', isW = c.toUpperCase() === '#FFFFFF';
    const e = edge || INK;
    const dark = isW ? shade('#FFFFFF', 0.86) : shade(c, 0.72);   // 同色系深一階
    const mark = isW ? e : '#FFFFFF';                              // 花紋色
    const fill = () => { hp(ctx, 0, 0, s); ctx.fillStyle = c; ctx.fill(); };
    const clipIn = (fn) => { ctx.save(); hp(ctx, 0, 0, s); ctx.clip(); fn(); ctx.restore(); };
    const clipRim = (fn) => { ctx.save(); hp(ctx, 0, 0, s); ctx.clip(); ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 2); const u = s * 0.7 / 34; // 外圈帶狀，中間挖空
      for (let i = 72; i >= 0; i--) { const t = (Math.PI * 2 * i) / 72, px = 16 * Math.sin(t) ** 3, py = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); i === 72 ? ctx.moveTo(px * u, (py + 2) * u + s * 0.02) : ctx.lineTo(px * u, (py + 2) * u + s * 0.02); }
      ctx.closePath(); ctx.clip('evenodd'); fn(); ctx.restore(); };
    const hasT = !!withText;
    if (style === 'jelly') { // 閃亮果凍：漸層＋高光＋小星星
      const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      g.addColorStop(0, isW ? '#FFFFFF' : shade(c, 1.35)); g.addColorStop(0.5, c); g.addColorStop(1, dark);
      hp(ctx, 0, 0, s); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = s * (hasT ? 0.035 : 0.05);
      ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.15, s * (hasT ? 0.11 : 0.14), Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(-s * 0.33, -s * 0.06, s * 0.025, 0, 7); ctx.fill();
      if (!hasT) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(s * 0.13, s * 0.16, s * 0.12, s * 0.055, -0.6, 0, 7); ctx.fill(); }
      sparkle(ctx, s * 0.36, -s * 0.36, s * 0.1, isW ? '#F6C94A' : '#FFFFFF');
      sparkle(ctx, s * 0.5, -s * 0.18, s * 0.05, isW ? '#F6C94A' : '#FFFFFF');
    } else if (style === 'sticker') { // 貼紙：白邊＋淡陰影
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = s * 0.06; ctx.shadowOffsetY = s * 0.03;
      hp(ctx, 0, 0, s * 1.14); ctx.fillStyle = isW ? e : '#FFFFFF'; ctx.fill(); ctx.restore();
      fill();
    } else if (style === 'offset') { // 錯位色塊：後面一顆深色
      hp(ctx, s * 0.07, s * 0.07, s); ctx.fillStyle = isW ? e : dark; ctx.fill();
      fill();
    } else if (style === 'stripe') { // 糖果條紋
      fill();
      clipRim(() => { ctx.strokeStyle = isW ? e : 'rgba(255,255,255,.32)'; ctx.globalAlpha = isW ? 0.3 : 1; ctx.lineWidth = s * 0.06;
        for (let i = -12; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.13, -s); ctx.lineTo(i * s * 0.13 + s, s); ctx.stroke(); } });
    } else if (style === 'dots') { // 點點
      fill();
      clipRim(() => { ctx.fillStyle = mark; ctx.globalAlpha = isW ? 0.35 : 0.4; const g = s * 0.15;
        for (let yy = -s; yy < s; yy += g) for (let xx = -s + ((Math.round(yy / g) & 1) ? g / 2 : 0); xx < s; xx += g) { ctx.beginPath(); ctx.arc(xx, yy, s * 0.028, 0, 7); ctx.fill(); } });
    } else if (style === 'balloon') { // 氣球：立體光澤＋小結
      ctx.fillStyle = dark; ctx.beginPath(); const tip = hpPts(0, 0, s, 2)[1][1];
      ctx.moveTo(0, tip - s * 0.01); ctx.lineTo(-s * 0.05, tip + s * 0.06); ctx.lineTo(s * 0.05, tip + s * 0.06); ctx.closePath(); ctx.fill();
      const g = ctx.createRadialGradient(-s * 0.18, -s * 0.2, s * 0.04, 0, 0, s * 0.62);
      g.addColorStop(0, isW ? '#FFFFFF' : shade(c, 1.4)); g.addColorStop(0.55, c); g.addColorStop(1, dark);
      hp(ctx, 0, 0, s); ctx.fillStyle = g; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-s * 0.24, -s * 0.2, s * 0.07, s * 0.04, -0.7, 0, 7); ctx.fill();
    } else if (style === 'paper') { // 剪紙：奶油白紙邊＋影子
      hp(ctx, s * 0.035, s * 0.045, s); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fill();
      hp(ctx, 0, 0, s); ctx.fillStyle = '#FFFDF8'; ctx.fill();
      hp(ctx, 0, s * 0.01, s * 0.84); ctx.fillStyle = isW ? '#FFFFFF' : c; ctx.fill(); if (isW) { ctx.lineWidth = Math.max(1, s * 0.01); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.stroke(); }
    } else fill(); // 純色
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
    INK = th.line || INK0; SPORT = o.sport || 'run'; ACC = th.heart;
    const R = rand((o.seed || 1) * 97 + 11);
    const pad = 80, LABEL = 26, BIG = 100;
    const hs = HEARTS[o.heart] ? o.heart : 'jelly';
    const whiteH = o.heartColor === 'white' || th.heart === '#FFFFFF';
    const HC = whiteH ? '#FFFFFF' : th.heart, EDGE = whiteH ? (th.heart !== '#FFFFFF' ? th.heart : th.line) : null;
    const fh = (x, y, sz, col, rot, wt) => fancyHeart(ctx, x, y, sz, hs, whiteH ? HC : (col || HC), rot, R, wt, EDGE);
    if (show.bg !== false && th.bg) { ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H); }

    const stats = [
      ['dist', 'DISTANCE', o.km ? (+o.km).toFixed(2) : '', 'km'],
      ['time', 'TIME', o.time || '', ''],
      ['pace', 'PACE', o.pace || '', '/km'],
      ['hr', 'AVG HR', o.hr ? String(o.hr) : '', 'bpm'],
    ].filter(([k, , v]) => show[k] && v);
    if (o.stats) { stats.length = 0; o.stats.filter(([k, , v]) => show[k] !== false && v).forEach(x => stats.push(x)); }
    const hasRoute = show.route && o.points && o.points.length > 1;
    const title = show.title ? (o.titleText || EN_TITLE[o.tType] || 'RUN') : '';
    const place = show.place !== false && o.place ? o.place : '';
    const date = show.date && o.dateLabel ? enDate(o.dateLabel) : '';
    const avoid = [];

    // ===== 全部以中線對稱 =====
    const c = W / 2;
    // 上：課表名稱＋日期，置中，兩側對稱小愛心
    let headB = 50;
    if (title || date || place || o.crown) {
      let y = 128;
      if (title) {
        const ts = fitSize(ctx, [title], F.css, F.w, 74, W - pad * 2 - 200);
        txt(ctx, title, c, y, ts, F.css, 'center', th.ink, F.w);
        ctx.font = `${F.w} ${ts}px ${F.css}`; const tw = ctx.measureText(title).width;
        fh(c - tw / 2 - 52, y - ts * 0.34, 50, null, -0.18);
        fh(c + tw / 2 + 52, y - ts * 0.34, 50, null, 0.18);
        y += 54;
      }
      if (date) { spaced(ctx, date, c, y, LABEL, F.css, 700, th.soft, 'center', 4); y += 8; }
      if (place) { y += 44; txt(ctx, place.slice(0, 18), c, y, 34, F.css, 'center', th.ink, 800); y += 4; }
      if (o.crown) {
        y += 52; ctx.font = `800 ${LABEL}px ${F.css}`; const cwid = ctx.measureText(o.crown).width + o.crown.length * 5;
        spaced(ctx, o.crown, c, y, LABEL, F.css, 800, th.ink, 'center', 5);
        crown(ctx, c - cwid / 2 - 34, y + 2, 40); crown(ctx, c + cwid / 2 + 34, y + 2, 40);
      }
      headB = y + 34; avoid.push({ x: 0, y: 0, w: W, h: headB });
    }

    // 下：心電圖＋品牌（本來就對稱）
    const brandY = H - 70, ecgY = brandY - 70;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = th.ink; ctx.lineWidth = 5;
    const beat = [[62, 0], [76, 24], [92, -46], [106, 18], [120, 0], [156, 0], [170, -14], [190, 0]];
    [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(c + sg * 62, ecgY); beat.forEach(([dx, dy]) => ctx.lineTo(c + sg * dx, ecgY + dy)); ctx.lineTo(sg < 0 ? pad : W - pad, ecgY); ctx.stroke(); });
    ctx.restore();
    fh(c, ecgY - 2, 80, null, 0);
    spaced(ctx, 'RUN RUN BAA', c, brandY, LABEL, F.css, 800, th.soft, 'center', 8);
    avoid.push({ x: 0, y: ecgY - 60, w: W, h: H - ecgY + 60 });

    // ===== 自動排版：先決定主角，再把所有區塊垂直置中 =====
    const hrOn = stats.some(x => x[0] === 'hr'), others = stats.filter(x => x[0] !== 'hr');
    const mascot = o.mascot === 'none' ? 'none' : 'flock';
    const fc = o.faces || [];
    const hasRow = hrOn || mascot !== 'none';            // ［羊］［心率愛心］［羊］
    const say = o.sticker === 'custom' ? { text: String(o.stickerText || '').trim().slice(0, 14) } : STICKERS[o.sticker];
    const bubbleH = say && say.text && mascot !== 'none' ? 112 : 0;
    const GAP = 46, top0 = headB + 10, bot0 = ecgY - 66, avail = bot0 - top0;
    // 數據：沒有路線也沒有主角列時，數字就是主角 → 放大
    const n = others.length, heroStats = n && !hasRoute && !hasRow;
    const cw = n ? (heroStats ? W - pad * 2 : (W - pad * 2) / n) : 0;   // 主角是數字時改成直排
    const statSize = n ? fitSize(ctx, others.map(x => x[2] + (x[3] ? 'm'.repeat(Math.ceil(x[3].length * 0.45)) : '')), F.css, F.w, heroStats ? [0, 230, 180, 150][n] : (n === 1 ? 112 : BIG), cw - (n === 1 || heroStats ? 160 : 64)) : 0;
    const statRowH = 44 + statSize * 1.02, statsH = n ? (heroStats ? statRowH * n + 30 * (n - 1) : statRowH) : 0;
    const blocks = [hasRoute, hasRow || bubbleH, n].filter(Boolean).length;
    const gaps = GAP * Math.max(0, blocks - 1);
    const rowBase = hrOn ? 330 : 280;
    let k = 1, routeH = 0;
    if (hasRoute) {
      routeH = avail - statsH - bubbleH - (hasRow ? rowBase : 0) - gaps;
      if (routeH < 260 && hasRow) { k = Math.max(0.72, (rowBase - (260 - routeH)) / rowBase); routeH = avail - statsH - bubbleH - rowBase * k - gaps; }
      routeH = Math.min(routeH, hasRow || n ? 620 : 760);
    } else if (hasRow) {
      k = Math.max(0.8, Math.min(hrOn ? 1.45 : 1.25, (avail - statsH - bubbleH - gaps) / rowBase));
    }
    const rowH = hasRow ? rowBase * k : 0;
    const total = routeH + bubbleH + rowH + statsH + gaps;
    let y = top0 + Math.max(0, (avail - total) / 2);
    const routeTop = y; if (hasRoute) y += routeH + GAP;
    const bubbleTop = y; y += bubbleH;
    const rowY = y + rowH / 2; if (hasRow) y += rowH + (n ? GAP : 0); else if (bubbleH) y += GAP;
    const statsTop = y;

    // 路線
    let pts = [];
    if (hasRoute) {
      pts = project(o.points, { x: pad + 60, y: routeTop, w: W - pad * 2 - 120, h: routeH });
      const prog = o.progress == null ? 1 : Math.max(0, Math.min(1, o.progress));
      const shown = pts.slice(0, Math.max(2, Math.ceil(pts.length * prog)));
      const rStyle = RSTYLES[o.routeStyle] ? o.routeStyle : 'line';
      routeDraw(ctx, shown, rStyle, th, routeH > 500 ? 16 : 14);
      const [ex, ey] = shown[shown.length - 1];
      fh(ex, ey - 4, 64, null, 0);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), bx0 = Math.min(...xs), by0 = Math.min(...ys);
      avoid.push({ x: bx0 - 20, y: by0 - 20, w: Math.max(...xs) - bx0 + 40, h: Math.max(...ys) - by0 + 40 });
    }

    // 主角列
    const sheepAt = [];
    if (hasRow) {
      if (hrOn) {
        const hSize = rowH;
        const solo = mascot === 'none' && !n && !bubbleH;
        fh(c, rowY, hSize * (o.beat || 1), null, 0, solo ? 'solo' : true);
        const lum = (h => { const v = parseInt(h.slice(1, 7), 16); return ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255; })(HC);
        const darkTxt = th.line === '#FFFFFF' ? INK0 : th.line;
        const numC = lum > 0.62 ? darkTxt : '#FFFFFF';
        // 數字放在愛心最寬的地方，量寬度不超出安全區
        const maxW = hSize * 0.42;
        let ns = hSize * 0.22;
        ctx.save(); ctx.font = `${F.w} ${ns}px ${F.css}`; const tw = ctx.measureText(String(o.hr)).width; ctx.restore();
        if (tw > maxW) ns *= maxW / tw;
        const ny = rowY + hSize * 0.14; // 數字在愛心最寬處偏下（使用者選 C）
        txt(ctx, String(o.hr), c, ny, ns, F.css, 'center', numC, F.w);
        spaced(ctx, 'BPM', c, ny + hSize * 0.085, Math.round(hSize * 0.048), F.css, 800, numC, 'center', 5);
        if (mascot !== 'none') { // 羊與愛心：中心對齊、左右等距
          const ext = fc[0] || fc[1] ? 0.9 : 0.64, gap = 26;
          let ss = Math.min(230, 200 * k); const room = c - 40 - hSize / 2 - gap; if (ss * (ext + 0.58) > room) ss = room / (ext + 0.58);
          const dx = hSize / 2 + gap + ss * ext, sy = rowY + hSize * 0.02 - ss * 0.06;
          sheepAt.push([c - dx, sy, ss, false], [c + dx, sy, ss, true]);
        }
        const padH = hSize * (hs === 'rays' ? 0.22 : 0.12);
        avoid.push({ x: c - hSize / 2 - padH, y: rowY - hSize / 2 - padH, w: hSize + padH * 2, h: hSize + padH * 2 });
      } else {
        const big = (fc[0] ? 280 : 260) * k, sm = (fc[1] || fc[2] ? 170 : 160) * k;
        const ext = fc[0] ? 0.86 : 0.62, cx0 = c - big * (ext - 0.5) / 2;
        let side = cx0 + big * ext + sm * (fc[1] || fc[2] ? 0.86 : 0.62) + 12 - c;
        side = Math.min(side, c - 36 - sm * 0.62);
        sheepAt.push([c - side, rowY + 40 * k, sm, false], [c + side, rowY + 40 * k, sm, true], [cx0, rowY, big, false]);
      }
      sheepAt.forEach(([x, y, ss, f], i) => {
        const face = hrOn ? fc[i] : fc[[1, 2, 0][i]];
        sheep(ctx, x, y, ss, th.wool[i % th.wool.length], (i < 2 ? (o.seed || 1) : (o.seed || 1) + 1) % 4, f, R, face || null);
        avoid.push({ x: x - ss * 0.6, y: y - ss * 0.5, w: ss * 1.2, h: ss * 0.95 });
      });
    }

    // 皇冠：破紀錄時戴在主角頭上（置中）
    if (o.crown) {
      if (hasRow && hrOn) crown(ctx, c, rowY - rowH * 0.3, rowH * 0.34);
      else if (hasRow && sheepAt[2]) { const [x, y, ss] = sheepAt[2]; crown(ctx, x + ss * 0.41, y - ss * 0.2, ss * 0.28); }
      else if (n) crown(ctx, c, statsTop + 4, 90);
    }

    // 對話框：置中在主角列上方
    if (bubbleH) {
      const fs = 40; ctx.font = `${F.w} ${fs}px ${F.css}`;
      ctx.font = `${F.w} ${fs}px ${F.css}, ${CJK}`; const bw = ctx.measureText(say.text).width + 4 * say.text.length + 64, bh = fs + 40;
      const bx = c - bw / 2, by = bubbleTop;
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = '#FFFDF8';
      rr(ctx, bx, by, bw, bh, bh / 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c - 15, by + bh - 3); ctx.lineTo(c, by + bh + 24); ctx.lineTo(c + 15, by + bh - 3); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(c - 15, by + bh); ctx.lineTo(c, by + bh + 24); ctx.lineTo(c + 15, by + bh); ctx.stroke();
      ctx.restore();
      spaced(ctx, say.text, c, by + bh / 2 + fs * 0.36, fs, F.css, F.w, INK, 'center', 4);
      avoid.push({ x: bx, y: by, w: bw, h: bh + 26 });
    }

    // 數據
    if (n) {
      const lab = heroStats ? LABEL + 4 : LABEL;
      others.forEach(([kk, label, v, unit], i) => {
        const x = heroStats ? c : pad + cw * (i + 0.5), sTop = heroStats ? statsTop + i * (statRowH + 30) : statsTop;
        spaced(ctx, label, x, sTop + 34, lab, F.css, 800, th.soft, 'center', 5);
        ctx.font = `${F.w} ${statSize}px ${F.css}`; const vw = ctx.measureText(v).width;
        const us = Math.max(LABEL + 4, Math.round(statSize * 0.3));
        ctx.font = `700 ${us}px ${F.css}`; const uw = unit ? ctx.measureText(unit).width + 8 : 0;
        const x0 = x - (vw + uw) / 2, by = sTop + 40 + statSize * 0.96;
        txt(ctx, v, x0, by, statSize, F.css, 'left', th.ink, F.w);
        if (unit) txt(ctx, unit, x0 + vw + 8, by, us, F.css, 'left', th.soft, 700);
      });
      avoid.push({ x: 0, y: statsTop - 10, w: W, h: statsH + 20 });
    }
    const midTop = top0, midBot = bot0;
    // 主角範圍：小愛心只圍繞主角，不散滿整張
    const heroTop = hasRoute ? routeTop : hasRow ? rowY - rowH / 2 - bubbleH : statsTop;
    const heroBot = hasRoute ? routeTop + routeH : hasRow ? rowY + rowH / 2 : statsTop + statsH;

    // 小愛心：左右鏡射成對
    const near = (x, y, r) => pts.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < r * r);
    const base = { s: 26, m: 40, l: 64 }[o.heartSize] || 40, pairs = { s: 4, m: 3, l: 2 }[o.heartSize] || 3;
    const yA = Math.max(midTop, heroTop - 40), yB = Math.min(midBot, heroBot + 40);
    let placed = 0;
    for (let t = 0; t < 900 && placed < pairs; t++) {
      const sz = base * (0.8 + R() * 0.5), x = pad + R() * (c - pad - 100), y = yA + R() * (yB - yA);
      const box = { x: x - sz * 0.8, y: y - sz * 0.8, w: sz * 1.6, h: sz * 1.6 }, mbox = Object.assign({}, box, { x: W - x - sz * 0.8 });
      if (avoid.some(b => hit(box, b) || hit(mbox, b)) || near(x, y, sz + 30) || near(W - x, y, sz + 30)) continue;
      const col = placed % 3 === 2 ? th.hearts[placed % th.hearts.length] : null, rot = (R() - 0.5) * 0.5;
      fh(x, y, sz, col, rot); fh(W - x, y, sz, col, -rot);
      avoid.push(box, mbox); placed++;
    }
  }

  async function toBlob(canvas) { return new Promise(res => canvas.toBlob(res, 'image/png')); }

  const drawHeart = (ctx, x, y, s, style, theme, hc) => {
    const th = THEMES[theme] || THEMES.cocoa; INK = th.line || INK0;
    const w = hc === 'white' || th.heart === '#FFFFFF';
    fancyHeart(ctx, x, y, s, style, w ? '#FFFFFF' : th.heart, 0, rand(3), false, w ? (th.heart !== '#FFFFFF' ? th.heart : th.line) : null);
  };
  return { render, toBlob, drawHeart, FONTS, THEMES, PARTS, MASCOTS, HEARTS, HCOLORS, SIZES, STICKERS, RSTYLES };
})();
