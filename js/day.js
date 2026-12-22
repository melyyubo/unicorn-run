// 一天很多次運動（v3.18）
// 每天還是一筆紀錄：最上面的數字＝主要運動的合計，所以課表、週／月統計、朋友動態都不用改。
// r.parts = [{ id, sport, km, timeSec, hr, ascent, at 開始時間, lite 只有摘要, m 有算進合計 }]，只有一次時不存。
// 路線：r.actId 那一次存在「日期」，其他次存在「日期#編號」；高度前面加「alt:」。
'use strict';

const Day = (() => {
  const RUNS = ['run', 'trail', 'hike'];                                  // 算進跑量的運動
  const ONCE = ['climb', 'gym', 'yoga', 'ball', 'dance'];                 // 難度、組數只記在當天紀錄上，不分次比
  const NUM = ['km', 'timeSec', 'paceSec', 'hr', 'ascent', 'swimM', 'pace100', 'speed', 'sport', 'hikeSwap', 'lite', 'parts'];
  const r2 = n => Math.round(n * 100) / 100, sp = p => p.sport || 'run';
  const clean = o => { Object.keys(o).forEach(k => { if (o[k] == null || o[k] === 0 || o[k] === '') delete o[k]; }); return o; };

  // 配速、時速這些「算出來的」數字
  function nums(s, km, sec) {
    if (s === 'swim') return clean({ swimM: Math.round((km || 0) * 1000), pace100: km && sec ? Math.round(sec / (km * 10)) : null });
    if (!km || !sec) return {};
    if (s === 'bike') return { speed: +(km / (sec / 3600)).toFixed(1) };
    return ['run', 'trail', 'walk', 'hike'].includes(s) ? { paceSec: Math.round(sec / km) } : {};
  }
  // 一次運動 ↔ 一筆紀錄
  const toRec = p => Object.assign({ status: 'done', src: 'coros', actId: p.id, sport: sp(p) }, clean({ km: p.km, timeSec: p.timeSec, hr: p.hr, ascent: p.ascent, at: p.at }), nums(sp(p), p.km, p.timeSec));
  const fromRec = r => clean({ id: String(r.actId || ''), sport: sportOf(r), km: +r.km || (r.swimM ? r.swimM / 1000 : 0), timeSec: +r.timeSec || Math.round((r.paceSec || 0) * (+r.km || 0)), hr: r.hr, ascent: r.ascent, at: r.at, lite: r.lite, m: 1 });
  const all = r => (r && r.parts) || (r && r.status && r.status !== 'rest' ? [fromRec(r)] : []);
  const mains = r => all(r).filter(p => p.m), others = r => ((r && r.parts) || []).filter(p => !p.m);

  // 先後順序：有開始時間看時間，沒有就看 COROS 編號（越晚越大）
  const order = (a, b) => { if (a.at && b.at) return a.at < b.at ? -1 : a.at > b.at ? 1 : 0; const x = String(a.id), y = String(b.id); return x.length - y.length || (x < y ? -1 : 1); };
  function total(ps) {
    const sum = k => ps.reduce((n, p) => n + (+p[k] || 0), 0), h = ps.filter(p => p.hr), w = h.map(p => p.timeSec || 1), W = w.reduce((a, b) => a + b, 0);
    return clean({ km: r2(sum('km')), timeSec: ps.every(p => p.timeSec) ? sum('timeSec') : null, ascent: sum('ascent'), hr: W ? Math.round(h.reduce((n, p, i) => n + p.hr * w[i], 0) / W) : null });
  }
  // 哪一種運動當主角：先看課表排什麼，再看哪個最久
  function lead(d, parts) {
    const p = eff(d), has = s => parts.some(x => sp(x) === s);
    if (p.t === 'hike' && has('hike')) return 'hike';
    if (p.km && !['rest', 'cross', 'hike'].includes(p.t) && has('run')) return 'run';
    const t = {}; parts.forEach(x => { t[sp(x)] = (t[sp(x)] || 0) + (x.timeSec || 60); });
    const ks = Object.keys(t), run = ks.filter(k => RUNS.includes(k));
    return (run.length ? run : ks).sort((a, b) => t[b] - t[a])[0];
  }

  // 把一次運動放進那天：同一次就更新，新的就多一次，再重算合計。體感、心得、手動改過的數字都留著
  function put(d, old, p) {
    const has = !!(old && old.src === 'coros' && old.status && old.status !== 'rest');
    const before = has ? all(old).map(x => Object.assign({}, x)) : [], bm = before.filter(x => x.m);
    const parts = before.filter(x => x.id !== p.id).concat(Object.assign({}, p)).sort(order), s = lead(d, parts);
    parts.forEach(x => { if (sp(x) === s) x.m = 1; else delete x.m; });
    const sum = total(parts.filter(x => x.m)), was = has && old.parts && bm.length && sp(bm[0]) === s ? total(bm) : null;
    const out = Object.assign({}, old); NUM.forEach(k => delete out[k]);
    Object.assign(out, sum);
    out.sport = was && old.sport && old.sport !== s ? old.sport : s;
    if (was) { // 合計被手動改過：用改過的數字加上新的這次
      if (Math.abs((+old.km || 0) - (was.km || 0)) > .02) out.km = r2((+old.km || 0) + (sum.km || 0) - (was.km || 0));
      if (sum.timeSec && was.timeSec && Math.abs((+old.timeSec || 0) - was.timeSec) > 2) out.timeSec = (+old.timeSec || 0) + sum.timeSec - was.timeSec;
      if (old.hr && was.hr && old.hr !== was.hr) out.hr = old.hr;
    }
    Object.assign(out, nums(out.sport, out.km, out.timeSec), { status: (has && old.status) || 'done', src: 'coros', actId: has ? String(old.actId) : p.id, updatedAt: new Date().toISOString() });
    if (s === 'hike' && (eff(d).t === 'hike' || (has && old.hikeSwap))) out.hikeSwap = true;
    if (parts.length > 1) { out.parts = parts; if (!has || !old.at) delete out.at; } else { if (p.at) out.at = p.at; if (p.lite) out.lite = true; }
    return out;
  }
  // 已經有的那次只補開始時間
  function stamp(old, id, at) {
    const r = Object.assign({}, old, { updatedAt: new Date().toISOString() });
    if (r.parts) r.parts = r.parts.map(p => (p.id === id ? Object.assign({}, p, { at }) : p)).sort(order); else r.at = at;
    return r;
  }

  // 誤按開始又結束的那種，不要變成「第 2 次」
  const tiny = p => (+p.km || 0) < .3 && (+p.timeSec || 0) < 300;
  // 「照課表完成」一鍵打卡、數字完全沒改過：那只是課表的預估，手錶的實際數字可以換上去
  function planOnly(r, d, p) {
    if (!r || r.src !== 'quick' || !['done', 'adj'].includes(r.status) || r.hr || r.ascent) return false;
    const e = eff(d), pace = midPaceSec(e.pace) || 0;
    if (!RUNS.includes(sportOf(r)) || !RUNS.includes(sp(p)) || !(+e.km > 0) || +r.km !== +e.km || (r.paceSec || 0) !== pace) return false;
    return !r.timeSec || (pace > 0 && Math.abs(r.timeSec - pace * r.km) <= 2);
  }
  // 清單上這一次要不要處理：''＝要、'same'＝已經有了、'hand'＝那天是手動記的
  function state(it, s) {
    const r = it.date && Store.get('record', it.date); if (!r || !r.status) return '';
    if (r.src !== 'coros') return planOnly(r, it.date, { sport: s }) ? '' : 'hand';
    const x = all(r).find(p => p.id === String(it.labelId));
    return x ? (x.lite || !x.at ? '' : 'same') : tiny(it) ? 'same' : '';
  }
  const isLite = (d, id) => { const r = d && Store.get('record', d); return !!(r && r.src === 'coros' && all(r).some(p => p.lite && p.id === String(id))); };

  const key = (d, r, id) => (!id || !r || !r.actId || String(r.actId) === String(id) ? d : `${d}#${id}`);
  // 這天所有分次的路線和高度（清除紀錄時一起清）
  const keys = (d, r) => all(r).map(p => key(d, r, p.id)).flatMap(k => [k, 'alt:' + k]);

  // 叫什麼：同一種運動跑兩次＝第 1 次／第 2 次；只有一次就寫運動名字
  function name(r, p) {
    const same = all(r).filter(x => sp(x) === sp(p)), i = same.indexOf(p) + 1, s = (SPORTS[sp(p)] || SPORTS.run).name;
    return same.length < 2 ? s : p.m ? `第 ${i} 次` : `${s} ${i}`;
  }
  // 跑步次數、最長一次、個人紀錄都要一次一次算，不能拿合計去比
  const runs = r => all(r).filter(p => RUNS.includes(sp(p)) && p.km);
  const km = r => (RUNS.includes(sportOf(r)) ? +r.km || 0 : 0) + others(r).reduce((n, p) => n + (RUNS.includes(sp(p)) ? +p.km || 0 : 0), 0);
  function solo(r, s) {
    if (!r || !r.status || r.status === 'rest') return [];
    if (!r.parts || ONCE.includes(s)) return sportOf(r) === s ? [r] : [];
    return r.parts.filter(p => sp(p) === s).map(toRec);
  }

  // 合計圖：第 2 次接在第 1 次後面，變成一條線；起點離太遠就搬過來接上，形狀不變
  function join(ts) {
    ts = ts.filter(t => t && t.length > 1); if (ts.length < 2) return ts[0] || null;
    const out = ts[0].slice();
    ts.slice(1).forEach(t => {
      const a = out[out.length - 1], b = t[0], ca = Math.cos(a[0] * Math.PI / 180), cb = Math.cos(b[0] * Math.PI / 180);
      const far = Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * ca) > 300;
      t.forEach(q => out.push(far ? [a[0] + q[0] - b[0], a[1] + (q[1] - b[1]) * cb / ca] : q));
    });
    return out;
  }
  function joinAlt(es) {
    es = es.filter(e => e && e.length > 1); if (es.length < 2) return es[0] || null;
    let off = 0; const out = []; es.forEach(e => { e.forEach(q => out.push([r2(q[0] + off), q[1]])); off += e[e.length - 1][0]; });
    return out;
  }

  return { RUNS, nums, toRec, all, mains, others, put, stamp, tiny, planOnly, state, isLite, key, keys, name, runs, km, solo, join, joinAlt };
})();
