// 跑跑小咩 App 主程式
'use strict';
function sliderWord(t, v) {
  const w = t === 'rpe' ? ['', '很輕鬆', '很輕鬆', '輕鬆', '輕鬆', '有點喘', '有點喘', '很喘', '很喘', '快不行', '極限'] : ['不痛', '微微', '微微', '有感', '有感', '會痛', '會痛', '很痛', '很痛', '劇痛', '劇痛'];
  return v + ' · ' + w[v];
}
const APP_VERSION = '3.19';
// 保養動作：散步模式（家人）用長輩版
const ZR = IS_WALK ? WALK_ROUTINES : ZONE_ROUTINES;

/* ========== 日期工具（以台灣時間為準） ========== */
const WD = ['日', '一', '二', '三', '四', '五', '六'];
function todayTW() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()); }
function dObj(s) { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); }
function dStr(dt) { return dt.toISOString().slice(0, 10); }
function addDays(s, n) { const t = dObj(s); t.setUTCDate(t.getUTCDate() + n); return dStr(t); }
function diffDays(a, b) { return Math.round((dObj(b) - dObj(a)) / 86400000); }
function wd(s) { return WD[dObj(s).getUTCDay()]; }
function md(s) { const [, m, d] = s.split('-'); return `${+m}/${d}`; }
function mdw(s) { return `${md(s)}（${wd(s)}）`; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ========== 配速／時間格式 ========== */
function fmtPace(sec) { if (!sec || !isFinite(sec)) return ''; sec = Math.round(sec); return `${Math.floor(sec / 60)}'${String(sec % 60).padStart(2, '0')}"`; }
function fmtTime(sec) { if (!sec) return ''; sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; }
function parseTime(str) {
  if (!str) return null; const p = String(str).trim().split(/[:：]/).map(Number);
  if (p.some(isNaN)) return null;
  if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
  if (p.length === 2) return p[0] * 60 + p[1];
  if (p.length === 1) return p[0] * 60;
  return null;
}
function firstPaceSec(paceStr) { const m = /(\d)'(\d{2})"/.exec(paceStr || ''); return m ? +m[1] * 60 + +m[2] : null; }
function midPaceSec(paceStr) {
  const all = [...String(paceStr || '').matchAll(/(\d)'(\d{2})"/g)].map(m => +m[1] * 60 + +m[2]);
  if (!all.length) return null; if (all.length === 1) return all[0]; return Math.round((all[0] + all[1]) / 2);
}

/* ========== 課表 ========== */
const PLAN_MAP = Object.fromEntries(PLAN.map(p => [p.d, p]));
const PLAN_END = PLAN.length ? PLAN[PLAN.length - 1].d : null;
const PLAN_FIELDS = ['t', 'title', 'km', 'pace', 'todo', 'tip'];

/* ---------- 多運動 ---------- */
const SPORTS = {
  run:    { name: '跑步', ico: '👟', en: 'RUN', fields: ['km', 'pace', 'time', 'hr'] },
  trail:  { name: '越野跑', ico: '🌲', en: 'TRAIL RUN', fields: ['km', 'ascent', 'time', 'hr', 'place'] },
  hike:   { name: '爬山', ico: '⛰', en: 'HIKE', fields: ['km', 'ascent', 'time', 'hr', 'place'] },
  walk:   { name: '健走', ico: '🚶', en: 'WALK', fields: ['steps', 'km', 'time', 'hr'] },
  bike:   { name: '騎車', ico: '🚴', en: 'RIDE', fields: ['km', 'speed', 'ascent', 'time', 'hr'] },
  swim:   { name: '游泳', ico: '🏊', en: 'SWIM', fields: ['stroke', 'swimM', 'pace100', 'time', 'hr'] },
  paddle: { name: '划船', ico: '🚣', en: 'PADDLE', fields: ['paddleType', 'km', 'time', 'hr', 'place'] },
  climb:  { name: '攀岩', ico: '🧗', en: 'CLIMB', fields: ['climbType', 'grade', 'sends', 'time', 'hr', 'place'] },
  gym:    { name: '重訓', ico: '🏋', en: 'LIFT', fields: ['focus', 'time', 'sets', 'hr'] },
  yoga:   { name: '瑜伽', ico: '🧘', en: 'YOGA', fields: ['yogaType', 'time', 'hr'] },
  ball:   { name: '球類', ico: '🏸', en: 'GAME', fields: ['ballType', 'time', 'games', 'wins', 'hr', 'place'] },
  dance:  { name: '跳舞', ico: '💃', en: 'DANCE', fields: ['danceType', 'time', 'hr'] },
};
const STROKES = { free: '自由式', breast: '蛙式', back: '仰式', fly: '蝶式', mix: '混合' };
const CLIMB_TYPES = { boulder: '抱石', lead: '上攀', outdoor: '戶外' };
const FOCUS = { upper: '上肢', lower: '下肢', core: '核心', full: '全身' };
const PADDLE_TYPES = { sup: 'SUP', kayak: '獨木舟', row: '划船' };
const YOGA_TYPES = { yoga: '瑜伽', pilates: '皮拉提斯', stretch: '伸展' };
const BALL_TYPES = { badminton: '羽球', tennis: '網球', pingpong: '桌球', basketball: '籃球', volleyball: '排球', other: '其他' };
const DANCE_TYPES = { kpop: 'K-pop', street: '街舞', jazz: '爵士', ballet: '芭蕾', latin: '國標', other: '其他' };
const sportOf = r => (r && r.sport) || (r && r.hikeSwap ? 'hike' : 'run');
// 完成狀態：手錶帶進來的也會判斷——跑步距離不到課表 8 成就算「微調」
const statusOf = (r, d) => { if (!r || !r.status) return ''; if (r.status !== 'done') return r.status; const p = inPlan(d) ? eff(d) : null;
  return p && p.km && r.km && ['run', 'trail'].includes(sportOf(r)) && r.km < p.km * 0.8 ? 'adj' : 'done'; };
const STATUS_ZH = { done: '✅ 完成', adj: '🔧 微調', rest: '💤 休息' };
const runKm = r => Day.km(r);   // 跑量只算跑步＋越野＋爬山；一天很多次就全部加起來
const fmtNum = n => Number(n).toLocaleString('en-US');
// 散步步數（只算散步紀錄）；月曆格子用 7.1k 這種短寫法
function stepsOf(r) { return r && r.status && r.status !== 'rest' && sportOf(r) === 'walk' ? +r.steps || 0 : 0; }
function kSteps(n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n); }
// 一筆紀錄的數據（今日卡片與分享圖共用）：[key, 英文標, 中文標, 值, 單位]
function sportStats(r) {
  const s = sportOf(r), out = [];
  const time = r.timeSec ? fmtTime(r.timeSec) : (r.paceSec && r.km ? fmtTime(r.paceSec * r.km) : '');
  const add = (k, en, zh, v, u) => { if (v !== '' && v != null && v !== 0 && !Number.isNaN(v)) out.push([k, en, zh, String(v), u || '']); };
  if (s === 'run') { add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(2) : '', 'km'); add('time', 'TIME', '時間', time); add('pace', 'PACE', '配速', r.paceSec ? fmtPace(r.paceSec) : '', '/km'); }
  if (s === 'trail') { add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(1) : '', 'km'); add('ascent', 'ELEVATION', '爬升', r.ascent ? '+' + fmtNum(r.ascent) : '', 'm'); add('time', 'TIME', '時間', time); }
  if (s === 'walk') { add('steps', 'STEPS', '步數', r.steps ? fmtNum(r.steps) : ''); add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(1) : '', 'km'); add('time', 'TIME', '時間', time); }
  if (s === 'paddle') { add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(1) : '', 'km'); add('time', 'TIME', '時間', time); }
  if (s === 'yoga') add('time', 'DURATION', '時間', time);
  if (s === 'ball') { add('time', 'DURATION', '時間', time); add('games', 'GAMES', '場數', r.games || ''); add('wins', 'WINS', '勝場', r.wins || ''); }
  if (s === 'dance') add('time', 'DURATION', '時間', time);
  if (s === 'hike') { add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(1) : '', 'km'); add('ascent', 'ELEVATION', '爬升', r.ascent ? '+' + fmtNum(r.ascent) : '', 'm'); add('time', 'TIME', '時間', time); }
  if (s === 'swim') { add('swimM', 'DISTANCE', '距離', r.swimM ? fmtNum(r.swimM) : '', 'm'); add('time', 'TIME', '時間', time); add('pace100', 'PACE', '配速', r.pace100 ? fmtPace(r.pace100) : '', '/100m'); }
  if (s === 'climb') { add('grade', 'TOP GRADE', '最難', r.grade ? String(r.grade).toUpperCase() : ''); add('sends', 'SENDS', '完攀', r.sends || ''); add('time', 'TIME', '時間', time); }
  if (s === 'bike') { add('km', 'DISTANCE', '距離', r.km ? (+r.km).toFixed(1) : '', 'km'); add('speed', 'SPEED', '均速', r.speed ? (+r.speed).toFixed(1) : '', 'km/h'); add('ascent', 'ELEVATION', '爬升', r.ascent ? '+' + fmtNum(r.ascent) : '', 'm'); }
  if (s === 'gym') { add('time', 'DURATION', '時間', time); add('sets', 'SETS', '組數', r.sets || ''); add('focus', 'FOCUS', '部位', r.focus ? { upper: 'UPPER', lower: 'LEGS', core: 'CORE', full: 'FULL BODY' }[r.focus] : ''); }
  add('hr', 'AVG HR', '心率', r.hr || '', 'bpm');
  return out;
}
// 分享圖的主角數字：跑步＝13K、散步＝步數，其他運動＝第一個數據。at(p) 給影片用（數字往上跳）
const shortK = km => String(Math.round(km * 10) / 10) + 'K';
function shareBig(r, stats) {
  const s = sportOf(r), km = +r.km || 0;
  if (s === 'walk' && r.steps) return { zh: '步數', text: fmtNum(r.steps), small: 'steps', at: p => fmtNum(Math.round(r.steps * p)) };
  if (km && ['run', 'trail', 'hike', 'walk', 'bike', 'paddle'].includes(s)) return { zh: '公里', text: shortK(km), small: r.ascent && ['trail', 'hike'].includes(s) ? `+${fmtNum(r.ascent)} m` : '', at: p => (km * p).toFixed(1) + 'K' };
  const x = stats.find(q => q[0] !== 'hr'); if (!x) return { zh: '', text: '', small: '', at: () => '' };
  const t = x[3] + (x[4] || ''); return { zh: x[2], text: t, small: SPORTS[s].en.toLowerCase(), at: () => t };
}
// 皇冠：同一運動的個人紀錄（PR）或第一次
function gradeVal(g) {
  g = String(g || '').toUpperCase().replace(/\s/g, '');
  let m = g.match(/^V(\d+)/); if (m) return 1000 + +m[1];
  m = g.match(/^5\.(\d+)([A-D])?/); if (m) return +m[1] * 4 + (m[2] ? 'ABCD'.indexOf(m[2]) : 0);
  m = g.match(/^(\d)([ABC])(\+)?$/); if (m) return 500 + +m[1] * 6 + 'ABC'.indexOf(m[2]) * 2 + (m[3] ? 1 : 0); // 法式 6a+
  return 0;
}
const CROWN_RULES = {
  run: [['km', '最長距離', 'LONGEST RUN', r => +r.km || 0, 1], ['pace', '最快配速', 'FASTEST PACE', r => (+r.km >= 3 && r.paceSec) || 0, -1]],
  hike: [['ascent', '最多爬升', 'BIGGEST CLIMB', r => +r.ascent || 0, 1], ['km', '最長距離', 'LONGEST HIKE', r => +r.km || 0, 1]],
  swim: [['swimM', '最長距離', 'LONGEST SWIM', r => +r.swimM || 0, 1], ['pace100', '最快配速', 'FASTEST SWIM', r => (+r.swimM >= 400 && r.pace100) || 0, -1]],
  climb: [['grade', '最難完攀', 'HARDEST SEND', r => gradeVal(r.grade), 1], ['sends', '最多完攀', 'MOST SENDS', r => +r.sends || 0, 1]],
  bike: [['km', '最長距離', 'LONGEST RIDE', r => +r.km || 0, 1], ['ascent', '最多爬升', 'BIGGEST CLIMB', r => +r.ascent || 0, 1]],
  gym: [['sets', '最多組數', 'BIGGEST SESSION', r => +r.sets || 0, 1]],
  trail: [['ascent', '最多爬升', 'BIGGEST CLIMB', r => +r.ascent || 0, 1], ['km', '最長距離', 'LONGEST TRAIL', r => +r.km || 0, 1]],
  walk: [['steps', '最多步數', 'MOST STEPS', r => +r.steps || 0, 1], ['km', '最長距離', 'LONGEST WALK', r => +r.km || 0, 1]],
  paddle: [['km', '最長距離', 'LONGEST PADDLE', r => +r.km || 0, 1]],
  yoga: [['time', '最長練習', 'LONGEST FLOW', r => +r.timeSec || 0, 1]],
  ball: [['wins', '最多勝場', 'MOST WINS', r => +r.wins || 0, 1], ['time', '打最久', 'LONGEST GAME', r => +r.timeSec || 0, 1]],
  dance: [['time', '跳最久', 'LONGEST DANCE', r => +r.timeSec || 0, 1]],
};
function crownsFor(d, one) {   // one＝只看那一天的其中一次
  const r = Store.get('record', d); if (!r || r.status === 'rest') return [];
  const s = sportOf(one || r), recs = Store.all('record'), now = one ? [one] : Day.solo(r, s);
  const prior = Object.entries(recs).filter(([x]) => x < d).flatMap(([, q]) => Day.solo(q, s));
  const out = [];
  if (!prior.length && s !== 'run') out.push({ k: 'first', zh: `第一次${SPORTS[s].name}`, en: `FIRST ${SPORTS[s].en}` });
  for (const [k, zh, en, f, dir] of CROWN_RULES[s] || []) {
    const vs = now.map(f).filter(Boolean), v = vs.length ? (dir > 0 ? Math.max(...vs) : Math.min(...vs)) : 0; if (!v) continue;
    const pv = prior.map(f).filter(Boolean); if (!pv.length) continue;
    if (dir > 0 ? v > Math.max(...pv) : v < Math.min(...pv)) out.push({ k, zh, en });
  }
  return out;
}
function sportTitle(r, p) {
  const s = sportOf(r);
  if (s === 'climb') return { boulder: 'BOULDERING', lead: 'LEAD CLIMB', outdoor: 'OUTDOOR CLIMB' }[r.climbType] || 'CLIMB';
  if (s === 'swim') return r.stroke && r.stroke !== 'mix' ? { free: 'FREESTYLE SWIM', breast: 'BREASTSTROKE', back: 'BACKSTROKE', fly: 'BUTTERFLY' }[r.stroke] : 'SWIM';
  if (s === 'gym') return { upper: 'UPPER BODY DAY', lower: 'LEG DAY', core: 'CORE DAY', full: 'FULL BODY' }[r.focus] || 'STRENGTH';
  if (s === 'bike') return (+r.km || 0) >= 80 ? 'LONG RIDE' : 'RIDE';
  if (s === 'hike') return 'HIKE';
  if (s === 'trail') return (+r.km || 0) >= 42 ? 'TRAIL ULTRA' : 'TRAIL RUN';
  if (s === 'walk') return (+r.steps || 0) >= 10000 ? '10K STEPS' : 'WALK';
  if (s === 'paddle') return { sup: 'SUP', kayak: 'KAYAK', row: 'ROWING' }[r.paddleType] || 'PADDLE';
  if (s === 'yoga') return { yoga: 'YOGA', pilates: 'PILATES', stretch: 'STRETCH' }[r.yogaType] || 'YOGA';
  if (s === 'ball') return { badminton: 'BADMINTON', tennis: 'TENNIS', pingpong: 'TABLE TENNIS', basketball: 'BASKETBALL', volleyball: 'VOLLEYBALL' }[r.ballType] || 'GAME DAY';
  if (s === 'dance') return { kpop: 'K-POP DANCE', street: 'STREET DANCE', jazz: 'JAZZ DANCE', ballet: 'BALLET', latin: 'LATIN DANCE' }[r.danceType] || 'DANCE';
  return null; // 跑步沿用課表類型
}
function inPlan(d) { return !!PLAN_MAP[d]; }
function eff(d) {
  const base = PLAN_MAP[d];
  const ov = Store.get('override', d);
  if (!base) return ov ? Object.assign({ d, free: true }, ov) : { d, t: 'free', title: '自由運動日', km: 0, pace: '依當天感覺', todo: '今天沒有排課表：想動就動，想休息就休息。', tip: IS_OWNER ? '用感覺跑，保持跑步的快樂。' : '記錄下來，朋友會幫你加油。', free: true };
  return ov ? Object.assign({}, base, ov, { modified: true }) : base;
}
function isHard(t) { return !!(TYPE_INFO[t] && TYPE_INFO[t].hard); }
function weekOf(d) {
  const w = WEEKS.find(w => d >= w.from && d <= w.to);
  if (w) return w;
  const day = dObj(d).getUTCDay(); const mon = addDays(d, -((day + 6) % 7));
  return { n: 0, from: mon, to: addDays(mon, 6), name: `${md(mon)} 起的一週` };
}
function dayIndex(d) { return diffDays(PLAN_START || '2026-12-05', d); }
function variantFor(t, rec) {
  if (rec && rec.hikeSwap) return 'hike';
  if (rec && rec.sport && rec.sport !== 'run') return { hike: 'hike', walk: 'walk', yoga: 'idle' }[rec.sport] || 'run';
  return { rest: 'sleep', hike: 'hike', race: 'race', recovery: 'walk', shake: 'walk' }[t] || 'run';
}

/* ========== App ========== */
const RACE_KIT = ['號碼布＋別針', '計時晶片', '跑鞋、襪子', '比賽衣褲', '保暖外套／雨衣', '能量膠', '鹽錠', '手錶充飽電', '凡士林（防磨）', '早餐提早吃', '交通、集合時間', '衛生紙、零錢'];
const App = {
  tab: 'today',
  view: todayTW(),
  draft: null,
  formOpen: false,
  planFilter: 'all',
  sumMode: 'week',
  vidLang: 'all',

  initMusic() {
    if (!Store.pref('musicBg', false)) return;
    const go = () => { document.removeEventListener('pointerdown', go, true); if (Store.pref('musicBg', false) && !Music.bgOn()) Music.startBg(Store.pref('musicPiece', 'canon')); };
    document.addEventListener('pointerdown', go, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) Music.stopBg(); else if (Store.pref('musicBg', false)) document.addEventListener('pointerdown', go, true); });
  },
  // 今天頁左右滑：滑整頁換一天、滑日期條換一週
  initSwipe() {
    const el = document.getElementById('tab-today'); if (!el) return;
    let x0 = null, y0 = 0, t0 = 0, onStrip = false;
    el.addEventListener('touchstart', e => {
      const tg = e.target;
      if (e.touches.length !== 1 || this.formOpen || tg.closest('input, textarea, select, .seg3, .pace-in')) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); onStrip = !!tg.closest('.week-strip');
    }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - t0 > 700) return;
      const dir = dx < 0 ? 1 : -1;
      this.view = addDays(this.view, dir * (onStrip ? 7 : 1)); this.formOpen = false; this.draft = null;
      this.renderToday();
      el.classList.remove('slide-l', 'slide-r'); void el.offsetWidth; el.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
    }, { passive: true });
  },
  init() {
    Store.load();
    try { this.initMusic(); } catch (e) { /* 音樂失敗不影響 App */ }
    // 有新版本時提示（App 放在網路上，打開就會自動抓最新版）
    const seen = localStorage.getItem('ur:version');
    if (seen && seen !== APP_VERSION) setTimeout(() => this.toast(`已更新到新版本 ${APP_VERSION} ✨`), 1500);
    localStorage.setItem('ur:version', APP_VERSION);
    this.seed();
    this.initSwipe();
    Coros.handleRedirect().then(ok => { if (ok) { this.toast('已連結 COROS ✅ 正在抓最近的運動'); this.corosSync(true); } else if (Coros.connected() && (!Coros.lastAt() || Date.now() - new Date(Coros.lastAt()) > 30 * 60 * 1000)) this.corosSync(false).then(() => this.corosBackfill()); else this.corosBackfill(); })
      .catch(e => this.toast(e.message));
    setTimeout(() => { try { Push.refresh(this.pushUpcoming()).catch(() => {}); } catch (e) { /* 通知失敗不影響 App */ } }, 3000);
    if (IS_OWNER && !Store.pref('profile')) Store.setPref('profile', { mode: 'owner' });
    const qm = new URLSearchParams(location.search).get('m');
    if (qm === 'walk' || qm === 'free') { localStorage.setItem('ur:mode-hint', qm); if (!new URLSearchParams(location.search).get('f')) history.replaceState(null, '', location.pathname); }
    document.documentElement.classList.toggle('big', !!Store.pref('bigText', IS_WALK));
    const inv = new URLSearchParams(location.search).get('f');
    if (inv) { localStorage.setItem(LS_INVITE, inv); history.replaceState(null, '', location.pathname); if (!NEED_ONBOARD) this.tab = 'friends'; }
    document.querySelector('#splash .sub').textContent = RACE_DATE ? `${RACE_DATE.replace(/-/g, '.')} ・ 一起跑向終點` : '一起動起來';
    document.getElementById('splashArt').innerHTML = unicornSVG({ variant: 'run', size: 220, ground: true });
    document.getElementById('brand').innerHTML = unicornSVG({ variant: 'idle', size: 44, trail: false }) + '<span>跑跑小咩</span>';
    const tb = document.getElementById('tabbar');
    if (IS_WALK) { const pb = tb.querySelector('[data-tab="plan"]'); if (pb) pb.lastChild.textContent = '紀錄'; }
    tb.innerHTML = ICO(tb.innerHTML);
    tb.addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) this.go(b.dataset.tab); });
    // 像 App：擋掉雙指縮放與連點兩下放大（iPhone Safari 不理 user-scalable=no）
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
    document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
    document.documentElement.classList.toggle('standalone', !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches));
    document.body.addEventListener('click', e => this.onClick(e));
    document.body.addEventListener('input', e => this.onInput(e));
    document.body.addEventListener('change', e => this.onChange(e));
    if (this.tab !== 'today') this.go(this.tab); else this.renderAll();
    if (NEED_ONBOARD) this.openOnboard(0);
    const seenSplash = localStorage.getItem('ur:seen'); localStorage.setItem('ur:seen', '1');
    setTimeout(() => { const s = document.getElementById('splash'); if (s) s.remove(); }, seenSplash ? 400 : 900);
    // 跨日自動跳到新的一天
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const t = todayTW();
        if (t !== this.today) { this.today = t; this.view = t; this.draft = null; this.renderAll(); }
      }
    });
    this.today = todayTW();
    if (DEMO) { const b = document.createElement('a'); b.className = 'demo-pill'; b.href = '?demo=off'; b.innerHTML = '測試模式・不會動到真資料　<b>結束 ✕</b>'; document.body.appendChild(b); }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* ignore */ }
    this.quietSync(5000, true);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.quietSync(1500, true); });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
    Cloud.fromLink().then(r => {
      if (!r) return;
      if (r.error) { this.toast(r.error); return; }
      if (r.type === 'recovery') this.openNewPassword();
      else { this.toast('Email 確認完成，已登入 🎉'); this.doSync(); }
    }).catch(() => {});
  },
  openNewPassword() {
    this.sheet(`<h2>設定新密碼<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="field"><label>新密碼（至少 6 個字）</label><input id="newPw" type="password" autocomplete="new-password"></div>
      <button class="btn primary block" style="margin-top:12px" data-act="set-pw">儲存新密碼</button>`, async (act) => {
      if (act !== 'set-pw') return false;
      const pw = document.getElementById('newPw').value;
      if (pw.length < 6) { this.toast('密碼至少 6 個字'); return true; }
      try { await Cloud.setPassword(pw); this.closeSheet(); this.toast('新密碼已儲存，之後用它登入'); } catch (e) { this.toast(e.message); }
      return true;
    });
  },

  // 初次使用：匯入 Notebook 課表裡 12/05–12/07 已完成的紀錄
  seed() {
    if (Store.data.meta.seeded || !IS_OWNER) return;
    const seeds = {
      '2026-12-05': { status: 'done', km: 16.1, paceSec: 353, hr: 152, rpe: 6, note: '後半程順暢加速至 5\'21"，基礎超紮實！', src: 'notebook' },
      '2026-12-06': { status: 'done', km: 4.1, paceSec: 429, rpe: 3, src: 'notebook' },
      '2026-12-07': { status: 'done', km: 0, note: '放鬆', src: 'notebook' },
    };
    for (const [d, r] of Object.entries(seeds)) if (!Store.get('record', d)) Store.set('record', d, Object.assign({ updatedAt: new Date().toISOString() }, r));
    Store.data.meta.seeded = true; Store.save();
  },

  go(tab) {
    if (tab === 'pace') tab = 'plan';
    this.tab = tab;
    document.querySelectorAll('.tab-page').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tab));
    document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    this.renderTab();
    window.scrollTo({ top: 0 });
  },

  renderAll() { this.renderHeader(); this.renderTab(); },
  renderTab() {
    if (this.tab === 'today') this.renderToday();
    if (this.tab === 'plan') this.renderPlan();
    if (this.tab === 'zone') this.renderZone();
    if (this.tab === 'friends') this.renderFriends();
    if (this.tab === 'me') this.renderMe();
  },

  /* ---------- Header ---------- */
  renderHeader() {
    const t = todayTW();
    const cd = document.getElementById('sCountdown'), cdl = document.getElementById('sCountdownLbl');
    if (!RACE_DATE || !PLAN.length) {   // 沒排課表：看本週、本月
      const mon = addDays(t, -((dObj(t).getUTCDay() + 6) % 7)), mo = t.slice(0, 7);
      let wk = 0, days = 0, mins = 0;
      for (const [d, r] of Object.entries(Store.all('record'))) {
        const f = feedOf(r); if (!f) continue;
        if (d >= mon && d <= t) wk++;
        if (d.slice(0, 7) === mo) { days++; mins += f.mins; }
      }
      if (IS_WALK) { // 散步：看步數
        const goal = +Store.pref('walkGoal', 6000), st = d => { const r = Store.get('record', d); return r && sportOf(r) === 'walk' ? +r.steps || 0 : 0; };
        let wkS = 0, hit = 0; for (let i = 0; i < 7; i++) { const x = addDays(mon, i); if (x > t) break; wkS += st(x); }
        for (const d of Object.keys(Store.all('record'))) if (d.slice(0, 7) === mo && st(d) >= goal) hit++;
        cd.textContent = fmtNum(st(t)); cdl.textContent = '步今天';
        document.getElementById('sProgress').textContent = wkS >= 10000 ? (wkS / 10000).toFixed(1) + '萬' : fmtNum(wkS); document.getElementById('sProgressLbl').textContent = '步本週';
        document.getElementById('sKm').textContent = hit; document.getElementById('sKmLbl').textContent = '天本月達標';
        return;
      }
      cd.textContent = wk; cdl.textContent = '次本週運動';
      document.getElementById('sProgress').textContent = days; document.getElementById('sProgressLbl').textContent = '天本月有動';
      document.getElementById('sKm').textContent = mins >= 600 ? Math.round(mins / 60) : (mins / 60).toFixed(1); document.getElementById('sKmLbl').textContent = '小時本月';
      return;
    }
    document.getElementById('sProgressLbl').textContent = '天完成';
    const left = diffDays(t, RACE_DATE);
    if (left > 0) { cd.textContent = left; cdl.textContent = '天後比賽'; }
    else if (left === 0) { cd.textContent = '今天'; cdl.textContent = '比賽！'; }
    else { cd.textContent = -left; cdl.textContent = '天前完賽'; }
    const recs = Store.all('record');
    let done = 0, km = 0, rpeSum = 0, rpeN = 0;
    for (const p of PLAN) {
      const r = recs[p.d]; if (!r) continue;
      if (r.status) done++;
      km += runKm(r);
      if (r.rpe) { rpeSum += r.rpe; rpeN++; }
    }
    document.getElementById('sProgress').textContent = `${done}/${PLAN.length}`;
    document.getElementById('sKm').textContent = km.toFixed(1);
    document.getElementById('sKmLbl').textContent = 'km 已跑';
  },

  /* ---------- 今天 ---------- */
  renderToday() {
    const d = this.view, t = todayTW();
    const p = eff(d);
    const rec = Store.get('record', d);
    const w = weekOf(d);
    const el = document.getElementById('tab-today');
    let h = '';

    // 日期切換
    const sub = inPlan(d) ? `${w.name.split('・')[0]}・第 ${dayIndex(d) + 1} 天` : (PLAN_START && d < PLAN_START ? '課表開始前' : IS_WALK ? '今天也走一走' : '自由運動日');
    h += `<div class="date-nav">
      <button class="icon-btn" data-act="day" data-n="-1" aria-label="前一天">‹</button>
      <div class="title">${mdw(d)}${d === t ? ' ・今天' : ''}<small>${d === t ? sub : `<button class="back-today" data-act="goto" data-d="${t}">↩ 回到今天</button>`}</small></div>
      <button class="icon-btn" data-act="day" data-n="1" aria-label="後一天">›</button>
    </div>`;

    // 一週日期條（超過 7 天就排第二排；散步模式用步數長條取代）
    const s0 = IS_OWNER ? w.from : addDays(w.from, -((dObj(w.from).getUTCDay() + 6) % 7));
    for (let row = 0; !IS_WALK && addDays(s0, row * 7) <= w.to; row++) {
      h += `<div class="week-strip"${row ? ' style="margin-top:5px"' : ''}>`;
      for (let i = row * 7; i < row * 7 + 7; i++) {
        const x = addDays(s0, i);
        if (x > w.to) { h += '<div></div>'; continue; }
        const px = eff(x), rx = Store.get('record', x);
        h += `<button class="wday ${x === d ? 'sel' : ''} ${x === t ? 'today' : ''}" data-act="goto" data-d="${x}">
          <span>${wd(x)}</span><b>${+x.slice(8)}</b><span class="ic">${(TYPE_INFO[px.t] || TYPE_INFO.free).icon}</span><span class="dot ${rx && rx.status ? 'done' : ''}"></span></button>`;
      }
      h += `</div>`;
    }

    // 分享卡：有運動紀錄就放在最上面，一眼看到、一點就分享
    if (rec && rec.status && rec.status !== 'rest' && !this.formOpen) {
      const ss = sportStats(rec)[0], sp = SPORTS[sportOf(rec)] || SPORTS.run;
      h += `<button class="share-hero" data-act="share-open">
        <span class="sh-art">${this.heart('pink', 58, '')}<span class="sh-ic">${sp.ico}</span></span>
        <span class="sh-txt"><b>${d === t ? '今天的成果圖做好了' : md(d) + ' 成果圖'}</b><small>${esc(sp.name)}${ss && ss[3] ? '・' + esc(ss[3]) + (ss[4] ? ' ' + esc(ss[4]) : '') : ''}</small></span>
        <span class="sh-go">✨ 分享</span></button>`;
    }

    // 減量期提醒（C5）
    if (TAPER_START && d >= TAPER_START && d <= RACE_DATE) {
      const n = diffDays(TAPER_START, d) + 1, left = diffDays(d, RACE_DATE);
      h += `<div class="banner lav"><span class="b-emoji">🌙</span><div><b>減量期第 ${n} 天${left ? `・距賽日 ${left} 天` : ''}</b><br>${esc(TAPER_TIPS[Math.min(TAPER_TIPS.length - 1, n - 1)])}</div></div>`;
    }

    // 疼痛警示（B1）
    const pain = this.painAlert(d);
    if (pain) {
      h += `<div class="banner pink"><span class="b-emoji">🩹</span><div><b>${esc(pain.part)}疼痛連續 2 天 ≥ 4</b><br>今天建議降成恢復跑或休息，先做保養動作；疼痛變尖銳或走路會痛就停跑。
        <div class="actions"><button class="btn small" data-act="tab" data-tab="zone">看保養動作</button>${!isHard(p.t) ? '' : `<button class="btn small pink" data-act="swap-open">和休息日對調</button>`}</div></div></div>`;
    }

    // 小咩教練（雲端回饋）
    h += this.coachCard(d);

    // COROS 同步來的活動
    const act = Store.get('activity', d);
    if (act && !(rec && rec.src === 'coros' && rec.actId === act.id)) {
      h += `<div class="banner"><span class="b-emoji">⌚</span><div><b>COROS 已同步</b>：${act.km} km・${fmtPace(act.timeSec / act.km)} /km${act.avgHr ? `・心率 ${act.avgHr}` : ''}${act.ascent ? `・爬升 ${act.ascent} m` : ''}
        <div class="actions"><button class="btn small primary" data-act="use-activity">帶入今天的紀錄</button></div></div></div>`;
    }

    // 課表卡（沒有課表的人不顯示，直接給記錄按鈕）；記完了：紀錄在前、課表縮成一行
    const ti = TYPE_INFO[p.t] || TYPE_INFO.free, showPlan = !(NO_PLAN && !inPlan(d)), doneDay = !!(rec && rec.status && !this.formOpen);
    if (doneDay) {
      h += IS_WALK ? this.walkCard(d, rec) : this.recordCard(d, p, rec);
      if (showPlan) h += `<p class="plan-line">課表：${p.t === 'rest' ? '休息' : esc(p.title) + (p.km ? `・${+p.km} km` : '')}</p>`;
    }
    // 課表卡：休息就寫休息；其他只留「標題・距離配速・怎麼跑」
    const rest = p.t === 'rest', canEdit = !p.free || inPlan(d);
    const tags = `${p.modified ? '<span class="chip butter">已調整</span>' : ''}${p.swapWith ? `<span class="chip pink">與 ${md(p.swapWith)} 對調</span>` : ''}`;
    if (showPlan && !doneDay) h += `<div class="card plan-card ${rest ? 'rest' : ''}">
      <div class="plan-art">${unicornSVG({ variant: variantFor(p.t, rec), size: rest ? 96 : 110, trail: !rest })}</div>
      <div class="pc-title">${ti.icon} ${rest ? '休息' : esc(p.title)}${canEdit ? '<button class="icon-btn pc-edit" data-act="adjust-open" aria-label="調整這天">✏️</button>' : ''}</div>
      ${tags ? `<div class="plan-head">${tags}</div>` : ''}
      ${rest ? '' : `${p.km ? `<div class="pc-line">${+p.km} km・${esc(p.pace)}</div>` : ''}${p.todo ? `<div class="pc-sub">${esc(p.todo)}</div>` : ''}`}
    </div>`;

    // 紀錄卡（散步模式：大大的步數卡）
    if (!doneDay) h += IS_WALK && !this.formOpen ? this.walkCard(d, rec) : this.recordCard(d, p, rec);

    // 賽前一天＋比賽當天：裝備清單（可打勾）
    if (RACE_DATE && !IS_WALK && (d === RACE_DATE || d === addDays(RACE_DATE, -1))) {
      const kit = Store.pref('raceKit', {}), done = RACE_KIT.filter((_, i) => kit[i]).length;
      h += `<div class="card"><h2>📋 ${d === RACE_DATE ? '出門前再看一次' : '今晚把裝備準備好'}<span class="kit-n">${done}/${RACE_KIT.length}</span></h2><div class="kit">${RACE_KIT.map((x, i) =>
        `<button class="${kit[i] ? 'on' : ''}" data-act="kit" data-i="${i}"><i></i>${esc(x)}</button>`).join('')}</div></div>`;
    }

    // 賽後紀錄（C4）
    if (RACE_DATE && (d === RACE_DATE || (d > RACE_DATE && d <= addDays(RACE_DATE, 3)))) h += this.raceCard();

    // 今日建議動作＋影片
    h += this.movesCard(d, p);

    el.innerHTML = ICO(h);
  },

  openAdjust() {
    const d = this.view, p = eff(d);
    this.sheet(`<h2>✏️ 調整 ${mdw(d)}<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="pick-list big">
        ${inPlan(d) && p.t !== 'race' ? `<button data-act="adj-swap"><b>⇄ 和別天對調</b><small>例如今天不能跑，和休息日交換</small></button>` : ''}
        <button data-act="adj-edit"><b>📝 修改內容</b><small>改距離、配速或課表說明</small></button>
        ${p.modified ? `<button data-act="adj-restore"><b>↺ 還原成原本課表</b><small>取消這天的修改或對調</small></button>` : ''}
      </div>`, (act) => {
      if (act === 'adj-swap') { this.closeSheet(); this.openSwap(); return true; }
      if (act === 'adj-edit') { this.closeSheet(); this.openEdit(); return true; }
      if (act === 'adj-restore') { this.closeSheet(); this.restoreDay(); return true; }
    });
  },

  painAlert(d) {
    const hit = x => { const r = Store.get('record', x); if (!r) return null; const parts = []; if ((r.hip || 0) >= 4) parts.push('髖關節'); if ((r.arch || 0) >= 4) parts.push('足弓'); return parts.length ? parts : null; };
    for (const [a, b] of [[addDays(d, -1), d], [addDays(d, -2), addDays(d, -1)]]) {
      const ha = hit(a), hb = hit(b);
      if (ha && hb) { const both = ha.filter(x => hb.includes(x)); return { part: (both.length ? both : [...new Set(ha.concat(hb))]).join('、') }; }
    }
    return null;
  },

  coachCard(d) {
    let c = Store.get('coach', d), cd = d;
    if (!c) { const y = addDays(d, -1); if (Store.get('coach', y) && d === todayTW()) { c = Store.get('coach', y); cd = y; } }
    if (!c) return '';
    let sugg = '';
    if (c.suggestion && c.suggestion.type === 'swap' && !c.applied) {
      const s = c.suggestion;
      sugg = `<div class="sugg"><b>建議：${mdw(s.a)} ⇄ ${mdw(s.b)}</b><div class="muted">${esc(s.reason || '')}</div>
        <div class="row" style="margin-top:8px"><button class="btn small primary" data-act="coach-apply" data-d="${cd}">採用</button><button class="btn small" data-act="coach-dismiss" data-d="${cd}">不用</button></div></div>`;
    }
    return `<div class="card coach">
      <div class="who">${unicornSVG({ variant: 'idle', size: 54, trail: false })}<div>小咩教練<div class="muted">${c.at ? esc(c.at.slice(5, 16).replace('T', ' ')) : md(cd)} 的回饋</div></div></div>
      <div class="say">${esc(c.text)}</div>${sugg}</div>`;
  },

  walkCard(d, rec) {
    const isW = rec && rec.status !== 'rest' && sportOf(rec) === 'walk', n = isW ? +rec.steps || 0 : 0;
    const goal = +Store.pref('walkGoal', 6000) || 6000, mon = weekMon(d);
    const wk = [...Array(7)].map((_, i) => { const x = addDays(mon, i), r = Store.get('record', x); return { x, n: r && sportOf(r) === 'walk' ? +r.steps || 0 : 0 }; });
    const mx = Math.max(goal, ...wk.map(w => w.n));
    let h = `<div class="card mintish walk-card" id="recordCard">
      <p class="muted" style="margin:0">${d === todayTW() ? '今天走了' : mdw(d) + ' 走了'}</p>
      <div class="walk-big">${fmtNum(n)}<small>步</small></div>
      <div class="walk-goal"><i style="width:${Math.min(100, n / goal * 100)}%"></i></div>
      <p class="muted" style="margin:0;font-size:13px">${n >= goal ? '🎉 達成目標 ' + fmtNum(goal) + ' 步！' : '目標 ' + fmtNum(goal) + ' 步'}</p>
      <div class="walk-in"><input id="walkSteps" type="number" inputmode="numeric" min="0" max="100000" placeholder="${n ? '改成…' : '輸入步數'}" aria-label="步數"><button class="btn primary" data-act="walk-save">${n ? '更新' : '儲存'}</button></div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">步數可以看 iPhone 的「健康」App</p>
      <div class="walk-week">${wk.map(w => `<div class="${w.x === d ? 't' : ''}"><i class="${w.n >= goal ? 'ok' : ''}" style="height:${Math.max(4, w.n / mx * 46)}px"></i>${wd(w.x)}</div>`).join('')}</div>
      <div class="qr-sub"><button class="link-btn" data-act="start" data-s="done">多填一點</button></div>
    </div>`;
    return h;
  },
  // 一天很多次：合計下面一次一行
  timesTxt(r) { const n = r.parts ? Day.mains(r).length : 1; return n > 1 ? `・${n} 次` : ''; },
  partsHTML(r) {
    if (!r.parts) return '';
    return `<div class="parts-list">${r.parts.map(p => {
      const q = Day.toRec(p), ss = sportStats(q).filter((x, i, a) => !(x[0] === 'time' && a.some(y => y[0] === 'pace'))).slice(0, 3);
      return `<div class="${p.m ? '' : 'other'}"><span><b>${Day.name(r, p)}</b>${p.at ? `<small>${p.at}</small>` : ''}</span>${[0, 1, 2].map(i => { const s = ss[i]; return `<span>${s ? `<b>${esc(s[3])}</b><small>${s[0] === 'hr' ? 'bpm' : esc(s[4] || s[2])}</small>` : ''}</span>`; }).join('')}</div>`;
    }).join('')}</div>`;
  },
  recordCard(d, p, rec) {
    const editing = this.formOpen || (!rec);
    let h = `<div class="card pinkish" id="recordCard"><h2>📝 ${d === todayTW() ? '今日紀錄' : '這天紀錄'}</h2>`;
    if (rec && !this.formOpen) {
      const st = { done: '✅ 已完成', adj: '🔧 微調完成', rest: '💤 休息／改期' }[statusOf(rec, d)] || '已記錄';
      h += `<div class="row wrap"><span class="chip">${st}</span><span class="chip butter">${SPORTS[sportOf(rec)].ico} ${SPORTS[sportOf(rec)].name}${this.timesTxt(rec)}</span>${rec.hikeSwap && sportOf(rec) === 'hike' && p.t !== 'hike' ? '<span class="chip white">以山代訓</span>' : ''}${rec.src === 'coros' ? '<span class="chip white">⌚ COROS</span>' : ''}${rec.src === 'fit' ? '<span class="chip white">⌚ 手錶檔</span>' : ''}</div>`;
      const ss = sportStats(rec).slice(0, 4), crs = crownsFor(d);
      if (crs.length) h += `<div class="crown-row">${crs.map(c => `<span class="crown-chip">👑 ${c.zh}</span>`).join('')}</div>`;
      const cells = ss.map(([k, en, zh, v, u]) => `<div><b>${esc(v)}${u && u !== 'bpm' ? `<small>${u}</small>` : ''}</b><span>${zh}</span></div>`);
      if (rec.rpe) cells.push(`<div><b>${rec.rpe}</b><span>體感 RPE</span></div>`);
      if (rec.hip != null || rec.arch != null) cells.push(`<div><b>${rec.hip != null ? rec.hip : '–'}／${rec.arch != null ? rec.arch : '–'}</b><span>髖痛／足弓痛</span></div>`);
      if (cells.length) h += `<div class="saved-summary c${cells.length === 4 || cells.length === 2 ? 2 : cells.length === 1 ? 1 : 3}">${cells.join('')}</div>`;
      h += this.partsHTML(rec);
      if (rec.note) h += `<div class="note-quote">${esc(rec.note)}</div>`;
      h += `<div class="plan-actions one"><button class="btn small" data-act="form-open">✏️ 編輯紀錄</button></div>`;
      return h + `</div>`;
    }
    if (!rec && !this.formOpen && NO_PLAN) {
      const fav = ((Store.pref('profile') || {}).fav || []).filter(k => SPORTS[k]);
      const list = [...new Set([...fav, 'run', 'walk', 'bike', 'gym', 'yoga', 'hike'])].slice(0, 7);
      h += `<p class="muted center" style="margin:0 0 4px">今天做了什麼？點一下就開始記</p>
        <div class="qr-sports">${list.map(k => `<button data-act="rec-sport" data-v="${k}">${SPORTS[k].ico}<span>${SPORTS[k].name}</span></button>`).join('')}<button class="more" data-act="rec-sport" data-v="">⋯<span>其他</span></button></div>
        <div class="qr-sub"><button class="link-btn" data-act="start" data-s="rest">今天休息</button><label class="link-btn">⌚ 匯入手錶檔<input type="file" accept=".fit,.gpx,application/octet-stream,application/gpx+xml" data-act="fit" hidden></label></div>`;
      return h + `</div>`;
    }
    if (!rec && !this.formOpen) {
      const canQuick = p.km > 0 || p.t === 'rest' || p.t === 'hike';
      h += `<div class="rec-tiles">
        <button data-act="quick" ${canQuick ? '' : 'disabled'}><span class="e">✅</span><b>照課表</b><small>一鍵完成</small></button>
        <button data-act="start" data-s="adj"><span class="e">🔧</span><b>微調</b><small>不太一樣</small></button>
        <button data-act="start" data-s="rest"><span class="e">💤</span><b>休息</b><small>或改期</small></button>
        <label><span class="e">⌚</span><b>手錶檔</b><small>.fit／.gpx</small><input type="file" accept=".fit,.gpx,application/octet-stream,application/gpx+xml" data-act="fit" hidden></label>
      </div>`;
      return h + `</div>`;
    }
    // 表單
    const f = this.draft;
    const sport = f.sport || (f.hikeSwap || p.t === 'hike' ? 'hike' : 'run');
    const paceBox = (key, unit) => { const v = f[key]; return `<div class="pace-in" data-pk="${key}"><input type="number" inputmode="numeric" min="0" max="59" data-f="pm" value="${v ? Math.floor(v / 60) : ''}" placeholder="分"><b>'</b><input type="number" inputmode="numeric" min="0" max="59" data-f="ps" value="${v ? String(v % 60).padStart(2, '0') : ''}" placeholder="秒"><b>"</b></div>`; };
    const segF = (key, map) => `<div class="seg3 wrap n${Object.keys(map).length}">${Object.entries(map).map(([k, l]) => `<button type="button" data-act="setv" data-k="${key}" data-v="${k}" class="${f[key] === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    const num = (key, label, step, mode) => `<div class="field"><label>${label}</label><input type="number" inputmode="${mode || 'numeric'}" step="${step || 1}" min="0" data-f="${key}" value="${f[key] != null ? f[key] : ''}"></div>`;
    const fieldHTML = k => ({
      km: num('km', '距離 km', '0.01', 'decimal'),
      pace: `<div class="field"><label>均速 /km</label>${paceBox('paceSec')}</div>`,
      pace100: `<div class="field"><label>配速 /100m</label>${paceBox('pace100')}</div>`,
      time: IS_OWNER ? `<div class="field"><label>時間（時:分:秒）</label><input type="text" inputmode="numeric" data-f="time" value="${f.timeSec ? fmtTime(f.timeSec) : ''}" placeholder="1:05:30"></div>`
        : `<div class="field"><label>多久（分鐘）</label><input type="text" inputmode="numeric" data-f="time" value="${f.timeSec ? (f.timeSec % 60 ? fmtTime(f.timeSec) : f.timeSec / 60) : ''}" placeholder="例如 30"></div>`,
      hr: num('hr', '平均心率'),
      ascent: num('ascent', '爬升 m'),
      place: `<div class="field"><label>${{ climb: '岩館／岩場', ball: '球場', paddle: '地點' }[sport] || '山名／路線'}</label><input type="text" data-f="place" value="${esc(f.place || '')}"></div>`,
      swimM: num('swimM', '距離 m', '25'),
      stroke: `<div class="field full"><label>泳式</label>${segF('stroke', STROKES)}</div>`,
      climbType: `<div class="field full"><label>類型</label>${segF('climbType', CLIMB_TYPES)}</div>`,
      grade: `<div class="field"><label>最難完攀</label><input type="text" data-f="grade" value="${esc(f.grade || '')}" placeholder="V4／5.11a"></div>`,
      sends: num('sends', '完攀條數'),
      speed: num('speed', '均速 km/h', '0.1', 'decimal'),
      sets: num('sets', '總組數'),
      focus: `<div class="field full"><label>部位</label>${segF('focus', FOCUS)}</div>`,
      steps: num('steps', '步數'),
      games: num('games', '場數'),
      wins: num('wins', '勝場'),
      paddleType: `<div class="field full"><label>類型</label>${segF('paddleType', PADDLE_TYPES)}</div>`,
      yogaType: `<div class="field full"><label>類型</label>${segF('yogaType', YOGA_TYPES)}</div>`,
      ballType: `<div class="field full"><label>球類</label>${segF('ballType', BALL_TYPES)}</div>`,
      danceType: `<div class="field full"><label>舞風</label>${segF('danceType', DANCE_TYPES)}</div>`,
    })[k] || '';
    const scale = (key, cls, from) => { const v = f[key], set = v != null && v !== '', mid = from ? 5 : 0;
      return `<div class="slider ${cls} ${set ? '' : 'unset'}"><input type="range" min="${from}" max="10" step="1" value="${set ? v : mid}" data-f="${key}" data-slider="${from ? 'rpe' : 'pain'}" style="--p:${((set ? v : mid) - from) / (10 - from) * 100}%"><div class="slider-ends"><span>${from ? '很輕鬆' : '不痛'}</span><b class="slider-val" data-sv="${key}">${set ? sliderWord(from ? 'rpe' : 'pain', v) : '滑動選擇'}</b><span>${from ? '極限' : '劇痛'}</span></div></div>`; };
    const simple = !IS_OWNER, rest = f.status === 'rest', nMain = f.parts && !rest ? Day.mains(f).length : 0;
    const favs = ((Store.pref('profile') || {}).fav || []).filter(k => SPORTS[k]);
    const showAll = !simple || this.allSports || !favs.length;
    const sportKeys = showAll ? Object.keys(SPORTS) : [...new Set([...favs, sport])];
    const painOn = IS_OWNER || ['run', 'trail'].includes(sport) || f.hip != null || f.arch != null;
    const extras = `${rest ? '' : `<div class="field full"><label>體感（多累）</label>${scale('rpe', '', 1)}</div>`}
      <div class="field full"><label>睡眠</label><div class="seg3">${[['good', '😴 好'], ['ok', '🙂 普通'], ['bad', '🥱 差']].map(([k, l]) => `<button type="button" data-act="setv" data-k="sleep" data-v="${k}" class="${f.sleep === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      ${painOn ? `<div class="field full"><label>髖關節疼痛</label>${scale('hip', 'pain', 0)}</div>
      <div class="field full"><label>足弓疼痛</label>${scale('arch', 'pain', 0)}</div>` : ''}
      <div class="field full"><label>心得（可以用鍵盤的麥克風講）</label><textarea data-f="note" placeholder="今天的感覺、天氣…">${esc(f.note || '')}</textarea></div>`;
    h += `${NO_PLAN ? (rest ? `<p class="center"><b>💤 今天休息</b>　<button class="link-btn" data-act="setv" data-k="status" data-v="done">改成有運動</button></p>` : '') : `<div class="status-seg">
      ${[['done', '✅ 完成'], ['adj', '🔧 微調'], ['rest', '💤 休息']].map(([k, l]) => `<button type="button" data-act="setv" data-k="status" data-v="${k}" class="${f.status === k ? 'on' : ''}">${l}</button>`).join('')}
    </div>`}
    ${rest ? `<p class="rest-note">💤 今天休息，好好恢復</p>` : `<div class="sport-pick">${sportKeys.map(k => [k, SPORTS[k]]).map(([k, s]) => `<button type="button" data-act="setv" data-k="sport" data-v="${k}" class="${sport === k ? 'on' : ''}"><span>${s.ico}</span>${s.name}</button>`).join('')}${showAll ? '' : `<button type="button" data-act="all-sports"><span>⋯</span>更多</button>`}</div>`}
    ${nMain > 1 ? `<p class="rest-note">下面是 ${nMain} 次的合計</p>` : ''}<div class="form-grid">
      ${rest ? '' : (() => { const hs = SPORTS[sport].fields.map(fieldHTML); const half = hs.filter(x => !x.includes('field full')); if (half.length % 2) { const i = hs.lastIndexOf(half[half.length - 1]); hs[i] = hs[i].replace('class="field"', 'class="field full"'); } return hs.join(''); })()}
      ${simple || rest ? '' : extras}
    </div>
    ${simple || rest ? `<details class="more-fields" ${f.rpe != null || f.note || f.sleep ? 'open' : ''}><summary>＋ 多填一點（選填）：${rest ? '睡眠、疼痛、心得' : '體感、睡眠、心得'}</summary><div class="form-grid">${extras}</div></details>` : ''}
    <div class="row wrap" style="margin-top:12px">
      ${rest ? '' : `<label class="btn small butter" style="display:inline-flex;align-items:center;gap:4px">⌚ 匯入手錶檔<input type="file" accept=".fit,.gpx,application/octet-stream,application/gpx+xml" data-act="fit" hidden></label>`}
      ${f.status === 'rest' && inPlan(d) ? `<button class="btn small pink" data-act="swap-open">⇄ 改期：和某天對調</button>` : ''}
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn primary" style="flex:2" data-act="save">💾 儲存</button>
      <button class="btn" style="flex:1" data-act="cancel">取消</button>
      ${rec ? `<button class="btn" data-act="clear" aria-label="清除">🗑</button>` : ''}
    </div>`;
    return h + `</div>`;
  },

  raceCard() {
    const r = Store.get('record', RACE_DATE) || {};
    const rr = r.race || {};
    return `<div class="card butterish"><h2>🏅 完賽紀錄</h2>
      <div class="form-grid">
        <div class="field"><label>正式成績（時:分:秒）</label><input type="text" inputmode="numeric" data-race="time" value="${rr.time ? fmtTime(rr.time) : ''}" placeholder="3:58:30"></div>
        <div class="field"><label>名次（選填）</label><input type="text" data-race="rank" value="${esc(rr.rank || '')}"></div>
        <div class="field"><label>前半馬</label><input type="text" inputmode="numeric" data-race="h1" value="${rr.h1 ? fmtTime(rr.h1) : ''}" placeholder="1:58:00"></div>
        <div class="field"><label>後半馬</label><input type="text" inputmode="numeric" data-race="h2" value="${rr.h2 ? fmtTime(rr.h2) : ''}" placeholder="2:00:30"></div>
        <div class="field full"><label>賽後心得</label><textarea data-race="note">${esc(rr.note || '')}</textarea></div>
      </div>
      <button class="btn primary block" style="margin-top:10px" data-act="race-save">儲存完賽紀錄</button></div>`;
  },

  todaysZones(p) {
    if (IS_WALK) { const ks = Object.keys(ZR), n = Math.floor(Date.parse(p.d || todayTW()) / 864e5); return [ks[n % ks.length]]; }
    const r = Store.get('record', p.d || todayTW()), sp = r && r.status !== 'rest' ? sportOf(r) : null;
    const fav = NO_PLAN && !inPlan(p.d || todayTW()) ? ((Store.pref('profile') || {}).fav || [])[0] : null; // 沒課表：跟著常做的運動
    return (sp && SPORT_ZONE[sp]) || (fav && SPORT_ZONE[fav]) || TYPE_ZONE[p.t] || TYPE_ZONE.free;
  },
  pickVideo(cat, d, salt) {
    const list = VIDEOS[cat] || []; if (!list.length) return null;
    const i = ((dayIndex(d) + (salt || 0)) % list.length + list.length) % list.length;
    return list[i];
  },
  videoRow(v) {
    const fav = !!Store.get('fav', v.id);
    return `<div class="vid">
      <a class="thumb" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg"></a>
      <div><div class="t">${esc(v.title)}</div><div class="by">${v.lang === 'zh' ? '中文' : 'English'}・${esc(v.by)}</div></div>
      <button class="fav" data-act="fav" data-id="${v.id}" aria-label="收藏">${fav ? '⭐' : '☆'}</button></div>`;
  },
  movesCard(d, p) {
    const zones = this.todaysZones(p).slice(0, 1);
    const z0 = ZR[zones[0]];
    let h = `<details class="card butterish fold"><summary><h2>🌸 今天的保養<small class="fold-sub">${z0 ? esc(z0.name) + '・' + z0.items.length + ' 個動作' : ''}</small></h2></summary><div class="fold-body">`;
    zones.forEach((z, zi) => {
      const r = ZR[z];
      h += `<p class="muted" style="margin:0 0 6px">${esc(r.when)}</p>`;
      h += `<ol class="tmoves">` + r.items.map((it, i) => `<li><b class="tm-n">${i + 1}</b><span class="tm-txt"><span class="tm-name">${esc(it.n.replace(/\s*\(.*\)$/, ''))}</span><span class="tm-reps">${esc(it.reps)}</span></span></li>`).join('') + `</ol>`;
      const v = this.pickVideo(z, d, zi * 3);
      if (v) h += `<div style="margin-top:6px">${this.videoRow(v)}</div>`;
    });
    h += `<button class="btn small block" style="margin-top:10px" data-act="tab" data-tab="zone">${IS_WALK ? '更多動作' : '更多動作與影片'} →</button></div></details>`;
    return h;
  },

  /* ---------- 紀錄動作 ---------- */
  startForm(status, preset) {
    const d = this.view, p = eff(d), rec = Store.get('record', d);
    this.draft = Object.assign({}, rec || { status, km: status === 'rest' ? 0 : (p.km || null), paceSec: status === 'rest' ? null : midPaceSec(p.pace) }, preset || {});
    if (status) this.draft.status = status;
    if (!rec && !this.draft.sport) {
      const fav = ((Store.pref('profile') || {}).fav || [])[0];
      const sp = p.t === 'cross' ? p.sport : p.t === 'hike' ? 'hike' : (p.free && fav ? fav : null);
      if (sp && sp !== 'run' && SPORTS[sp]) { this.draft.sport = sp; if (!p.km || p.t === 'cross') this.draft.km = null; this.draft.paceSec = null; }
    }
    this.formOpen = true;
    this.renderToday();
    const c = document.getElementById('recordCard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  quickDone() {
    const d = this.view, p = eff(d);
    const r = { status: p.t === 'rest' ? 'rest' : 'done', km: p.km || 0, paceSec: midPaceSec(p.pace), hikeSwap: p.t === 'hike' || undefined, src: 'quick', updatedAt: new Date().toISOString() };
    Store.set('record', d, r); this.postFeed(d);
    this.celebrate();
    this.toast('完成打卡！記得補上 RPE 和心得 🦄');
    this.draft = Object.assign({}, r); this.formOpen = true;
    this.renderAll();
    const c = document.getElementById('recordCard'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  saveForm() {
    const f = Object.assign({}, this.draft);
    if (!f.status) { this.toast('先選「完成／微調／休息」'); return; }
    ['km', 'hr', 'ascent', 'swimM', 'sends', 'speed', 'sets', 'steps'].forEach(k => { if (f[k] === '' || f[k] == null || isNaN(+f[k])) delete f[k]; else f[k] = +f[k]; });
    const p0 = eff(this.view);
    // 休息：只留休息相關的欄位（睡眠、疼痛、心得、改期）
    if (f.status === 'rest') ['km', 'paceSec', 'timeSec', 'hr', 'ascent', 'swimM', 'pace100', 'sends', 'speed', 'sets', 'steps', 'sport', 'hikeSwap', 'rpe', 'src', 'actId', 'lite', 'parts', 'at'].forEach(k => delete f[k]);
    else f.sport = f.sport || (f.hikeSwap || p0.t === 'hike' ? 'hike' : 'run');
    if (f.sport === 'hike') f.hikeSwap = true; else if (f.status !== 'rest') delete f.hikeSwap;
    if (['run', 'trail', 'hike'].includes(f.sport) && f.km && f.timeSec && !f.paceSec) f.paceSec = Math.round(f.timeSec / f.km);
    if (f.sport === 'run' && f.km && f.paceSec && !f.timeSec) f.timeSec = Math.round(f.paceSec * f.km);
    if (f.sport === 'bike' && f.km && f.timeSec && !f.speed) f.speed = +(f.km / (f.timeSec / 3600)).toFixed(1);
    if (f.sport === 'swim' && f.swimM && f.timeSec && !f.pace100) f.pace100 = Math.round(f.timeSec / (f.swimM / 100));
    f.updatedAt = new Date().toISOString();
    Store.set('record', this.view, f); this.postFeed(this.view);
    this.formOpen = false; this.draft = null;
    this.celebrate();
    this.toast('記好了！最上面可以做分享圖 ✨');
    this.renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  celebrate() {
    try { Music.cheer(); } catch (e) { /* ignore */ }
    const art = document.querySelector('.plan-art .unicorn'); if (art) { art.classList.remove('jump'); void art.offsetWidth; art.classList.add('jump'); }
    const em = ['⭐', '✨', '💜', '🌟', '💗'];
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('div'); s.className = 'sparkle-burst'; s.innerHTML = ICO(em[i % em.length]);
      s.style.left = (window.innerWidth / 2 - 11) + 'px'; s.style.top = (window.innerHeight / 2 - 40) + 'px';
      const a = Math.PI * 2 * i / 12; s.style.setProperty('--dx', Math.cos(a) * 140 + 'px'); s.style.setProperty('--dy', Math.sin(a) * 140 + 'px');
      document.body.appendChild(s); setTimeout(() => s.remove(), 950);
    }
  },
  async importFit(file) {
    const close = this.loading('正在讀取手錶檔…');
    try {
      const a = await parseActivityFile(file);
      if (!this.draft) { this.draft = Object.assign({}, Store.get('record', this.view) || { status: 'done' }); }
      Object.assign(this.draft, { km: a.km, timeSec: a.timeSec, paceSec: a.km && a.timeSec ? Math.round(a.timeSec / a.km) : null, hr: a.avgHr || this.draft.hr, src: 'fit' }); ['parts', 'at', 'actId', 'lite'].forEach(k => delete this.draft[k]);
      if (a.sport) this.draft.sport = a.sport;
      if (a.sport === 'swim') { this.draft.swimM = Math.round(a.km * 1000); this.draft.pace100 = a.km && a.timeSec ? Math.round(a.timeSec / (a.km * 10)) : null; this.draft.paceSec = null; }
      if (a.sport === 'bike' && a.km && a.timeSec) { this.draft.speed = +(a.km / (a.timeSec / 3600)).toFixed(1); this.draft.paceSec = null; }
      if (a.ascent && (a.ascent > 150 || this.draft.hikeSwap)) this.draft.ascent = a.ascent;
      if (a.points && a.points.length > 1) Store.set('track', this.view, a.points);
      this.saveAlt(this.view, a);
      this.formOpen = true;
      const fileDay = a.start ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(a.start) : null;
      this.toast(`讀到 ${a.km} km${a.points.length > 1 ? '＋軌跡' : ''}${fileDay && fileDay !== this.view ? `（檔案日期 ${md(fileDay)}）` : ''}`);
      this.renderToday();
    } catch (e) { this.toast('讀取失敗：' + e.message); }
    finally { close(); }
  },
  // COROS：把手錶的一次運動放進那一天（一天可以很多次；手動記的不覆蓋）
  corosApply(a, id, type) {
    if (!a || !a.start || !(a.km > 0 || a.timeSec > 0)) return null;
    const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(a.start), sport = a.sport || this.partSport(type);
    const p = { id: String(id), sport, km: a.km || 0, timeSec: a.timeSec || 0, at: new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit' }).format(a.start) };
    if (a.avgHr) p.hr = a.avgHr;
    if (a.ascent && (a.ascent > 150 || sport === 'hike' || sport === 'trail')) p.ascent = a.ascent;
    return this.putPart(d, p, a);
  },
  // 有變動才回傳日期；a＝手錶檔（路線、高度），只有摘要時沒有
  putPart(d, p, a) {
    const old = Store.get('record', d);
    if (old && old.status && old.src !== 'coros' && !Day.planOnly(old, d, p)) return null;
    const mine = old && old.status && old.src === 'coros' ? Day.all(old) : [], x = mine.find(q => q.id === p.id);
    if (x && (p.lite || !x.lite)) { if (p.at && !x.at) Store.set('record', d, Day.stamp(old, p.id, p.at)); return null; }
    if (!x && mine.length && Day.tiny(p)) return null;
    const r = Day.put(d, old, p); Store.set('record', d, r);
    if (a) { const k = Day.key(d, r, p.id); if (a.points && a.points.length > 1) Store.set('track', k, a.points); this.saveAlt(k, a); }
    return d;
  },
  // 高度圖和路線放一起存（鍵是「alt:日期」）
  saveAlt(d, a) { if (a.elev) Store.set('track', 'alt:' + d, a.elev); else if (Store.get('track', 'alt:' + d)) Store.set('track', 'alt:' + d, null); },
  // 舊紀錄沒有高度：跟 COROS 再拿一次那天的檔案（用掉 1 個額度），紀錄不動
  async fetchAlt(d, id) {
    const r = Store.get('record', d) || {}, key = Day.key(d, r, id), x = (await Coros.list(d, d, 30)).find(q => q.labelId === String(id || r.actId));
    if (!x) throw new Error('COROS 找不到這筆');
    const f = await Coros.fitOf(x); if (!f) throw new Error('COROS 還在整理檔案，晚點再試');
    const a = await parseActivityFile(new File([f.bytes], f.name));
    if (a.points && a.points.length > 1 && !Store.get('track', key)) Store.set('track', key, a.points);
    if (!a.elev) throw new Error('這次起伏不到 40 公尺，畫不出山');
    this.saveAlt(key, a);
  },
  async corosPull(from, to) {
    const acts = await Coros.listAll(from, to), R = { found: acts.length, raw: acts.raw, days: [], same: 0, hand: 0, wait: 0 }, late = []; let err = null;
    for (const it of acts.slice(0, 20)) {
      const st = Day.state(it, this.partSport(it.sportType)); if (st) { R[st]++; continue; }   // 已經有的不再下載，省檔案額度
      let a = null;
      if (!err) try { const f = await Coros.fitOf(it); if (f) a = await parseActivityFile(new File([f.bytes], f.name)).catch(() => null); } catch (e) { err = e; }
      if (a && !(a.start && (a.km > 0 || a.timeSec > 0))) a = null;   // 空的檔案
      let d = a && this.corosApply(a, it.labelId, it.sportType);
      // 檔案還沒好、額度用完：先用清單上的公里和時間，檔案晚點再補，跑步不會漏掉
      if (!a) { d = this.corosLite(it); if (d) late.push(it); else R[Day.isLite(it.date, it.labelId) ? 'same' : 'wait']++; }
      if (d) R.days.push(d); else if (a) R.same++;
    }
    if (late.length) { const q = Coros.queue(), inQ = new Set(q.map(x => x.labelId)); Coros.setQueue(late.filter(x => !inQ.has(x.labelId)).map(x => ({ labelId: x.labelId, sportType: x.sportType, date: x.date })).concat(q)); }
    if (err && !err.quota && !R.days.length) throw err;
    return R;
  },
  // 打開 App／按同步：抓最近 3 天
  async corosSync(loud) {
    if (!Coros.connected()) return;
    const close = loud ? this.loading('同步 COROS…') : () => {};
    try {
      const t = todayTW(), r = await this.corosPull(addDays(t, -2), t), more = `${r.hand ? `・${r.hand} 次那天是手動記的，沒動` : ''}${r.wait ? `・${r.wait} 次還拿不到資料，晚點再試` : ''}`;
      Coros.markSync();
      const msg = !r.found ? '最近 3 天在 COROS 找不到運動' : r.days.length ? `帶入 ${r.days.length} 次運動${more}` : r.same ? `最近 3 天的運動都在 App 裡了${more}` : more.slice(1) || '最近 3 天沒有新的運動';
      Coros.setDiag({ ok: true, msg, kinds: r.raw });
      [...new Set(r.days)].forEach(d => this.postFeed(d));
      if (r.days.length) { this.celebrate(); this.renderAll(); }
      if (r.days.length || loud) this.toast(msg);
    } catch (e) { Coros.setDiag({ ok: false, msg: e.message }); if (loud) this.toast(e.message); }
    finally { close(); if (this.meSheet) this.renderMe(); }
  },
  // 舊紀錄第 1 步：只用清單摘要（日期・距離・時間），不佔檔案額度，一次抓完
  corosLite(a) {
    if (!a.date || !(a.km > 0 || a.timeSec > 0)) return null;
    return this.putPart(a.date, { id: String(a.labelId), sport: this.partSport(a.sportType), km: a.km || 0, timeSec: a.timeSec || 0, lite: true });
  },
  corosSport(c) {
    c = +c;
    if (c >= 100 && c <= 103) return c === 102 ? 'trail' : 'run';
    if (c === 104 || c === 105) return 'hike';
    if (c >= 200 && c < 300) return 'bike';
    if (c >= 300 && c < 400) return 'swim';
    if (c >= 400 && c <= 402) return 'gym';
    if (c >= 700 && c <= 704) return 'paddle';
    if (c === 800 || c === 801) return 'climb';
    if (c === 900) return 'walk';
    return null;
  },
  // 認不出來的運動不能當成跑步，不然會混進跑量
  partSport(c) { return c == null || c === '' ? 'run' : this.corosSport(c) || 'gym'; },
  // 整年清單抓完：把以前「同一天漏掉的那次」補進月曆，順便修正被當成跑步的其他運動；沒有紀錄的日子不動
  fillDays(acts) {
    const days = new Set(), q = Coros.queue(), inQ = new Set(q.map(x => x.labelId));
    for (const x of acts) {
      const r = Store.get('record', x.d); if (!r || !r.status) continue;
      if (this.corosLite({ labelId: x.id, sportType: x.c, date: x.d, km: x.km, timeSec: x.t })) { days.add(x.d); if (!inQ.has(x.id)) { inQ.add(x.id); q.push({ labelId: x.id, sportType: x.c, date: x.d }); } }
      else if (r.src === 'coros' && !r.parts && !r.sport && String(r.actId) === String(x.id) && this.partSport(x.c) !== 'run') { Store.set('record', x.d, Object.assign({}, r, { sport: this.partSport(x.c), updatedAt: new Date().toISOString() })); days.add(x.d); }
    }
    Coros.setQueue(q); return days.size;
  },
  // 舊紀錄：選範圍 → 一個月一個月查清單，先放摘要，再排隊補路線和心率
  async corosHistory(months) {
    const close = this.loading('匯入以前的紀錄…', '先抓日期、距離、時間');
    let got = 0, seen = 0, raw = '';
    const q = Coros.queue(), inQ = new Set(q.map(x => x.labelId));
    try {
      let to = todayTW();
      for (let m = 0; m < months; m++) {
        const from = addDays(to, -30);
        const acts = await Coros.listAll(from, to);
        if (!raw && acts.raw) raw = acts.raw;
        seen += acts.length;
        for (const a of acts) {
          if (this.corosLite(a)) got++;
          const r = a.date && Store.get('record', a.date);
          // 摘要讀不出來（沒日期、沒距離）而且那天沒紀錄：排隊直接抓檔案；摘要建好的也排隊補路線
          const need = !a.date || !r || !r.status || Day.isLite(a.date, a.labelId);
          if (need && !inQ.has(a.labelId)) { q.push({ labelId: a.labelId, sportType: a.sportType, date: a.date }); inQ.add(a.labelId); }
        }
        to = addDays(from, -1);
        await new Promise(r => setTimeout(r, 250));   // 慢慢問，不要被 COROS 當成異常
      }
      Coros.setQueue(q);
      const days = Math.ceil(q.length / 45);
      Coros.setDiag({ ok: true, msg: `找到 ${seen} 筆舊紀錄${got ? `，已放上月曆 ${got} 筆` : ''}${q.length ? `，其他 ${q.length} 筆會在背景慢慢補（約 ${days} 天）` : ''}`, kinds: got ? '' : raw });
      this.toast(seen ? (got ? `已放上月曆 ${got} 筆` : `找到 ${seen} 筆`) + (q.length ? `，其他約 ${days} 天補完` : '') : 'COROS 沒有找到紀錄');
    } catch (e) {
      Coros.setQueue(q);
      Coros.setDiag({ ok: false, msg: `舊紀錄中斷（已匯入 ${got} 筆）：${e.message}` });
      this.toast(got ? `已匯入 ${got} 筆，之後中斷：${e.message}` : e.message);
    } finally { close(); this.renderAll(); }
    this.corosBackfill();
  },
  // 舊紀錄第 2 步：背景補 .fit（每天最多 45 個），換上完整的路線、心率、爬升
  async corosBackfill() {
    if (this._filling || !Coros.connected()) return;
    let q = Coros.queue(); if (!q.length) return;
    this._filling = true; let done = 0;
    try {
      while (q.length && Coros.quotaLeft() > 5) {   // 留 5 個給今天的運動
        const it = q[0];
        if (Store.size() > 23e5 && !Store.slim()) { this.toast('手機空間快滿了，先停止補路線'); break; }
        if (it.key) { // 全年路線圖用：只存路線，紀錄不動
          if (!Store.get('track', it.key)) {
            const f = await Coros.fitOf(it);
            if (f) { let a = null; try { a = await parseActivityFile(new File([f.bytes], f.name)); } catch (e) { /* 讀不懂 */ } if (a && a.points && a.points.length > 1) { Store.set('track', it.key, a.points); done++; } else Year.noGps(it); }
          }
          q.shift(); Coros.setQueue(q); await new Promise(r => setTimeout(r, 300)); continue;
        }
        if (!it.date || Day.isLite(it.date, it.labelId)) {
          const f = await Coros.fitOf(it);
          if (f) { try { const a = await parseActivityFile(new File([f.bytes], f.name)); if (this.corosApply(a, it.labelId, it.sportType)) done++; } catch (e) { /* 讀不懂就保留摘要 */ } }
        }
        q.shift(); Coros.setQueue(q);
        await new Promise(r => setTimeout(r, 300));
      }
    } catch (e) { /* 額度用完或斷線：明天再繼續 */ }
    finally {
      this._filling = false;
      if (done) { this.toast(`補上 ${done} 筆路線和心率${q.length ? `，還有 ${q.length} 筆明天繼續` : ''}`); this.renderAll(); }
      else if (this.meSheet) this.renderMe();
    }
  },
  useActivity() {
    const a = Store.get('activity', this.view); if (!a) return;
    const rec = Store.get('record', this.view) || { status: 'done' };
    this.draft = Object.assign({}, rec, { km: a.km, timeSec: a.timeSec, paceSec: a.km && a.timeSec ? Math.round(a.timeSec / a.km) : rec.paceSec, hr: a.avgHr || rec.hr, ascent: a.ascent || rec.ascent, src: 'coros', actId: a.id }); ['parts', 'at', 'lite'].forEach(k => delete this.draft[k]);
    if (a.points && a.points.length > 1) Store.set('track', this.view, a.points);
    this.formOpen = true; this.renderToday();
  },

  /* ---------- 對調（A：和某天對調＋自動檢查） ---------- */
  checkSwap(a, b) {
    const pa = eff(a), pb = eff(b);
    const after = d => (d === a ? pb : d === b ? pa : eff(d));
    const warns = [];
    if (pa.t === 'race' || pb.t === 'race') return { block: '賽日不能對調。', warns };
    const seen = new Set();
    for (const d of [a, b]) for (const n of [-1, 1]) {
      const x = addDays(d, n);
      const key = [d, x].sort().join();
      if (seen.has(key) || !inPlan(x)) continue; seen.add(key);
      const t1 = after(d).t, t2 = after(x).t;
      if (isHard(t1) && isHard(t2)) warns.push(`${mdw(d < x ? d : x)} 和 ${mdw(d < x ? x : d)} 會連續兩天高強度（${TYPE_INFO[after(d < x ? d : x).t].name}＋${TYPE_INFO[after(d < x ? x : d).t].name}）。高強度和長跑之間至少隔一天輕鬆跑或休息。`);
    }
    for (const d of [a, b]) {
      const t = after(d).t;
      if (d >= '2027-01-01' && ['interval', 'tempo', 'long', 'mid', 'peak'].includes(t)) warns.push(`${mdw(d)} 在減量期，排入「${TYPE_INFO[t].name}」會影響賽前恢復。`);
      if (d < todayTW() && Store.get('record', d)) warns.push(`${mdw(d)} 已經過去而且有紀錄，對調後紀錄不會跟著移動。`);
    }
    for (const d of [a, b]) {
      const t = after(d).t, prev = after(addDays(d, -1)).t;
      if (['interval', 'tempo'].includes(t) && ['long', 'mid', 'peak'].includes(prev) && inPlan(addDays(d, -1))) warns.push(`${mdw(d)} 的${TYPE_INFO[t].name}緊接在長跑隔天，腿可能還沒恢復。`);
    }
    return { warns: [...new Set(warns)] };
  },
  doSwap(a, b) {
    const pa = eff(a), pb = eff(b);
    const pick = p => Object.fromEntries(PLAN_FIELDS.map(k => [k, p[k]]));
    const ovA = Object.assign(pick(pb), { swapWith: b }), ovB = Object.assign(pick(pa), { swapWith: a });
    // 對調回原狀時清掉覆寫
    const same = (d, ov) => PLAN_MAP[d] && PLAN_FIELDS.every(k => PLAN_MAP[d][k] === ov[k]);
    Store.set('override', a, same(a, ovA) ? null : ovA);
    Store.set('override', b, same(b, ovB) ? null : ovB);
    this.toast(`已對調 ${md(a)} ⇄ ${md(b)}`);
  },
  openSwap(preselect) {
    const a = this.view;
    const list = PLAN.filter(p => p.d !== a && p.d !== RACE_DATE && p.d >= addDays(todayTW(), -3)).map(p => p.d);
    const rest = list.find(x => x > a && eff(x).t === 'rest');
    let sel = preselect || null;
    const draw = () => {
      let h = `<h2>⇄ ${mdw(a)} 要和哪天對調？<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
        <div class="muted">目前：${esc(eff(a).title)}${rest ? `　・最近的休息日是 ${mdw(rest)}` : ''}</div><div class="pick-list">`;
      h += list.map(x => { const px = eff(x); return `<button data-act="swap-pick" data-d="${x}" class="${x === sel ? 'on' : ''}">${mdw(x)}　${(TYPE_INFO[px.t] || TYPE_INFO.free).icon} ${esc(px.title)}</button>`; }).join('');
      h += `</div>`;
      if (sel) {
        const r = this.checkSwap(a, sel);
        if (r.block) h += `<div class="warn">⛔ ${r.block}</div>`;
        else if (r.warns.length) h += r.warns.map(w => `<div class="warn">⚠️ ${esc(w)}</div>`).join('') + `<div class="muted">還是可以對調，由你決定。</div>`;
        else h += `<div class="okmsg">✅ 檢查通過：對調後沒有連續高強度，訓練效果不受影響。</div>`;
        if (!r.block) h += `<button class="btn primary block" style="margin-top:8px" data-act="swap-confirm" data-d="${sel}">確認對調</button>`;
      }
      return h;
    };
    this.sheet(draw(), (act, el) => {
      if (act === 'swap-pick') { sel = el.dataset.d; this.sheetUpdate(draw()); return true; }
      if (act === 'swap-confirm') { this.doSwap(a, el.dataset.d); this.closeSheet(); this.renderAll(); return true; }
    });
    if (!sel && rest) { /* 不自動選，讓使用者自己挑 */ }
  },
  restoreDay() {
    const d = this.view, ov = Store.get('override', d);
    if (ov && ov.swapWith) {
      const o = ov.swapWith; const oo = Store.get('override', o);
      if (oo && oo.swapWith === d) Store.set('override', o, null);
    }
    Store.set('override', d, null);
    this.toast('已還原成原本課表'); this.renderAll();
  },
  openEdit() {
    const d = this.view, p = eff(d);
    const types = Object.keys(TYPE_INFO).filter(t => t !== 'free');
    const h = `<h2>✏️ 修改 ${mdw(d)} 課表<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="form-grid">
        <div class="field full"><label>課表名稱</label><input data-e="title" value="${esc(p.title)}"></div>
        <div class="field"><label>類型</label><select data-e="t">${types.map(t => `<option value="${t}" ${p.t === t ? 'selected' : ''}>${TYPE_INFO[t].icon} ${TYPE_INFO[t].name}</option>`).join('')}</select></div>
        <div class="field"><label>目標距離 km</label><input type="number" inputmode="decimal" step="0.1" data-e="km" value="${p.km || 0}"></div>
        <div class="field full"><label>配速／強度</label><input data-e="pace" value="${esc(p.pace)}"></div>
        <div class="field full"><label>執行內容</label><textarea data-e="todo">${esc(p.todo)}</textarea></div>
        <div class="field full"><label>科學提示</label><textarea data-e="tip">${esc(p.tip)}</textarea></div>
      </div>
      <button class="btn primary block" style="margin-top:12px" data-act="edit-save">儲存修改</button>`;
    this.sheet(h, (act) => {
      if (act !== 'edit-save') return;
      const box = document.getElementById('sheetRoot');
      const ov = Object.assign({}, Store.get('override', d) || {});
      box.querySelectorAll('[data-e]').forEach(i => { ov[i.dataset.e] = i.dataset.e === 'km' ? +i.value || 0 : i.value; });
      Store.set('override', d, ov);
      this.closeSheet(); this.toast('課表已修改'); this.renderAll(); return true;
    });
  },

  /* ---------- 課表統計 ---------- */
  renderPlan() {
    const recs = Store.all('record'), t = todayTW();
    const ym = this.calMonth || t.slice(0, 7), [Y, M] = ym.split('-').map(Number);
    const first = `${ym}-01`, nDays = new Date(Date.UTC(Y, M, 0)).getUTCDate(), lead = (dObj(first).getUTCDay() + 6) % 7;
    const planLabel = PLAN.length ? (RACE_NAME || '比賽') + '課表' : '';
    const race0 = this.paceHTML(), tabs = [['cal', '月曆'], ['stat', '統計']].concat(race0 ? [['race', '比賽準備']] : []);
    if (!tabs.some(x => x[0] === this.planTab)) this.planTab = 'cal';
    let h = `<div class="pg-tabs">${tabs.map(([k, l]) => `<button data-act="plan-tab" data-v="${k}" class="${this.planTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    if (this.planTab === 'stat' && IS_WALK) { document.getElementById('tab-plan').innerHTML = ICO(h + this.walkStats()); return; }
    if (this.planTab === 'stat') {
      const segs = `<div class="seg-tabs stat-seg">${[['week', '每週'], ['month', '每月'], ['year', '整年']].map(([k, l]) => `<button data-act="sum" data-m="${k}" class="${this.sumMode === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
      h += segs + (this.sumMode === 'year' ? this.yearHTML() : this.weekCard() + `<div class="card">${this.summaryTable()}</div>`);
      document.getElementById('tab-plan').innerHTML = ICO(h); return;
    }
    if (this.planTab === 'race') { document.getElementById('tab-plan').innerHTML = ICO(h + race0); return; }
    // 比賽倒數（原本在最上面，搬到這裡只放一次）
    if (RACE_DATE && PLAN.length) {
      const left = diffDays(todayTW(), RACE_DATE), rs = Store.all('record'), dn = PLAN.filter(x => rs[x.d] && rs[x.d].status).length;
      h += `<div class="race-line"><b>${esc(RACE_NAME || '比賽')}</b>${left > 0 ? `倒數 <b>${left}</b> 天` : left === 0 ? '就是今天！' : `已完賽 ${-left} 天`}<span>課表 ${dn}/${PLAN.length}</span></div>`;
    }
    // 月曆：一眼看完整個月，點日期看那天
    h += `<div class="card cal-card"><div class="cal-head"><button class="icon-btn" data-act="cal-m" data-n="-1" aria-label="上個月">‹</button>
      <div class="cal-title">${Y} 年 ${M} 月${ym !== t.slice(0, 7) ? `<button class="back-today" data-act="cal-today">回到本月</button>` : ''}</div>
      <button class="icon-btn" data-act="cal-m" data-n="1" aria-label="下個月">›</button></div>
      <div class="cal-grid cal-wd">${['一', '二', '三', '四', '五', '六', '日'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal-grid">`;
    for (let i = 0; i < lead; i++) h += '<span></span>';
    let kmM = 0, daysM = 0, planN = 0, planDone = 0, stM = 0, okM = 0, walkM = 0;
    const goal = +Store.pref('walkGoal', 6000) || 6000;
    for (let i = 1; i <= nDays; i++) {
      const d = `${ym}-${String(i).padStart(2, '0')}`, r = recs[d], ip = inPlan(d), did = !!(r && r.status && r.status !== 'rest');
      if (did) { daysM++; kmM += runKm(r); }
      if (ip && eff(d).t !== 'rest' && d <= t) { planN++; if (r && r.status) planDone++; }
      if (IS_WALK) { // 散步：格子裡直接寫步數，達標的格子用主色
        const n = stepsOf(r), ok = n >= goal; stM += n; if (n) walkM++; if (ok) okM++;
        h += `<button class="cal-d ${d === t ? 'today' : ''} ${n ? 'did' : ''} ${ok ? 'goal' : ''} ${d > t ? 'future' : ''}" data-act="cal-day" data-d="${d}">
          <b>${i}</b><span class="cal-st">${n ? kSteps(n) : ''}</span></button>`;
        continue;
      }
      const icon = did ? SPORTS[sportOf(r)].ico : ip ? (TYPE_INFO[eff(d).t] || TYPE_INFO.free).icon : '';
      h += `<button class="cal-d ${ip ? 'inplan' : ''} ${d === t ? 'today' : ''} ${did ? 'did' : ''} ${d > t ? 'future' : ''}" data-act="cal-day" data-d="${d}">
        <b>${i}</b><span class="cal-ic">${icon}</span><i class="cal-dot"></i></button>`;
    }
    const mon = weekMon(t);
    if (IS_WALK) {
      const wkN = [...Array(7)].map((_, i) => stepsOf(recs[addDays(mon, i)]));
      h += `</div><div class="cal-legend"><span><i class="lg did"></i>有走路</span><span><i class="lg goal"></i>達標 ${fmtNum(goal)} 步</span></div>`;
      h += `<div class="cal-sum"><div><b>${fmtNum(stM)}</b><span>本月步數</span></div><div><b>${walkM}<small>天</small></b><span>走了幾天</span></div>
        <div><b>${okM}<small>天</small></b><span>達標</span></div></div></div>`;
      h += `<div class="card week-line"><div class="wl-top"><b>本週</b><span>${fmtNum(wkN.reduce((a, n) => a + n, 0))} 步・走了 ${wkN.filter(Boolean).length} 天</span></div></div>`;
      document.getElementById('tab-plan').innerHTML = ICO(h); return;
    }
    h += `</div><div class="cal-legend"><span><i class="lg did"></i>有運動</span>${PLAN.length ? `<span><i class="lg inplan"></i>${esc(planLabel)}</span>` : ''}</div>`;
    h += `<div class="cal-sum"><div><b>${kmM.toFixed(1)}<small>km</small></b><span>本月跑量</span></div><div><b>${daysM}<small>天</small></b><span>本月運動</span></div>
      <div><b>${planN ? Math.round(planDone / planN * 100) + '<small>%</small>' : '–'}</b><span>課表完成</span></div></div></div>`;

    // 本週跑量：一行
    let wk = 0, wkPlan = 0, wkDays = 0;
    for (let i = 0; i < 7; i++) { const x = addDays(mon, i), r = recs[x]; if (r && r.status && r.status !== 'rest') { wk += runKm(r); wkDays++; } if (inPlan(x)) wkPlan += +eff(x).km || 0; }
    h += `<div class="card week-line"><div class="wl-top"><b>本週</b><span>${wk.toFixed(1)}${wkPlan ? ` / ${wkPlan.toFixed(1)}` : ''} km・運動 ${wkDays} 天</span></div>
      ${wkPlan ? `<div class="bar one"><i class="goal" style="width:100%"></i><i class="ok" style="width:${Math.min(100, wk / wkPlan * 100).toFixed(1)}%"></i></div>` : ''}</div>`;

    // 完賽總結
    const race = RACE_DATE && recs[RACE_DATE] && recs[RACE_DATE].race;
    if (race && race.time) {
      const tot = PLAN.reduce((a, p) => a + runKm(recs[p.d] || {}), 0);
      h += `<div class="card pinkish" style="text-align:center">${unicornSVG({ variant: 'medal', size: 120, trail: false })}<h2>🏅 ${RACE_NAME}完賽 ${fmtTime(race.time)}</h2>
        <div class="muted">備戰 ${PLAN.length} 天累計 ${tot.toFixed(1)} km${race.h1 && race.h2 ? `・前半 ${fmtTime(race.h1)}／後半 ${fmtTime(race.h2)}` : ''}</div></div>`;
    }
    if (!PLAN.length && !IS_WALK) h += `<button class="btn block plan-cta" data-act="ob-plan">🏅 要準備比賽？幫你排一份課表</button>`;
    document.getElementById('tab-plan').innerHTML = ICO(h);
  },
  // 點月曆的某一天：滑上來看那天
  openDay(d) {
    const r = Store.get('record', d), p = eff(d), ip = inPlan(d), ti = TYPE_INFO[p.t] || TYPE_INFO.free;
    let h = `<h2>${mdw(d)}<button class="icon-btn close" data-act="sheet-close">✕</button></h2>`;
    if (ip) h += `<div class="day-plan"><span class="chip">${ti.icon} ${ti.name}</span><b>${esc(p.title)}</b><small>${p.km ? (+p.km) + ' km・' : ''}${esc(p.pace || '')}</small></div>`;
    if (r && r.status) {
      const ss = sportStats(r).slice(0, 3);
      h += r.status === 'rest' ? `<p class="center muted">💤 休息日</p>` : `<div class="day-rec"><div class="row wrap" style="justify-content:center">${ip ? `<span class="chip ${statusOf(r, d) === 'adj' ? 'white' : ''}">${STATUS_ZH[statusOf(r, d)]}</span>` : ''}<span class="chip butter">${SPORTS[sportOf(r)].ico} ${SPORTS[sportOf(r)].name}${this.timesTxt(r)}</span></div>
        <div class="saved-summary c${ss.length === 2 ? 2 : ss.length === 1 ? 1 : 3}">${ss.map(([k, en, zh, v, u]) => `<div><b>${esc(v)}${u && u !== 'bpm' ? `<small>${u}</small>` : ''}</b><span>${zh}</span></div>`).join('')}</div>${this.partsHTML(r)}</div>`;
    } else if (!ip) h += `<p class="center muted">${d > todayTW() ? '還沒到' : '這天沒有紀錄'}</p>`;
    const done = r && r.status && r.status !== 'rest';
    h += `<div class="row">${done ? `<button class="btn pink" style="flex:1" data-act="day-share" data-d="${d}">✨ 分享</button>` : ''}
      ${d <= todayTW() ? `<button class="btn ${done ? '' : 'primary'}" style="flex:1" data-act="day-go" data-d="${d}">${done ? '✏️ 編輯' : '📝 記錄這天'}</button>` : ip ? `<button class="btn" style="flex:1" data-act="day-go" data-d="${d}">看完整課表</button>` : ''}</div>`;
    this.sheet(h, (act, el) => {
      if (act === 'day-go') { this.closeSheet(); this.view = d; this.formOpen = false; this.draft = null; this.go('today'); return true; }
      if (act === 'day-share') { this.closeSheet(); this.view = d; this.go('today'); this.openShare(); return true; }
    });
  },

  // 統計頁最上面：本週進度（已跑／課表）＋每天小長條＋全部累計
  weekCard() {
    const t = todayTW(), rs = Store.all('record');
    const ws = IS_OWNER && PLAN_START && inPlan(t) ? addDays(PLAN_START, Math.floor(dayIndex(t) / 7) * 7) : addDays(t, -((dObj(t).getUTCDay() + 6) % 7));
    const days = [...Array(7)].map((_, i) => addDays(ws, i));
    const kmOf = r => r && r.status && r.status !== 'rest' ? runKm(r) : 0;
    let km = 0, goal = 0, runs = 0, moves = 0;
    const cols = days.map(d => { const r = rs[d], p = inPlan(d) ? eff(d) : null, k = kmOf(r), g = p && p.km ? +p.km : 0;
      km += k; goal += g; if (k) runs += Day.runs(r).length || 1; if (r && r.status && r.status !== 'rest') moves++; return { d, k, g, did: !!(r && r.status && r.status !== 'rest') }; });
    const mx = Math.max(1, ...cols.map(c => Math.max(c.k, c.g)));
    const pct = goal ? Math.min(100, km / goal * 100) : 0;
    let tot = 0, n = 0, long = 0;
    Object.values(rs).forEach(r => { const k = kmOf(r), ps = Day.runs(r); if (k) { tot += k; n += ps.length || 1; long = Math.max(long, ...(r.parts ? ps.map(p => +p.km) : [k])); } });
    return `<div class="card wk-card"><div class="wk-top"><span>本週 <small>${md(ws)}–${md(days[6])}</small></span><b>${km.toFixed(1)}${goal ? `<small> / ${goal.toFixed(0)} km</small>` : '<small> km</small>'}</b></div>
      ${goal ? `<div class="wk-bar"><i style="width:${pct}%"></i></div>` : ''}
      <div class="wk-cols">${cols.map(c => `<div class="${c.d === t ? 't' : ''} ${c.d > t ? 'f' : ''}"><span class="wk-col">${c.g ? `<u style="height:${c.g / mx * 100}%"></u>` : ''}${c.k ? `<i style="height:${c.k / mx * 100}%"></i>` : c.did ? '<em></em>' : ''}</span>${wd(c.d)}</div>`).join('')}</div>
      <div class="wk-nums"><div><b>${runs}</b><span>本週跑步</span></div><div><b>${moves}</b><span>本週運動天</span></div><div><b>${goal ? Math.round(pct) + '%' : '–'}</b><span>課表進度</span></div></div></div>
      <div class="card wk-all"><div><b>${tot.toFixed(0)}<small>km</small></b><span>全部里程</span></div><div><b>${n}</b><span>跑步次數</span></div><div><b>${long.toFixed(1)}<small>km</small></b><span>最長一次</span></div></div>`;
  },
  // 整年：總公里＋12 個月長條；公里數直接用 COROS 清單
  yearHTML() {
    const now = +todayTW().slice(0, 4), y = this.statYear || now, S = Year.stats(y), on = Coros.connected(), mx = Math.max(1, ...S.mon), m0 = y === now ? +todayTW().slice(5, 7) : 13;
    const hrs = S.time ? `${Math.round(S.time / 3600)}<small>小時</small>` : '–';
    return `<div class="card year-card"><div class="cal-head"><button class="icon-btn" data-act="year-go" data-n="-1" aria-label="前一年">‹</button><div class="cal-title">${y} 年</div><button class="icon-btn" data-act="year-go" data-n="1" aria-label="後一年" ${y >= now ? 'disabled' : ''}>›</button></div>
      <div class="year-big"><b>${fmtNum(S.km.toFixed(1))}</b><span>km・跑了 ${S.n} 次</span></div>
      <div class="wk-cols year-cols">${S.mon.map((k, i) => `<div class="${i + 1 === m0 ? 't' : ''} ${i + 1 > m0 ? 'f' : ''}"><em>${k ? Math.round(k) : ''}</em><span class="wk-col">${k ? `<i style="height:${(k / mx * 100).toFixed(1)}%"></i>` : ''}</span>${i + 1}</div>`).join('')}</div>
      <div class="wk-nums"><div><b>${hrs}</b><span>總時間</span></div><div><b>${S.pace ? fmtPace(S.pace) : '–'}</b><span>平均配速</span></div><div><b>${S.long.km ? S.long.km.toFixed(1) + '<small>km</small>' : '–'}</b><span>${S.long.d ? `最長・${md(S.long.d)}` : '最長一次'}</span></div></div>
      ${S.hikeN || S.handN ? `<p class="year-more">${[S.hikeN ? `爬山 ${S.hikeN} 次 ${S.hikeKm.toFixed(1)} km（沒算進去）` : '', S.handN ? `手動記 ${S.handN} 次 ${S.handKm.toFixed(1)} km（COROS 沒有，沒算進去）` : ''].filter(Boolean).join('<br>')}</p>` : ''}</div>
      <button class="btn primary block" data-act="year-map">全年路線一張圖</button>
      ${on ? `<button class="btn block year-pull" data-act="year-pull">⌚ 從 COROS 更新整年公里</button>` : S.coros ? '' : `<button class="btn block year-pull" data-act="coros-connect">⌚ 連結 COROS，直接帶入整年公里</button>`}
      <p class="muted center year-at">${S.at ? `COROS 清單更新到 ${md(S.at.slice(0, 10))}${S.miss ? `・有 ${S.miss} 筆讀不到日期，沒算進去` : ''}` : on ? '現在只算 App 裡的紀錄，按上面抓整年' : ''}</p>`;
  },
  async yearPull() {
    const y = this.statYear || +todayTW().slice(0, 4), close = this.loading(`從 COROS 抓 ${y} 年…`, '大約 10 秒');
    try { const n = this.fillDays(await Year.pull(y)), S = Year.stats(y); this.toast(`${y} 年：${fmtNum(S.km.toFixed(1))} km，跑了 ${S.n} 次${n ? `・月曆更正 ${n} 天` : ''}`); if (n) { this.renderAll(); this.corosBackfill(); } }
    catch (e) { this.toast('沒抓完，保留原本的數字：' + e.message); }
    finally { close(); this.renderPlan(); }
  },
  // 全年路線一張圖
  openYearMap() {
    const y = this.statYear || +todayTW().slice(0, 4), S = Year.stats(y), R = Year.routes(y), miss = Year.missing(y);
    const K = { jelly: '果凍線', candy: '糖果線', crayon: '蠟筆' }, o = { look: K[Store.pref('yearLook')] ? Store.pref('yearLook') : 'jelly', pal: Store.pref('yearPal', 'lime'), font: Store.pref('shareLookFont', 'cherry') };
    const q = Coros.queue().filter(x => x.key && x.date.slice(0, 4) === String(y)).length, days = Math.ceil(miss.length / 45);
    const cur = {}, draw = cut => Route.poster(document.createElement('canvas'), { ...o, cut, routes: R, big: `${fmtNum(Math.round(S.km))} km`, small: `${y} · ${S.n} ${S.n === 1 ? "RUN" : "RUNS"}` });
    const paint = () => { const c = draw(); cur.c = c; cur.blob = null; const im = document.getElementById('yearImg'); if (im) im.src = c.toDataURL('image/png'); c.toBlob(b => { if (cur.c === c) { cur.blob = b; cur.file = new File([b], `runrun-baa-${y}.png`, { type: 'image/png' }); } }, 'image/png'); };
    const fill = !miss.length ? '' : q ? `<p class="share-hint">還有 ${miss.length} 條路線在背景補，每天打開 App 會繼續</p>` : Coros.connected() ? `<button class="btn block" data-act="year-fill">補上缺的 ${miss.length} 條路線（約 ${days} 天）</button>` : '';
    const close = '<button class="icon-btn close" data-act="sheet-close" aria-label="關閉">✕</button>';
    this.sheet(!R.length ? `<h2>${y} 全年路線${close}</h2><p class="center muted">還沒有 ${y} 年的路線。${miss.length ? '' : Coros.connected() ? '先按「從 COROS 更新整年公里」。' : '連結 COROS 或匯入手錶檔後就會出現。'}</p>${fill}` : `<h2>${y} 全年路線${close}</h2>
      <img class="share-preview" id="yearImg" alt="全年路線圖預覽"><p class="share-hint">${R.length} 條路線・跑了 ${S.n} 次（跑步機沒有路線）</p>
      <div class="row share-actions"><button class="btn primary" style="flex:1" data-act="year-share">📤 分享／存到照片</button><button class="btn" data-act="year-copy">📋 去背複製</button></div>${fill}
      <div class="seg-tabs" style="margin-top:10px">${Object.entries(K).map(([k, n]) => `<button data-act="year-look" data-v="${k}" class="${o.look === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="swatches themes pals">${this.palSwatches('year-pal', o.pal)}</div>`, (act, el) => {
      const pick = (k, pref) => { o[k] = el.dataset.v; Store.setPref(pref, o[k]); el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); paint(); return true; };
      if (act === 'year-look') return pick('look', 'yearLook');
      if (act === 'year-pal') return pick('pal', 'yearPal');
      if (act === 'year-fill') { this.closeSheet(); this.yearFill(miss); return true; }
      if (act === 'year-share') {
        if (cur.file && cur.blob && navigator.canShare && navigator.canShare({ files: [cur.file] })) navigator.share({ files: [cur.file] }).catch(() => {});
        else if (cur.blob) this.download(cur.blob, `runrun-baa-${y}.png`); else this.toast('圖片準備中，再按一次');
        return true;
      }
      if (act === 'year-copy') {
        const no = () => this.toast('這裡不能直接複製：請長按上面的圖片選「拷貝」');
        try { const c = draw(true), blob = new Promise(r => c.toBlob(r, 'image/png')); navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(() => this.toast('已複製透明背景圖')).catch(no); } catch (e) { no(); }
        return true;
      }
    });
    document.querySelector('#sheetRoot .sheet').classList.add('sh-new');
    if (R.length) { paint(); Route.loadFont(o.font).then(paint); }
  },
  // 缺的路線排進背景：只補路線，不改紀錄
  yearFill(miss) {
    const q = Coros.queue(), has = new Set(q.map(x => x.labelId));
    miss.forEach(x => { if (!has.has(x.labelId)) q.push({ labelId: x.labelId, sportType: x.sportType, date: x.date, key: x.key }); });
    Coros.setQueue(q); this.toast(`開始補 ${miss.length} 條路線，每天最多 45 條`); this.corosBackfill();
  },
  // 散步模式的統計：本週步數長條（達標用主色）＋累計＋每週／每月表
  walkStats() {
    const t = todayTW(), rs = Store.all('record'), goal = +Store.pref('walkGoal', 6000) || 6000, mon = weekMon(t);
    const cols = [...Array(7)].map((_, i) => { const d = addDays(mon, i); return { d, n: stepsOf(rs[d]) }; });
    const wk = cols.reduce((a, c) => a + c.n, 0), walked = cols.filter(c => c.n).length, ok = cols.filter(c => c.n >= goal).length;
    const mx = Math.max(goal, ...cols.map(c => c.n));
    const all = Object.entries(rs).map(([d, r]) => [d, stepsOf(r)]).filter(x => x[1]);
    const tot = all.reduce((a, x) => a + x[1], 0), best = all.reduce((a, x) => x[1] > a[1] ? x : a, ['', 0]);
    let h = `<div class="card wk-card"><div class="wk-top"><span>本週 <small>${md(mon)}–${md(addDays(mon, 6))}</small></span><b>${fmtNum(wk)}<small> 步</small></b></div>
      <div class="wk-cols walk-cols">${cols.map(c => `<div class="${c.d === t ? 't' : ''} ${c.d > t ? 'f' : ''}"><span class="wk-col"><u style="height:${(goal / mx * 100).toFixed(1)}%"></u>${c.n ? `<i class="${c.n >= goal ? 'ok' : ''}" style="height:${c.n / mx * 100}%"></i>` : ''}</span>${wd(c.d)}</div>`).join('')}</div>
      <div class="wk-nums"><div><b>${walked ? fmtNum(Math.round(wk / walked)) : '–'}</b><span>平均一天</span></div><div><b>${walked}</b><span>走了幾天</span></div><div><b>${ok}</b><span>達標天數</span></div></div></div>
      <div class="card wk-all"><div><b>${fmtNum(tot)}</b><span>全部步數</span></div><div><b>${all.length}</b><span>走了幾天</span></div><div><b>${best[1] ? fmtNum(best[1]) : '–'}</b><span>${best[0] ? `最高・${md(best[0])}` : '最高一天'}</span></div></div>`;
    const groups = new Map(), keyOf = d => this.sumMode === 'month' ? d.slice(0, 7) : weekMon(d);
    all.forEach(([d, n]) => { const k = keyOf(d), g = groups.get(k) || { n: 0, days: 0, ok: 0 }; g.n += n; g.days++; if (n >= goal) g.ok++; groups.set(k, g); });
    const keys = [...groups.keys()].sort().reverse();
    const lbl = k => this.sumMode === 'month' ? `${k.slice(0, 4)}/${+k.slice(5)} 月` : `${md(k)} 週`;
    h += `<div class="card"><div class="seg-tabs">${[['week', '每週'], ['month', '每月']].map(([k, l]) => `<button data-act="sum" data-m="${k}" class="${this.sumMode === k ? 'on' : ''}">${l}</button>`).join('')}</div>`
      + (keys.length ? `<table class="sum-table"><tr><th>期間</th><th>步數</th><th>天數</th><th>達標</th><th>平均</th></tr>` + keys.map(k => { const g = groups.get(k);
        return `<tr><td>${lbl(k)}</td><td><b>${fmtNum(g.n)}</b></td><td>${g.days} 天</td><td>${g.ok} 天</td><td>${fmtNum(Math.round(g.n / g.days))}</td></tr>`; }).join('') + `</table>`
        : `<div class="muted">還沒有紀錄，記下第一天的步數後這裡會出現小結。</div>`) + `</div>`;
    return h;
  },
  summaryTable() {
    const recs = Store.all('record');
    const groups = new Map();
    const keyOf = d => {
      if (this.sumMode === 'year') return d.slice(0, 4);
      if (this.sumMode === 'month') return d.slice(0, 7);
      const w = weekOf(d); return w.from;
    };
    for (const [d, r] of Object.entries(recs)) {
      if (!r || !r.status) continue;
      const k = keyOf(d);
      const g = groups.get(k) || { km: 0, runs: 0, time: 0, pkm: 0, rpe: 0, rpeN: 0, hikes: 0, asc: 0, xs: 0, xt: 0, ic: new Set() };
      if (r.rpe) { g.rpe += r.rpe; g.rpeN++; }
      // 合計算一次，同一天的其他運動分開算
      [[r, r.parts ? Day.mains(r).length : 1], ...Day.others(r).map(p => [Day.toRec(p), 1])].forEach(([q, n]) => {
        const sp = sportOf(q), km = Day.RUNS.includes(sp) ? +q.km || 0 : 0;
        if (r.status !== 'rest') g.ic.add(sp);
        if (!Day.RUNS.includes(sp) && r.status !== 'rest') { g.xs += n; g.xt += +q.timeSec || 0; }
        g.km += km; if (km > 0 && sp !== 'hike') g.runs += n;
        if (q.paceSec && km) { g.time += q.paceSec * km; g.pkm += km; }
        if (sp === 'hike') { g.hikes += n; g.asc += +q.ascent || 0; }
      });
      groups.set(k, g);
    }
    const keys = [...groups.keys()].sort().reverse();
    if (!keys.length) return `<div class="muted">還沒有紀錄，完成第一次打卡後這裡會出現小結。</div>`;
    const lbl = k => this.sumMode === 'year' ? k + ' 年' : this.sumMode === 'month' ? `${k.slice(0, 4)}/${+k.slice(5)} 月` : (weekOf(k).n ? weekOf(k).name.split('・')[0] : `${md(k)} 週`);
    const hm = t => t >= 3600 ? `${Math.floor(t / 3600)}h${String(Math.round(t % 3600 / 60)).padStart(2, '0')}` : `${Math.round(t / 60)}m`;
    return `<table class="sum-table"><tr><th>期間</th><th>km</th><th>跑步</th><th>均速</th><th>爬山</th><th>其他運動</th></tr>` +
      keys.map(k => { const g = groups.get(k); return `<tr><td>${lbl(k)}<div class="sum-ic">${[...g.ic].map(x => SPORTS[x] ? SPORTS[x].ico : '').join('')}</div></td><td><b>${g.km.toFixed(1)}</b></td><td>${g.runs} 次</td><td>${g.pkm ? fmtPace(g.time / g.pkm) : '–'}</td><td>${g.hikes ? g.hikes + (g.asc ? `・${g.asc}m` : '') : '–'}</td><td>${g.xs ? `${g.xs} 次${g.xt ? '・' + hm(g.xt) : ''}` : '–'}</td></tr>`; }).join('') + `</table>`;
  },

  exportCSV() {
    const recs = Store.all('record');
    const head = ['日期', '星期', '週次', '類型', '課表', '目標km', '目標配速', '狀態', '實跑km', '均速', '心率', '時間', 'RPE', '睡眠', '髖痛', '足弓痛', '爬升m', '以山代訓', '運動', '類型', '游泳m', '步數', '場數', '勝場', '均速km/h', '組數', '最難完攀', '完攀條數', '地點', '心得'];
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const dates = [...new Set([...PLAN.map(p => p.d), ...Object.keys(recs)])].sort();
    const lines = [head.map(q).join(',')];
    for (const d of dates) {
      const p = eff(d), r = recs[d] || {};
      lines.push([d, wd(d), weekOf(d).n ? `第${weekOf(d).n}週` : '', (TYPE_INFO[p.t] || {}).name, p.title, p.km, p.pace,
        { done: '完成', adj: '微調完成', rest: '休息改期' }[r.status] || '', r.km, fmtPace(r.paceSec), r.hr, fmtTime(r.timeSec), r.rpe,
        { good: '好', ok: '普通', bad: '差' }[r.sleep] || '', r.hip, r.arch, r.ascent, r.hikeSwap ? '是' : '', r.status ? SPORTS[sportOf(r)].name : '',
        ({ ...STROKES, ...CLIMB_TYPES, ...FOCUS, ...PADDLE_TYPES, ...YOGA_TYPES, ...BALL_TYPES, ...DANCE_TYPES })[r.stroke || r.climbType || r.focus || r.paddleType || r.yogaType || r.ballType || r.danceType] || '',
        r.swimM, r.steps, r.games, r.wins, r.speed, r.sets, r.grade, r.place, r.note].map(q).join(','));
    }
    this.download('﻿' + lines.join('\n'), `跑跑小咩紀錄_${todayTW()}.csv`, 'text/csv');
  },

  gcalUrl(d, p) {
    const tm = Store.pref('remindAt', '06:00').split(':').map(Number);
    const ymd = d.replace(/-/g, ''), hh = x => String(x).padStart(2, '0');
    const st = `${ymd}T${hh(tm[0])}${hh(tm[1])}00`, en = `${ymd}T${hh(tm[0] + 1)}${hh(tm[1])}00`;
    const q = new URLSearchParams({ action: 'TEMPLATE', text: '🐑 ' + p.title, dates: `${st}/${en}`, ctz: 'Asia/Taipei', details: `${p.todo || ''}\n配速：${p.pace || ''}\n${p.tip || ''}` });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  },
  openICS() {
    const tm = Store.pref('remindAt', '06:00');
    const h = `<h2>🔔 加到行事曆<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="cal-how">
        <div><b>Google 日曆</b><span>單一天：在「今天」按「📅 加到 Google 日曆」。整份課表：下載下面的檔案，用電腦打開 calendar.google.com →「設定」→「匯入」。</span></div>
        <div><b>iPhone 行事曆</b><span>下載後點開檔案，選「全部加入」。前一晚 21:00、開跑前 30 分鐘會提醒。</span></div>
        <div><b>TimeTree</b><span>不能直接匯入檔案。先加到 Google 日曆或 iPhone 行事曆，再在 TimeTree 開啟顯示手機行事曆。</span></div>
      </div>
      <p class="muted">休息日不會加入。課表改過之後，記得重新匯出一次。</p>
      <div class="field"><label>平常幾點跑步？</label><input type="time" data-pref="remindAt" value="${tm}"></div>
      <label class="toggle-line"><input type="checkbox" data-icsfuture checked> 只加入今天以後的課表</label>
      <button class="btn primary block" data-act="ics">下載行事曆檔</button>`;
    this.sheet(h, act => { if (act === 'ics') { this.exportICS(document.querySelector('[data-icsfuture]').checked); return true; } });
  },
  exportICS(futureOnly) {
    const tm = Store.pref('remindAt', '06:00').split(':').map(Number);
    const t = todayTW();
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//unicorn-run//TW', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:跑跑小咩'];
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const fold = s => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    for (const base of PLAN) {
      const d = base.d; if (futureOnly && d < t) continue;
      const p = eff(d); if (p.t === 'rest') continue;
      // 台灣 UTC+8：本地時間減 8 小時
      const start = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8), tm[0] - 8, tm[1]));
      const endT = new Date(start.getTime() + 60 * 60000);
      const f = x => x.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
      const eveMin = (tm[0] * 60 + tm[1]) + (24 * 60 - 21 * 60);
      L.push('BEGIN:VEVENT', `UID:${d}-unicorn-run`, `DTSTAMP:${stamp}`, `DTSTART:${f(start)}`, `DTEND:${f(endT)}`,
        `SUMMARY:${fold('🐑 ' + p.title)}`, `DESCRIPTION:${fold(`${p.todo}\n配速：${p.pace}\n${p.tip}`)}`,
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${fold('明天：' + p.title)}`, `TRIGGER:-PT${eveMin}M`, 'END:VALARM',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${fold('30 分鐘後：' + p.title)}`, 'TRIGGER:-PT30M', 'END:VALARM', 'END:VEVENT');
    }
    L.push('END:VCALENDAR');
    this.download(L.join('\r\n'), '跑跑小咩課表.ics', 'text/calendar');
  },

  download(text, name, type) {
    const blob = text instanceof Blob ? text : new Blob([text], { type: type + ';charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  },

  /* ---------- 髖足踝專區 ---------- */
  // 保養打勾紀錄：prefs.care = { 日期: { 分類: [做完的動作序號] } }，只留 90 天
  care(d) { return (Store.pref('care', {}) || {})[d] || {}; },
  careToggle(d, z, i) {
    const all = Object.assign({}, Store.pref('care', {})), day = Object.assign({}, all[d]), n = new Set(day[z] || []);
    n.has(i) ? n.delete(i) : n.add(i);
    if (n.size) day[z] = [...n]; else delete day[z];
    if (Object.keys(day).length) all[d] = day; else delete all[d];
    const cut = addDays(todayTW(), -90); Object.keys(all).forEach(k => { if (k < cut) delete all[k]; });
    Store.setPref('care', all);
    const r = ZR[z]; return r && n.size === r.items.length;
  },
  careLevel(d) { // 0 沒做、1 做一點、2 做完一組
    const c = this.care(d); let lv = 0;
    Object.entries(c).forEach(([z, n]) => { const r = ZR[z]; if (!r || !n.length) return; lv = Math.max(lv, n.length >= r.items.length ? 2 : 1); });
    return lv;
  },
  renderZone() {
    const d = todayTW(), p = eff(d);
    const zs = this.todaysZones(p), z0 = zs[0], r0 = ZR[z0];
    const favIds = Object.keys(Store.all('fav')).filter(id => Store.get('fav', id));
    let h = '';
    // 今天做這組
    if (r0) {
      const got = (this.care(d)[z0] || []).length, all = r0.items.length, fin = got >= all;
      const mins = (r0.when.match(/約\s*(\d+)\s*分鐘/) || [])[1];
      h += `<div class="card care-today ${fin ? 'fin' : ''}"><p class="fr-lab">今天做這組</p>
        <div class="ct-row"><span class="tile-ic">${r0.emoji}</span><div class="ct-tx"><b>${esc(r0.name)}</b><small>${all} 個動作${mins ? `・約 ${mins} 分鐘` : ''}</small></div>
        <button class="btn ${fin ? '' : 'primary'}" data-act="zone-open" data-z="${z0}">${fin ? '✓ 做完了' : got ? '繼續' : '開始'}</button></div>
        <div class="ct-dots">${r0.items.map((_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}<span>${got}/${all}</span></div></div>`;
    }
    // 本週保養
    const ws = addDays(d, -((dObj(d).getUTCDay() + 6) % 7));
    let streak = 0; for (let x = this.careLevel(d) === 2 ? d : addDays(d, -1); this.careLevel(x) === 2; x = addDays(x, -1)) streak++;
    h += `<div class="card care-week"><div class="cw-top"><p class="fr-lab">本週保養</p>${streak ? `<b>連續 ${streak} 天 🔥</b>` : ''}</div>
      <div class="cw-days">${[...Array(7)].map((_, i) => { const x = addDays(ws, i), lv = this.careLevel(x);
        return `<div class="${x === d ? 't' : ''} ${x > d ? 'f' : ''}"><i class="lv${lv}"></i>${wd(x)}</div>`; }).join('')}</div></div>`;
    // 所有分類（今天的排前面）
    const counts = {}; Object.values(Store.pref('care', {}) || {}).forEach(day => Object.entries(day).forEach(([z, n]) => { const r = ZR[z]; if (r && n.length >= r.items.length) counts[z] = (counts[z] || 0) + 1; }));
    const zEntries = Object.entries(ZR).sort((a, b) => (zs.includes(b[0]) ? 1 : 0) - (zs.includes(a[0]) ? 1 : 0));
    h += `<div class="tile-grid zone-tiles">${zEntries.map(([k, r]) => `<button class="tile ${zs.includes(k) ? 'hot' : ''}" data-act="zone-open" data-z="${k}">
      <span class="tile-ic">${r.emoji}</span><b>${esc(r.name)}</b><small>${counts[k] ? `做過 ${counts[k]} 次` : `${r.items.length} 個動作`}</small></button>`).join('')}
      ${favIds.length ? `<button class="tile" data-act="zone-open" data-z="_fav"><span class="tile-ic">⭐</span><b>我的收藏</b><small>${favIds.length} 部影片</small></button>` : ''}</div>`;
    document.getElementById('tab-zone').innerHTML = ICO(h);
  },
  // 點分類：滑上來，分「動作／影片」兩頁
  openZone(key, pane) {
    const d = todayTW(); pane = pane || 'moves';
    const draw = () => {
      if (key === '_fav') {
        const all = Object.values(VIDEOS).flat(), favIds = Object.keys(Store.all('fav')).filter(id => Store.get('fav', id));
        return `<h2>⭐ 我的收藏<button class="icon-btn close" data-act="sheet-close">✕</button></h2>${favIds.map(id => all.find(v => v.id === id)).filter(Boolean).map(v => this.videoRow(v)).join('')}`;
      }
      const r = ZR[key], vids = (VIDEOS[key] || []).filter(v => this.vidLang === 'all' || v.lang === this.vidLang);
      let h = `<h2>${r.emoji} ${esc(r.name)}<button class="icon-btn close" data-act="sheet-close">✕</button></h2><p class="muted" style="margin:-4px 0 8px">${esc(r.when)}</p>
        ${(VIDEOS[key] || []).length ? `<div class="pg-tabs"><button data-act="zp" data-v="moves" class="${pane === 'moves' ? 'on' : ''}">動作（${r.items.length}）</button><button data-act="zp" data-v="vids" class="${pane === 'vids' ? 'on' : ''}">影片（${(VIDEOS[key] || []).length}）</button></div>` : ''}`;
      if (pane === 'moves') { const got = new Set(this.care(d)[key] || []);
        h += `<p class="mv-hint">做完一個就按右邊打勾</p>` + r.items.map((it, i) => `<div class="mv-wrap ${got.has(i) ? 'ok' : ''}"><details class="move-row"><summary><b class="tm-n">${i + 1}</b><span class="mr-t">${esc(it.n.replace(/\s*\(.*\)$/, ''))}<small>${esc(it.reps)}</small></span></summary>
          <div class="mr-b"><span class="chip white rep">${esc(it.band)}</span><div>${esc(it.cue)}</div><div class="muted">💡 ${esc(it.why)}</div></div></details>
          <button class="mv-check" data-act="zc" data-i="${i}" aria-label="做完了">${got.has(i) ? '✓' : ''}</button></div>`).join(''); }
      else h += `<div class="seg-tabs">${[['all', '全部'], ['zh', '中文'], ['en', 'English']].map(([k, l]) => `<button data-act="zl" data-l="${k}" class="${this.vidLang === k ? 'on' : ''}">${l}</button>`).join('')}</div>`
        + (vids.length ? vids.map(v => this.videoRow(v)).join('') : `<p class="muted center">這個分類目前沒有${this.vidLang === 'zh' ? '中文' : '英文'}影片。</p>`);
      return h;
    };
    this.sheet(draw(), (act, el) => {
      if (act === 'zp') { pane = el.dataset.v; this.sheetUpdate(draw()); return true; }
      if (act === 'zc') { const fin = this.careToggle(d, key, +el.dataset.i); this.sheetUpdate(draw()); this.renderZone();
        if (fin) { this.toast(`${ZR[key].name} 做完了！`); try { Music.cheer(); } catch (e) { /* ignore */ } }
        return true; }
      if (act === 'zl') { this.vidLang = el.dataset.l; this.sheetUpdate(draw()); return true; }
      return false;
    });
  },

  /* ---------- 配速與補給 ---------- */
  paceHTML() { // 比賽日準備（併入課表頁，摺疊顯示）
    if (!IS_OWNER && !(UR_PROFILE && UR_PROFILE.dist === 'full')) return '';
    const gid = Store.pref('goal', 'sub400');
    const g = RACE_GOALS.find(x => x.id === gid) || RACE_GOALS[0];
    const pace = g.sec / 42.195;
    const startT = Store.pref('raceStart', '07:00');
    const [sh, sm] = startT.split(':').map(Number);
    const clock = sec => { const m = sh * 60 + sm + Math.round(sec / 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
    let h = `<details class="card fold"><summary><h2>🎯 全馬目標</h2></summary><div class="goal-seg">${RACE_GOALS.map(x => `<button data-act="goal" data-g="${x.id}" class="${x.id === gid ? 'on' : ''}">${x.name}</button>`).join('')}</div>
      <div class="big-pace"><b>${fmtPace(pace)}</b><div class="muted">平均配速 / km（${g.name.replace('Sub ', '')} 完賽）</div></div>
      <table class="sum-table"><tr><th>距離</th><th>累計時間</th><th>預估時刻</th></tr>
      ${[5, 10, 15, 20, 21.0975, 25, 30, 35, 40, 42.195].map(k => `<tr><td>${k === 21.0975 ? '半馬' : k === 42.195 ? '終點' : k + ' km'}</td><td><b>${fmtTime(pace * k)}</b></td><td>${clock(pace * k)}</td></tr>`).join('')}
      </table><div class="field" style="margin-top:10px"><label>起跑時間</label><input type="time" data-pref="raceStart" value="${startT}"></div>
      <p class="muted">策略：前 10K 比目標慢 5–10 秒，中段穩定在目標配速，30K 後還有力再加速。</p></details>`;

    h += `<details class="card fold butterish"><summary><h2>🍯 全馬補給時間表</h2></summary><div class="tl">` +
      RACE_FUEL.map(f => `<div class="pt"><b>${f.km ? f.km + ' km' : '起跑前'}</b>${f.km ? `<span class="muted">・約 ${fmtTime(pace * f.km)}（${clock(pace * f.km)}）</span>` : ''}<div>${esc(f.what)}</div></div>`).join('') +
      `</div><p class="muted">每個水站都喝幾口，不要一次灌太多。12/31 的 27K 就是演練：用一樣的能量膠和時間點。</p></details>`;

    if (!IS_OWNER) return `<h3 class="sec-title">🏰 比賽日準備</h3>` + h.replace('12/31 的 27K 就是演練：用一樣的能量膠和時間點。', '最長的那次長跑就拿來演練：用一樣的能量膠和時間點。');
    h += `<details class="card fold pinkish"><summary><h2>🎆 12/31 跨年 27K 分段</h2></summary>` + PEAK_27K.map(s => `<div class="move"><b>${s.seg}　<span style="color:var(--violet-d)">${s.pace}</span></b><span class="chip white rep">${esc(s.hr)}</span><div>${esc(s.note)}</div><div class="muted">🍬 ${esc(s.gel)}　💧 ${esc(s.water)}</div></div>`).join('') + `</details>`;

    h += `<details class="card fold"><summary><h2>🌙 減量期重點（12/28 起）</h2></summary>${TAPER_TIPS.slice(0, 7).map(t => `<div class="move">${esc(t)}</div>`).join('')}
      <div class="move"><b>碳水超補（01/07–01/09）</b>每天每公斤體重 8–10g 碳水；白飯、麵、吐司、香蕉為主，少油少纖維。</div></details>`;
    return `<h3 class="sec-title">🏰 比賽日準備</h3>` + h;
  },

  /* ---------- 分享圖 ---------- */
  palSwatches(act, on) {
    return Object.entries(Route.PALS).map(([k, t]) => `<button data-act="${act}" data-v="${k}" class="${k === on ? 'on' : ''}"><i style="background:linear-gradient(135deg, ${t.bg} 0 46%, ${t.main} 46% 73%, ${t.ink} 73%);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.12)"></i><span>${t.name}</span></button>`).join('');
  },
  // sel：'all'＝合計，或是其中一次的編號；keep：換一次時留在原本的分頁
  openShare(sel, keep) {
    const d = this.view, day = Store.get('record', d) || {}, p = eff(d), mains = day.parts ? Day.mains(day) : [];
    const one = day.parts ? day.parts.find(x => x.id === sel) || (mains.length > 1 ? null : mains[0]) : null, rec = one ? (one.m && mains.length === 1 ? day : Day.toRec(one)) : day;
    const ids = one ? [one.id] : mains.length ? mains.map(x => x.id) : [null], tk = (pre, id) => Store.get('track', pre + Day.key(d, day, id));
    const loadPts = () => Day.join(ids.map(id => tk('', id))), loadAlt = () => Day.joinAlt(ids.map(id => tk('alt:', id)));
    const SESS = day.parts ? [...day.parts.map(x => [x.id, Day.name(day, x), x.km && x.m ? shortK(x.km) : '']), ...(mains.length > 1 ? [['all', '合計', shortK(+day.km || 0)]] : [])] : [];
    let pts = loadPts();
    const sStats = sportStats(rec), sport = sportOf(rec);
    const crs = crownsFor(d, one && !(one.m && mains.length === 1) ? rec : null);
    const PARTS = Object.assign({ route: '路線' }, crs.length ? { crown: '皇冠' } : {}, Object.fromEntries(sStats.map(([k, , zh]) => [k, zh])), { place: rec.place ? ({ climb: '岩館', ball: '球場' }[sport] || '地點') : null, date: '日期', title: '標題', bg: '底色' });
    Object.keys(PARTS).forEach(k => { if (!PARTS[k]) delete PARTS[k]; });
    const data = Object.fromEntries(Object.keys(PARTS).map(k => [k, true])); data.route = !!(pts && pts.length > 1);
    const defShow = Object.fromEntries(Object.keys(PARTS).map(k => [k, true]));
    const o = {
      theme: Store.pref('shareTheme3', 'cocoa'), font: Store.pref('shareFont3', 'round'),
      music: Store.pref('shareMusic', 'canon'), mascot: Store.pref('shareMascot', 'flock'), heart: Store.pref('shareHeart3', 'jelly'), heartColor: Store.pref('shareHeartColor', 'theme'), stickerText: Store.pref('shareStickerText', ''), heartSize: Store.pref('shareHeartSize', 'm'), routeStyle: Store.pref('shareRoute', sport === 'climb' ? 'rope' : 'yarn'), sticker: Store.pref('shareSticker', 'none'), show: Object.assign({}, defShow, Store.pref('shareShow', {})), sport, seed: 1,
    };
    // v3.14 路線風格（預設）：只有路線＋大數字＋心跳。「經典」＝原本有羊和愛心的版本
    const dec = todayTW().slice(5, 7) === '12', LOOKS = Object.entries(Route.LOOKS).filter(([, l]) => !l.xmas || dec);
    o.look = Store.pref('shareLook', 'jelly'); if (o.look !== 'classic' && !LOOKS.some(([k]) => k === o.look)) o.look = 'jelly';
    o.lfont = Route.FONTS[Store.pref('shareLookFont', 'cherry')] ? Store.pref('shareLookFont', 'cherry') : 'cherry';
    o.word = Store.pref('shareWord', 'run'); o.lshow = Object.assign({ big: true, pace: true, hr: true }, Store.pref('shareLookShow', {}));
    const paceSec = sport === 'run' ? +rec.paceSec || (+rec.timeSec && +rec.km ? rec.timeSec / rec.km : 0) : 0;   // 配速只有跑步才放
    const pals = Object.assign({}, Store.pref('sharePals', {})), palOf = l => Route.PALS[pals[l]] ? pals[l] : (Route.LOOKS[l] || Route.LOOKS.jelly).pal;
    // 高度圖：有高度資料，或是可以跟 COROS 再拿一次
    let alt = loadAlt(), kind = Store.pref('shareKind', 'route');
    const canAlt = alt || (rec.src === 'coros' && rec.actId && Coros.connected() && ['hike', 'trail', 'bike'].includes(sport)), isAlt = () => kind === 'alt' && !!alt;
    const big = shareBig(rec, sStats), isNew = () => o.look !== 'classic';
    const WORDS = [...Route.WORDS.slice(0, 2), ...(big.text ? [big.text] : []), ...Route.WORDS.slice(2), ...(dec ? ['ho ho ho'] : [])], customWord = () => !WORDS.includes(o.word);
    if (!Share.THEMES[o.theme]) o.theme = 'cocoa';
    if (!Share.FONTS[o.font]) o.font = 'round';
    if (!Share.MASCOTS[o.mascot]) o.mascot = 'flock';
    if (!Share.STICKERS[o.sticker]) o.sticker = 'none';
    if (!Share.HEARTS[o.heart]) o.heart = 'jelly';
    if (!Share.HCOLORS[o.heartColor]) o.heartColor = 'theme';
    const PREF = { music: 'shareMusic', theme: 'shareTheme3', font: 'shareFont3', mascot: 'shareMascot', heart: 'shareHeart3', heartColor: 'shareHeartColor', heartSize: 'shareHeartSize', sticker: 'shareSticker', routeStyle: 'shareRoute' };
    const opt = (k, v, inner) => `<button data-act="sh" data-k="${k}" data-v="${v}" class="${o[k] === v ? 'on' : ''}">${inner}</button>`;
    const part = (k, n) => `<button data-act="sh-part" data-k="${k}" class="part ${o.show[k] && data[k] ? 'on' : ''} ${data[k] ? '' : 'nodata'}">${n}${data[k] ? '' : '<small>沒資料</small>'}</button>`;
    const themeSw = () => Object.entries(Share.THEMES).map(([k, t]) =>
        opt('theme', k, `<i style="background:linear-gradient(135deg, ${t.bg} 0 46%, ${t.heart === '#FFFFFF' ? t.line : t.heart} 46% 73%, ${t.ink === '#FFFFFF' ? t.wool[1] : t.ink} 73%);box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.12)"></i><span>${t.name}${t.yr ? `<small>${t.yr}</small>` : ''}</span>`)).join('');
    const cur = { canvas: null, blob: null, file: null, faces: [null, null, null] };
    const html = `<h2>分享成果圖<button class="icon-btn close" data-act="sheet-close" aria-label="關閉">✕</button></h2>
      ${SESS.length ? `<div class="seg-tabs sess-seg">${SESS.map(([k, n, t]) => `<button data-act="sh-sess" data-v="${esc(k)}" class="${k === (one ? one.id : 'all') ? 'on' : ''}">${n}${t ? `<small>${t}</small>` : ''}</button>`).join('')}</div>` : ''}<div class="seg-tabs mode-seg"><button data-act="sh-mode" data-v="still" class="on">靜態圖</button><button data-act="sh-mode" data-v="anim">動態影片</button></div>
      <img class="share-preview checker" id="shareImg" alt="分享圖預覽"><canvas class="share-preview" id="shareAnim" width="540" height="675" hidden></canvas>
      <p class="share-hint">長按圖片可「拷貝」或「加入照片」</p>
      <div class="row share-actions" id="stillActs"><button class="btn primary" style="flex:1" data-act="share-go">📤 分享／存到照片</button><button class="btn" data-act="share-copy">📋 去背複製</button></div>
      <div class="row share-actions" id="animActs" hidden><button class="btn primary" style="flex:1" data-act="share-video">🎬 存成影片／分享</button></div>
      <div id="animMusic" hidden><div class="lab">🎵 配樂（古典樂，點一下試聽）</div><div class="seg-tabs">${opt('music', 'none', '不要')}${Object.entries(Music.PIECES).map(([k, n]) => opt('music', k, n)).join('')}</div></div>
      <div class="pg-tabs sh-tabs">${[['s', '風格', ''], ['p', '配色', 'new'], ['f', '文字', 'new'], ['c', '內容', 'old'], ['m', '小羊', 'old'], ['h', '愛心', 'old'], ['t', '配色', 'old']].map(([k, l, f], i) => `<button data-act="sh-tab" data-v="${k}" data-for="${f}" class="${i ? '' : 'on'}">${l}</button>`).join('')}</div>
      <div class="sh-pane" data-p="s">${canAlt ? `<div class="seg-tabs" id="kindSeg">${[['route', '路線圖'], ['alt', '高度圖']].map(([k, l]) => `<button data-act="sh-kind" data-v="${k}">${l}</button>`).join('')}</div>` : ''}<div class="swatches looks">${LOOKS.map(([k, l]) => `<button data-act="sh-look" data-v="${k}" class="${o.look === k ? 'on' : ''}"><canvas class="lsw" data-l="${k}" width="144" height="144"></canvas><span>${l.name}</span></button>`).join('')}<button data-act="sh-look" data-v="classic" class="${isNew() ? '' : 'on'}"><canvas class="lsw" data-l="classic" width="144" height="144"></canvas><span>經典小羊</span></button></div>
      </div>
      <div class="sh-pane" data-p="p" hidden><div class="swatches themes pals">${this.palSwatches('sh-pal')}</div></div>
      <div class="sh-pane" data-p="f" hidden>
      <div id="wordBox" ${o.look === 'rope' ? '' : 'hidden'}><div class="lab">用什麼字排路線</div><div class="seg-tabs wrap">${WORDS.map(w => `<button data-act="sh-word" data-v="${esc(w)}" class="${o.word === w ? 'on' : ''}">${esc(w)}</button>`).join('')}</div>
      <input type="text" class="stk-text" id="wordText" maxlength="10" placeholder="自己打字（10 字內）" value="${customWord() ? esc(o.word) : ''}"></div>
      <div class="swatches lfonts">${Object.entries(Route.FONTS).map(([k, f]) => `<button data-act="sh-lfont" data-v="${k}" class="${o.lfont === k ? 'on' : ''}"><b style="font:${f.w} ${Math.round(30 * f.z)}px '${f.fam}'">${esc(big.text || '13.8K')}</b><span>${f.name}</span></button>`).join('')}</div>
      <div id="lookParts"><div class="lab">要放什麼（點一下開關）</div><div class="parts">${big.text ? `<button data-act="sh-lpart" data-k="big" class="part ${o.lshow.big ? 'on' : ''}">${big.zh}</button>` : ''}${paceSec ? `<button data-act="sh-lpart" data-k="pace" class="part ${o.lshow.pace ? 'on' : ''}">配速</button>` : ''}${rec.hr ? `<button data-act="sh-lpart" data-k="hr" class="part ${o.lshow.hr ? 'on' : ''}">心率</button>` : ''}</div></div></div>
      <div class="sh-pane" data-p="c" hidden><div class="lab">要放什麼（點一下開關）</div><div class="parts">${Object.entries(PARTS).map(([k, n]) => part(k, n)).join('')}</div>
      ${data.route ? `<div class="lab">路線樣式</div><div class="seg-tabs">${Object.entries(Share.RSTYLES).map(([k, n]) => opt('routeStyle', k, n)).join('')}</div>` : ''}
      <div class="lab">💬 對話框</div><div class="seg-tabs wrap stickers">${Object.entries(Share.STICKERS).map(([k, t]) => opt('sticker', k, t.name)).join('')}</div>
      <input type="text" class="stk-text" id="stkText" maxlength="14" placeholder="寫一句話（14 字內）" value="${esc(o.stickerText || '')}" ${o.sticker === 'custom' ? '' : 'hidden'}></div>
      <div class="sh-pane" data-p="m" hidden><div class="lab">小羊</div><div class="seg-tabs">${Object.entries(Share.MASCOTS).map(([k, n]) => opt('mascot', k, n)).join('')}<button data-act="sh-shuffle">🎲 換花色</button></div>
      <div class="lab">📷 放上人臉（每隻羊都可以，點圈圈選照片）</div><div class="face-slots">${[0, 1, 2].map(i => `<div class="face-slot"><label><img id="faceImg${i}" alt="" hidden><span>＋</span><input type="file" accept="image/*" data-slot="${i}" hidden></label><small>${['羊 1', '羊 2', '羊 3'][i]}</small><button class="x" data-act="face-clear" data-slot="${i}" hidden aria-label="移除">✕</button></div>`).join('')}</div>
      <p class="muted small-note">有心率時是兩隻羊（羊 1 左、羊 2 右）；沒有心率時三隻（羊 1 在中間）。</p></div>
      <div class="sh-pane" data-p="h" hidden><div class="lab">愛心顏色</div><div class="seg-tabs">${Object.entries(Share.HCOLORS).map(([k, n]) => opt('heartColor', k, n)).join('')}</div>
      <div class="lab">愛心風格</div><div class="swatches hearts">${Object.entries(Share.HEARTS).map(([k, n]) => opt('heart', k, `<canvas class="hsw" data-h="${k}" width="76" height="76"></canvas><span>${n}</span>`)).join('')}</div>
      <div class="lab">裝飾愛心大小</div><div class="seg-tabs">${Object.entries(Share.SIZES).map(([k, n]) => opt('heartSize', k, n)).join('')}</div>
      </div><div class="sh-pane" data-p="t" hidden><div class="lab">配色（愛心、小羊、文字、底色一起換）</div><div class="swatches themes">${themeSw()}</div>
      <div class="lab">字體</div><div class="swatches fonts">${Object.entries(Share.FONTS).map(([k, f]) =>
        opt('font', k, `<b style="font-family:${f.css.replace(/"/g, "'")};font-weight:${f.w}">6'38"</b><span>${f.name}</span>`)).join('')}</div></div>`;
    const crownText = crs.length ? (crs[0].k === 'first' ? crs[0].en : 'NEW PR · ' + crs[0].en) : '';
    const opts = (extra) => Object.assign({
        ...o, points: pts, hr: rec.hr, stats: sStats.map(([k, en, , v, u]) => [k, en, v, u]), titleText: sportTitle(rec, p), place: rec.place || '',
        dateLabel: d, title: p.title, tType: p.t, faces: cur.faces, crown: o.show.crown !== false ? crownText : '',
      }, extra || {});
    const th0 = () => Share.THEMES[o.theme] || Share.THEMES.cocoa;
    const bgFor = () => (['#FFFFFF', '#F0EEE9'].includes(th0().ink) ? '#202022' : '#FFF7EC');
    // 動態：路線慢慢畫出、心臟跟著心率跳（撲通—撲通）
    const frameOpts = (t) => {
      const f = Math.min(2.2, Math.max(0.9, (rec.hr || 120) / 60)), ph = (t * f) % 1;
      const beat = 1 + 0.07 * Math.exp(-(((ph - 0.08) / 0.05) ** 2)) + 0.04 * Math.exp(-(((ph - 0.28) / 0.05) ** 2));
      const e = Math.min(1, t / 2.4); return { progress: 1 - (1 - e) ** 3, beat };
    };
    // 新風格：路線慢慢跑出來、數字一起往上跳，最後停一下
    const SEC = () => (isNew() ? 6 : 4.6);
    const lookOpts = (t, cut) => {
      const p = t == null ? 1 : Math.min(1, Math.max(.01, t / 4.4)), hrT = o.lshow.hr && rec.hr ? `${rec.hr} BPM` : '', paceT = o.lshow.pace && paceSec ? fmtPace(paceSec) + (hrT ? '' : ' /KM') : '';
      if (isAlt()) return { look: o.look, pal: palOf(o.look), font: o.lfont, word: o.word, elev: alt, ascent: +rec.ascent || 0, p, t: t == null ? .6 : t, cut, showBig: o.lshow.big, small: [o.lshow.big && rec.km ? `${Math.round(rec.km * 10) / 10}${paceT ? 'K' : ' KM'}` : '', paceT, hrT].filter(Boolean).join(' · ') };
      return { look: o.look, pal: palOf(o.look), font: o.lfont, word: o.word, points: pts, p, t: t == null ? .6 : t, cut,
        big: big.text && o.lshow.big ? (p < 1 ? big.at(p) : big.text) : '', small: [o.lshow.big ? big.small : '', paceT, hrT].filter(Boolean).join(' · ') };
    };
    let animOn = false;
    const animLoop = () => {
      const cv = document.getElementById('shareAnim'); if (!cv || !animOn) return;
      if (isNew()) { Route.paint(cv.getContext('2d'), cv.width, cv.height, lookOpts((performance.now() / 1000) % SEC())); requestAnimationFrame(animLoop); return; }
      const off = document.createElement('canvas'), t = (performance.now() / 1000) % 4.5;
      Share.render(off, opts(frameOpts(t)));
      const g = cv.getContext('2d'); g.fillStyle = bgFor(); g.fillRect(0, 0, cv.width, cv.height); g.drawImage(off, 0, 0, cv.width, cv.height);
      requestAnimationFrame(animLoop);
    };
    const recordVideo = () => new Promise((res, rej) => {
      const cv = document.createElement('canvas'); cv.width = 720; cv.height = 900;
      const g = cv.getContext('2d');
      if (!cv.captureStream || !window.MediaRecorder) return rej(new Error('這台手機不支援錄影片'));
      const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
      const type = types.find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
      const vs = cv.captureStream(30), at = o.music !== 'none' ? Music.track(o.music, SEC()) : null; // 配樂：App 自己演奏的古典樂
      if (at) vs.addTrack(at);
      const mr = new MediaRecorder(vs, type ? { mimeType: type, videoBitsPerSecond: 6e6 } : undefined);
      const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.onstop = () => res(new Blob(chunks, { type: (type || 'video/webm').split(';')[0] }));
      const t0 = performance.now(), off = document.createElement('canvas');
      const draw = () => {
        const t = (performance.now() - t0) / 1000;
        if (isNew()) Route.paint(g, 720, 900, lookOpts(t));
        else { Share.render(off, opts(frameOpts(t))); g.fillStyle = bgFor(); g.fillRect(0, 0, 720, 900); g.drawImage(off, 0, 0, 720, 900); }
        if (t < SEC()) requestAnimationFrame(draw); else mr.stop();
      };
      mr.start(); draw();
    });
    const paint = () => {
      const off = document.createElement('canvas');
      if (isNew()) Route.draw(off, lookOpts()); else Share.render(off, opts());
      cur.canvas = off; cur.blob = null; cur.file = null;
      const img = document.getElementById('shareImg');
      if (img) img.src = off.toDataURL('image/png');
      off.toBlob(b => { if (cur.canvas !== off) return; cur.blob = b; cur.file = new File([b], `runrun-baa-${d}.png`, { type: 'image/png' }); }, 'image/png');
    };
    // 換風格：下面的分頁跟著換（新風格＝配色、字體；經典＝內容、小羊、愛心、配色）
    const syncLook = () => {
      const q = s => document.querySelectorAll('#sheetRoot ' + s), nw = isNew();
      q('.sh-tabs button').forEach(b => { b.hidden = b.dataset.for === (nw ? 'old' : 'new'); });
      q('[data-act=sh-look]').forEach(b => b.classList.toggle('on', b.dataset.v === o.look));
      q('[data-act=sh-pal]').forEach(b => b.classList.toggle('on', b.dataset.v === palOf(o.look)));
      q('[data-act=sh-kind]').forEach(b => b.classList.toggle('on', b.dataset.v === (isAlt() ? 'alt' : 'route'))); const ks = document.getElementById('kindSeg'); if (ks) ks.hidden = !nw;
      document.getElementById('wordBox').hidden = o.look !== 'rope'; document.querySelector('#sheetRoot .sheet').classList.toggle('sh-new', nw); document.querySelector('#sheetRoot .sheet').classList.toggle('sh-kind', nw && !!canAlt);
    };
    const drawLooks = () => document.querySelectorAll('#sheetRoot canvas.lsw').forEach(c => {
      if (c.dataset.l !== 'classic') return Route.thumb(c, c.dataset.l, palOf(c.dataset.l), o.lfont, o.word);
      const off = document.createElement('canvas'), g = c.getContext('2d'); Share.render(off, opts()); g.fillStyle = bgFor(); g.fillRect(0, 0, 144, 144); g.drawImage(off, 0, 135, 1080, 1080, 0, 0, 144, 144);
    });
    const setWord = w => { o.word = w; Store.setPref('shareWord', w); document.querySelectorAll('#sheetRoot [data-act=sh-word]').forEach(b => b.classList.toggle('on', b.dataset.v === w)); paint(); };
    this.sheet(html, (act, el) => {
      if (act === 'sh-sess') { const on = document.querySelector('#sheetRoot .sh-tabs button.on'), k = { tab: on && on.dataset.v, anim: animOn }; animOn = false; this.openShare(el.dataset.v, k); return true; }
      if (act === 'sh-look') { o.look = el.dataset.v; Store.setPref('shareLook', o.look); syncLook(); paint(); if (o.look === 'rope') this.toast('到「文字」可以換字，也能自己打'); return true; }
      if (act === 'sh-kind') {
        const v = el.dataset.v, set = () => { kind = v; Store.setPref('shareKind', v); if (document.getElementById('shareImg')) { syncLook(); paint(); } };
        if (v === 'route' || alt) { set(); return true; }
        const close = this.loading('跟 COROS 拿高度資料…');
        Promise.allSettled(ids.filter(id => !tk('alt:', id)).map(id => this.fetchAlt(d, id))).then(rs => { alt = loadAlt(); if (!alt) throw rs[0].reason; pts = loadPts(); data.route = !!(pts && pts.length > 1); set(); }).catch(e => this.toast(e.message)).finally(close); return true;
      }
      if (act === 'sh-pal') { pals[o.look] = el.dataset.v; Store.setPref('sharePals', pals); syncLook(); drawLooks(); paint(); return true; }
      if (act === 'sh-lfont') { o.lfont = el.dataset.v; Store.setPref('shareLookFont', o.lfont); el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); paint(); return true; }
      if (act === 'sh-word') { document.getElementById('wordText').value = ''; setWord(el.dataset.v); return true; }
      if (act === 'sh-lpart') { const k = el.dataset.k; o.lshow[k] = !o.lshow[k]; Store.setPref('shareLookShow', o.lshow); el.classList.toggle('on', o.lshow[k]); paint(); return true; }
      if (act === 'sh') {
        o[el.dataset.k] = el.dataset.v; Store.setPref(PREF[el.dataset.k], el.dataset.v);
        document.querySelectorAll(`#sheetRoot [data-act=sh][data-k="${el.dataset.k}"]`).forEach(b => b.classList.toggle('on', b === el));
        if (el.dataset.k === 'music') { if (el.dataset.v !== 'none') Music.preview(el.dataset.v); return true; }
        if (el.dataset.k === 'sticker') { const t = document.getElementById('stkText'); t.hidden = el.dataset.v !== 'custom'; if (!t.hidden && !t.value) t.focus(); }
        if (el.dataset.k === 'theme' || el.dataset.k === 'heartColor') drawSw();
        paint(); return true;
      }
      if (act === 'sh-part') {
        const k = el.dataset.k;
        if (!data[k]) { this.toast(k === 'route' ? '這天還沒有路線：匯入手錶檔或同步 COROS 後就有' : '這天的紀錄沒有這項資料'); return true; }
        o.show[k] = !o.show[k]; Store.setPref('shareShow', o.show); el.classList.toggle('on', o.show[k]); paint(); return true;
      }
      if (act === 'face-clear') { setFace(+el.dataset.slot, null); return true; }
      if (act === 'sh-tab') {
        el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
        document.querySelectorAll('#sheetRoot .sh-pane').forEach(p => { p.hidden = p.dataset.p !== el.dataset.v; });
        const on = document.querySelector('#sheetRoot .sh-pane:not([hidden]) .pals button.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
        return true;
      }
      if (act === 'sh-mode') {
        const anim = el.dataset.v === 'anim'; animOn = anim;
        el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
        document.getElementById('shareImg').hidden = anim; document.getElementById('shareAnim').hidden = !anim;
        document.getElementById('stillActs').hidden = anim; document.getElementById('animActs').hidden = !anim; document.getElementById('animMusic').hidden = !anim;
        document.querySelector('.share-hint').hidden = anim;
        if (anim) requestAnimationFrame(animLoop);
        return true;
      }
      if (act === 'share-video') {
        const close = this.loading(`正在錄製 ${Math.round(SEC())} 秒影片…`);
        recordVideo().then(blob => {
          close();
          const ext = blob.type.includes('mp4') ? 'mp4' : 'webm', file = new File([blob], `runrun-baa-${d}.${ext}`, { type: blob.type });
          if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
          else this.download(blob, file.name);
        }).catch(e => { close(); this.toast(e.message); });
        return true;
      }
      if (act === 'sh-shuffle') { o.seed = (o.seed % 50) + 1; paint(); return true; }
      if (act === 'share-copy') { // 必須在點擊當下就呼叫，iPhone 才允許複製
        try {
          const cut = document.createElement('canvas'); // 去背：一律不畫底色
          if (isNew()) Route.draw(cut, lookOpts(null, true)); else Share.render(cut, opts({ show: Object.assign({}, o.show, { bg: false }) }));
          const blob = new Promise(r => cut.toBlob(r, 'image/png'));
          navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            .then(() => this.toast('已複製透明背景圖，到 IG 限動直接貼上 ✨'))
            .catch(() => this.toast('這裡不能直接複製：請長按上面的圖片選「拷貝」'));
        } catch (e) { this.toast('這裡不能直接複製：請長按上面的圖片選「拷貝」'); }
        return true;
      }
      if (act === 'share-go') {
        if (cur.file && navigator.canShare && navigator.canShare({ files: [cur.file] })) navigator.share({ files: [cur.file] }).catch(() => {});
        else if (cur.blob) this.download(cur.blob, `runrun-baa-${d}.png`);
        else this.toast('圖片準備中，再按一次');
        return true;
      }
    });
    const drawSw = () => document.querySelectorAll('canvas.hsw').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); Share.drawHeart(g, 38, 40, 50, c.dataset.h, o.theme, o.heartColor); });
    drawSw(); syncLook(); drawLooks();
    if (keep) { document.querySelector('#sheetRoot .sheet').classList.add('still'); [keep.tab && `[data-act=sh-tab][data-v=${keep.tab}]`, keep.anim && '[data-act=sh-mode][data-v=anim]'].forEach(s => { const b = s && document.querySelector('#sheetRoot ' + s); if (b) b.click(); }); }
    Object.keys(Route.FONTS).forEach(k => Route.loadFont(k).then(() => { if (k === o.lfont && document.getElementById('shareImg')) { paint(); drawLooks(); } }));
    const wt = document.getElementById('wordText');
    if (wt) wt.addEventListener('input', () => setWord(wt.value.trim() || 'run'));
    const stk = document.getElementById('stkText');
    if (stk) stk.addEventListener('input', () => { o.stickerText = stk.value; Store.setPref('shareStickerText', stk.value); paint(); });
    const saveFaces = () => { try { Store.setPref('shareFaces', cur.faces.map(im => im ? im.src : '')); } catch (e) { this.toast('照片太多存不下，這次還是可以用'); } };
    const setFace = (slot, url, save = true) => {
      const box = document.getElementById('faceImg' + slot), x = document.querySelector(`[data-act=face-clear][data-slot="${slot}"]`);
      if (!url) { cur.faces[slot] = null; box.hidden = true; x.hidden = true; if (save) saveFaces(); paint(); return; }
      const im = new Image();
      im.onload = () => {
        cur.faces[slot] = im; box.src = url; box.hidden = false; x.hidden = false; if (save) saveFaces();
        if (o.mascot === 'none') { o.mascot = 'flock'; Store.setPref('shareMascot', 'flock'); document.querySelectorAll('[data-act=sh][data-k=mascot]').forEach(b => b.classList.toggle('on', b.dataset.v === 'flock')); }
        paint();
      };
      im.src = url;
    };
    const old = Store.pref('shareFace', ''); // 舊版只有一張
    const savedFaces = Store.pref('shareFaces', old ? [old, '', ''] : ['', '', '']);
    savedFaces.forEach((u, i) => { if (u) setFace(i, u, false); });
    document.querySelectorAll('.face-slot input').forEach(inp => inp.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0], slot = +inp.dataset.slot; if (!f) return;
      const src = new Image(), u = URL.createObjectURL(f);
      src.onload = () => { // 裁成正方形（偏上，臉通常在上半）縮到 360px
        const side = Math.min(src.width, src.height), sx = (src.width - side) / 2, sy = Math.max(0, (src.height - side) * 0.3);
        const cv = document.createElement('canvas'); cv.width = cv.height = 360;
        cv.getContext('2d').drawImage(src, sx, sy, side, side, 0, 0, 360, 360);
        URL.revokeObjectURL(u); setFace(slot, cv.toDataURL('image/jpeg', 0.85)); inp.value = '';
        this.toast(`羊 ${slot + 1} 戴上臉了`);
      };
      src.src = u;
    }));
    paint();
  },

  /* ---------- 設定 ---------- */
  /* ---------- 沒排課表時的「課表」頁：最近紀錄 ---------- */
  freePlanHTML() {
    const recs = Store.all('record'), t = todayTW();
    let h = `<div class="card center-card"><h2>🦄 自由記錄中</h2><p class="muted">沒有排課表，想動就動。要準備比賽的話，可以幫你排一份。</p>
      <button class="btn primary block" data-act="ob-plan">🏅 排一份比賽課表</button></div>`;
    h += `<div class="card"><h2>📊 統計</h2><div class="seg-tabs">${[['week', '每週'], ['month', '每月']].map(([k, l]) => `<button data-act="sum" data-m="${k}" class="${this.sumMode === k ? 'on' : ''}">${l}</button>`).join('')}</div>${this.summaryTable()}</div>`;
    const ds = Object.keys(recs).filter(d => d <= t && recs[d] && recs[d].status).sort().reverse().slice(0, 30);
    h += `<div class="card"><h2>📅 最近的紀錄</h2>`;
    if (!ds.length) h += `<p class="muted center">還沒有紀錄。到「今天」記下第一筆吧！</p>`;
    for (const d of ds) {
      const r = recs[d], sp = sportOf(r), f = feedOf(r);
      h += `<button class="list-day" data-act="open-day" data-d="${d}"><span class="dd">${md(d)}<small>週${wd(d)}</small></span><span>${r.status === 'rest' ? '🌙' : SPORTS[sp].ico}</span>
        <span class="tt">${r.status === 'rest' ? '休息' : esc(f ? f.label : SPORTS[sp].name)}<small>${f && f.mins ? f.mins + ' 分鐘' : ''}</small></span><span class="st done">完成</span></button>`;
    }
    return h + `</div>`;
  },

  /* ---------- 新手設定 ---------- */
  openOnboard(step) {
    const pr = Store.pref('profile') || {};
    const hint = localStorage.getItem('ur:mode-hint');
    this.ob = Object.assign({ name: '', fav: [], race: null, kind: hint || null, hint, dist: 'half', date: '', days: 4, base: 1 }, pr.mode && pr.mode !== 'owner' ? { name: pr.name || '', fav: pr.fav || [], kind: pr.mode, race: pr.mode === 'race' ? true : null, dist: pr.dist || 'half', date: pr.date || '', days: pr.days || 4, base: pr.base != null ? pr.base : 1 } : {}, { step, entry: step });
    let root = document.getElementById('onboard');
    if (!root) { root = document.createElement('div'); root.id = 'onboard'; document.body.appendChild(root); }
    this.drawOnboard();
  },
  drawOnboard() {
    const o = this.ob, root = document.getElementById('onboard'); if (!root) return;
    const steps = o.hint === 'walk' ? 1 : o.kind === 'walk' ? 2 : o.race ? 4 : 3;
    const dots = steps < 2 ? '<div class="ob-dots"></div>' : `<div class="ob-dots">${[...Array(steps)].map((_, i) => `<i class="${i === o.step ? 'on' : ''}"></i>`).join('')}</div>`;
    const back = o.step > 0 || !NEED_ONBOARD ? `<button class="ob-back" data-act="ob-back" aria-label="上一步">‹</button>` : '';
    let b = '';
    if (o.step === 0) {
      b = `<div class="ob-art">${unicornSVG({ variant: 'run', size: 170, ground: true })}</div>
        <h1>嗨，我是小咩</h1><p class="ob-sub">陪你記錄每一次運動，也能和朋友互相加油。</p>
        <label class="ob-label">怎麼稱呼你？</label><input class="ob-input" id="obName" maxlength="12" placeholder="例如：小美" value="${esc(o.name)}" autocomplete="nickname">
        <button class="btn primary block ob-next" data-act="ob-next">${o.hint === 'walk' ? '開始' : '下一步'}</button>
        ${NEED_ONBOARD ? `<button class="link-btn" data-act="ob-login">已經有帳號？登入</button>` : ''}`;
    } else if (o.step === 1) {
      b = `<h1>你想怎麼用？</h1><p class="ob-sub">之後隨時可以在「我的」改。</p>
        <div class="ob-choice">
          <button data-act="ob-kind" data-v="walk" class="c-walk"><b>🚶</b><span>散步就好</span><small>每天記步數，家人朋友幫你加油</small></button>
          <button data-act="ob-kind" data-v="free" class="c-free"><b>🦄</b><span>各種運動</span><small>想動就動，隨手記錄</small></button>
          <button data-act="ob-kind" data-v="race" class="c-race"><b>🏅</b><span>準備比賽</span><small>幫我排 5K 到全馬的課表</small></button>
        </div>`;
    } else if (o.step === 2) {
      b = `<h1>平常喜歡哪些運動？</h1><p class="ob-sub">可以多選，記錄時會排在最前面。</p>
        <div class="ob-sports">${Object.entries(SPORTS).map(([k, v]) => `<button data-act="ob-fav" data-k="${k}" class="${o.fav.includes(k) ? 'on' : ''}">${v.ico}<span>${v.name}</span></button>`).join('')}</div>
        <button class="btn primary block ob-next" data-act="${o.race ? 'ob-next' : 'ob-done'}">${o.race ? '下一步' : '完成'}</button>`;
    } else {
      const min = addDays(todayTW(), 7);
      const seg = (k, opts) => `<div class="ob-seg n${opts.length}">${opts.map(([v, l]) => `<button data-act="ob-set" data-k="${k}" data-v="${v}" class="${String(o[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
      b = `<h1>你的比賽</h1><p class="ob-sub">填好就幫你排課表，之後每一天都還能調整。</p>
        <label class="ob-label">距離</label>${seg('dist', [['5k', '5K'], ['10k', '10K'], ['half', '半馬'], ['full', '全馬']])}
        <label class="ob-label">比賽日期</label><input class="ob-input" id="obDate" type="date" min="${min}" value="${esc(o.date)}">
        <label class="ob-label">每週能跑幾天？</label>${seg('days', [[3, '3 天'], [4, '4 天'], [5, '5 天'], [6, '6 天']])}
        <label class="ob-label">現在一週大概跑多少？</label>${seg('base', [[0, '很少'], [1, '10–20K'], [2, '20–35K'], [3, '35K 以上']])}
        <button class="btn primary block ob-next" data-act="ob-finish">排好課表</button>`;
    }
    root.innerHTML = ICO(`<div class="ob-top">${back}${dots}</div><div class="ob-body">${b}</div>`);
  },
  finishOnboard() {
    const o = this.ob, old = Store.pref('profile') || {};
    const kind = o.race ? 'race' : o.kind === 'walk' ? 'walk' : 'free';
    const prof = Object.assign({}, old.mode === 'owner' ? {} : old, { mode: kind, name: o.name.trim(), fav: kind === 'walk' ? ['walk'] : o.fav, start: todayTW() });
    localStorage.removeItem('ur:mode-hint');
    if (kind === 'walk' && Store.pref('bigText') == null) Store.setPref('bigText', true);
    if (o.race) Object.assign(prof, { dist: o.dist, date: o.date, days: +o.days, base: +o.base }); else ['dist', 'date', 'days', 'base'].forEach(k => delete prof[k]);
    Store.setPref('profile', prof);
    Store.data.meta.seeded = true; Store.save();
    if (prof.name && Cloud.signedIn() && Social.state.me) Social.saveMe(prof.name, Social.state.me.color).catch(() => {});
    const go = () => location.reload();
    // 散步模式（給家人）：自動建免登入帳號＋名片，有邀請連結就順便送出邀請
    if (kind === 'walk' && !Cloud.signedIn()) {
      const close = this.loading('幫你準備好…');
      (async () => {
        try { await Cloud.signInAnon(); await Social.saveMe(prof.name || '家人', 'peach'); await Social.refresh(); }
        catch (e) { console.warn('免登入失敗', e); }
        close(); Cloud.sync(todayTW()).then(go, go);
      })();
      return;
    }
    if (Cloud.signedIn()) Cloud.sync(todayTW()).then(go, go); else go();
  },

  /* ---------- 朋友 ---------- */
  avatar(p, size) {
    const c = FR_COLORS[p && p.color] || FR_COLORS.pink;
    return `<span class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;background:${c[0]};color:${c[1]}">${esc(((p && p.name) || '咩').slice(0, 1))}</span>`;
  },
  heart(color, w, inner, fs = 7) {
    const c = FR_COLORS[color] || FR_COLORS.pink;
    return `<svg width="${w}" height="${Math.round(w * 0.94)}" viewBox="0 0 34 32" aria-hidden="true"><path d="M17 30C5 21 1 15 1 9.5 1 5 4.5 1.5 9 1.5c3.4 0 6 2 8 4.8 2-2.8 4.6-4.8 8-4.8 4.5 0 8 3.5 8 8 0 5.5-4 11.5-16 20.5z" fill="${c[0]}"/>${inner ? `<text x="17" y="${12 + fs * 0.5}" font-size="${fs}" font-weight="900" fill="${c[1]}" text-anchor="middle">${esc(inner)}</text>` : ''}</svg>`;
  },
  hm(m) { return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}` : `${m}m`; },
  renderFriends() {
    const el = document.getElementById('tab-friends');
    const S = Social.state;
    let h = '';
    if (!Cloud.signedIn()) {
      h = `<div class="card center-card fr-empty">${this.heart('pink', 92)}<h2>和朋友一起動</h2><p class="muted">登入後就能加朋友：看彼此這週動了多少，互相按加油。<br>朋友只看得到「做了什麼運動」，看不到課表和心得。</p>
        <button class="btn primary block" data-act="settings">登入／註冊</button></div>`;
      el.innerHTML = ICO(h); return;
    }
    if (!S.at || Date.now() - S.at > 60000) {
      if (!Social.busy) { Social.busy = true; Social.refresh().catch(e => this.toast('朋友資料讀取失敗：' + e.message)).finally(() => { Social.busy = false; if (this.tab === 'friends') { Social.state.at = Social.state.at || Date.now(); this.renderFriends(); } }); }
      if (!S.at) { el.innerHTML = `<div class="card center-card"><p class="muted">讀取朋友中…</p></div>`; return; }
    }
    if (S.missing) { el.innerHTML = ICO(`<div class="card center-card">${this.heart('lav', 80)}<h2>朋友功能準備中</h2><p class="muted">雲端還沒開好朋友功能，開好後這裡就會出現。</p></div>`); return; }
    if (!S.me) {
      const pr = Store.pref('profile') || {};
      this.frColor = this.frColor || 'pink';
      h = `<div class="card center-card"><h2>建立你的朋友名片</h2><p class="muted">朋友會看到你的名字和顏色。</p>
        <div class="fr-card-prev" id="frPrev">${this.heart(this.frColor, 96, (pr.name || '我').slice(0, 2))}</div>
        <input class="ob-input" id="frName" maxlength="12" placeholder="你的名字" value="${esc(pr.name || '')}">
        <div class="fr-colors">${Object.keys(FR_COLORS).map(k => `<button data-act="fr-color" data-c="${k}" class="${this.frColor === k ? 'on' : ''}" style="background:${FR_COLORS[k][0]}" aria-label="${k}"></button>`).join('')}</div>
        <button class="btn primary block" data-act="fr-create">建立名片</button></div>`;
      el.innerHTML = ICO(h); return;
    }
    const t = todayTW(), uid = Social.uid(), me = S.me;
    const people = S.people.map(p => Object.assign({}, p, Social.weekMins(p.id)));
    const mine = Object.assign({}, me, Social.weekMins('me'), { isMe: true });
    // 收到的加油、戳一下
    const got = S.cheers.filter(c => c.to_id === uid && c.d >= addDays(t, -1));
    const nm = id => (S.people.find(p => p.id === id) || {}).name || '朋友';
    const cheersGot = [...new Set(got.filter(c => c.kind === 'cheer').map(c => nm(c.from_id)))];
    const pokes = [...new Set(got.filter(c => c.kind === 'poke' && c.d === t).map(c => nm(c.from_id)))];
    h += `<div class="fr-head"><h2>朋友</h2><button class="btn small dark" data-act="fr-invite">＋ 邀請朋友</button></div>`;
    const inbox = (S.reqs || []).filter(r => r.dir === 'in'), outbox = (S.reqs || []).filter(r => r.dir === 'out');
    if (inbox.length) h += `<div class="card fr-reqs"><p class="fr-lab">想和你當朋友</p>` + inbox.map(p => `<div class="fr-post">${this.avatar(p, 40)}<div class="fr-pt"><b>${esc(p.name)}</b><small>按同意就會出現在愛心牆</small></div>
      <button class="fr-cheer" data-act="fr-no" data-id="${p.id}">婉拒</button><button class="fr-cheer on" data-act="fr-yes" data-id="${p.id}">同意</button></div>`).join('') + `</div>`;
    if (outbox.length) h += `<p class="muted center fr-note">等待同意：${outbox.map(p => esc(p.name)).join('、')}</p>`;
    if (cheersGot.length) h += `<div class="banner pink"><span class="b-emoji">💗</span><div><b>${esc(cheersGot.join('、'))}</b> 幫你加油！</div></div>`;
    if (pokes.length && !feedOf(Store.get('record', t))) h += `<div class="banner"><span class="b-emoji">👉</span><div><b>${esc(pokes.join('、'))}</b> 戳了你一下：今天動一動吧！</div></div>`;
    if (!['today', 'wall'].includes(this.frTab)) this.frTab = 'today';
    h += `<div class="pg-tabs"><button data-act="fr-tab" data-v="today" class="${this.frTab === 'today' ? 'on' : ''}">今天動態</button><button data-act="fr-tab" data-v="wall" class="${this.frTab === 'wall' ? 'on' : ''}">本週愛心牆</button></div>`;
    // 愛心牆：動越多，心越大；自己在中間
    const sorted = people.sort((a, b) => b.m - a.m || b.n - a.n);
    const order = sorted.length ? [sorted[0], mine, ...sorted.slice(1)] : [mine];
    const max = Math.max(1, ...order.map(p => p.m));
    const lbl = p => p.m ? this.hm(p.m) : p.n ? `${p.n} 天` : '還沒動';
    if (this.frTab === 'wall') h += `<div class="card fr-wall-card"><p class="fr-lab">動越多，心越大</p><div class="fr-wall ${order.length === 1 ? 'solo' : ''}">` +
      order.map(p => `<div class="fr-h ${p.isMe ? 'me' : ''}">${this.heart(p.color, Math.round(52 + 40 * (p.m / max)), p.isMe ? '我' : '')}<b>${p.isMe ? '我' : esc(p.name)}</b><small>${lbl(p)}</small></div>`).join('') + `</div>`;
    if (this.frTab === 'wall') h += `</div>`;
    if (!sorted.length) h += `<div class="card center-card"><p class="muted">還沒有朋友。按右上角「邀請朋友」，把連結傳給他。</p></div>`;
    // 今天的動態
    if (sorted.length && this.frTab === 'today') {
      h += `<div class="card fr-feed"><p class="fr-lab">今天</p>`;
      const rows = sorted.map(p => {
        const today = S.feed.find(f => f.user_id === p.id && f.d === t);
        const last = S.feed.filter(f => f.user_id === p.id && f.d < t).sort((a, b) => a.d < b.d ? 1 : -1)[0];
        return { p, today, last };
      }).sort((a, b) => (b.today ? 1 : 0) - (a.today ? 1 : 0));
      for (const { p, today, last } of (this.frAll ? rows : rows.slice(0, 5))) {
        const myC = S.cheers.some(c => c.from_id === uid && c.to_id === p.id && c.d === t && c.kind === (today ? 'cheer' : 'poke'));
        const n = today ? S.cheers.filter(c => c.to_id === p.id && c.d === t && c.kind === 'cheer').length : 0;
        h += `<div class="fr-post">${this.avatar(p, 40)}<div class="fr-pt"><b>${esc(p.name)}</b> ${today ? esc(today.label) : '今天還沒動'}
          <small>${today ? (today.mins ? today.mins + ' 分鐘' : '今天') : last ? `上次：${md(last.d)} ${esc(last.label)}` : '這週還沒有紀錄'}</small></div>
          ${today ? `<button class="fr-cheer ${myC ? 'on' : ''}" data-act="fr-cheer" data-id="${p.id}" data-k="cheer">♥ ${myC ? '已加油' : '加油'}${n ? ' ' + n : ''}</button>`
            : `<button class="fr-cheer poke ${myC ? 'on' : ''}" data-act="fr-cheer" data-id="${p.id}" data-k="poke">${myC ? '已戳' : '戳一下'}</button>`}</div>`;
      }
      if (!this.frAll && rows.length > 5) h += `<button class="btn small block" style="margin-top:8px" data-act="fr-more">看更多（還有 ${rows.length - 5} 位）</button>`;
      h += `</div>`;
      h += `<p class="muted center fr-note">朋友只看得到運動種類、主要數字和時間。</p>`;
    }
    el.innerHTML = ICO(h);
  },
  openInvite() {
    const me = Social.state.me; if (!me) return;
    this.sheet(`<h2>邀請朋友<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="fr-code-box"><small>我的邀請碼</small><b>${esc(me.code)}</b></div>
      <button class="btn primary block" data-act="fr-share">傳邀請連結給朋友</button>
      <button class="btn block" style="margin-top:8px" data-act="fr-family">👟 傳給爸媽（免登入、散步模式）</button>
      <p class="muted center small-note">對方按「同意」後，就會出現在彼此的愛心牆。</p>
      <div class="fr-or">或輸入朋友的邀請碼</div>
      <div class="fr-add"><input class="ob-input" id="frCode" maxlength="14" placeholder="例如：睡到中午熊" autocomplete="off"><button class="btn" data-act="fr-add">加入</button></div>
      ${Social.state.people.length ? `<div class="fr-list"><p class="fr-lab">我的朋友</p>${Social.state.people.map(p => `<div class="fr-post">${this.avatar(p, 34)}<div class="fr-pt"><b>${esc(p.name)}</b></div><button class="link-btn" data-act="fr-remove" data-id="${p.id}">移除</button></div>`).join('')}</div>` : ''}`,
      (act, el) => { if (/^fr-/.test(act)) { this.onSocial(act, el); return true; } return false; });
  },
  openUpgrade() {
    this.sheet(`<h2>設定 Email<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <p class="muted">設定後，換手機也能用這組 Email 登入，紀錄和朋友都會在。</p>
      <div class="field"><label>Email</label><input id="upEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="off"></div>
      <div class="field"><label>密碼（至少 6 個字）</label><input id="upPass" type="password" autocomplete="new-password"></div>
      <button class="btn primary block" data-act="up-go">儲存</button>`, async (act) => {
      if (act !== 'up-go') return false;
      const e = document.getElementById('upEmail').value.trim(), pw = document.getElementById('upPass').value;
      if (!/^\S+@\S+\.\S+$/.test(e)) { this.toast('Email 格式不對'); return true; }
      if (pw.length < 6) { this.toast('密碼至少 6 個字'); return true; }
      const close = this.loading('設定中…');
      try { await Cloud.upgrade(e, pw); close(); this.closeSheet(); this.renderMe(); this.toast('設定好了，之後用這組 Email 登入'); }
      catch (err) { close(); this.toast(err.message); }
      return true;
    });
  },
  openProfileEdit() {
    const pr = Store.pref('profile') || {}, me = Social.state.me;
    this.frColor = (me && me.color) || this.frColor || 'pink';
    const draw = () => `<h2>我的名片<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="fr-card-prev">${this.heart(this.frColor, 90, '我')}</div>
      <div class="field"><label>名字</label><input id="meName" maxlength="12" value="${esc((me && me.name) || pr.name || '')}"></div>
      <div class="fr-colors">${Object.keys(FR_COLORS).map(k => `<button data-act="fr-color" data-c="${k}" class="${this.frColor === k ? 'on' : ''}" style="background:${FR_COLORS[k][0]}" aria-label="${k}"></button>`).join('')}</div>
      <button class="btn primary block" data-act="me-save">儲存</button>`;
    this.sheet(draw(), async (act, el) => {
      if (act === 'fr-color') { this.frColor = el.dataset.c; const n = document.getElementById('meName').value; this.sheetUpdate(draw()); document.getElementById('meName').value = n; return true; }
      if (act !== 'me-save') return false;
      const name = document.getElementById('meName').value.trim();
      if (!name) { this.toast('填一下名字'); return true; }
      Store.setPref('profile', Object.assign({}, Store.pref('profile') || { mode: IS_OWNER ? 'owner' : 'free' }, { name }));
      try { if (Cloud.signedIn() && me) { await Social.saveMe(name, this.frColor); await Social.refresh(); } } catch (e) { this.toast(e.message); }
      this.closeSheet(); this.renderTab(); this.toast('已儲存'); return true;
    });
  },
  async onSocial(act, el) {
    const o = this.ob;
    try {
      switch (act) {
        case 'ob-login': this.openSettings(); break;
        case 'ob-plan': this.openOnboard(2); Object.assign(this.ob, { race: true, kind: 'race' }); this.drawOnboard(); break;
        case 'ob-back': if (o.step <= o.entry) { document.getElementById('onboard').remove(); break; } o.step--; this.drawOnboard(); break;
        case 'ob-next':
          if (o.step === 0) { o.name = document.getElementById('obName').value.trim(); if (!o.name) { this.toast('先填一個名字'); break; } }
          if (o.step === 0 && o.hint === 'walk') { o.kind = 'walk'; this.finishOnboard(); break; }
          if (o.step === 2 && !o.fav.length) { this.toast('至少選一個運動'); break; }
          o.step++; this.drawOnboard(); break;
        case 'ob-kind': o.kind = el.dataset.v; o.race = o.kind === 'race';
          if (o.kind === 'walk') { this.finishOnboard(); break; }
          o.step = 2; this.drawOnboard(); break;
        case 'ob-done': if (!o.fav.length) { this.toast('至少選一個運動'); break; } this.finishOnboard(); break;
        case 'ob-fav': { const k = el.dataset.k; o.fav = o.fav.includes(k) ? o.fav.filter(x => x !== k) : [...o.fav, k]; el.classList.toggle('on'); break; }
        case 'ob-race': o.race = el.dataset.v === '1'; if (o.race) { o.step = 3; this.drawOnboard(); } else this.finishOnboard(); break;
        case 'ob-set': { o[el.dataset.k] = el.dataset.v; const dv = document.getElementById('obDate'); if (dv) o.date = dv.value; this.drawOnboard(); break; }
        case 'ob-finish': {
          o.date = document.getElementById('obDate').value;
          if (!o.date) { this.toast('選一下比賽日期'); break; }
          if (o.date < addDays(todayTW(), 7)) { this.toast('比賽日期至少要在一週後'); break; }
          if (o.date > addDays(todayTW(), 365)) { this.toast('一年內的比賽才排得出課表'); break; }
          this.finishOnboard(); break;
        }
        case 'me-edit': this.openProfileEdit(); break;
        case 'me-replan': this.openOnboard(1); break;
        case 'me-bgm': { const on = !Store.pref('musicBg', false); Store.setPref('musicBg', on); if (on) Music.startBg(Store.pref('musicPiece', 'canon')); else Music.stopBg(); this.renderMe(); break; }
        case 'me-sfx': { const on = Store.pref('musicSfx', true) === false; Store.setPref('musicSfx', on); this.renderMe(); if (on) Music.cheer(); break; }
        case 'me-piece': {
          const ks = Object.keys(Music.PIECES), nx = ks[(ks.indexOf(Store.pref('musicPiece', 'canon')) + 1) % ks.length];
          Store.setPref('musicPiece', nx); if (Store.pref('musicBg', false)) Music.startBg(nx); else Music.preview(nx, 5); this.renderMe(); break;
        }
        case 'me-big': { const v = !Store.pref('bigText', IS_WALK); Store.setPref('bigText', v); document.documentElement.classList.toggle('big', v); this.renderMe(); break; }
        case 'me-goal': { const opts = [3000, 4000, 5000, 6000, 8000, 10000], cur = +Store.pref('walkGoal', 6000); const nx = opts[(opts.indexOf(cur) + 1) % opts.length] || 6000; Store.setPref('walkGoal', nx); try { Push.refresh(this.pushUpcoming(), true).catch(() => {}); } catch (e) { /* ignore */ } this.renderMe(); this.toast(`每天目標 ${fmtNum(nx)} 步`); break; }
        case 'fr-invite': this.openInvite(); break;
        case 'fr-color': {
          this.frColor = el.dataset.c;
          document.querySelectorAll('[data-act=fr-color]').forEach(b => b.classList.toggle('on', b === el));
          const pv = document.getElementById('frPrev'), n = document.getElementById('frName');
          if (pv) pv.innerHTML = this.heart(this.frColor, 96, ((n && n.value) || '我').slice(0, 2));
          break;
        }
        case 'fr-create': {
          const name = document.getElementById('frName').value.trim();
          if (!name) { this.toast('填一下名字'); break; }
          const close = this.loading('建立名片中…');
          try { await Social.saveMe(name, this.frColor || 'pink'); Store.setPref('profile', Object.assign({}, Store.pref('profile') || {}, { name })); await Social.refresh(); } finally { close(); }
          this.renderFriends(); this.toast('名片建好了，邀請朋友吧 💗'); break;
        }
        case 'fr-share': {
          const url = Social.inviteUrl(), text = `一起用跑跑小咩記錄運動、互相加油！我的邀請碼：${Social.state.me.code}`;
          if (navigator.share) { try { await navigator.share({ title: '跑跑小咩', text, url }); } catch (e) { /* 取消 */ } }
          else { await navigator.clipboard.writeText(text + '\n' + url); this.toast('邀請連結已複製'); }
          break;
        }
        case 'fr-family': {
          const url = APP_URL + '?m=walk&f=' + encodeURIComponent(Social.state.me.code), text = '點這個連結，輸入名字就能記每天走幾步，我會幫你加油 💗';
          if (navigator.share) { try { await navigator.share({ title: '跑跑小咩', text, url }); } catch (e) { /* 取消 */ } }
          else { await navigator.clipboard.writeText(text + '\n' + url); this.toast('家人連結已複製'); }
          break;
        }
        case 'me-upgrade': this.openUpgrade(); break;
        case 'fr-add': {
          const code = document.getElementById('frCode').value.trim();
          if (!code) { this.toast('輸入朋友的邀請碼'); break; }
          const f = await Social.addFriend(code); await Social.refresh();
          this.closeSheet(); this.renderFriends(); this.toast(f.status === 'requested' ? `已送出邀請，等 ${f.name} 按同意 💌` : `和 ${f.name} 成為朋友了 💗`); break;
        }
        case 'fr-yes': case 'fr-no': {
          const p = (Social.state.reqs || []).find(x => x.id === el.dataset.id);
          await Social.answer(el.dataset.id, act === 'fr-yes'); await Social.refresh();
          this.renderFriends(); this.toast(act === 'fr-yes' ? `和 ${p ? p.name : '朋友'} 成為朋友了 💗` : '已婉拒'); break;
        }
        case 'fr-remove': {
          const p = Social.state.people.find(x => x.id === el.dataset.id);
          if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.textContent = '確定移除？'; break; }
          await Social.removeFriend(el.dataset.id); await Social.refresh();
          this.closeSheet(); this.renderFriends(); this.toast(`已移除 ${p ? p.name : '朋友'}`); break;
        }
        case 'fr-cheer': {
          if (el.classList.contains('on')) break;
          el.classList.add('on'); el.textContent = el.dataset.k === 'poke' ? '已戳' : '♥ 已加油';
          await Social.cheer(el.dataset.id, todayTW(), el.dataset.k);
          this.renderFriends(); break;
        }
      }
    } catch (e) { this.toast(e.message); }
  },

  /* ---------- 我的 ---------- */
  renderMe() {
    const pr = Store.pref('profile') || {}, me = Social.state.me, c = Cloud.cfg();
    const name = (me && me.name) || pr.name || '小咩';
    const planLine = IS_OWNER ? `${RACE_NAME}・${RACE_DATE.replace(/-/g, '/')}・${PLAN.length} 天課表` : GEN ? `${RACE_NAME}・${RACE_DATE.replace(/-/g, '/')}・每週跑 ${pr.days} 天` : IS_WALK ? '散步就好：每天記步數' : '各種運動：自由記錄，沒有排課表';
    const left = RACE_DATE ? diffDays(todayTW(), RACE_DATE) : null;
    let h = `<div class="me-head">${this.heart((me && me.color) || 'pink', 84, ([...name][0] || '').toUpperCase(), 11)}<div class="me-name">${esc(name)}</div>
      <div class="me-sub">${left != null && left >= 0 ? `距離${esc(RACE_NAME)}還有 ${left} 天` : '一起動起來'}</div>
      <button class="btn small" data-act="me-edit">✏️ 編輯名片</button></div>`;
    const big = !!Store.pref('bigText', IS_WALK), goal = +Store.pref('walkGoal', 6000);
    if (!IS_OWNER && !big) h += `<div class="card"><h3 class="me-t">📅 使用方式</h3><p class="me-line">${esc(planLine)}</p>
      <button class="btn small block" data-act="me-replan">更換使用方式</button></div>`;
    const tc = Theme.cur();
    if (!big) h += `<div class="card theme-card"><p class="fr-lab">主題色</p><div class="theme-dots">${Object.entries(Theme.LIST).map(([k, t]) =>
      `<button data-act="theme-set" data-v="${k}" class="${k === tc ? 'on' : ''}" aria-label="${t.name}"><i style="background:linear-gradient(135deg, ${t.bg} 0 50%, ${t.ink} 50% 78%, ${t.acc} 78%)"></i><span>${t.name}</span></button>`).join('')}</div></div>`;
    const sec = this.meSections();
    h += `<div class="tile-grid me-tiles">${Object.entries(sec).map(([k, x]) => `<button class="tile" data-act="set-open" data-v="${k}"><span class="tile-ic">${x.ic}</span><span class="tile-tx"><b>${x.t}</b><small>${x.sub}</small></span></button>`).join('')}</div>
      <p class="muted center me-ver">跑跑小咩 v${APP_VERSION}</p>`;
    if (this.meSheet && sec[this.meSheet] && document.querySelector('#sheetRoot .sheet')) this.sheetUpdate(this.meSheetHTML(this.meSheet));
    document.getElementById('tab-me').innerHTML = ICO(h);
  },

  meSections() {
    const c = Cloud.cfg(), big = !!Store.pref('bigText', IS_WALK), goal = +Store.pref('walkGoal', 6000);
    const bgOn = !!Store.pref('musicBg', false), sfx = Store.pref('musicSfx', true) !== false, pc = Store.pref('musicPiece', 'canon');
    const tc = Theme.cur(), themeDots = `<div class="theme-dots">${Object.entries(Theme.LIST).map(([k, t]) =>
      `<button data-act="theme-set" data-v="${k}" class="${k === tc ? 'on' : ''}" aria-label="${t.name}"><i style="background:linear-gradient(135deg, ${t.bg} 0 50%, ${t.ink} 50% 78%, ${t.acc} 78%)"></i><span>${t.name}</span></button>`).join('')}</div>`;
    return {
      // 大字模式：使用方式、主題色也收進方塊，一頁看完
      ...(big && !IS_OWNER ? { mode: { ic: '📅', t: '使用方式', sub: IS_WALK ? '散步就好' : GEN ? (RACE_NAME || '比賽') + '課表' : '各種運動',
        body: `<p class="me-line">${esc(IS_WALK ? '散步就好：每天記步數' : GEN ? `${RACE_NAME}・${RACE_DATE.replace(/-/g, '/')}・每週跑 ${(Store.pref('profile') || {}).days} 天` : '各種運動：自由記錄，沒有排課表')}</p><button class="btn small block" data-act="me-replan">更換使用方式</button>` } } : {}),
      ...(big ? { theme: { ic: '🌈', t: '主題色', sub: (Theme.LIST[tc] || {}).name || '', body: themeDots } } : {}),
      music: { ic: '🎵', t: '音樂', sub: bgOn ? '背景音樂開著' : '古典樂', body: `<div class="me-2"><button class="btn small ${bgOn ? 'primary' : ''}" data-act="me-bgm">${bgOn ? '✅ 背景音樂：開' : '背景音樂：關'}</button>
        <button class="btn small" data-act="me-piece">曲子：${Music.PIECES[pc] || '卡農'}</button>
        <button class="btn small ${sfx ? 'primary' : ''}" data-act="me-sfx">${sfx ? '✅ 完成音效：開' : '完成音效：關'}</button></div>
        <p class="muted" style="font-size:12px;margin:10px 0 0;text-align:center">iPhone 側邊靜音鍵打開時聽不到</p>` },
      read: { ic: '👀', t: '好讀設定', sub: `大字${big ? '開' : '關'}`, body: `<div class="me-2"><button class="btn small ${big ? 'primary' : ''}" data-act="me-big">${big ? '✅ 大字模式：開' : '大字模式：關'}</button>
        ${IS_WALK ? `<button class="btn small" data-act="me-goal">每天目標 ${fmtNum(goal)} 步</button>` : ''}</div>` },
      account: { ic: '☁️', t: '帳號與同步', sub: (Cloud.signedIn() ? (Cloud.isAnon() ? '免登入' : '已登入') : '還沒登入') + (Coros.connected() ? '・COROS' : ''), body: this.corosHTML() + (Cloud.signedIn()
        ? (Cloud.isAnon() ? `<p class="me-line">免登入帳號：紀錄會自動備份。<br><span class="muted">換手機或刪掉 App 前，記得先設定 Email。</span></p><div class="me-2"><button class="btn small primary" data-act="me-upgrade">設定 Email（保存紀錄）</button><button class="btn small" data-act="sync-now">雲端備份</button></div>`
          : `<p class="me-line">已登入：${esc(c.session.email || '')}</p><div class="me-2"><button class="btn small" data-act="sync-now">雲端備份</button><button class="btn small" data-act="signout">登出</button></div>`)
        : `<p class="me-line muted">登入後換手機也看得到紀錄，還能加朋友。</p><button class="btn small primary block" data-act="settings">登入／註冊</button>`) },
      push: { ic: '🔔', t: '通知', sub: Push.on() ? '開著' : '關', body: this.pushHTML() },
      ...(IS_WALK ? { health: { ic: '💗', t: '自動步數', sub: Store.pref('stepKey') ? '捷徑已設定' : 'Apple 健康', body: this.healthHTML() } } : {}),
      data: { ic: '💾', t: '資料', sub: IS_OWNER && Cloud.signedIn() && this.fullBackupAge() > 7 ? '⚠️ 該備份了' : Cloud.signedIn() ? '自動備份中' : '只在這支手機', body: `${this.backupLine()}<div class="me-2">
        ${PLAN.length ? `<button class="btn small" data-act="ics-open">加到行事曆</button>` : ''}
        <button class="btn small" data-act="csv">匯出 CSV</button>
        <button class="btn small" data-act="backup">備份</button>
        <label class="btn small" style="display:inline-flex;align-items:center;justify-content:center">還原備份<input type="file" accept=".json,application/json" data-act="restore-file" hidden></label></div>
        ${IS_OWNER && Cloud.signedIn() ? `<button class="btn small block" style="margin-top:10px" data-act="full-backup">💾 下載全部人的雲端備份${this.fullBackupAge() > 7 ? '（該備份了）' : ''}</button><p class="muted center" style="font-size:12px;margin:6px 0 0">上次：${Store.pref('fullBackupAt') ? md(Store.pref('fullBackupAt')) : '還沒'}・建議每週一次</p>` : ''}
        <p class="center" style="margin:16px 0 0"><button class="link-btn danger-link" data-act="reset">重置全部資料</button></p>` },
    };
  },
  corosHTML() {
    if (!Coros.connected()) return `<div class="coros-box"><b>⌚ COROS 手錶</b><p class="muted">連結後，跑完打開 App 就自動帶入紀錄和路線。</p><button class="btn small primary block" data-act="coros-connect">連結 COROS</button></div>`;
    const at = Coros.lastAt();
    const dg = Coros.diag();
    return `<div class="coros-box"><b>⌚ COROS 已連結</b><p class="muted">${at ? '上次同步：' + new Date(at).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '還沒同步'}</p>
      ${dg ? `<p class="coros-diag ${dg.ok ? '' : 'err'}">${esc(dg.msg)}${dg.kinds ? `<small>${esc(dg.kinds)}</small>` : ''}</p>` : ''}
      <div class="me-2"><button class="btn small primary" data-act="coros-sync">立即同步</button><button class="btn small" data-act="coros-hist">匯入以前的紀錄</button></div>
      ${Coros.queue().length ? `<p class="muted" style="margin:8px 0 0">還有 ${Coros.queue().length} 筆在背景補（約 ${Math.ceil(Coros.queue().length / 45)} 天，打開 App 就會繼續）</p>` : ''}
      <p class="center" style="margin:8px 0 0"><button class="link-btn" data-act="coros-off">取消連結</button></p></div>`;
  },
  meSheetHTML(k) { const x = this.meSections()[k]; return `<h2>${x.ic} ${x.t}<button class="icon-btn close" data-act="sheet-close">✕</button></h2>${x.body}`; },
  openMe(k) { this.sheet(this.meSheetHTML(k), () => false); this.meSheet = k; },
  openSettings() {
    const c = Cloud.cfg();
    const draw = () => `<h2>⚙︎ 設定<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="card" style="margin-top:0"><h3 style="margin-top:0">☁️ 帳號與同步</h3>
        ${Cloud.signedIn() ? `<div class="okmsg">已登入：${esc(c.session.email || '')}</div>
          <div class="row"><button class="btn small primary" data-act="sync-now">立即同步</button><button class="btn small" data-act="signout">登出</button></div>`
        : `<p class="muted">登入後，換手機或用電腦都看得到同一份紀錄。不登入也能用，紀錄會存在這支手機。</p>
          <div class="seg-tabs auth-seg"><button data-act="auth-mode" data-v="in" class="${this.authMode !== 'up' ? 'on' : ''}">登入</button><button data-act="auth-mode" data-v="up" class="${this.authMode === 'up' ? 'on' : ''}">第一次用？註冊</button></div>
          <div class="field" style="margin-top:8px"><label>Email</label><input data-c="email" type="email" inputmode="email" autocomplete="email" value="${esc(c.email || '')}" autocapitalize="off"></div>
          <div class="field" style="margin-top:6px"><label>密碼${this.authMode === 'up' ? '（至少 6 個字）' : ''}</label><input data-c="password" type="password" autocomplete="${this.authMode === 'up' ? 'new-password' : 'current-password'}"></div>
          <button class="btn primary block" style="margin-top:10px" data-act="${this.authMode === 'up' ? 'signup' : 'signin'}">${this.authMode === 'up' ? '註冊並開始' : '登入'}</button>
          ${this.authMode === 'up' ? '' : '<button class="link-btn" data-act="forgot">忘記密碼？</button>'}`}
      </div>
      <div class="card"><h3 style="margin-top:0">🔔 提醒</h3><button class="btn small" data-act="ics-open">加到行事曆（Google／iPhone）</button></div>
      <div class="card"><h3 style="margin-top:0">💾 資料</h3><div class="tools">
        <button class="btn small" data-act="backup">備份</button>
        <label class="btn small" style="display:inline-flex;align-items:center;justify-content:center">還原備份<input type="file" accept=".json,application/json" data-act="restore-file" hidden></label>
        <button class="btn small" data-act="csv">匯出 CSV</button>
        <button class="btn small" data-act="reset">重置全部</button></div></div>
      <p class="muted" style="text-align:center">跑跑小咩 v${APP_VERSION}・資料先存在這支手機，連上網路後同步</p>`;
    this.sheet(draw(), async (act, el) => {
      const box = document.getElementById('sheetRoot');
      const v = k => ((box.querySelector(`[data-c="${k}"]`) || {}).value || '').trim();
      if (act === 'auth-mode') { this.authMode = el.dataset.v; this.sheetUpdate(draw()); return true; }
      if (act === 'signin' || act === 'signup') {
        const email = v('email'), pw = v('password');
        if (!/^\S+@\S+\.\S+$/.test(email)) { this.toast('請填 Email'); return true; }
        if (pw.length < 6) { this.toast('密碼至少 6 個字'); return true; }
        const cfg = Cloud.cfg(); cfg.email = email; Cloud.saveCfg(cfg);
        const close = this.loading(act === 'signup' ? '註冊中…' : '登入中…');
        try {
          if (act === 'signup') {
            const r = await Cloud.signUp(email, pw); close();
            if (r.needConfirm) { this.authMode = 'in'; this.sheetUpdate(draw()); this.toast('確認信已寄出：去信箱點連結，再回來登入'); return true; }
          } else { await Cloud.signIn(email, pw); close(); }
          this.closeSheet(); this.toast(act === 'signup' ? '註冊完成 🎉' : '登入成功'); await this.doSync();
          if (NEED_ONBOARD && Store.pref('profile')) { location.reload(); return true; }
          if (this.tab === 'friends' || this.tab === 'me') this.renderTab();
        } catch (e) { close(); this.toast(e.message); }
        return true;
      }
      if (act === 'forgot') {
        const email = v('email');
        if (!/^\S+@\S+\.\S+$/.test(email)) { this.toast('先在上面填 Email，再按忘記密碼'); return true; }
        try { await Cloud.recover(email); this.toast('重設密碼的信已寄出，去信箱點連結'); } catch (e) { this.toast(e.message); }
        return true;
      }
      if (act === 'signout') { Cloud.signOut(); Social.clear(); this.sheetUpdate(draw()); this.renderAll(); this.toast('已登出'); return true; }
      if (act === 'sync-now') { this.closeSheet(); this.doSync(); return true; }
      if (act === 'reset') { this.confirmReset(); return true; }
    });
  },
  confirmReset() {
    this.sheet(`<h2>重置全部資料？<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
      <div class="warn">會刪除這支手機上的所有紀錄、課表修改和收藏，無法復原。建議先備份。</div>
      <div class="row"><button class="btn" data-act="backup">先備份</button><button class="btn pink" data-act="reset-yes">確定重置</button></div>`, act => {
      if (act === 'reset-yes') {
        const prof = IS_OWNER ? Store.pref('profile') : null;
        Store.reset(); Social.clear();
        if (prof) { this.seed(); Store.setPref('profile', prof); }
        this.closeSheet(); location.reload(); return true;
      }
    });
  },

  postFeed(d) { if (Cloud.signedIn() && Social.state.me) Social.post([d]).catch(() => {}); try { Push.markDone(d); } catch (e) { /* ignore */ } this.quietSync(); },
  // 自動備份：記錄後幾秒、打開 App 時，有沒上傳的就默默同步（不叫教練、不跳訊息）
  quietSync(wait = 4000, pull) {
    if (DEMO || !Cloud.signedIn()) return;
    clearTimeout(this._qs);
    this._qs = setTimeout(() => {
      if (!navigator.onLine || (!pull && !Object.keys(Store.data.meta.dirty || {}).length)) return;
      const before = JSON.stringify(Store.data.records), prof = JSON.stringify(Store.pref('profile') || null);
      Cloud.sync(null).then(() => {
        if (JSON.stringify(Store.pref('profile') || null) !== prof && !NEED_ONBOARD) { location.reload(); return; }   // 使用方式在別支手機改了 → 重新載入才會換課表
        if (this.meSheet === 'data') this.renderMe();
        // 拉到新的紀錄（例如捷徑送來的步數）→ 重畫、讓朋友看得到
        if (JSON.stringify(Store.data.records) !== before && !this.formOpen && !document.querySelector('#sheetRoot .sheet')) {
          this.renderAll(); const t = todayTW(), r = Store.get('record', t);
          if (r && r.src === 'health' && Social.state.me) Social.post([t]).catch(() => {});
        }
      }).catch(() => {});
    }, wait);
  },
  fullBackupAge() { const a = Store.pref('fullBackupAt'); return a ? diffDays(a, todayTW()) : 99; },
  async fullBackup() {
    const close = this.loading('打包全部資料…');
    try {
      const c = Cloud.cfg();
      const r = await fetch(c.url.replace(/\/$/, '') + '/functions/v1/push', { method: 'POST', headers: { apikey: c.anon, Authorization: 'Bearer ' + (await Cloud.token()), 'Content-Type': 'application/json' }, body: JSON.stringify({ backup: true }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || r.status);
      this.download(JSON.stringify(j), `跑跑小咩_全部備份_${todayTW()}.json`, 'application/json');
      Store.setPref('fullBackupAt', todayTW()); this.toast('備份好了，存到「檔案」或雲端硬碟 ✅'); this.renderMe();
    } catch (e) { this.toast('備份失敗：' + e.message); } finally { close(); }
  },
  // Apple 健康：網頁 App 讀不到健康資料 → 用 iPhone「捷徑」每天自動把步數送到雲端（每人一把步數鑰匙）
  stepUrl() { const k = Store.pref('stepKey'); return k ? `${Cloud.cfg().url.replace(/\/$/, '')}/functions/v1/push?key=${k}&steps=` : ''; },
  healthHTML() {
    if (!Cloud.signedIn()) return `<p class="me-line muted">要先到「帳號與同步」登入，才能自動帶入步數。</p>`;
    if (!Store.pref('stepKey')) return `<p class="me-line">用 iPhone 的「捷徑」App，每天晚上自動把 Apple 健康的步數記進來，不用自己打。</p><button class="btn primary block" data-act="health-key">開始設定</button>`;
    return `<ol class="hl-steps">
      <li>按下面的「複製網址」</li>
      <li>打開「捷徑」App → 右上角 <b>＋</b></li>
      <li>加入動作「<b>尋找健康樣本</b>」：類型選「步數」，開始日期選「今天」</li>
      <li>加入動作「<b>計算統計數據</b>」：選「總和」</li>
      <li>加入動作「<b>取得 URL 的內容</b>」：網址貼上剛剛複製的，最後面接上「統計數據」變數</li>
      <li>到「自動化」→ 新增「特定時間」每天 20:30 → 執行這個捷徑，選「立即執行」</li></ol>
      <div class="me-2"><button class="btn small primary" data-act="health-copy">複製網址</button><button class="btn small" data-act="health-key">換一把鑰匙</button></div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">網址就像鑰匙，不要傳給別人。送進來的步數，打開 App 時會自動出現。</p>`;
  },
  async healthKey() {
    const k = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    try {
      await Cloud.rest('step_keys?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: Cloud.cfg().session.user_id, key: k }) });
      Store.setPref('stepKey', k); this.renderMe(); this.toast('鑰匙做好了，照著步驟設定捷徑');
    } catch (e) { this.toast('設定失敗：' + e.message); }
  },
  backupLine() {
    const last = Store.data.meta.lastSync, n = Object.keys(Store.data.meta.dirty || {}).length;
    if (!Cloud.signedIn()) return `<p class="me-line">⚠️ 紀錄只存在這支手機。<br><span class="muted">登入就會自動備份到雲端；不想登入的話，偶爾按「備份」存一份檔案。</span></p>`;
    const t = last ? new Date(last).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '還沒';
    return `<p class="me-line">☁️ 自動備份開著・上次 ${t}${n ? `<br><span class="muted">還有 ${n} 筆等網路上傳</span>` : ''}</p>`;
  },
  // 通知：未來 14 天早上要說的話（只有排了課表的日子）
  pushUpcoming() {
    const out = {}, t = todayTW();
    if (IS_WALK) { const goal = +Store.pref('walkGoal', 6000) || 6000; for (let i = 0; i < 14; i++) out[addDays(t, i)] = { walk: goal }; return out; }
    for (let i = 0; i < 14; i++) { const d = addDays(t, i); if (!inPlan(d)) continue; const p = eff(d);
      out[d] = p.t === 'rest' ? { rest: true } : { t: `${p.title}${p.km ? `・${+p.km} km` : ''}${p.pace ? `・${p.pace}` : ''}`.slice(0, 90) }; }
    return out;
  },
  pushHTML() {
    if (!Cloud.signedIn()) return `<p class="me-line muted">要先到「帳號與同步」登入，才能收通知。</p>`;
    if (Push.isIOS() && !Push.standalone()) return `<p class="me-line">iPhone 要先把 App 加到主畫面：<br>Safari 下面的「分享」→「加入主畫面」，再從主畫面的小羊圖示打開。</p>`;
    if (!Push.supported()) return `<p class="me-line muted">這個瀏覽器不支援通知。</p>`;
    if (!Push.on()) return `<p class="me-line">${IS_WALK ? '早上告訴你昨天走了幾步' : '早上告訴你今天的課表'}、晚上提醒記錄、朋友幫你加油時通知你。</p><button class="btn primary block" data-act="push-on">🔔 開啟通知</button>`;
    const p = Push.prefs(), row = (k, t, sub) => `<button class="push-row ${p[k] ? 'on' : ''}" data-act="push-pref" data-k="${k}"><span><b>${t}</b><small>${sub}</small></span><i></i></button>`;
    return row('morning', '早上 7 點', IS_WALK ? '昨天走了幾步、今天的目標' : '今天的課表（休息日說休息）') + row('evening', '晚上 9 點', IS_WALK ? '今天還沒記步數才提醒' : '今天還沒記錄才提醒') + row('friends', '朋友', '幫你加油、戳你一下')
      + `<div class="me-2" style="margin-top:10px"><button class="btn small" data-act="push-test">傳一則測試通知</button><button class="btn small" data-act="push-off">關閉通知</button></div>`;
  },
  async doSync() {
    if (!Cloud.configured() || !Cloud.signedIn()) { this.toast('登入後就能同步，紀錄目前存在這支手機'); this.openSettings(); return; }
    if (!navigator.onLine) { this.toast('目前離線，紀錄已存在手機，有網路再同步'); return; }
    const close = this.loading('同步中…', '上傳紀錄、抓 COROS 與教練回饋');
    try {
      const r = await Cloud.sync(this.view);
      await Social.refresh().catch(() => {});
      this.toast(`同步完成${r.activities ? `・COROS ${r.activities} 筆` : ''}${r.coach ? '・教練有新回饋' : ''}${r.requested ? '・教練約 3–5 分鐘後回覆，到時再按一次同步' : ''}`);
      this.renderAll();
    } catch (e) { this.toast('同步失敗：' + e.message); }
    finally { close(); }
  },

  /* ---------- 事件 ---------- */
  onClick(e) {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (el.tagName === 'INPUT') return;
    if (this._sheetHandler && el.closest('#sheetRoot')) {
      if (act === 'sheet-close') { this.closeSheet(); return; }
      const r = this._sheetHandler(act, el);
      if (r) return;
    }
    if (/^(fr|me|ob)-/.test(act)) { this.onSocial(act, el); return; }
    switch (act) {
      case 'day': this.view = addDays(this.view, +el.dataset.n); this.formOpen = false; this.draft = null; this.renderToday(); break;
      case 'goto': this.view = el.dataset.d; this.formOpen = false; this.draft = null; this.renderToday(); break;
      case 'open-day': this.view = el.dataset.d; this.formOpen = false; this.draft = null; this.go('today'); break;
      case 'tab': this.closeSheet(); this.go(el.dataset.tab); break;
      case 'quick': this.quickDone(); break;
      case 'start': this.startForm(el.dataset.s); break;
      case 'form-open': this.startForm(null); break;
      case 'rec-sport': this.allSports = !el.dataset.v; this.startForm('done', el.dataset.v ? { sport: el.dataset.v, km: null, paceSec: null } : null); break;
      case 'all-sports': this.allSports = true; this.renderToday(); break;
      case 'walk-save': {
        const n = Math.round(+document.getElementById('walkSteps').value);
        if (!n || n < 0 || n > 100000) { this.toast('輸入今天的步數'); break; }
        const d = this.view, old = Store.get('record', d) || {};
        Store.set('record', d, Object.assign({}, sportOf(old) === 'walk' ? old : {}, { status: 'done', sport: 'walk', steps: n, updatedAt: new Date().toISOString() }));
        this.postFeed(d); this.celebrate(); this.toast(`記好了：${fmtNum(n)} 步 ✨`); this.renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      }
      case 'cancel': this.formOpen = false; this.draft = null; this.renderToday(); break;
      case 'save': this.saveForm(); break;
      case 'clear': Day.keys(this.view, Store.get('record', this.view)).forEach(k => { if (Store.get('track', k)) Store.set('track', k, null); }); Store.set('record', this.view, null); this.postFeed(this.view); Store.set('track', this.view, null); if (Store.get('track', 'alt:' + this.view)) Store.set('track', 'alt:' + this.view, null); this.formOpen = false; this.draft = null; this.toast('已清除這天的紀錄'); this.renderAll(); break;
      case 'setv': {
        const k = el.dataset.k; let v = el.dataset.v; if (/^\d+$/.test(v)) v = +v;
        this.draft[k] = this.draft[k] === v && k !== 'status' && k !== 'sport' ? null : v;
        if (k === 'status' && v === 'rest') this.draft.km = 0;
        this.renderToday(); break;
      }
      case 'swap-open': this.openSwap(); break;
      case 'edit-open': this.openEdit(); break;
      case 'restore': this.restoreDay(); break;
      case 'use-activity': this.useActivity(); break;
      case 'share-open': this.openShare(); break;
      case 'adjust-open': this.openAdjust(); break;
      case 'coach-apply': {
        const c = Store.get('coach', el.dataset.d); const s = c && c.suggestion; if (!s) break;
        const r = this.checkSwap(s.a, s.b);
        if (r.block) { this.toast(r.block); break; }
        this.doSwap(s.a, s.b); Store.set('coach', el.dataset.d, Object.assign({}, c, { applied: true })); this.renderAll(); break;
      }
      case 'coach-dismiss': { const c = Store.get('coach', el.dataset.d); Store.set('coach', el.dataset.d, Object.assign({}, c, { applied: true })); this.renderToday(); break; }
      case 'fav': { const id = el.dataset.id; Store.set('fav', id, Store.get('fav', id) ? null : true); el.innerHTML = ICO(Store.get('fav', id) ? '⭐' : '☆'); if (this.tab === 'zone') this.renderZone(); break; }
      case 'vlang': this.vidLang = el.dataset.l; this.renderZone(); break;
      case 'pf': this.planFilter = el.dataset.f; this.renderPlan(); break;
      case 'cal-m': { const [y, m] = (this.calMonth || todayTW().slice(0, 7)).split('-').map(Number), x = new Date(Date.UTC(y, m - 1 + +el.dataset.n, 1)); this.calMonth = x.toISOString().slice(0, 7); this.renderPlan(); break; }
      case 'cal-today': this.calMonth = null; this.renderPlan(); break;
      case 'coros-connect': Coros.connect().catch(e => this.toast(e.message)); break;
      case 'coros-sync': this.corosSync(true); break;
      case 'coros-hist': this.sheet(`<h2>⌚ 匯入以前的紀錄<button class="icon-btn close" data-act="sheet-close">✕</button></h2>
        <p class="muted">先一次抓好日期、距離、時間；路線和心率每天在背景補（COROS 每天最多給 50 個檔案）。已經記過的日子不會被蓋掉。</p>
        <div class="me-2"><button class="btn small" data-act="ch-go" data-v="6">半年</button><button class="btn small primary" data-act="ch-go" data-v="12">一年</button><button class="btn small" data-act="ch-go" data-v="36">三年</button><button class="btn small" data-act="ch-go" data-v="60">五年</button></div>`,
        (act, el) => { if (act !== 'ch-go') return false; this.closeSheet(); this.corosHistory(+el.dataset.v); return true; }); break;
      case 'push-on': Push.enable(this.pushUpcoming()).then(() => { this.toast('通知開好了 🔔'); this.renderMe(); }, e => this.toast(e.message)); break;
      case 'push-off': Push.disable().then(() => { this.toast('已關閉通知'); this.renderMe(); }); break;
      case 'push-pref': { const k = el.dataset.k; Push.setPref(k, !Push.prefs()[k]).catch(e => this.toast('雲端錯誤：' + e.message)); this.renderMe(); break; }
      case 'push-test': Push.test().then(n => this.toast(n ? '送出了，幾秒內會收到' : '找不到這支手機的訂閱，請關掉再開一次'), e => this.toast('失敗：' + e.message)); break;
      case 'coros-off': if (confirm('取消連結 COROS？已經帶入的紀錄會留著。')) { Coros.disconnect(); this.renderMe(); this.toast('已取消連結'); } break;
      case 'plan-tab': this.planTab = el.dataset.v; this.renderPlan(); window.scrollTo(0, 0); break;
      case 'zone-open': this.openZone(el.dataset.z); break;
      case 'fr-tab': this.frTab = el.dataset.v; this.renderFriends(); window.scrollTo(0, 0); break;
      case 'set-open': this.openMe(el.dataset.v); break;
      case 'theme-set': Theme.set(el.dataset.v); this.renderMe(); break;
      case 'cal-day': this.openDay(el.dataset.d); break;
      case 'fr-more': this.frAll = true; this.renderFriends(); break;
      case 'sum': this.sumOpen = true; this.sumMode = el.dataset.m; this.renderPlan(); break;
      case 'year-go': this.statYear = Math.min(+todayTW().slice(0, 4), (this.statYear || +todayTW().slice(0, 4)) + +el.dataset.n); this.renderPlan(); break;
      case 'year-pull': this.yearPull(); break;
      case 'year-map': this.openYearMap(); break;
      case 'csv': this.exportCSV(); break;
      case 'reset': this.confirmReset(); break;
      case 'settings': this.openSettings(); break;
      case 'sync-now': this.doSync(); break;
      case 'full-backup': this.fullBackup(); break;
      case 'health-key': this.healthKey(); break;
      case 'health-copy': navigator.clipboard.writeText(this.stepUrl()).then(() => this.toast('已複製，去捷徑 App 貼上')).catch(() => this.toast('複製失敗')); break;
      case 'kit': { const kit = Object.assign({}, Store.pref('raceKit', {})); kit[el.dataset.i] = !kit[el.dataset.i]; Store.setPref('raceKit', kit); this.renderToday(); break; }
      case 'signout': Cloud.signOut(); Social.clear(); this.renderAll(); this.toast('已登出'); break;
      case 'ics-open': this.openICS(); break;
      case 'backup': this.download(Store.exportJSON(), `跑跑小咩備份_${todayTW()}.json`, 'application/json'); break;
      case 'goal': Store.setPref('goal', el.dataset.g); this.renderPace(); break;
      case 'race-save': {
        const box = document.getElementById('tab-today'); const v = k => (box.querySelector(`[data-race="${k}"]`) || {}).value || '';
        const rec = Object.assign({}, Store.get('record', RACE_DATE) || { status: 'done', km: 42.195 });
        rec.race = { time: parseTime(v('time')), rank: v('rank'), h1: parseTime(v('h1')), h2: parseTime(v('h2')), note: v('note') };
        if (rec.race.time) { rec.timeSec = rec.race.time; rec.paceSec = Math.round(rec.race.time / 42.195); rec.km = 42.195; rec.status = rec.status || 'done'; }
        rec.updatedAt = new Date().toISOString();
        Store.set('record', RACE_DATE, rec); this.quietSync(); this.celebrate(); this.toast('恭喜完賽！🏅'); this.renderAll(); break;
      }
    }
  },
  onInput(e) {
    const el = e.target;
    if (el.dataset.f && this.draft) {
      const k = el.dataset.f;
      if (k === 'pm' || k === 'ps') {
        const box = el.closest('.pace-in'); const m = +box.querySelector('[data-f="pm"]').value || 0, s = +box.querySelector('[data-f="ps"]').value || 0;
        this.draft[box.dataset.pk] = m || s ? m * 60 + s : null;
      } else if (k === 'time') this.draft.timeSec = parseTime(el.value);
      else if (k === 'hikeSwap') { /* change 事件處理 */ }
      else if (el.dataset.slider) {
        const v = +el.value, min = +el.min; this.draft[k] = v;
        el.style.setProperty('--p', (v - min) / (10 - min) * 100 + '%'); el.closest('.slider').classList.remove('unset');
        const lab = document.querySelector(`[data-sv="${k}"]`); if (lab) lab.textContent = sliderWord(el.dataset.slider, v);
      }
      else this.draft[k] = el.value;
    }
  },
  onChange(e) {
    const el = e.target;
    if (el.dataset.f === 'hikeSwap' && this.draft) { this.draft.hikeSwap = el.checked; this.renderToday(); return; }
    if (el.dataset.pref) { Store.setPref(el.dataset.pref, el.value); if (this.tab === 'pace') this.renderPace(); return; }
    if (el.dataset.act === 'fit' && el.files && el.files[0]) { this.importFit(el.files[0]); el.value = ''; return; }
    if (el.dataset.act === 'restore-file' && el.files && el.files[0]) {
      el.files[0].text().then(t => { Store.importJSON(t); this.closeSheet(); this.renderAll(); this.toast('已還原備份'); }).catch(err => this.toast('還原失敗：' + err.message));
      el.value = ''; return;
    }
    if (this._sheetChange && el.closest('#sheetRoot')) this._sheetChange(el);
  },

  /* ---------- UI 小工具 ---------- */
  sheet(html, handler, change) {
    const root = document.getElementById('sheetRoot'); this.meSheet = null;
    root.innerHTML = `<div class="sheet-wrap" data-act="sheet-bg"><div class="sheet" role="dialog" aria-modal="true">${ICO(html)}</div></div>`;
    this._sheetHandler = handler || (() => false);
    this._sheetChange = change || null;
    root.querySelector('.sheet-wrap').addEventListener('click', ev => { if (ev.target.classList.contains('sheet-wrap')) this.closeSheet(); });
  },
  sheetUpdate(html) { const s = document.querySelector('#sheetRoot .sheet'); if (s) s.innerHTML = ICO(html); },
  closeSheet() { document.getElementById('sheetRoot').innerHTML = ''; this._sheetHandler = null; this._sheetChange = null; this.meSheet = null; },
  loading(msg, sub) {
    const root = document.getElementById('loadingRoot');
    const box = document.createElement('div'); box.className = 'loading';
    box.innerHTML = unicornSVG({ variant: 'run', size: 180, ground: true }) + `<div class="msg">${esc(msg)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}`;
    root.appendChild(box);
    const t0 = Date.now();
    return () => setTimeout(() => box.remove(), Math.max(0, 600 - (Date.now() - t0)));
  },
  toast(msg) {
    const root = document.getElementById('toastRoot');
    root.innerHTML = `<div class="toast">${ICO(esc(msg))}</div>`;
    clearTimeout(this._tt); this._tt = setTimeout(() => { root.innerHTML = ''; }, 2600);
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
