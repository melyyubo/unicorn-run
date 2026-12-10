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

  // 抓一段日期的 .fit 檔（每次最多 10 個；COROS 每天最多 50 個）
  const ymd = d => d.replace(/-/g, '');
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  // 從回應裡找出每筆運動的編號（labelId）和運動代碼（sportType）
  function findActs(res) {
    const acts = [], seen = new Set();
    const walk = o => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) return o.forEach(walk);
      const id = o.labelId || o.label_id, sp = o.sportType != null ? o.sportType : o.sport_type;
      if (id && sp != null && !seen.has(String(id))) { seen.add(String(id)); acts.push({ labelId: String(id), sportType: +sp }); }
      Object.values(o).forEach(walk);
    };
    walk(res && res.structuredContent);
    for (const c of (res && res.content) || []) {
      if (c.type !== 'text' || !c.text) continue;
      try { walk(JSON.parse(c.text)); } catch (e) { /* 不是 JSON */ }
      // 純文字：labelId: xxx … sportType: 100
      const re = /label[_ ]?id["'\s:=]+["']?([\w-]+)[\s\S]{0,200}?sport[_ ]?type["'\s:=]+(\d+)/gi; let m;
      while ((m = re.exec(c.text))) if (!seen.has(m[1])) { seen.add(m[1]); acts.push({ labelId: m[1], sportType: +m[2] }); }
    }
    return acts;
  }
  const textOf = res => ((res && res.content) || []).filter(c => c.type === 'text').map(c => c.text).join(' ');

  function grab(res, out, urls) {
    for (const c of (res && res.content) || []) {
      const r = c.resource || c;
      if (r.blob) out.push({ name: (r.uri || r.name || 'a.fit').split('/').pop(), bytes: unb64(r.blob) });
      else if (c.type === 'text' && c.text) {
        if (/still in progress/i.test(c.text)) continue;
        (c.text.match(/https?:\/\/[^\s)"'\]]+/g) || []).forEach(u => urls.push(u));
      } else if (c.type === 'resource_link' && c.uri) urls.push(c.uri);
    }
  }

  // 先查清單 → 再用清單上的編號一筆一筆拿 .fit 檔
  async function fits(fromD, toD) {
    const list = await call('querySportRecords', { startDate: ymd(fromD), endDate: ymd(toD), limit: 20 });
    const acts = findActs(list), out = [], urls = [];
    out.raw = textOf(list).slice(0, 160) || JSON.stringify(list && list.structuredContent || {}).slice(0, 160);
    out.found = acts.length;
    if (!acts.length) return out;
    for (const a of acts.slice(0, 10)) {
      const res = await call('downloadActivityFitFiles', { labelId: a.labelId, sportType: a.sportType });
      grab(res, out, urls);
    }
    for (const u of urls) {
      try { const r = await fetch(u); if (r.ok) out.push({ name: (u.split('?')[0].split('/').pop() || 'a') + (/\.fit$/i.test(u.split('?')[0]) ? '' : '.fit'), bytes: new Uint8Array(await r.arrayBuffer()) }); }
      catch (e) { /* 下載不到就略過 */ }
    }
    if (!out.length && urls.length) throw new Error('COROS 的檔案下載不到（' + urls.length + ' 個連結）');
    return out;
  }

  return {
    connected: () => !!load().refresh || !!load().access,
    lastAt: () => load().syncAt || null,
    markSync: () => save(Object.assign(load(), { syncAt: new Date().toISOString() })),
    diag: () => load().diag || null,
    setDiag: d => save(Object.assign(load(), { diag: Object.assign({ at: new Date().toISOString() }, d) })),
    disconnect: () => { const st = load(); save({ clientId: st.clientId, ru: st.ru }); sid = null; ready = false; },
    connect, handleRedirect, fits, call,
  };
})();
