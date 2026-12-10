// 每個人自己的課表：主人用原本的 37 天全馬課表；朋友在新手設定裡自動排一份
'use strict';

const UR_PROFILE = (() => {
  try {
    const d = JSON.parse(localStorage.getItem('ur:data:v1') || 'null');
    if (!d) return null;
    if (d.prefs && d.prefs.profile) return d.prefs.profile;
    if (d.meta && d.meta.seeded) return { mode: 'owner' };   // 舊版就在用的手機＝主人
  } catch (e) { /* ignore */ }
  return null;
})();
const NEED_ONBOARD = !UR_PROFILE;
const IS_OWNER = !!(UR_PROFILE && UR_PROFILE.mode === 'owner');
// 使用方式：owner 主人課表、race 比賽課表、free 各種運動自由記錄、walk 散步就好
const UR_MODE = UR_PROFILE ? UR_PROFILE.mode : null;
const IS_WALK = UR_MODE === 'walk';
const NO_PLAN = !!UR_PROFILE && !IS_OWNER && UR_MODE !== 'race';

const RACE_DIST = {
  '5k': { name: '5K', km: 5, peak: 25, long: 10, taper: 1, rep: ['8×400m', '5×800m'], tempo: [12, 20] },
  '10k': { name: '10K', km: 10, peak: 35, long: 15, taper: 1, rep: ['8×400m', '6×800m'], tempo: [15, 25] },
  half: { name: '半馬', km: 21.0975, peak: 45, long: 19, taper: 2, rep: ['5×800m', '6×1000m'], tempo: [20, 30] },
  full: { name: '全馬', km: 42.195, peak: 60, long: 32, taper: 2, rep: ['5×1000m', '6×1000m'], tempo: [20, 35] },
};
const BASE_KM = { 0: 8, 1: 15, 2: 27, 3: 40 };
const CROSS_NAME = { trail: '越野跑', hike: '爬山', walk: '健走', bike: '騎車', swim: '游泳', paddle: '划船', climb: '攀岩', gym: '重訓', yoga: '瑜伽', ball: '打球', dance: '跳舞' };
// 每週哪幾天練（0＝週一）：Q 品質課、E 輕鬆跑、R 恢復跑、T 第二堂品質課、L 長跑
const DAY_LAYOUT = {
  3: { 1: 'Q', 3: 'E', 6: 'L' },
  4: { 1: 'Q', 3: 'E', 5: 'R', 6: 'L' },
  5: { 0: 'R', 1: 'Q', 3: 'E', 5: 'E', 6: 'L' },
  6: { 0: 'R', 1: 'Q', 2: 'E', 3: 'T', 5: 'E', 6: 'L' },
};

function genPlan(pr) {
  const D = RACE_DIST[pr.dist] || RACE_DIST.half;
  const ds = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
  const fmt = t => t.toISOString().slice(0, 10);
  const add = (s, n) => { const t = ds(s); t.setUTCDate(t.getUTCDate() + n); return fmt(t); };
  const diff = (a, b) => Math.round((ds(b) - ds(a)) / 86400000);
  const race = pr.date;
  let start = pr.start || race;
  if (diff(start, race) > 18 * 7) { start = add(race, -18 * 7); start = add(start, -((ds(start).getUTCDay() + 6) % 7)); }
  if (start > race) start = race;
  const mon = s => add(s, -((ds(s).getUTCDay() + 6) % 7));
  const weeks = [];
  for (let m = mon(start); m <= race; m = add(m, 7)) weeks.push(m);
  const N = weeks.length, taperN = Math.min(D.taper, Math.max(0, N - 1)), trainN = Math.max(1, N - taperN);
  const base = BASE_KM[pr.base] != null ? BASE_KM[pr.base] : 15;
  const days = DAY_LAYOUT[pr.days] ? pr.days : 4;
  const peak = Math.max(base, Math.min(D.peak, base * Math.pow(1.1, trainN), days * 12));
  const cross = (pr.fav || []).find(k => CROSS_NAME[k]);
  const r05 = x => Math.max(2, Math.round(x * 2) / 2);
  const plan = [], wk = [];
  weeks.forEach((m, i) => {
    const phase = i >= N - taperN ? 'taper' : (i / trainN < 0.4 ? 'base' : i / trainN < 0.8 ? 'build' : 'peak');
    let vol = base + (peak - base) * (trainN > 1 ? Math.min(1, i / (trainN - 1)) : 1);
    if (phase !== 'taper' && i % 4 === 3) vol *= 0.8;
    if (phase === 'taper') vol = peak * (i === N - 1 ? 0.45 : 0.7);
    const L = r05(Math.min(D.long, vol * (D.km > 20 ? 0.36 : 0.3))), Q = r05(vol * 0.2);
    const lay = DAY_LAYOUT[days], easySlots = Object.values(lay).filter(x => 'ERT'.includes(x)).length || 1;
    const E = r05(Math.max(3, (vol - L - Q) / easySlots));
    const hard = phase === 'build' || phase === 'peak';
    const repIdx = phase === 'peak' ? 1 : 0, tMin = D.tempo[phase === 'peak' ? 1 : 0];
    const from = i === 0 ? start : m, to = i === N - 1 ? race : add(m, 6);
    wk.push({ n: i + 1, from, to, name: `第 ${i + 1} 週・${{ base: '打底期', build: '加量期', peak: '巔峰期', taper: '賽前減量' }[phase]}` });
    let crossUsed = false;
    for (let k = 0; k < 7; k++) {
      const d = add(m, k);
      if (d < start || d > race) continue;
      const left = diff(d, race);
      let slot = lay[k];
      if (left === 0) { plan.push({ d, t: 'race', title: `${D.name} 比賽日`, km: D.km, pace: '依目標配速，前段保守', todo: `${D.name} 比賽！`, tip: '前段忍住別衝，後段才有力氣。享受比賽！' }); continue; }
      if (left === 1) { plan.push(days >= 4 ? { d, t: 'shake', title: '賽前試跑', km: 3, pace: '超輕鬆', todo: '輕鬆跑 15–20 分鐘＋裝備檢查', tip: '別上號碼布、確認鞋襪和補給。' } : { d, t: 'rest', title: '賽前休息', km: 0, pace: '休息', todo: '休息、整理裝備', tip: '早點睡，明天見真章。' }); continue; }
      if (phase === 'taper' && left <= 6 && slot === 'L') slot = 'E';
      if (phase === 'taper' && left <= 3 && slot && slot !== 'Q') slot = left === 2 ? null : 'R';
      if (!slot) {
        if (cross && !crossUsed && (k === 2 || k === 4) && left > 6) {
          crossUsed = true;
          plan.push({ d, t: 'cross', sport: cross, title: `${CROSS_NAME[cross]}・交叉訓練`, km: 0, pace: '輕鬆到中等', todo: `${CROSS_NAME[cross]} 30–60 分鐘（不想動就休息）`, tip: '換個運動練心肺，讓跑步用到的肌肉喘口氣。' });
        } else plan.push({ d, t: 'rest', title: '休息', km: 0, pace: '休息', todo: '休息，或做今天的保養動作', tip: '恢復也是訓練的一部分。' });
        continue;
      }
      if (slot === 'L') plan.push({ d, t: 'long', title: `長跑 ${L}K`, km: L, pace: '輕鬆穩定，最後幾公里可稍快', todo: `${L} km 長跑${L >= 15 ? '，每 40–45 分鐘補給一次' : ''}`, tip: '長跑練的是耐力，慢一點沒關係，跑完最重要。' });
      else if (slot === 'R') plan.push({ d, t: 'recovery', title: '恢復跑', km: r05(E * 0.7), pace: '比輕鬆跑再慢一點', todo: `輕鬆慢跑 ${r05(E * 0.7)} km`, tip: '只是讓腿動一動、促進循環，不追速度。' });
      else if (slot === 'E' || (slot === 'T' && !hard)) plan.push({ d, t: 'easy', title: `輕鬆跑 ${E}K`, km: E, pace: '輕鬆、能聊天的速度', todo: `輕鬆跑 ${E} km`, tip: '大部分的跑步都該這麼輕鬆，有氧底子就是這樣累積的。' });
      else if (phase === 'taper') plan.push({ d, t: 'sharpen', title: '賽前刺激', km: r05(Q * 0.8), pace: '比賽配速，短短幾段', todo: '暖身 2K → 3–4 段比賽配速 400m → 緩和', tip: '保持速度感，但不累積疲勞。' });
      else if (!hard) plan.push({ d, t: 'easy', title: '輕鬆跑＋漸速跑', km: Q, pace: '輕鬆，最後 4 段漸速', todo: `輕鬆跑 ${Q} km → 4×80m 漸速跑`, tip: '打底期先把腳步練輕快，強度之後再加。' });
      else if (slot === 'T' || i % 2 === 1) plan.push({ d, t: 'tempo', title: `節奏跑 ${tMin} 分鐘`, km: Q, pace: '有點喘、還能說短句', todo: `暖身 2K → 節奏跑 ${tMin} 分鐘 → 緩和 2K`, tip: '練習撐住「舒服的辛苦」，比賽後半段會用到。' });
      else plan.push({ d, t: 'interval', title: `間歇 ${D.rep[repIdx]}`, km: Q, pace: '很喘、只能說幾個字（組間慢跑恢復）', todo: `暖身 2K → ${D.rep[repIdx]} → 緩和 2K`, tip: '拉高心肺上限，每一組都要跑得一樣快。' });
    }
  });
  // 第一週只有 1–2 天就併到下一週
  if (wk.length > 1 && diff(wk[0].from, wk[0].to) < 2) { wk[1].from = wk[0].from; wk.shift(); wk.forEach((w, j) => { w.n = j + 1; w.name = w.name.replace(/第 \d+ 週/, `第 ${j + 1} 週`); }); }
  const taperFrom = N - taperN < N ? (weeks[N - taperN] < start ? start : weeks[N - taperN]) : race;
  return { plan, weeks: wk, start, taper: taperFrom };
}

const GEN = UR_PROFILE && UR_PROFILE.mode === 'race' && UR_PROFILE.date ? genPlan(UR_PROFILE) : null;
const RACE_DATE = IS_OWNER ? OWNER_RACE_DATE : GEN ? UR_PROFILE.date : null;
const PLAN_START = IS_OWNER ? OWNER_PLAN_START : GEN ? GEN.start : null;
const TAPER_START = IS_OWNER ? OWNER_TAPER_START : GEN ? GEN.taper : null;
const PLAN = IS_OWNER ? OWNER_PLAN : GEN ? GEN.plan : [];
const WEEKS = IS_OWNER ? OWNER_WEEKS : GEN ? GEN.weeks : [];
const RACE_NAME = IS_OWNER ? '全馬' : GEN ? (RACE_DIST[UR_PROFILE.dist] || {}).name : '';
