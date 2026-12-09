// 分享成果圖：多種配色、英文字體、效果與仙子裝飾，輸出透明 PNG 貼紙或卡片
'use strict';

const Share = (() => {
  const CJK = '"PingFang TC", "Noto Sans TC", -apple-system, sans-serif';

  // 數字／英文字體（都用 iPhone 內建字體，離線也能用）
  const FONTS = {
    round:  { name: '圓圓可愛', css: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif', w: 900 },
    snell:  { name: '仙子草寫', css: '"Snell Roundhand", "Brush Script MT", cursive', w: 900, scale: 1.12 },
    bradley:{ name: '手寫筆記', css: '"Bradley Hand", "Segoe Print", cursive', w: 700 },
    note:   { name: '俏皮手寫', css: 'Noteworthy, "Comic Sans MS", cursive', w: 700 },
    chalk:  { name: '粉筆童趣', css: '"Chalkboard SE", "Comic Sans MS", cursive', w: 700 },
    futura: { name: '俐落運動', css: 'Futura, "Century Gothic", "Avenir Next", sans-serif', w: 800, italic: true },
    didot:  { name: '優雅時尚', css: 'Didot, "Bodoni 72", "Playfair Display", serif', w: 700 },
    avenir: { name: '經典粗體', css: '"Avenir Next", Avenir, "Helvetica Neue", sans-serif', w: 900 },
  };

  // 配色：路線漸層、光暈、亮粉、文字
  const THEMES = {
    fairy:   { name: '粉紫仙子', route: ['#F7A9CB', '#C9A8F2', '#8B6BD6'], glow: '#F29BC1', dust: ['#FFFFFF', '#FFE9A6', '#F5D77A', '#E4E1F0', '#FBD3E4'], text: ['#FFFFFF', '#F2E8FF', '#FFFFFF', '#D9C8F5', '#FBE3B0'], edge: '#8B6BD6' },
    rainbow: { name: '棉花糖彩虹', route: ['#FFB3C7', '#FFD3A5', '#FFF1A8', '#B8F0D0', '#B5D8FF', '#D7B8FF'], glow: '#FFC6E0', dust: ['#FFFFFF', '#FFE9A6', '#B8F0D0', '#B5D8FF', '#FFB3C7'], text: ['#FFFFFF', '#FFE3F0', '#FFFFFF', '#D8E9FF', '#FFF1A8'], edge: '#C28FE0' },
    night:   { name: '星夜銀河', route: ['#A9B8FF', '#8B7BE8', '#5B4FC4'], glow: '#8FA0FF', dust: ['#FFFFFF', '#DDE3FF', '#C4CBE8', '#FFF6D6'], text: ['#FFFFFF', '#E3E7FF', '#FFFFFF', '#B9C0E8', '#FFFFFF'], edge: '#5B4FC4' },
    peach:   { name: '蜜桃奶油', route: ['#FFC2B0', '#FFB8C8', '#FFD98A'], glow: '#FFB8A0', dust: ['#FFFFFF', '#FFE9A6', '#F5CF4F', '#FFD6C8'], text: ['#FFFFFF', '#FFEFE3', '#FFFFFF', '#FFD9C2', '#FFE08A'], edge: '#E88B7A' },
    mermaid: { name: '薄荷人魚', route: ['#9FF0E0', '#8FD3F5', '#B8A6F5'], glow: '#8FE3E8', dust: ['#FFFFFF', '#D6FFF6', '#C8E8FF', '#E8DDFF', '#FFF6D6'], text: ['#FFFFFF', '#DDFBF5', '#FFFFFF', '#C8E0FF', '#E8DDFF'], edge: '#5FAFC4' },
    pearl:   { name: '珍珠貝殼', route: ['#FFFFFF', '#F6E6FF', '#E6F4FF', '#FFF0F5'], glow: '#E8D8FF', dust: ['#FFFFFF', '#F7EFFF', '#E6F4FF', '#FFE9F2'], text: ['#FFFFFF', '#F3ECFF', '#FFFFFF', '#E3EEFF', '#FFE9F2'], edge: '#B9A2E0' },
    gold:    { name: '金色閃耀', route: ['#FFF0B3', '#F5CF4F', '#E0A93A'], glow: '#F5CF4F', dust: ['#FFFFFF', '#FFF6D6', '#FFE08A', '#F5CF4F', '#E8E8E8'], text: ['#FFFBEA', '#FFE9A6', '#FFFFFF', '#E8B94A', '#FFF3C4'], edge: '#B88420' },
  };

  const EFFECTS = { glitter: '✨ 亮粉', glass: '🫧 透明立體', glow: '🌟 夢幻發光' };
  const DECOS = { fairy: '🧚 仙子', stars: '⭐ 星星', hearts: '💗 愛心', none: '無' };

  function rand(seed) { let s = seed || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  function project(points, box) {
    const lat0 = points.reduce((a, p) => a + p[0], 0) / points.length;
    const k = Math.cos(lat0 * Math.PI / 180);
    const xy = points.map(p => [p[1] * k, -p[0]]);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of xy) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    const w = maxX - minX || 1e-6, h = maxY - minY || 1e-6;
    const s = Math.min(box.w / w, box.h / h);
    const ox = box.x + (box.w - w * s) / 2, oy = box.y + (box.h - h * s) / 2;
    return xy.map(([x, y]) => [ox + (x - minX) * s, oy + (y - minY) * s]);
  }

  function pathOf(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); }
  function grad(ctx, stops, x0, y0, x1, y1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }

  /* ---------- 小裝飾 ---------- */
  function sparkle(ctx, x, y, r, color, glow) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = r * 1.4; }
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i - Math.PI / 2; const rr = i % 2 ? r * 0.22 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function star5(ctx, x, y, r, fill, stroke, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.lineWidth = Math.max(2, r / 6); ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.restore();
  }
  function heart(ctx, x, y, r, fill, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r / 16, r / 16); ctx.beginPath();
    ctx.moveTo(0, 6); ctx.bezierCurveTo(-16, -6, -8, -18, 0, -9); ctx.bezierCurveTo(8, -18, 16, -6, 0, 6);
    ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  function moon(ctx, x, y, r, fill) {
    ctx.save(); ctx.shadowColor = fill; ctx.shadowBlur = r * 0.8; ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.85, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore();
  }
  function butterfly(ctx, x, y, s, c1, c2, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / 30, s / 30);
    ctx.globalAlpha = 0.9;
    const wing = (dir) => {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(dir * 30, -34, dir * 40, -4, dir * 6, 2); ctx.fillStyle = c1; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(dir * 26, 8, dir * 20, 28, dir * 4, 10); ctx.fillStyle = c2; ctx.fill();
    };
    wing(1); wing(-1);
    ctx.globalAlpha = 1; ctx.fillStyle = '#4A3358'; ctx.beginPath(); ctx.ellipse(0, 4, 2.4, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4A3358'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-1, -5); ctx.quadraticCurveTo(-6, -14, -9, -15); ctx.moveTo(1, -5); ctx.quadraticCurveTo(6, -14, 9, -15); ctx.stroke();
    ctx.restore();
  }
  function bokeh(ctx, R, W, H, colors, n) {
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = R() * H, r = 10 + R() * 34, c = colors[Math.floor(R() * colors.length)];
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, 0.45)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // 仙子棒灑出的星塵弧線
  function fairyDust(ctx, R, x0, y0, x1, y1, th) {
    const cx = (x0 + x1) / 2 + (R() - 0.5) * 200, cy = Math.min(y0, y1) - 120;
    for (let i = 0; i < 70; i++) {
      const t = i / 70, it = 1 - t;
      const x = it * it * x0 + 2 * it * t * cx + t * t * x1 + (R() - 0.5) * 30 * t;
      const y = it * it * y0 + 2 * it * t * cy + t * t * y1 + (R() - 0.5) * 30 * t;
      ctx.globalAlpha = 0.9 - t * 0.6;
      if (i % 9 === 0) sparkle(ctx, x, y, 10 - t * 5, '#FFFFFF', th.glow);
      else { ctx.fillStyle = th.dust[i % th.dust.length]; ctx.beginPath(); ctx.arc(x, y, 1.5 + R() * 3 * (1 - t), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  function decorate(ctx, deco, th, W, H, avoid, seed) {
    if (deco === 'none') return;
    const R = rand(seed);
    const free = (x, y, pad = 40) => !avoid.some(b => x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad);
    const spots = (n) => { const out = []; let guard = 0; while (out.length < n && guard++ < 400) { const x = 40 + R() * (W - 80), y = 40 + R() * (H - 80); if (free(x, y)) out.push([x, y]); } return out; };
    if (deco === 'fairy') {
      bokeh(ctx, R, W, H, th.route, 14);
      spots(16).forEach(([x, y], i) => sparkle(ctx, x, y, 8 + R() * 22, i % 3 ? '#FFFFFF' : th.dust[1], th.glow));
      spots(3).forEach(([x, y]) => butterfly(ctx, x, y, 34 + R() * 26, rgba(th.route[0], 0.85), rgba(th.route[th.route.length - 1], 0.75), (R() - 0.5) * 0.8));
      const m = spots(1)[0]; if (m) moon(ctx, m[0], m[1], 26, '#FFF1B8');
      spots(40).forEach(([x, y]) => { ctx.globalAlpha = 0.5 + R() * 0.5; ctx.fillStyle = th.dust[Math.floor(R() * th.dust.length)]; ctx.beginPath(); ctx.arc(x, y, 1 + R() * 2.5, 0, Math.PI * 2); ctx.fill(); });
      ctx.globalAlpha = 1;
    } else if (deco === 'stars') {
      spots(12).forEach(([x, y], i) => star5(ctx, x, y, 12 + R() * 20, i % 2 ? '#FFE68A' : '#FFFFFF', '#4A3358', (R() - 0.5) * 0.6));
      spots(14).forEach(([x, y]) => sparkle(ctx, x, y, 6 + R() * 14, '#FFFFFF', th.glow));
    } else if (deco === 'hearts') {
      spots(14).forEach(([x, y], i) => heart(ctx, x, y, 12 + R() * 18, i % 3 === 0 ? '#FFFFFF' : rgba(th.route[i % th.route.length], 0.95), (R() - 0.5) * 0.7));
      spots(12).forEach(([x, y]) => sparkle(ctx, x, y, 6 + R() * 12, '#FFFFFF', th.glow));
    }
  }

  /* ---------- 路線 ---------- */
  function drawRoute(ctx, pts, th, effect, box) {
    if (!pts || pts.length < 2) return;
    const g = grad(ctx, th.route, box.x, box.y, box.x + box.w, box.y + box.h);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const R = rand(pts.length * 7 + 3);
    if (effect === 'glass') {
      ctx.save(); ctx.shadowColor = rgba(th.edge, 0.55); ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
      pathOf(ctx, pts); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
      ctx.globalAlpha = 0.85; pathOf(ctx, pts); ctx.strokeStyle = g; ctx.lineWidth = 11; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(-2, -3); pathOf(ctx, pts); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    } else {
      const neon = effect === 'glow';
      ctx.save(); ctx.shadowColor = th.glow; ctx.shadowBlur = neon ? 60 : 34;
      pathOf(ctx, pts); ctx.strokeStyle = rgba(th.glow, neon ? 0.75 : 0.55); ctx.lineWidth = neon ? 26 : 22; ctx.stroke();
      if (neon) { pathOf(ctx, pts); ctx.stroke(); }
      ctx.restore();
      pathOf(ctx, pts); ctx.strokeStyle = g; ctx.lineWidth = 12; ctx.stroke();
      pathOf(ctx, pts); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = neon ? 5 : 3; ctx.stroke();
      if (!neon) {
        for (let i = 1; i < pts.length; i++) {
          const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
          const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 7));
          for (let j = 0; j < n; j++) {
            if (R() > 0.7) continue;
            const t = R(); const x = x1 + (x2 - x1) * t + (R() - 0.5) * 26; const y = y1 + (y2 - y1) * t + (R() - 0.5) * 26;
            ctx.fillStyle = th.dust[Math.floor(R() * th.dust.length)]; ctx.globalAlpha = 0.6 + R() * 0.4;
            ctx.beginPath(); ctx.arc(x, y, 1.2 + R() * 3.4, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
      const step = Math.max(1, Math.floor(pts.length / 14));
      for (let i = 0; i < pts.length; i += step) sparkle(ctx, pts[i][0] + (R() - 0.5) * 30, pts[i][1] + (R() - 0.5) * 30, 7 + R() * 9, R() > 0.5 ? '#FFFFFF' : th.dust[1], 'rgba(255,255,255,.95)');
    }
    const [sx, sy] = pts[0], [ex, ey] = pts[pts.length - 1];
    ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = th.edge; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.shadowColor = 'rgba(245,207,79,.9)'; ctx.shadowBlur = 16; star5(ctx, ex, ey, 18, '#FFE68A', '#4A3358'); ctx.restore();
  }

  /* ---------- 文字 ---------- */
  function fontOf(key, size) { const f = FONTS[key] || FONTS.round; return `${f.italic ? 'italic ' : ''}${f.w} ${Math.round(size * (f.scale || 1))}px ${f.css}`; }

  function bigText(ctx, text, x, y, size, th, effect, fontKey) {
    ctx.save();
    ctx.font = fontOf(fontKey, size); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    // 太寬就縮
    const maxW = 330; const w = ctx.measureText(text).width;
    if (w > maxW) ctx.font = fontOf(fontKey, size * maxW / w);
    const top = y - size * 0.82;
    if (effect === 'glass') {
      for (let i = 9; i >= 1; i--) { ctx.fillStyle = rgba(th.edge, 0.05 + i * 0.012); ctx.fillText(text, x + i * 0.9, y + i * 1.1); }
      ctx.shadowColor = rgba(th.edge, 0.35); ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      ctx.fillStyle = grad(ctx, ['rgba(255,255,255,.95)', rgba(th.text[1], 0.7), rgba(th.route[0], 0.6)], 0, top, 0, y);
      ctx.fillText(text, x, y); ctx.shadowColor = 'transparent';
      ctx.lineWidth = Math.max(2, size / 36); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.strokeText(text, x, y);
    } else if (effect === 'glow') {
      ctx.shadowColor = th.glow; ctx.shadowBlur = 30; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(text, x, y); ctx.fillText(text, x, y);
      ctx.shadowBlur = 0; ctx.lineWidth = Math.max(2, size / 34); ctx.strokeStyle = rgba(th.route[th.route.length - 1], 0.9); ctx.strokeText(text, x, y);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, x, y);
    } else {
      ctx.shadowColor = 'rgba(74,51,88,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
      ctx.fillStyle = grad(ctx, th.text, 0, top, 0, y + size * 0.1); ctx.fillText(text, x, y);
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = Math.max(2, size / 40); ctx.strokeStyle = rgba(th.edge, 0.6); ctx.strokeText(text, x, y);
      // 字上的亮片
      const R = rand(text.length * 31 + Math.round(x));
      const tw = ctx.measureText(text).width;
      for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.5 + R() * 0.5; ctx.fillStyle = R() > 0.5 ? '#FFFFFF' : th.dust[1]; ctx.beginPath(); ctx.arc(x - tw / 2 + R() * tw, top + R() * size * 0.85, 0.8 + R() * 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function label(ctx, text, x, y, size, align, fontKey) {
    ctx.save(); ctx.font = `800 ${size}px ${fontKey ? (FONTS[fontKey] || FONTS.round).css + ',' : ''}${CJK}`; ctx.textAlign = align || 'left';
    ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(74,51,88,.55)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
    ctx.fillText(text, x, y); ctx.restore();
  }

  function svgImage(svg) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img); img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
    });
  }

  function wings(ctx, x, y, s, th) {
    ctx.save(); ctx.translate(x, y);
    for (const [dx, rot, sc] of [[-6, -0.5, 1], [10, -0.2, 0.85]]) {
      ctx.save(); ctx.translate(dx, 0); ctx.rotate(rot); ctx.scale(sc * s / 100, sc * s / 100);
      const g = ctx.createLinearGradient(0, -100, 0, 0);
      g.addColorStop(0, rgba(th.route[th.route.length - 1], 0.55)); g.addColorStop(0.6, 'rgba(255,255,255,.7)'); g.addColorStop(1, rgba(th.route[0], 0.6));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-20, -60, 10, -110, 60, -100); ctx.bezierCurveTo(50, -60, 30, -20, 0, 0);
      ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 16; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(4, -6); ctx.quadraticCurveTo(20, -50, 52, -94); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  async function render(canvas, o) {
    const W = 1080, H = o.layout === 'card' ? 1350 : 1080;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const th = THEMES[o.theme] || THEMES.fairy, effect = o.effect || 'glitter', deco = o.deco || 'fairy', fk = o.font || 'round';
    const card = o.layout === 'card';
    if (card) {
      ctx.fillStyle = grad(ctx, ['#2E2142', '#4B3470', rgba(th.edge, 1)], 0, 0, W, H); ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.35; ctx.fillStyle = grad(ctx, [rgba(th.route[0], 0), rgba(th.route[0], 0.6)], 0, H * 0.4, 0, H); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      const R = rand(42);
      for (let i = 0; i < 120; i++) { ctx.globalAlpha = 0.25 + R() * 0.6; ctx.fillStyle = R() > 0.7 ? '#FFE9A6' : '#FFFFFF'; ctx.beginPath(); ctx.arc(R() * W, R() * H, R() * 2.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    const hasTrack = o.points && o.points.length > 1;
    const routeBox = card ? { x: 110, y: 200, w: 860, h: 660 } : { x: 90, y: 70, w: 900, h: 620 };
    const uSize = hasTrack ? 260 : 480;
    const uBox = { x: hasTrack ? W - uSize - 40 : (W - uSize) / 2, y: hasTrack ? (card ? 70 : 50) : (card ? 320 : 180), w: uSize, h: uSize * 160 / 220 };
    const baseY = card ? 1060 : 870;
    const textBox = { x: 0, y: baseY - 130, w: W, h: 230 };
    const avoid = [textBox, { x: W / 2 - 260, y: H - 80, w: 520, h: 70 }, ...(o.unicorn || !hasTrack ? [uBox] : []), ...(card ? [{ x: 60, y: 50, w: 520, h: 130 }] : [])];
    if (!hasTrack) avoid.push({ x: W / 2 - 200, y: uBox.y, w: 400, h: uBox.h });

    decorate(ctx, deco, th, W, H, hasTrack ? [...avoid, routeBox].map(b => b === routeBox ? { x: b.x + 60, y: b.y + 60, w: b.w - 120, h: b.h - 120 } : b) : avoid, (o.seed || 7) * 13);
    if (hasTrack) drawRoute(ctx, project(o.points, routeBox), th, effect, routeBox);

    if (o.unicorn || !hasTrack) {
      try {
        const img = await svgImage(unicornSVG({ variant: o.variant || 'run', trail: false, size: 440 }));
        if (deco === 'fairy') wings(ctx, uBox.x + uBox.w * 0.42, uBox.y + uBox.h * 0.5, uBox.w * 0.42, th);
        ctx.drawImage(img, uBox.x, uBox.y, uBox.w, uBox.h);
        if (deco === 'fairy') fairyDust(ctx, rand(99), uBox.x + uBox.w * 0.86, uBox.y + 28, hasTrack ? uBox.x - 260 : uBox.x - 120, uBox.y + uBox.h * 0.3, th);
      } catch (e) { /* 圖片失敗就略過 */ }
    }

    if (card) {
      label(ctx, o.dateLabel, 90, 110, 44, 'left', fk);
      label(ctx, o.title, 90, 164, 34, 'left');
    }
    const cols = [
      { k: '距離 km', v: o.km != null && o.km !== '' ? (+o.km).toFixed(2) : '–' },
      { k: '配速 /km', v: o.pace || '–' },
      { k: '時間', v: o.time || '–' },
    ];
    const colW = W / 3;
    cols.forEach((c, i) => {
      const cx = colW * i + colW / 2;
      bigText(ctx, c.v, cx, baseY, 108, th, effect, fk);
      label(ctx, c.k, cx, baseY + 58, 32, 'center');
    });
    if (o.extra) label(ctx, o.extra, W / 2, baseY + 116, 32, 'center');
    label(ctx, '🦄 Unicorn Run' + (card ? '' : '  ·  ' + o.dateLabel), W / 2, H - 36, 30, 'center', fk);
  }

  async function toBlob(canvas) { return new Promise(res => canvas.toBlob(res, 'image/png')); }

  return { render, toBlob, FONTS, THEMES, EFFECTS, DECOS };
})();
