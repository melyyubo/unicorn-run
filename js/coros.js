// COROS 連結：用 COROS 官方的 MCP（免費、不用申請）。
// 每個人用自己的 COROS 帳號登入授權；全部在手機裡完成，不經過我們的伺服器。
// 登入方式：OAuth 2.0 + PKCE（公開客戶端，沒有秘密金鑰）。
const Coros = (() => {
  const AS = 'https://mcpus.coros.com', MCP = 'https://mcp.coros.com/mcp', RES = 'https://mcpus.coros.com/mcp';
  const LS = 'ur:coros', SS = 'ur:coros-pkce';
  const redirect = () => location.origin + location.pathname;
  const load = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const save = o => localStorage.setItem(LS, JSON.stringify(o));
  const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const form = o => new URLSearchParams(Object.entries(o).filter(([, v]) => v != null)).toString();

  // 第一次在這個網址使用：跟 COROS 登記「跑跑小咩」這個 App（每台手機只做一次）
  async function client() {
    const st = load(), ru = redirect();
    if (st.clientId && st.ru === ru) return st.clientId;
    const r = await fetch(AS + '/connect/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_name: '跑跑小咩', redirect_uris: [ru], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none', scope: 'openid mcp.tools offline_access' }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.client_id) throw new Error('COROS 登記失敗' + (j.error_description ? '：' + j.error_description : `（${r.status}）`));
    save(Object.assign(load(), { clientId: j.client_id, ru }));
    return j.client_id;
  }

  // 按「連結 COROS」：跳到 COROS 官方登入頁
  async function connect() {
    const cid = await client(), verifier = rand(48), state = rand(16);
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    sessionStorage.setItem(SS, JSON.stringify({ verifier, state }));
    location.href = AS + '/oauth2/authorize?' + form({ response_type: 'code', client_id: cid, redirect_uri: redirect(), scope: 'openid mcp.tools offline_access', state, code_challenge: challenge, code_challenge_method: 'S256', resource: RES });
  }

  // 從 COROS 登入完回來：網址上有 code，換成通行證
  async function handleRedirect() {
    const q = new URLSearchParams(location.search), code = q.get('code'), state = q.get('state'), err = q.get('error');
    const pk = JSON.parse(sessionStorage.getItem(SS) || 'null');
    if (!pk || (!code && !err) || state !== pk.state) return null;
    sessionStorage.removeItem(SS);
    history.replaceState(null, '', location.pathname);
    if (err) throw new Error(err === 'access_denied' ? '沒有授權 COROS' : 'COROS：' + err);
    await tokenReq({ grant_type: 'authorization_code', code, redirect_uri: redirect(), client_id: load().clientId, code_verifier: pk.verifier, resource: RES });
    return true;
  }

  async function tokenReq(body) {
    const r = await fetch(AS + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) {
      if (body.grant_type === 'refresh_token') { const st = load(); delete st.access; delete st.refresh; save(st); }
      throw new Error('COROS 登入失效，請重新連結');
    }
    save(Object.assign(load(), { access: j.access_token, refresh: j.refresh_token || load().refresh, exp: Date.now() + ((j.expires_in || 3600) - 60) * 1000, at: new Date().toISOString() }));
  }

  async function token() {
    const st = load();
    if (!st.access) throw new Error('還沒連結 COROS');
    if (Date.now() < (st.exp || 0)) return st.access;
    if (!st.refresh) throw new Error('COROS 登入失效，請重新連結');
    await tokenReq({ grant_type: 'refresh_token', refresh_token: st.refresh, client_id: st.clientId, resource: RES });
    return load().access;
  }

  // MCP：用 JSON-RPC 呼叫 COROS 的工具
  let sid = null, ready = false, rid = 1;
  async function rpc(method, params, notify) {
    const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: 'Bearer ' + await token(), 'MCP-Protocol-Version': '2025-06-18' };
    if (sid) h['Mcp-Session-Id'] = sid;
    const id = notify ? undefined : rid++;
    const r = await fetch(MCP, { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ jsonrpc: '2.0', method, params }, id ? { id } : {})) });
    const s = r.headers.get('mcp-session-id'); if (s) sid = s;
    if (r.status === 401) { const st = load(); st.exp = 0; save(st); throw new Error('COROS 登入失效，請重新連結'); }
    if (notify) return null;
    const txt = await r.text();
    if (!r.ok) { const e = new Error(`COROS ${method} 失敗（${r.status}）${txt.slice(0, 120)}`); e.status = r.status; throw e; }
    let msg = null;
    if ((r.headers.get('content-type') || '').includes('text/event-stream')) {
      for (const line of txt.split('\n')) if (line.startsWith('data:')) { try { const m = JSON.parse(line.slice(5)); if (m.id === id) msg = m; } catch (e) { /* 略過 */ } }
    } else msg = JSON.parse(txt);
    if (!msg) throw new Error('COROS 沒有回應');
    if (msg.error) throw new Error('COROS：' + (msg.error.message || '錯誤'));
    return msg.result;
  }
  async function init() {
    sid = null;
    await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'unicorn-run', version: '1' } });
    await rpc('notifications/initialized', {}, true).catch(() => {});
    // 跟一般 AI 助理一樣，先看有哪些工具
    await rpc('tools/list', {}).catch(() => {});
    ready = true;
  }
  async function call(name, args) {
    if (!ready) await init();
    let res;
    try { res = await rpc('tools/call', { name, arguments: args }); }
    catch (e) {
      if (e.status === 401) throw e;
      // 連線階段過期或沒帶到：重新開始一次再試
      await init(); res = await rpc('tools/call', { name, arguments: args });
    }
    if (res && res.isError) throw new Error(`COROS（${name}）：` + ((res.content || []).map(c => c.text).join(' ') || '工具錯誤').slice(0, 100));
    return res;
  }

  // ---------- 清單：每筆運動的編號＋摘要（日期、距離、時間） ----------
  const ymd = d => d.replace(/-/g, '');
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pad = n => String(n).padStart(2, '0');
  const isoDay = dt => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  function toDay(v) {
    if (v == null || v === '') return null;
    const s = String(v);
    let m = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
    m = s.match(/^(\d{4})(\d{2})(\d{2})$/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    if (/^\d{10,13}$/.test(s)) { const n = +s; return isoDay(new Date(s.length > 10 ? n : n * 1000)); }
    return null;
  }
  function toSec(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'string' && v.includes(':')) { const p = v.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }
    const n = +v; if (!n) return null;
    return n > 360000 ? Math.round(n / 1000) : Math.round(n);
  }
  const toKm = (v, keyKm) => { const n = parseFloat(v); if (!n) return null; return keyKm || n < 400 ? +n.toFixed(2) : +(n / 1000).toFixed(2); };
  const pick = (o, ks) => { for (const k of ks) if (o[k] != null && o[k] !== '') return [k, o[k]]; return [null, null]; };

  function parseList(res) {
    const acts = [], seen = new Map();
    const add = a => { if (!a.labelId) return; const k = String(a.labelId); const o = seen.get(k); if (o) { Object.keys(a).forEach(x => { if (o[x] == null && a[x] != null) o[x] = a[x]; }); return; } a.labelId = k; seen.set(k, a); acts.push(a); };
    const walk = o => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) return o.forEach(walk);
      const id = o.labelId || o.label_id, sp = o.sportType != null ? o.sportType : o.sport_type;
      if (id && sp != null) {
        const [, dv] = pick(o, ['date', 'day', 'happenDay', 'startDay', 'localStartTime', 'startTime', 'start_time', 'startTimestamp']);
        const [dk, kv] = pick(o, ['distanceKm', 'distance_km', 'distance', 'totalDistance']);
        const [, tv] = pick(o, ['durationSec', 'duration', 'totalTime', 'total_time', 'workoutTime', 'time']);
        add({ labelId: id, sportType: +sp, date: toDay(dv), km: toKm(kv, /km/i.test(dk || '')), timeSec: toSec(tv) });
      }
      Object.values(o).forEach(walk);
    };
    walk(res && res.structuredContent);
    for (const c of (res && res.content) || []) {
      if (c.type !== 'text' || !c.text) continue;
      try { walk(JSON.parse(c.text)); continue; } catch (e) { /* 純文字 */ }
      // 純文字：一筆一段（以編號或 labelId 分段）
      const blocks = c.text.split(/\n(?=\s*\d+[.)]\s)/);
      for (const b of blocks) {
        const id = (b.match(/label[_ ]?id["'\s:=]+["']?([\w-]+)/i) || [])[1];
        const sp = (b.match(/sport[_ ]?type["'\s:=]+(\d+)/i) || b.match(/Sport\s*\((\d+)\)/) || [])[1];
        if (!id || sp == null) continue;
        const dm = b.match(/(\d{4})-(\d{2})-(\d{2})/), km = (b.match(/Distance[^\d]{0,6}([\d.]+)\s*km/i) || b.match(/([\d.]+)\s*km\b/i) || [])[1];
        const tm = (b.match(/Duration[^\d]{0,6}(\d+:\d{2}(?::\d{2})?)/i) || [])[1];
        add({ labelId: id, sportType: +sp, date: dm ? `${dm[1]}-${dm[2]}-${dm[3]}` : null, km: km ? +(+km).toFixed(2) : null, timeSec: tm ? toSec(tm) : null });
      }
    }
    // 再掃一次整段文字，補上分段漏掉的「編號＋運動代碼」（每天同步用的就是這個方法）
    for (const c of (res && res.content) || []) {
      if (c.type !== 'text' || !c.text) continue;
      const re = /label[_ ]?id["'\s:=]+["']?([\w-]+)[\s\S]{0,200}?sport[_ ]?type["'\s:=]+(\d+)/gi; let m;
      while ((m = re.exec(c.text))) add({ labelId: m[1], sportType: +m[2], date: null, km: null, timeSec: null });
    }
    // 同一次運動在回應裡出現兩種編號寫法：只留一筆
    const seen2 = new Set();
    return acts.filter(a => { if (!a.date || !a.km || !a.timeSec) return true; const k = [a.date, a.sportType, a.km, a.timeSec].join('|'); if (seen2.has(k)) return false; seen2.add(k); return true; });
  }
  const textOf = res => ((res && res.content) || []).filter(c => c.type === 'text').map(c => c.text).join(' ');
  async function list(fromD, toD, limit) {
    const res = await call('querySportRecords', { startDate: ymd(fromD), endDate: ymd(toD), limit: limit || 20 });
    const acts = parseList(res), all = +((textOf(res).match(/\((\d+)\s+records?\)/i) || [])[1]) || 0, n = acts.length;
    acts.more = n >= (limit || 20) || n === 20 || n === 50 || (n >= 10 && all > n);   // 可能還有沒給完的
    acts.raw = textOf(res).slice(0, 240) || JSON.stringify((res && res.structuredContent) || {}).slice(0, 160);
    return acts;
  }

  // 一段日期全部抓完：太多筆可能被截斷 → 切一半重抓
  async function listAll(from, to) {
    const acts = await Coros.list(from, to, 100); if (!(acts.more || acts.length >= 100) || from >= to) return acts;
    const mid = addDays(from, Math.floor(diffDays(from, to) / 2)), a = await Coros.listAll(from, mid), b = await Coros.listAll(addDays(mid, 1), to), seen = new Set();
    const out = a.concat(b).filter(x => !seen.has(x.labelId) && seen.add(x.labelId)); out.raw = acts.raw; return out;
  }

  // ---------- .fit 檔：COROS 每人每天最多 50 個，我們自己留 5 個緩衝 ----------
  const QUOTA = 45;
  const today = () => isoDay(new Date());
  const quotaLeft = () => { const q = load().q || {}; return q.day === today() ? Math.max(0, QUOTA - q.n) : QUOTA; };
  const useQuota = n => { const st = load(), q = st.q && st.q.day === today() ? st.q : { day: today(), n: 0 }; q.n += n; st.q = q; save(st); };
  async function fitOf(a) {
    if (quotaLeft() < 1) { const e = new Error('今天的 COROS 檔案額度用完了，明天會自動繼續'); e.quota = true; throw e; }
    const res = await call('downloadActivityFitFiles', { labelId: a.labelId, sportType: a.sportType });
    useQuota(1);
    const out = [], urls = [];
    for (const c of (res && res.content) || []) {
      const r = c.resource || c;
      if (r.blob) out.push(unb64(r.blob));
      else if (c.type === 'text' && c.text) { if (/still in progress/i.test(c.text)) return null; (c.text.match(/https?:\/\/[^\s)"'\]]+/g) || []).forEach(u => urls.push(u)); }
      else if (c.type === 'resource_link' && c.uri) urls.push(c.uri);
    }
    for (const u of urls) { if (out.length) break; try { const r = await fetch(u); if (r.ok) out.push(new Uint8Array(await r.arrayBuffer())); } catch (e) { /* 略過 */ } }
    return out[0] ? { labelId: a.labelId, name: a.labelId + '.fit', bytes: out[0] } : null;
  }

  // 背景補檔佇列（舊紀錄先放摘要，之後每天補路線和心率）
  const queue = () => load().queue || [];
  const setQueue = q => save(Object.assign(load(), { queue: q }));

  return {
    connected: () => !!load().refresh || !!load().access,
    lastAt: () => load().syncAt || null,
    markSync: () => save(Object.assign(load(), { syncAt: new Date().toISOString() })),
    diag: () => load().diag || null,
    setDiag: d => save(Object.assign(load(), { diag: Object.assign({ at: new Date().toISOString() }, d) })),
    disconnect: () => { const st = load(); save({ clientId: st.clientId, ru: st.ru, q: st.q }); sid = null; ready = false; },
    connect, handleRedirect, list, listAll, fitOf, call, quotaLeft, queue, setQueue, parseList,
  };
})();
