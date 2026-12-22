// 手錶檔案解析：.fit（COROS／Garmin 等）與 .gpx，全部在手機裡處理，不上傳。
'use strict';

const FIT_EPOCH = 631065600; // 1989-12-31T00:00:00Z

function parseFIT(buf) {
  const dv = new DataView(buf);
  const hdrSize = dv.getUint8(0);
  if (buf.byteLength < 12) throw new Error('檔案太小');
  const sig = String.fromCharCode(dv.getUint8(8), dv.getUint8(9), dv.getUint8(10), dv.getUint8(11));
  if (sig !== '.FIT') throw new Error('不是 FIT 檔');
  const dataSize = dv.getUint32(4, true);
  const end = Math.min(hdrSize + dataSize, buf.byteLength);
  let p = hdrSize;
  const defs = {};
  let lastTs = 0;
  const records = [];
  let session = null;
  const sizes = { 0: 1, 1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 4, 8: 4, 9: 8, 10: 1, 11: 2, 12: 4, 13: 1, 14: 8, 15: 8, 16: 8 };

  function readVal(off, size, bt, le) {
    const t = bt & 0x1F;
    if (sizes[t] !== size) return null;
    switch (t) {
      case 0: case 2: case 10: case 13: { const v = dv.getUint8(off); return (v === 0xFF || (t === 10 && v === 0)) ? null : v; }
      case 1: { const v = dv.getInt8(off); return v === 0x7F ? null : v; }
      case 3: { const v = dv.getInt16(off, le); return v === 0x7FFF ? null : v; }
      case 4: case 11: { const v = dv.getUint16(off, le); return (v === 0xFFFF || (t === 11 && v === 0)) ? null : v; }
      case 5: { const v = dv.getInt32(off, le); return v === 0x7FFFFFFF ? null : v; }
      case 6: case 12: { const v = dv.getUint32(off, le); return (v === 0xFFFFFFFF || (t === 12 && v === 0)) ? null : v; }
      case 8: { const v = dv.getFloat32(off, le); return isFinite(v) ? v : null; }
      case 9: { const v = dv.getFloat64(off, le); return isFinite(v) ? v : null; }
      default: return null;
    }
  }

  while (p < end) {
    const h = dv.getUint8(p); p += 1;
    if (h & 0x80) {
      const local = (h >> 5) & 0x3;
      const off = h & 0x1F;
      let ts = (lastTs & ~0x1F) + off;
      if (off < (lastTs & 0x1F)) ts += 0x20;
      lastTs = ts;
      const def = defs[local];
      if (!def) throw new Error('FIT 格式錯誤');
      const msg = readMsg(def);
      msg[253] = ts;
      handle(def.global, msg);
      continue;
    }
    const local = h & 0x0F;
    if (h & 0x40) {
      const hasDev = !!(h & 0x20);
      p += 1; // reserved
      const le = dv.getUint8(p) === 0; p += 1;
      const global = dv.getUint16(p, le); p += 2;
      const n = dv.getUint8(p); p += 1;
      const fields = [];
      for (let i = 0; i < n; i++) { fields.push([dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2)]); p += 3; }
      let devSize = 0;
      if (hasDev) {
        const nd = dv.getUint8(p); p += 1;
        for (let i = 0; i < nd; i++) { devSize += dv.getUint8(p + 1); p += 3; }
      }
      defs[local] = { le, global, fields, devSize };
    } else {
      const def = defs[local];
      if (!def) throw new Error('FIT 格式錯誤');
      const msg = readMsg(def);
      if (msg[253] != null) lastTs = msg[253];
      handle(def.global, msg);
    }
  }

  function readMsg(def) {
    const msg = {};
    for (const [num, size, bt] of def.fields) {
      msg[num] = readVal(p, size, bt, def.le);
      p += size;
    }
    p += def.devSize;
    return msg;
  }

  function handle(global, m) {
    if (global === 20) {
      const r = { ts: m[253] };
      if (m[0] != null && m[1] != null) { r.lat = m[0] * (180 / 2147483648); r.lon = m[1] * (180 / 2147483648); }
      const alt = m[78] != null ? m[78] / 5 - 500 : (m[2] != null ? m[2] / 5 - 500 : null);
      if (alt != null) r.alt = alt;
      if (m[3] != null) r.hr = m[3];
      if (m[5] != null) r.dist = m[5] / 100;
      records.push(r);
    } else if (global === 18 && !session) {
      session = {
        start: m[2], elapsed: m[7] != null ? m[7] / 1000 : null, timer: m[8] != null ? m[8] / 1000 : null,
        dist: m[9] != null ? m[9] / 100 : null, avgHr: m[16], maxHr: m[17], ascent: m[22], sport: m[5], subSport: m[6],
      };
    }
  }

  return summarize(records, session, 'fit');
}

function parseGPX(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const pts = Array.from(doc.getElementsByTagName('trkpt'));
  if (!pts.length) throw new Error('GPX 裡沒有軌跡點');
  const records = [];
  let dist = 0, prev = null;
  for (const el of pts) {
    const lat = parseFloat(el.getAttribute('lat')), lon = parseFloat(el.getAttribute('lon'));
    const ele = el.getElementsByTagName('ele')[0];
    const time = el.getElementsByTagName('time')[0];
    let hr = null;
    const all = el.getElementsByTagName('*');
    for (const c of all) { if (/(^|:)hr$/i.test(c.tagName)) { hr = parseInt(c.textContent, 10); break; } }
    if (prev) dist += haversine(prev.lat, prev.lon, lat, lon);
    const r = { lat, lon, dist, ts: time ? (Date.parse(time.textContent) / 1000 - FIT_EPOCH) : null };
    if (ele) r.alt = parseFloat(ele.textContent);
    if (hr) r.hr = hr;
    records.push(r); prev = r;
  }
  return summarize(records, null, 'gpx');
}

function haversine(a1, o1, a2, o2) {
  const R = 6371000, toR = Math.PI / 180;
  const dA = (a2 - a1) * toR, dO = (o2 - o1) * toR;
  const x = Math.sin(dA / 2) ** 2 + Math.cos(a1 * toR) * Math.cos(a2 * toR) * Math.sin(dO / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

// 高度圖：照距離平均取 160 點 [公里, 海拔公尺]；起伏不到 40 公尺（河濱、操場）就不存
function altProfile(records) {
  const a = records.filter(r => r.alt != null && r.dist != null && r.alt > -100 && r.alt < 9000); if (a.length < 20) return null;
  const d0 = a[0].dist, D = a[a.length - 1].dist - d0; if (D < 300) return null;
  const N = 160, out = []; let j = 0;
  for (let i = 0; i < N; i++) {
    const x0 = d0 + D * (i - .5) / (N - 1), x1 = d0 + D * (i + .5) / (N - 1); let s = 0, n = 0;
    while (j < a.length && a[j].dist < x1) { if (a[j].dist >= x0) { s += a[j].alt; n++; } j++; }
    out.push([+(D * i / (N - 1) / 1000).toFixed(2), n ? s / n : (out.length ? out[out.length - 1][1] : a[0].alt)]);
  }
  const top = Math.max(...a.map(r => r.alt)), hi = out.reduce((m, q, i) => q[1] > out[m][1] ? i : m, 0); out[hi][1] = top;   // 山頂用最高的那一點
  out.forEach(q => { q[1] = Math.round(q[1]); });
  return top - Math.min(...out.map(q => q[1])) >= 40 ? out : null;
}

// 路線瘦身：拿掉直線上多餘的點（誤差 4 公尺內，看不出來），一整年的路線才放得進手機；最多 600 點
function thinTrack(p, tol) {
  if (p.length < 3) return p.slice();
  const k = Math.cos(p[0][0] * Math.PI / 180), e = (tol || 4) / 111320, keep = new Uint8Array(p.length), todo = [[0, p.length - 1]];
  keep[0] = keep[p.length - 1] = 1;
  while (todo.length) {
    const [a, b] = todo.pop(), ax = p[a][1] * k, ay = p[a][0], dx = p[b][1] * k - ax, dy = p[b][0] - ay, l2 = dx * dx + dy * dy; let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const x = p[i][1] * k - ax, y = p[i][0] - ay, t = l2 ? Math.max(0, Math.min(1, (x * dx + y * dy) / l2)) : 0, d = Math.hypot(x - t * dx, y - t * dy);
      if (d > far) { far = d; at = i; }
    }
    if (far > e) { keep[at] = 1; todo.push([a, at], [at, b]); }
  }
  const out = p.filter((_, i) => keep[i]);
  if (out.length <= 600) return out;
  if ((tol || 4) < 60) return thinTrack(p, (tol || 4) * 1.5);
  const st = Math.ceil(out.length / 600); return out.filter((_, i) => i % st === 0 || i === out.length - 1);
}

function summarize(records, session, kind) {
  const withTs = records.filter(r => r.ts != null);
  const first = withTs[0], last = withTs[withTs.length - 1];
  const distM = session && session.dist != null ? session.dist : (records.length ? (records[records.length - 1].dist || 0) : 0);
  let timeSec = session && session.timer != null ? session.timer : (first && last ? last.ts - first.ts : null);
  const hrs = records.map(r => r.hr).filter(Boolean);
  const avgHr = session && session.avgHr ? session.avgHr : (hrs.length ? Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length) : null);
  let ascent = session && session.ascent != null ? session.ascent : null;
  if (ascent == null) {
    let gain = 0, base = null;
    for (const r of records) {
      if (r.alt == null) continue;
      if (base == null) { base = r.alt; continue; }
      const d = r.alt - base;
      if (d > 3) { gain += d; base = r.alt; } else if (d < -3) base = r.alt;
    }
    ascent = records.some(r => r.alt != null) ? Math.round(gain) : null;
  }
  const geo = records.filter(r => r.lat != null && r.lon != null && Math.abs(r.lat) <= 90 && Math.abs(r.lon) <= 180);
  const points = thinTrack(geo.map(r => [+r.lat.toFixed(5), +r.lon.toFixed(5)]));
  const startTs = session && session.start ? session.start : (first ? first.ts : null);
  return {
    kind,
    start: startTs != null ? new Date((startTs + FIT_EPOCH) * 1000) : null,
    km: distM ? +(distM / 1000).toFixed(2) : 0,
    timeSec: timeSec ? Math.round(timeSec) : null,
    avgHr: avgHr || null,
    ascent,
    points,
    elev: altProfile(records),
    sport: session && session.sport != null ? ({ 1: session.subSport === 3 ? 'trail' : 'run', 2: 'bike', 5: 'swim', 17: 'hike', 16: 'hike', 11: 'walk', 31: 'climb', 4: 'gym', 10: (session.subSport === 43 || session.subSport === 44) ? 'yoga' : 'gym', 15: 'paddle', 19: 'paddle', 37: 'paddle', 41: 'paddle', 6: 'ball', 8: 'ball', 64: 'ball' }[session.sport] || null) : null,
  };
}

async function parseActivityFile(file) {
  const name = (file.name || '').toLowerCase();
  if (name.endsWith('.gpx')) return parseGPX(await file.text());
  if (name.endsWith('.fit')) return parseFIT(await file.arrayBuffer());
  throw new Error('目前支援 .fit 與 .gpx 檔');
}
