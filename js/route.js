// 路線分享圖（v3.14）：只有歪歪扭扭的路線＋大數字＋心跳，Y2K 撞色；沒有羊、愛心、對話框
// 重點是看得清楚：數字一律用深淺對比夠的顏色，和路線分開放，不互相遮住
'use strict';

const Route = (() => {
  const CJK = '"PingFang TC", "Noto Sans TC", sans-serif';
  // 可愛英文字體（css/fonts，離線可用）；z = 看起來一樣大的微調
  const FONTS = {
    cherry: { name: 'Cherry', fam: 'Cherry Bomb One', w: 400, z: 1 },
    chewy:  { name: 'Chewy', fam: 'Chewy', w: 400, z: 1.08 },
    bagel:  { name: 'Bagel', fam: 'Bagel Fat One', w: 400, z: 1 },
  };
  // 風格（pal = 這個風格的原配色）；聖誕兩款只在 12 月出現，不用紅綠白
  const LOOKS = {
    jelly:  { name: '果凍線', pal: 'lime' },
    candy:  { name: '糖果線', pal: 'paper' },
    crayon: { name: '蠟筆', pal: 'cream' },
    rope:   { name: '文字繩', pal: 'soda' },
    onsen:  { name: '野溪溫泉', pal: 'dusk' },
    lights: { name: '怪燈泡', pal: 'grape', xmas: true },
    cane:   { name: '怪拐杖糖', pal: 'gum', xmas: true },
  };
  // 配色：怪怪的撞色。bg 底、ink 字（對比都在 4.5 以上）、line 外框、main 路線、alt 條紋；多色款的顏色自動挑跟底色分得開的
  const PALS = {
    lime:   { name: '萊姆汽水', bg: '#CFF25E', ink: '#1F1FB8', line: '#2B2BD6', main: '#FF7CCB', alt: '#7A3BFF' },
    gum:    { name: '泡泡糖', bg: '#FF9AD2', ink: '#3A0F8C', line: '#3A0F8C', main: '#D9FF4A', alt: '#8A3BFF' },
    grape:  { name: '電光葡萄', bg: '#4A1FD0', ink: '#D7FF3E', line: '#1E0A66', main: '#FF8AD8', alt: '#D7FF3E' },
    soda:   { name: '橘子汽水', bg: '#FF7F2A', ink: '#2B1268', line: '#2B1268', main: '#8DF5E3', alt: '#FF5FC8' },
    pool:   { name: '游泳池', bg: '#5CE0E6', ink: '#7A0F5C', line: '#7A0F5C', main: '#FFE14A', alt: '#FF5F8F' },
    lemon:  { name: '檸檬塔', bg: '#FFE93B', ink: '#A8005C', line: '#A8005C', main: '#4CC4FF', alt: '#FF6FB5' },
    doll:   { name: '娃娃屋', bg: '#FF5CAE', ink: '#2A0845', line: '#2A0845', main: '#C8FF4D', alt: '#3ED6FF' },
    taro:   { name: '芋頭牛奶', bg: '#C9B6FF', ink: '#7A1030', line: '#7A1030', main: '#FF7A3D', alt: '#FFE95C' },
    mint:   { name: '薄荷巧克力', bg: '#A8F5D0', ink: '#5B1A3A', line: '#5B1A3A', main: '#FF86B4', alt: '#FFE95C' },
    jeans:  { name: '牛仔外套', bg: '#2440E8', ink: '#FFE94A', line: '#0E1670', main: '#FF9A3D', alt: '#FFB3E6' },
    berry:  { name: '莓果巧克力', bg: '#4A1F1A', ink: '#FFB3DA', line: '#1F0A08', main: '#9CF6FF', alt: '#FF7A3D' },
    sky:    { name: '彈珠汽水', bg: '#BFE6FF', ink: '#B8003F', line: '#B8003F', main: '#FFF06A', alt: '#FF7AC0' },
    matcha: { name: '抹茶草莓', bg: '#A6CF57', ink: '#4A0A35', line: '#4A0A35', main: '#FFB3DA', alt: '#FF5F8F' },
    neon:   { name: '夜店', bg: '#160B33', ink: '#5CFFD1', line: '#5B2BFF', main: '#FF4DB8', alt: '#F2FF5C' },
    cherry: { name: '櫻桃', bg: '#CF1040', ink: '#FFE9F0', line: '#54001A', main: '#FFA3C7', alt: '#A8E84F' },
    peach:  { name: '水蜜桃', bg: '#FFC4A6', ink: '#A0104C', line: '#A0104C', main: '#FF7C97', alt: '#D3EE6B' },
    latte:  { name: '抹茶拿鐵', bg: '#4F7A2E', ink: '#FFF8DC', line: '#22400F', main: '#FFF3CF', alt: '#A9D65B' },
    pista:  { name: '開心果巧克力', bg: '#C9DC95', ink: '#4A2412', line: '#4A2412', main: '#A8683C', alt: '#F1FFB8' },
    oolong: { name: '烏龍茶', bg: '#CF9150', ink: '#3A1606', line: '#3A1606', main: '#FFE9C2', alt: '#8FB04A' },
    teal:   { name: '孔雀', bg: '#006D6F', ink: '#FFE6F2', line: '#00383A', main: '#FFB000', alt: '#FF7AC0' },
    dusk:   { name: '山裡傍晚', bg: '#4B3285', ink: '#FFE3B8', line: '#2C1A57', main: '#8FF0E4', alt: '#FF9C82' },
    paper:  { name: '白紙', bg: '#FFFFFF', ink: '#3B2A8C', line: '#3B2A8C', main: '#FF7CCB', alt: '#3EC5FF', cols: ['#FF5FB7', '#FF9A3D', '#FFD92E', '#5EDB74', '#3EC5FF', '#9A7BFF'] },
    cream:  { name: '奶油', bg: '#FFF9E8', ink: '#1D4FA8', line: '#1D4FA8', main: '#FFB02E', alt: '#F0483E', cols: ['#F0483E', '#FF9A2E', '#38A85B', '#2F7DE1', '#B455D6'] },
  };
  // 多色款：從鮮豔色裡挑 5 個，跟底色、彼此都分得開，再照彩虹順序排
  const VIVID = ['#FF3E7F', '#FF6FC4', '#FF8A1F', '#FFB9E2', '#FFE23D', '#D7FF3E', '#35C75A', '#4BF0C8', '#3EE7FF', '#2F7DFF', '#8A3BFF', '#B58CFF', '#2A1580', '#8C0F4F', '#FFFFFF'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lab = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), f = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
    const x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot((p[0] - q[0]) * 1.4, p[1] - q[1], p[2] - q[2]); };
  const hue = h => { const [, a, b] = lab(h); return (Math.atan2(b, a) * 180 / Math.PI + 375) % 360; };
  Object.values(PALS).forEach(P => {
    if (P.cols) return;
    const dark = lab(P.bg)[0] < 48, pool = VIVID.filter(c => dE(c, P.bg) > 62 && !(dark && lab(c)[0] < 45)), out = [P.main];
    while (out.length < 5 && pool.length) { pool.sort((a, b) => Math.min(...out.map(c => dE(b, c))) - Math.min(...out.map(c => dE(a, c)))); out.push(pool.shift()); }
    P.cols = out.sort((a, b) => hue(a) - hue(b));
  });
  const WORDS = ['run', 'go!', '跑', '好累', '還在跑'];

  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v * t + q[i] * (1 - t)).toString(16).padStart(2, '0')).join(''); };
  const lum = c => { const [a, b, d] = rgb(c); return (a * .299 + b * .587 + d * .114) / 255; };
  const palOf = (look, pal) => PALS[pal] || PALS[(LOOKS[look] || LOOKS.jelly).pal];
  const SMALL = FONTS.chewy;   // 小字一律用 Chewy：另外兩款的 B 太像 6、8
  const fontOf = k => FONTS[k] || FONTS.cherry;
  const css = (f, z) => `${f.w} ${(z * f.z).toFixed(2)}px "${f.fam}", ui-rounded, "Arial Rounded MT Bold", ${CJK}`;
  const loadFont = k => document.fonts && document.fonts.load ? Promise.all([fontOf(k), SMALL].map(f => document.fonts.load(`${f.w} 20px "${f.fam}"`, '13.8K BPM'))).catch(() => {}) : Promise.resolve();

  /* ---------- 路線幾何 ---------- */
  function flat(points) { // 經緯度 → 平面（往北是上）
    const k = Math.cos(points.reduce((a, p) => a + p[0], 0) / points.length * Math.PI / 180);
    return points.map(p => [p[1] * k, -p[0]]);
  }
  function fit(xy, b) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    xy.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const s = Math.min(b.w / ((x1 - x0) || 1e-9), b.h / ((y1 - y0) || 1e-9));
    return xy.map(([x, y]) => [b.cx + (x - (x0 + x1) / 2) * s, b.cy + (y - (y0 + y1) / 2) * s]);
  }
  function even(p, step) { // 重新取點：每隔固定距離一點
    const o = [p[0]]; let need = step;
    for (let i = 1; i < p.length; i++) {
      let a = p[i - 1]; const b = p[i]; let l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (l >= need) { a = [a[0] + (b[0] - a[0]) * need / l, a[1] + (b[1] - a[1]) * need / l]; o.push(a); l = Math.hypot(b[0] - a[0], b[1] - a[1]); need = step; }
      need -= l;
    }
    return o;
  }
  // 重複走過的地方（繞操場、原路折返）：找出第一次經過的點，燈泡、條紋、反光只畫一次，不會疊成一團
  function firstPass(p, r) {
    const cell = new Map(), pos = new Array(p.length), fresh = new Array(p.length); let u = 0;
    for (let i = 0; i < p.length; i++) {
      const cx = Math.floor(p[i][0] / r), cy = Math.floor(p[i][1] / r); let hit = -1, best = r;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of cell.get((cx + a) * 4096 + cy + b) || []) {
        if (j > i - r * 3) continue;
        const d = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]); if (d < best) { best = d; hit = j; }
      }
      fresh[i] = hit < 0; pos[i] = hit < 0 ? u++ : pos[hit];
      if (hit < 0) { const k = cx * 4096 + cy; if (cell.has(k)) cell.get(k).push(i); else cell.set(k, [i]); }
    }
    return { pos, fresh, u: Math.max(1, u) };
  }
  const smooth = (p, n) => p.map((_, i) => { const a = Math.max(0, i - n), b = Math.min(p.length, i + n + 1); let x = 0, y = 0; for (let j = a; j < b; j++) { x += p[j][0]; y += p[j][1]; } return [x / (b - a), y / (b - a)]; });
  const tan = (p, i, n = 5) => { const a = p[Math.max(0, i - n)], b = p[Math.min(p.length - 1, i + n)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const usable = pts => { // 至少要有 40 公尺的範圍才算有路線
    if (!pts || pts.length < 3) return false;
    const la = pts.map(p => p[0]), lo = pts.map(p => p[1]); return Math.max(...la) - Math.min(...la) > 4e-4 || Math.max(...lo) - Math.min(...lo) > 4e-4;
  };
  const SQUIG = Array.from({ length: 80 }, (_, i) => [i * 2, 13 * Math.sin(i / 79 * Math.PI * 5)]);   // 沒有路線時：數字下面的小波浪底線

  const cache = new WeakMap(); // 同一條路線＋同一個框只算一次，影片每一格才畫得快
  function geo(src, isRoute, box) {
    let m = cache.get(src); if (!m) cache.set(src, m = {});
    const k = [box.cx, box.cy, box.w, box.h].join();
    if (m[k]) return m[k];
    const all = even(fit(isRoute ? flat(src) : src, box), 1), f = firstPass(all, 9);
    const soft = even(smooth(all, 13), 1);
    return m[k] = { all, soft, ...f, words: {}, bulbs: firstPass(all, 13).fresh };
  }

  /* ---------- 畫線 ---------- */
  function stroke(g, a, c, w, dash) {
    if (a.length < 2) return;
    g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath();
    a.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.setLineDash([]);
  }
  function runs(n, key) { // 連續相同的一段一段
    const out = []; let s = 0;
    for (let i = 1; i <= n; i++) if (i === n || key(i) !== key(s)) { out.push([s, Math.min(n, i + 1), key(s)]); s = i; }
    return out;
  }
  const jit = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v) - .5; };

  // 字拆成一組一組：有空格就照空格（ho ho ho）；太長的（四個中文字以上）一個字一個字排，短的路線才放得下
  function wordSets(g, word, f, z) {
    const m = c => { g.font = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(c) ? `600 ${z}px ${CJK}` : css(f, z); return [c, g.measureText(c).width + 1.5 * z / 26, g.font]; };
    const S = word.split(/\s+/).filter(Boolean).map(u => [...u].map(m)); if (!S.length) S.push([...'run'].map(m));
    const long = S.some(a => a.reduce((n, q) => n + q[1], 0) > z * 3.4); if (!long) return { S, gap: .3 };
    return { S: S.flatMap(a => [...a.map(q => [q]), [[' ', z * .5, a[0][2]]]]), gap: .04 };
  }

  // 文字繩：把字沿著路線排好（先排好位置，影片才不會跳動）
  function layWords(g, G, word, f, z) {
    const key = word + '|' + f.fam + '|' + z; if (G.words[key]) return G.words[key];
    const T = G.soft, out = []; let { S: all, gap: base } = wordSets(g, word, f, z);
    const lay = gap => {
      const got = []; let at = 2, k = 0, end = 0;
      while (at < T.length) {
        let x = at; const set = all[k % all.length].map(([c, w, font]) => { const m = Math.round(x + w / 2); x += w; return [c, m, font]; });
        if (x > T.length || x <= at) break;
        if (set.some(([, m]) => got.some(o => m - o.m > z * 1.3 && Math.hypot(o.x - T[m][0], o.y - T[m][1]) < z * .85))) { at += 4; continue; }
        set.forEach(([c, m, font]) => { const [tx, ty] = tan(T, m, 8); got.push({ c, m, k, font, x: T[m][0], y: T[m][1], r: Math.atan2(ty, tx) }); });
        k++; end = x; at = x + gap;
      }
      return { got, k, end };
    };
    // 先排一次，再把剩下的空位平均分給字距 → 字剛好排到終點
    let one = lay(z * base);
    if (z > 18 && T.length - one.end > z * 1.2 && T.length < 700) { const v = layWords(g, G, word, f, z - 2); if (T.length - v[v.length - 1]?.m < z * 1.2 || !one.k) return G.words[key] = v; }   // 尾巴空太多：字縮小一點再排
    const two = one.k > 1 ? lay(z * base + (T.length - 3 - one.end) / (one.k - 1)) : one;
    out.push(...(two.k >= one.k ? two : one).got);
    return G.words[key] = out;
  }

  /* ---------- 文字繩＋繞圈 ----------
     河濱跑很長、再去繞操場：操場在圖上只剩一個點，字放不下。
     做法：找出繞圈的那一段 → 放大到寫得下字 → 字跟著跑者一直寫，舊的字讓位給新的。 */
  const span = (A, a, b) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = a; i <= b; i++) { const q = A[i]; if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
  function findLaps(A, st, a, b, N, out) { // A 每 st 一點；繞圈 = 走過的長度遠大於範圍的周長
    const many = (i, j) => { const s = span(A, i, j); return (j - i) * st / (2 * (s.w + s.h) + 1e-6); };
    if (b - a < N * .05 || out.length > 2) return out;
    let best = null;
    for (const R of [6, 12, 24, 48, 90]) {
      if (best) break;
      for (let i = a; i < b; i += 4) {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, j = i;
        for (; j <= b; j++) { const q = A[j]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); if (x1 - x0 > R || y1 - y0 > R) break; }
        j--; if (j - i < N * .05 || (best && j - i <= best[1] - best[0]) || many(i, j) < 1.8) continue;
        best = [i, j];
      }
      if (best) { // 去掉頭尾還沒進操場的那一小段
        const [i, j] = best, c = span(A, i + Math.floor((j - i) * .3), i + Math.floor((j - i) * .7)), px = c.w * .12 + .3, py = c.h * .12 + .3, inn = q => q[0] > c.x0 - px && q[0] < c.x1 + px && q[1] > c.y0 - py && q[1] < c.y1 + py;
        let m = Math.floor((i + j) / 2), u = m, v = m; while (u > a && inn(A[u - 1])) u--; while (v < b && inn(A[v + 1])) v++;
        best = v - u >= N * .05 && many(u, v) >= 1.8 ? [u, v] : null;
      }
    }
    if (!best && a === 0 && b === N - 1 && many(a, b) >= 1.8) best = [a, b];   // 整條都在繞（純操場、來回很多趟）；先找小圈，河濱才不會被當成圈的一部分
    if (!best) return out;
    findLaps(A, st, a, best[0] - 1, N, out); out.push(best); findLaps(A, st, best[1] + 1, b, N, out);
    return out.sort((p, q) => p[0] - q[0]);
  }
  function even3(p, step) { // 同 even，但帶著第三個值（跑到全程的幾成）
    const o = [p[0]]; let need = step;
    for (let i = 1; i < p.length; i++) {
      let a = p[i - 1]; const b = p[i]; let l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (l >= need) { const k = need / l; a = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; o.push(a); l = Math.hypot(b[0] - a[0], b[1] - a[1]); need = step; }
      need -= l;
    }
    return o;
  }
  function lapGeo(src, box) { // 沒有重複的路就回傳 null（照原本的畫）
    let m = cache.get(src); if (!m) cache.set(src, m = {});
    const key = 'lap' + [box.cx, box.cy, box.w, box.h].join(); if (key in m) return m[key];
    const raw = fit(flat(src), box); let len = 0; for (let i = 1; i < raw.length; i++) len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const st = Math.max(.2, len / 1800), A = even(raw, st), N = A.length, found = N > 40 ? findLaps(A, st, 0, N - 1, N, []) : [];
    if (!found.length) { const G = geo(src, true, box); if (G.fresh.filter(Boolean).length > G.all.length * .8) return m[key] = null; }   // 沒有繞圈、也沒有原路折回
    const C = found.map(([a, b]) => {
      const s = span(A, a, b), dim = Math.max(s.w, s.h); let lap = 0, far = false, near = 1e9;
      for (let i = a; i <= b; i++) { const d = Math.hypot(A[i][0] - A[a][0], A[i][1] - A[a][1]); if (d > dim * .5) { if (lap) break; far = true; } else if (far && d < dim * .3 && d < near) { near = d; lap = i - a; } }
      if (!lap) lap = Math.max(4, Math.round((s.w + s.h) * 1.7 / st));
      const n = (b - a) / lap, keep = Math.min(n, Math.max(2, Math.min(4, Math.round((b - a) / N * 5))) + n % 1);   // 影片只有幾秒：最多畫 4 圈，才不會轉到頭暈
      let end = a + Math.round(keep * lap); if (end >= b - lap * .3) end = b; else { let e = end, bd = 1e9; for (let i = Math.max(a, Math.round(end - lap * .3)); i <= Math.min(b, end + lap * .3); i++) { const d = Math.hypot(A[i][0] - A[b][0], A[i][1] - A[b][1]); if (d < bd) { bd = d; e = i; } } end = e; }
      return { a, b, s, dim, lap, end, k: 1, ua: a / (N - 1), ub: b / (N - 1) };
    });
    const build = () => {
      const W = []; let off = [0, 0], since = 0, i = 0;
      const push = (q, u) => W.push([q[0], q[1], u]);
      while (i < N) {
        const c = C.find(x => x.a === i), f = Math.max(0, 1 - since * st / 45), ox = off[0] * f, oy = off[1] * f;   // 圈放大後，離開操場的路慢慢接回原位
        if (!c) { push([A[i][0] + ox, A[i][1] + oy], i / (N - 1)); i++; since++; continue; }
        const e = A[c.a], ex = e[0] + ox, ey = e[1] + oy; let q = e;
        for (let j = c.a; j <= Math.min(c.end, c.b); j++) { q = [ex + (A[j][0] - e[0]) * c.k, ey + (A[j][1] - e[1]) * c.k]; push(q, c.ua + (c.ub - c.ua) * (j - c.a) / (c.end - c.a)); }
        off = [q[0] - A[c.b][0], q[1] - A[c.b][1]]; since = 0; i = c.b + 1;
      }
      const s = span(W, 0, W.length - 1); return { W, s, z: Math.min(box.w / (s.w || 1e-9), box.h / (s.h || 1e-9)) };
    };
    let B = build();
    for (let t = 0; t < 8; t++) { C.forEach(c => { const w = c.dim * B.z, h = Math.min(c.s.w, c.s.h) * B.z; c.k = Math.max(1, Math.min(72 / w, 40), Math.min(44 / (h || 1e-9), 100 / w)); }); B = build(); }
    const P = even3(B.W.map(q => [box.cx + (q[0] - B.s.cx) * B.z, box.cy + (q[1] - B.s.cy) * B.z, q[2]]), 1), inC = u => C.find(c => u >= c.ua && u <= c.ub);
    const T = even3(P.map((q, i) => { const c0 = inC(q[2]); let n = c0 ? Math.max(5, Math.min(13, Math.round(c0.dim * c0.k * B.z * .07))) : 13; if (!c0) for (let j = 1; j < 13; j++) if ((P[i - j] && inC(P[i - j][2])) || (P[i + j] && inC(P[i + j][2]))) { n = Math.max(6, j); break; } const lo = Math.max(0, i - n), hi = Math.min(P.length, i + n + 1); let x = 0, y = 0; for (let j = lo; j < hi; j++) { x += P[j][0]; y += P[j][1]; } return [x / (hi - lo), y / (hi - lo), q[2]]; }), 1);
    const rings = C.map(c => { let a = T.findIndex(q => q[2] >= c.ua), b = T.length - 1; while (b > a && T[b][2] > c.ub) b--; const s = span(T, a, b), lap = Math.max(20, (b - a) / ((c.end - c.a) / c.lap)); return { a, b, lap, z: Math.max(17, Math.min(26, Math.max(s.w, s.h) * .27, Math.max(17, Math.min(s.w, s.h) * .45))) }; });
    return m[key] = { T, rings, words: {} };
  }
  function lapWords(g, R, word, f, z) {
    const key = word + '|' + f.fam; if (R.words[key]) return R.words[key];
    const T = R.T, free = [], ring = R.rings.map(() => []), size = v => wordSets(g, word, f, v).S, base = wordSets(g, word, f, z).gap;
    const wide = a => a.reduce((n, q) => n + q[1], 0), put = (list, set, x, k) => set.forEach(([c, w, font]) => { const m = Math.min(T.length - 1, Math.round(x + w / 2)); x += w; const [tx, ty] = tan(T, m, 6); list.push({ c, m, k, w, font, x: T[m][0], y: T[m][1], r: Math.atan2(ty, tx) }); });
    const folded = l => l.some((e, i) => l.some((v, j) => j < i && Math.hypot(e.x - v.x, e.y - v.y) < (e.w + v.w) / 2 * .74));   // 字剛好落在掉頭的地方會折在一起 → 換位置
    // 圈裡：一圈剛好放整數個字，一直寫到最後一圈
    R.rings.forEach((q, i) => {
      const S = size(q.z), avg = S.reduce((n, a) => n + wide(a), 0) / S.length, n = Math.max(1, Math.floor(q.lap / (avg + q.z * base))), gap = n * (avg + q.z * base) <= q.lap ? q.lap / n - avg : q.z * base;
      let x = q.b, k = 0; const got = [];   // 從終點往回排，最後一圈才會完整
      while (x > q.a) { const set = S[(k % S.length + S.length) % S.length], w = wide(set); if (x - w < q.a) break; let one = null; for (const v of [0, 4, -4, 8, -8, 12, -12, 17, 22]) { const l = [], at = x - w - gap / 2 - v; if (at < q.a || at + w > q.b + 1) continue; put(l, set, at, k); if (!folded(l)) { one = l; break; } } if (one) got.push(...one); x -= w + gap; k--; }
      ring[i] = got.sort((a, b) => a.m - b.m);
    });
    // 圈外：避開圈；遇到交叉路口就往前挪，整段重複（原路折回）就用新的字蓋掉舊的
    const S = size(z), pts = R.rings.flatMap((q, j) => T.slice(Math.max(q.a, Math.floor(q.b - q.lap)), q.b + 1).filter((_, i) => i % 3 === 0).map(p => [p[0], p[1], q.z, j]));
    const meet = (l, i) => { let m = Infinity; for (let j = i; j < ring.length; j++) for (const v of ring[j]) if (v.m < m && l.some(e => Math.hypot(v.x - e.x, v.y - e.y) < (v.w + e.w) / 2 + 1)) m = v.m; return m; };   // 還沒開始繞的圈：先照寫，等圈寫到這裡再讓位
    const hits = (got, v) => v.dead > got[0].m && got.find(o => v.set.some(e => o.m - e.m > z * 1.3 && Math.hypot(o.x - e.x, o.y - e.y) < z * .9));
    let from = 0, k = 0;
    [...R.rings, { a: T.length, b: T.length }].forEach((q, qi) => {
      const avg = S.reduce((n, a) => n + wide(a), 0) / S.length, room = q.a - from - 4, fitN = Math.max(1, Math.floor((room + z * base) / (avg + z * base))), gap = Math.max(z * base, Math.min(z * (base + .5), room / fitN - avg));   // 空位平均分給字距
      let at = from + 2 + (gap - z * base) / 2;
      while (at < q.a) {
        const set = S[k % S.length], w = wide(set); let spot = null, over = null;
        for (let x = at; x < at + 72 && x + w <= q.a; x += 4) {
          const got = []; put(got, set, x, k); if (folded(got)) continue;
          if (got.some(o => pts.some(p => p[3] < qi && Math.hypot(o.x - p[0], o.y - p[1]) < (z + p[2]) * .43))) continue;
          if (!free.some(v => hits(got, v))) { spot = [x, got]; break; }
          if (!over) over = [x, got];
        }
        if (spot && over && spot[0] - at > 40) spot = over;
        spot = spot || over; if (!spot) { at += 72; continue; }
        free.forEach(v => { const o = hits(spot[1], v); if (o) v.dead = Math.min(v.dead, ...spot[1].map(e => e.m)); });
        free.push({ set: spot[1], dead: meet(spot[1], qi) }); k++; at = spot[0] + w + gap;
      }
      from = q.b;
    });
    const words = ring.map(l => { const by = new Map(); l.forEach(e => { if (!by.has(e.k)) by.set(e.k, []); by.get(e.k).push(e); }); return [...by.values()]; });
    // 存成圖、影片定格用：整條路線都要有字。沿路檢查一遍，哪一段空著就補一個字進去
    const fin = free.filter(v => v.dead === Infinity).flatMap(v => v.set), clash = l => l.some(e => fin.some(v => Math.hypot(v.x - e.x, v.y - e.y) < (v.w + e.w) / 2 + 2));
    R.rings.forEach((q, i) => fin.push(...ringShow(q, words[i], q.b + 1, q.lap * 1.7)));
    const Z = R.rings.map(q => size(q.z)); let n = 0;
    for (let x = 1; x < T.length; x += 3) {
      const i = R.rings.findIndex(q => x >= q.a && x <= q.b), set = (i < 0 ? S : Z[i])[n % S.length], w = wide(set); if (x + w > T.length) break;
      const l = []; put(l, set, x, 1e6 + n); if (folded(l) || clash(l)) continue;
      fin.push(...l); n++; x += w;
    }
    return R.words[key] = { free, ring: words, fin };
  }
  function ringShow(q, list, end, keep) { // 圈裡：最新的字優先，碰到的舊字讓位
    const got = [];
    for (let j = list.length - 1; j >= 0; j--) {
      const w = list[j].filter(e => e.m < end); if (!w.length) continue;
      if (list[j][0].m < end - keep) break;
      if (w.some(e => got.some(v => v.m - e.m > q.z * 1.4 && Math.hypot(v.x - e.x, v.y - e.y) < (v.w + e.w) / 2 + 1))) continue;
      got.push(...w);
    }
    return got;
  }
  function paintLaps(g, R, L, o, f, p) {
    const T = R.T, W = lapWords(g, R, o.word || 'run', f, R.rings.length ? 21 : 26); let now = T.length - 1; if (p < 1) { now = T.findIndex(q => q[2] >= p); if (now < 0) now = T.length - 1; }
    let show = W.fin;
    if (p < 1) {
      show = []; W.free.forEach(v => { if (now <= v.dead) show.push(...v.set.filter(e => e.m < now)); });
      R.rings.forEach((q, i) => { const done = now > q.b; show.push(...ringShow(q, W.ring[i], done ? q.b + 1 : now, done ? q.lap * 1.7 : q.lap * .74)); });   // 還在繞的時候，前面留一段空白，看得出字正在寫
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    show.forEach(w => { g.save(); g.translate(w.x, w.y); g.rotate(w.r); g.font = w.font; if (o.cut) { g.strokeStyle = L.bg; g.lineWidth = 6; g.strokeText(w.c, 0, 0); } g.fillStyle = L.ink; g.fillText(w.c, 0, 0); g.restore(); });
    if (p < 1) dot(g, T[now], L);
  }

  const PAINT = {
    jelly(g, G, n, L) {
      const P = G.all.slice(0, n);
      stroke(g, P, L.line, 21); stroke(g, P, L.main, 15);
      runs(n, i => G.fresh[i]).forEach(([a, b, ok]) => ok && b - a > 8 && stroke(g, G.all.slice(a, b).map(q => [q[0] - 2.6, q[1] - 3]), '#FFFFFF', 3, [26, 15]));
    },
    candy(g, G, n, L) {
      runs(n, i => Math.min(L.cols.length - 1, Math.floor(G.pos[i] / G.u * L.cols.length))).forEach(([a, b, c]) => stroke(g, G.all.slice(a, b), L.cols[c], 13));
    },
    crayon(g, G, n, L) { // 重複的圈不重畫（操場 25 圈才不會卡），接頭多畫 4 點
      runs(n, i => G.fresh[i] ? Math.min(L.cols.length - 1, Math.floor(G.pos[i] / G.u * L.cols.length)) : -1).forEach(([a0, b0, c]) => {
        if (c < 0) return; const a = Math.max(0, a0 - 4), b = Math.min(n, b0 + 4);
        for (let j = -3; j < 4; j++) {
          const s = []; for (let i = a; i < b; i += 3) { const [tx, ty] = tan(G.all, i), q = G.all[i], o = j * 2.1; s.push([q[0] - ty * o + jit(i, j) * 2.6, q[1] + tx * o + jit(i, j + 9) * 2.6]); }
          stroke(g, s, L.cols[c], 1.8);
        }
      });
    },
    rope(g, G, n, L, o, f) {
      const m = n / G.all.length * G.soft.length, ws = layWords(g, G, o.word || 'run', f, o.z || 26);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      ws.forEach(w => { if (w.m >= m && n < G.all.length) return; g.save(); g.translate(w.x, w.y); g.rotate(w.r); g.font = w.font; if (o.cut) { g.strokeStyle = L.bg; g.lineWidth = 6; g.strokeText(w.c, 0, 0); } g.fillStyle = L.ink; g.fillText(w.c, 0, 0); g.restore(); });
    },
    lights(g, G, n, L, o) {
      const t = o.t || 0; stroke(g, G.all, L.line, 2.5);
      for (let i = 8, k = 0; i < G.all.length; i += 17, k++) {
        if (!G.bulbs[i]) continue;
        const [tx, ty] = tan(G.all, i), d = k % 2 ? 1 : -1, x = G.all[i][0] - ty * d * 7, y = G.all[i][1] + tx * d * 7, on = i < n, c = L.cols[k % L.cols.length];
        if (on && Math.sin(t * 4 + k * 2.1) > -.3) { g.globalAlpha = .28; g.fillStyle = c; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.globalAlpha = 1; }
        g.save(); g.translate(x, y); g.rotate(Math.atan2(tx * d, -ty * d) - Math.PI / 2);
        g.fillStyle = L.line; g.fillRect(-2.5, -8, 5, 4); g.fillStyle = on ? c : L.line; g.beginPath(); g.ellipse(0, 0, 4.8, 6.6, 0, 0, 7); g.fill(); g.restore();
      }
    },
    cane(g, G, n, L) {
      const P = G.all.slice(0, n); stroke(g, P, L.line, 22); stroke(g, P, L.main, 17); g.lineCap = 'butt';
      for (let i = 5; i < n - 4; i++) {
        if (!G.fresh[i] || G.pos[i] % 15 !== 5) continue;
        const [tx, ty] = tan(G.all, i), q = G.all[i];
        stroke(g, [[q[0] + ty * 8.3 - tx * 4, q[1] - tx * 8.3 - ty * 4], [q[0] - ty * 8.3 + tx * 4, q[1] + tx * 8.3 + ty * 4]], L.alt, 6.5);
      }
      g.lineCap = 'round';
    },
  };

  // 野溪溫泉：路線是一條溫泉溪，兩岸圓石頭，熱氣往上飄
  PAINT.onsen = (g, G, n, L, o) => {
    const P = G.all.slice(0, n), t = o.t || 0, rock = [mix(L.ink, L.bg, .34), mix(L.ink, L.bg, .62), L.line, mix(L.ink, L.bg, .34), mix(L.ink, L.bg, .5), L.alt];
    stroke(g, P, L.line, 23);
    for (let i = 4, k = 0; i < n; i += 13, k++) {
      if (!G.fresh[i]) continue;
      const [tx, ty] = tan(G.all, i);
      [-1, 1].forEach(d => { const v = jit(k, d + 3), q = 11.5 + v * 2, x = G.all[i][0] - ty * d * q, y = G.all[i][1] + tx * d * q;
        g.fillStyle = rock[Math.floor((jit(k + 5, d) + .5) * rock.length)]; g.beginPath(); g.ellipse(x, y, 6.6 + v * 2.6, 4.8 + v * 1.4, Math.atan2(ty, tx) + v * .8, 0, 7); g.fill(); });
    }
    stroke(g, P, L.main, 14);
    runs(n, i => G.fresh[i]).forEach(([a, b, ok]) => ok && b - a > 8 && stroke(g, G.all.slice(a, b).map((q, i) => { const [tx, ty] = tan(G.all, a + i), w = 2.6 * Math.sin((a + i) * .16 - t * 3); return [q[0] - ty * w, q[1] + tx * w]; }), '#FFFFFF', 2.2, [15, 17]));
    if (o.mini) return;
    const top = []; for (let i = 0; i < n; i++) if (G.fresh[i]) top.push(i);
    const m = 7; // 熱氣：一縷一縷，越高越淡
    for (let k = 0; k < m; k++) {
      const at = Math.floor((k + .5) / m * G.u); if (at >= top.length) continue;
      const [x, y] = G.all[top[at]], up = (t * .35 + k * .37) % 1, h = 26, y0 = y - 9 - up * 15, a = [];
      for (let j = 0; j <= 14; j++) a.push([x + 4.2 * Math.sin(j / 14 * 6.6 + k + t * 1.5), y0 - j / 14 * h]);
      g.globalAlpha = .9 * Math.sin(Math.PI * (.12 + up * .84)); stroke(g, a, '#FFFFFF', 3.6); g.globalAlpha = 1;
    }
  };
  function snow(g, t, c) {
    g.fillStyle = c;
    for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 67 + 9 * Math.sin(t + i) + 240) % 240, (i * 41 + t * (9 + i % 4 * 3)) % 200, 1 + i % 3 * .5, 0, 7); g.fill(); }
  }
  function label(g, s, y, z, f, L, cut, max = 208) {
    if (!s) return;
    g.font = css(f, z); const w = g.measureText(s).width; if (w > max) { z *= max / w; g.font = css(f, z); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (cut) { g.strokeStyle = L.bg; g.lineWidth = Math.max(5, z * .16); g.strokeText(s, 120, y); }   // 去背：字外面加一圈底色，貼在照片上也看得清楚
    g.fillStyle = L.ink; g.fillText(s, 120, y);
  }

  /* ---------- 高度圖 ---------- */
  const BOX = { cx: 120, cy: 118, w: 176, h: 112 }, GROUND = 192, profs = new WeakMap();
  function prof(elev, ascent, rope) { // 剖面 → 圖上的點；gain = 到這一點為止爬了多少（最後剛好等於總爬升）
    const hit = profs.get(elev); if (hit && hit.asc === ascent && hit.rope === rope) return hit;
    const h = elev.map(q => q[1]), sm = h.map((v, i) => (i && i < h.length - 1 ? (h[i - 1] + v * 2 + h[i + 1]) / 4 : v)), hi = h.indexOf(Math.max(...h)); sm[hi] = h[hi];
    if (rope) { const w = 9, a = sm.slice(); a.forEach((_, i) => { let t = 0, c = 0; for (let j = -w; j <= w; j++) { const v = a[i + j]; if (v != null) { const q = w + 1 - Math.abs(j); t += v * q; c += q; } } sm[i] = t / c; }); }   // 文字繩：山形放緩，字才不會疊在一起
    const H = rope ? 74 : BOX.h, max = Math.max(...sm), top = rope ? sm.indexOf(max) : hi;
    const lo = Math.min(...sm), pts = sm.map((v, i) => [BOX.cx - BOX.w / 2 + BOX.w * i / (sm.length - 1), BOX.cy + BOX.h / 2 - H * (v - lo) / (max - lo || 1)]);
    let g = 0, base = h[0]; const gain = h.map(v => { if (v - base > 3) { g += v - base; base = v; } else if (v < base - 3) base = v; return g; });
    const k = ascent && g ? ascent / g : 1, P = { asc: ascent, rope, pts, hi: top, top: h[hi], total: Math.round(g * k), gain: gain.map(v => v * k) };
    profs.set(elev, P); return P;
  }
  function paintAlt(g, L, f, o, p) {
    const E = prof(o.elev, o.ascent, o.look === 'rope'), G = geo(E.pts, false, BOX), n = Math.max(2, Math.round(G.all.length * p)), P = G.all.slice(0, n), end = P[P.length - 1];
    // 山：路線下面填一塊同色系，影片裡跟著長出來
    g.fillStyle = lum(L.bg) > .85 ? mix(L.main, L.bg, .3) : mix('#FFFFFF', L.bg, lum(L.bg) > .4 ? .42 : .2); g.beginPath(); g.moveTo(P[0][0], GROUND); P.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(end[0], GROUND); g.closePath(); g.fill();
    (PAINT[o.look] || PAINT.jelly)(g, G, n, L, o, f);
    const at = Math.min(E.pts.length - 1, Math.max(0, Math.round((end[0] - E.pts[0][0]) / BOX.w * (E.pts.length - 1)))), pk = E.pts[E.hi];
    if (p >= 1 || at >= E.hi) { // 山頂：小旗子＋海拔
      const x = pk[0], y = pk[1] - (o.look === 'rope' ? 23 : 9);
      g.strokeStyle = L.ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 19); g.stroke();
      g.fillStyle = L.alt === L.bg ? L.main : L.alt; g.strokeStyle = L.ink; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 14, y - 15); g.lineTo(x, y - 10); g.closePath(); g.fill(); g.stroke();
      const s = `${E.top.toLocaleString('en-US')} m`; g.font = css(SMALL, 17); const w = g.measureText(s).width / 2, tx = x > 150 ? x - w - 7 : x + w + 20;
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.strokeStyle = L.bg; g.lineWidth = 5; g.strokeText(s, tx, y - 9); g.fillStyle = L.ink; g.fillText(s, tx, y - 9);   // 外圈底色：熱氣、雪花不會壓到數字
    }
    if (p < 1) dot(g, end, L);
    if (o.showBig !== false) label(g, `+${Math.round(p < 1 ? E.gain[at] : E.total).toLocaleString('en-US')} m`, o.small ? 251 : 262, 56, f, L, o.cut);
    label(g, o.small, o.showBig !== false ? 282 : 246, 24, SMALL, L, o.cut, 200);
  }
  function dot(g, q, L) { g.fillStyle = '#FFFFFF'; g.strokeStyle = L.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(q[0], q[1], 7, 0, 7); g.fill(); g.stroke(); }

  // 畫一張（w × h 像素，4:5）。o = { look, pal, font, points, big, small, word, p 進度 0–1, t 秒, cut 去背 }
  function paint(g, w, h, o) {
    const L = palOf(o.look, o.pal), f = fontOf(o.font), p = o.p == null ? 1 : o.p, has = usable(o.points);
    g.setTransform(w / 240, 0, 0, h / 300, 0, 0); g.clearRect(0, 0, 240, 300); g.lineCap = g.lineJoin = 'round';
    if (!o.cut) { g.fillStyle = L.bg; g.fillRect(0, 0, 240, 300); if (o.look === 'lights') snow(g, o.t || 0, L.main); }
    if (o.elev) return paintAlt(g, L, f, o, p);
    const txt = !!o.big, box = has ? (txt ? { cx: 120, cy: 103, w: 182, h: o.small ? 158 : 166 } : { cx: 120, cy: o.small ? 134 : 150, w: 194, h: o.small ? 206 : 240 }) : { cx: 120, cy: 222, w: 150, h: 26 };
    const laps = has && o.look === 'rope' ? lapGeo(o.points, box) : null;
    if (laps) { paintLaps(g, laps, L, o, f, p); label(g, o.big, o.small ? 254 : 268, 66, f, L, o.cut); label(g, o.small, 283, 25, SMALL, L, o.cut, 190); return; }
    const G = geo(has ? o.points : SQUIG, has, box), n = Math.max(2, Math.round(G.all.length * p));
    (PAINT[o.look] || PAINT.jelly)(g, G, n, L, has ? o : Object.assign({}, o, { mini: true }), f);   // 沒有路線時不放熱氣，才不會蓋到數字
    if (p < 1) { const q = (o.look === 'rope' ? G.soft[Math.min(G.soft.length - 1, Math.round(G.soft.length * p))] : G.all[n - 1]); dot(g, q, L); }
    if (has) { label(g, o.big, o.small ? 254 : 268, 66, f, L, o.cut); label(g, o.small, 283, 25, SMALL, L, o.cut, 190); }
    else { label(g, o.big, o.small ? 142 : 160, 96, f, L, o.cut, 212); label(g, o.small, 184, 31, SMALL, L, o.cut, 200); }
  }
  function draw(canvas, o) { canvas.width = o.w || 1080; canvas.height = Math.round(canvas.width * 1.25); paint(canvas.getContext('2d'), canvas.width, canvas.height, o); return canvas; }

  // 全年路線一張圖：每次跑步一條小路線，照日期排成格子。o = { look, pal, font, routes, big, small, cut }
  function poster(canvas, o) {
    const W = canvas.width = o.w || 1080, g = canvas.getContext('2d'), L = palOf(o.look, o.pal), f = fontOf(o.font), n = o.routes.length; canvas.height = Math.round(W * 1.25);
    g.setTransform(W / 240, 0, 0, W / 240, 0, 0); g.clearRect(0, 0, 240, 300); g.lineCap = g.lineJoin = 'round';
    if (!o.cut) { g.fillStyle = L.bg; g.fillRect(0, 0, 240, 300); }
    const AW = 214, AH = 194; let c = 1, s = 0;
    for (let i = 1; i <= n; i++) { const v = Math.min(AW / i, AH / Math.ceil(n / i), 120); if (v > s + 1e-6) { s = v; c = i; } }
    const rows = Math.ceil(n / c), lw = Math.max(1.1, Math.min(13, s * .13)), top = 12 + (AH - rows * s) / 2;
    const cols = [L.main, ...L.cols.filter(x => x !== L.main)];
    o.routes.forEach((pts, i) => {
      const row = Math.floor(i / c), inRow = row === rows - 1 ? n - c * (rows - 1) : c, x = 120 - inRow * s / 2 + (i % c + .5) * s, y = top + (row + .5) * s;
      const p = fit(flat(pts), { cx: x, cy: y, w: s * .72, h: s * .72 }), a = [p[0]];
      p.forEach(q => { const z = a[a.length - 1]; if (Math.hypot(q[0] - z[0], q[1] - z[1]) > .35) a.push(q); }); if (a.length < 2) a.push(p[p.length - 1]);
      const col = cols[(i % c + row * 2) % cols.length];
      if (o.look === 'jelly') { stroke(g, a, L.line, lw * 1.5); stroke(g, a, col, lw); if (s > 34) stroke(g, a.map(q => [q[0] - lw * .16, q[1] - lw * .18]), '#FFFFFF', lw * .18, [lw * 1.7, lw * 1.1]); }
      else if (o.look === 'crayon') [-1, 0, 1].forEach(j => stroke(g, a.map((q, m) => [q[0] + j * lw * .3 + jit(m, j) * lw * .4, q[1] + j * lw * .25 + jit(m, j + 5) * lw * .4]), col, lw * .5));
      else stroke(g, a, col, lw);
    });
    label(g, o.big, 250, 50, f, L, o.cut, 214); label(g, o.small, 281, 23, SMALL, L, o.cut, 200);
    return canvas;
  }

  // 風格小圖：只有底色＋一小段線
  function thumb(canvas, look, pal, font, word) {
    const g = canvas.getContext('2d'), L = palOf(look, pal), s = canvas.width / 100;
    g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, 100, 100); g.lineCap = g.lineJoin = 'round'; g.fillStyle = L.bg; g.fillRect(0, 0, 100, 100);
    const G = geo(THUMB, false, { cx: 50, cy: 50, w: 64, h: 56 }); PAINT[look](g, G, G.all.length, L, { word: word || 'run', t: 0, mini: true, z: 17 }, fontOf(font));
  }
  const THUMB = Array.from({ length: 90 }, (_, i) => { const t = i / 89; return [t * 64, 26 * Math.sin(t * 7.4 + .4) * (1 - t * .25)]; });

  return { LOOKS, PALS, FONTS, WORDS, paint, draw, poster, thumb, usable, loadFont, dE };
})();
