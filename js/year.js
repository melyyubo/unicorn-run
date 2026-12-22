// 年度統計（v3.15）：公里數直接用 COROS 清單（每一筆都算，同一天跑兩次也算），月曆只補「同一天漏掉的那次」
'use strict';

const Year = (() => {
  const isRun = s => s === 'run' || s === 'trail';
  const key = y => 'yearRuns' + y;
  const load = y => Store.pref(key(y), null);   // { at, acts: [{ id, d, c 運動代碼, km, t 秒, ng 沒有 GPS }] }
  const save = (y, o) => Store.setPref(key(y), o);
  const range = y => { const t = todayTW(); return [`${y}-01-01`, `${y}-12-31` < t ? `${y}-12-31` : t]; };

  // 從 COROS 抓整年清單（只有摘要，不佔每天 45 個檔案的額度）；中途失敗就保留舊的
  async function pull(y, tick) {
    const [a, b] = range(y), seen = new Map(); let miss = 0;
    const old = new Map(((load(y) || {}).acts || []).map(x => [x.id, x]));
    const grab = async (from, to) => {
      for (const x of await Coros.listAll(from, to)) {
        if (seen.has(x.labelId)) continue;
        if (!x.date) { miss++; continue; }
        if (x.date < a || x.date > b) continue;
        const o = { id: x.labelId, d: x.date, c: x.sportType, km: x.km || 0, t: x.timeSec || 0 };
        if (old.has(o.id) && old.get(o.id).ng) o.ng = 1;
        seen.set(o.id, o);
      }
    };
    for (let from = a; from <= b; from = addDays(from, 28)) {
      const to = addDays(from, 27) < b ? addDays(from, 27) : b;
      if (tick) tick(from);
      await grab(from, to); await new Promise(r => setTimeout(r, 250));   // 慢慢問，不要被 COROS 當成異常
    }
    const acts = [...seen.values()].sort((p, q) => p.d < q.d ? -1 : 1);
    save(y, { at: new Date().toISOString(), acts, miss });
    return acts;
  }

  function stats(y) {
    const L = load(y), recs = Object.entries(Store.all('record')).filter(([d, r]) => d.slice(0, 4) === String(y) && r && r.status && r.status !== 'rest');
    const runs = [], hikes = [], ids = new Set(), days = new Set();
    const add = (d, s, km, t) => { if (!km) return; if (isRun(s)) { runs.push({ d, km, t }); days.add(d); } else if (s === 'hike') hikes.push({ d, km }); };
    ((L && L.acts) || []).forEach(x => { ids.add(x.id); add(x.d, App.corosSport(x.c), x.km, x.t); });
    // 抓完清單之後才同步進來的新紀錄，也要算
    recs.forEach(([d, r]) => { if (r.src === 'coros' && (r.sport || !r.lite)) Day.all(r).forEach(p => { if (!ids.has(p.id)) add(d, p.sport, +p.km || 0, +p.timeSec || 0); }); });
    const hand = recs.filter(([d, r]) => r.src !== 'coros' && +r.km > 0 && isRun(sportOf(r)) && !days.has(d)).map(([d, r]) => ({ d, km: +r.km, t: +r.timeSec || (r.paceSec || 0) * +r.km }));
    recs.forEach(([d, r]) => { if (r.src !== 'coros' && sportOf(r) === 'hike' && +r.km > 0 && !hikes.some(h => h.d === d)) hikes.push({ d, km: +r.km }); });
    const coros = !!L || recs.some(([, r]) => r.src === 'coros');
    const main = coros ? runs : hand;   // 沒有用 COROS 的人：手動記的就是全部
    const sum = (a, k) => a.reduce((n, x) => n + (x[k] || 0), 0), timed = main.filter(x => x.t);
    const mon = Array(12).fill(0); main.forEach(x => { mon[+x.d.slice(5, 7) - 1] += x.km; });
    return { at: L && L.at, miss: (L && L.miss) || 0, coros, km: sum(main, 'km'), n: main.length, time: sum(timed, 't'), pace: timed.length ? sum(timed, 't') / sum(timed, 'km') : 0,
      long: main.reduce((a, x) => x.km > a.km ? x : a, { km: 0 }), mon, hikeN: hikes.length, hikeKm: sum(hikes, 'km'), handN: coros ? hand.length : 0, handKm: coros ? sum(hand, 'km') : 0 };
  }

  // 這筆運動的路線存在哪：當天的主要紀錄用日期；同一天的第二次跑步用「日期#編號」
  function trackKey(x, sameDay) {
    const r = Store.get('record', x.d);
    if (r && r.actId) return r.actId === x.id ? x.d : `${x.d}#${x.id}`;
    return sameDay.every(o => o.km <= x.km) ? x.d : `${x.d}#${x.id}`;
  }
  // 那一年的跑步路線，照日期排
  function routes(y) {
    const L = load(y), out = [];
    Object.keys(Store.all('track')).filter(k => k.slice(0, 4) === String(y)).sort().forEach(k => {
      const d = k.slice(0, 10), r = Store.get('record', d), id = k.slice(11);
      let s = 'run';
      if (id) { const p = r && Day.all(r).find(x => x.id === id), a = L && L.acts.find(x => x.id === id); s = p ? p.sport || 'run' : a ? App.corosSport(a.c) : 'run'; }
      if (k.length === 10) { if (r && r.status) { const p = r.parts && r.parts.find(x => x.id === String(r.actId)); s = p ? p.sport || 'run' : sportOf(r); } else { const a = L && L.acts.find(x => x.d === d && isRun(App.corosSport(x.c))); if (!a) return; } }
      if (isRun(s) && Route.usable(Store.get('track', k))) out.push(Store.get('track', k));
    });
    return out;
  }
  // 還缺路線的跑步（室內跑步機 101、確認沒有 GPS 的不算）
  function missing(y) {
    const L = load(y); if (!L) return [];
    const runs = L.acts.filter(x => isRun(App.corosSport(x.c)) && x.c !== 101 && x.km > 0);
    return runs.map(x => ({ labelId: x.id, sportType: x.c, date: x.d, key: trackKey(x, runs.filter(o => o.d === x.d)), ng: x.ng })).filter(x => !x.ng && !Store.get('track', x.key));
  }
  function noGps(it) { const y = it.date.slice(0, 4), L = load(y), a = L && L.acts.find(x => x.id === it.labelId); if (a) { a.ng = 1; save(y, L); } }

  return { pull, stats, routes, missing, noGps, load };
})();
