// 本機儲存（離線優先）＋ Supabase 雲端同步
'use strict';

const KIND_KEY = { record: 'records', override: 'overrides', fav: 'favs', track: 'tracks', coach: 'coach', activity: 'activities', pref: 'prefs' };
const LS_DATA = 'ur:data:v1';
const LS_CLOUD = 'ur:cloud:v1';

function lsGet(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }

const Store = {
  data: null,
  load() {
    const d = lsGet(LS_DATA) || {};
    this.data = Object.assign({ records: {}, overrides: {}, favs: {}, tracks: {}, coach: {}, activities: {}, prefs: {}, meta: {} }, d);
    this.data.meta = Object.assign({ dirty: {}, lastPull: null, seeded: false }, this.data.meta);
  },
  save() {
    if (!lsSet(LS_DATA, this.data)) App && App.toast && App.toast('手機儲存空間不足，請先備份');
  },
  get(kind, k) { return this.data[KIND_KEY[kind]][k]; },
  all(kind) { return this.data[KIND_KEY[kind]]; },
  set(kind, k, val, opts) {
    const bag = this.data[KIND_KEY[kind]];
    if (val == null) delete bag[k]; else bag[k] = val;
    if (!(opts && opts.remote)) this.data.meta.dirty[kind + '|' + k] = new Date().toISOString();
    this.save();
  },
  size() { try { return JSON.stringify(this.data).length; } catch (e) { return 0; } },   // 字數；iPhone 大約放得下 250 萬字
  // 快滿的時候把舊路線瘦身（只在這台手機，雲端的不動）
  slim() {
    let n = 0; const t = this.data.tracks;
    for (const k of Object.keys(t)) { if (k.startsWith('alt:')) continue; const p = thinTrack(t[k]); if (p.length < t[k].length * .8) { t[k] = p; n++; } }
    if (n) this.save(); return n;
  },
  pref(k, def) { const v = this.data.prefs[k]; return v == null ? def : v; },
  setPref(k, v) { this.set('pref', k, v); },
  exportJSON() { return JSON.stringify({ app: 'unicorn-run', version: 1, exportedAt: new Date().toISOString(), data: this.data }, null, 1); },
  importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.app !== 'unicorn-run' || !obj.data) throw new Error('不是這個 App 的備份檔');
    this.data = obj.data;
    this.data.meta = Object.assign({ dirty: {}, lastPull: null }, this.data.meta);
    // 匯入後全部標記為待同步
    for (const kind of Object.keys(KIND_KEY)) for (const k of Object.keys(this.all(kind) || {})) this.data.meta.dirty[kind + '|' + k] = new Date().toISOString();
    this.save();
  },
  reset() { this.data = null; try { localStorage.removeItem(LS_DATA); } catch (e) { /* ignore */ } this.load(); },
};

// 雲端位址與公開金鑰（publishable key 本來就是給 App 內嵌用的；每個人的資料由資料庫權限隔開）
const CLOUD_DEFAULT = { url: 'https://cepupjojlzqbxewmfmdy.supabase.co', anon: 'sb_publishable_uP6LMUxWjDJVezVbqN6SJA_2_5XUNdy' };
const APP_URL = 'https://melyyubo.github.io/unicorn-run/';

function authMsg(j) {
  const m = String(j.error_description || j.msg || j.message || j.error || '');
  if (/invalid login credentials/i.test(m)) return 'Email 或密碼不對';
  if (/email not confirmed/i.test(m)) return '還沒確認 Email：去信箱點確認信';
  if (/already registered|already been registered/i.test(m)) return '這個 Email 已經註冊過，直接登入就好';
  if (/password should be at least/i.test(m)) return '密碼至少 6 個字';
  if (/rate limit|too many/i.test(m)) return '寄信太頻繁，請過幾分鐘再試';
  if (/invalid.*email|unable to validate email/i.test(m)) return 'Email 格式不對';
  return m || '登入失敗，請再試一次';
}

const Cloud = {
  cfg() { const c = lsGet(LS_CLOUD) || {}; if (!c.url) c.url = CLOUD_DEFAULT.url; if (!c.anon) c.anon = CLOUD_DEFAULT.anon; return c; },
  saveCfg(c) { lsSet(LS_CLOUD, c); },
  configured() { const c = this.cfg(); return !!(c.url && c.anon); },
  signedIn() { const c = this.cfg(); return !!(c.session && c.session.refresh_token); },

  async auth(body, grant) {
    const c = this.cfg();
    const r = await fetch(c.url.replace(/\/$/, '') + '/auth/v1/token?grant_type=' + grant, {
      method: 'POST', headers: { apikey: c.anon, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(authMsg(j));
    c.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in - 60) * 1000, user_id: j.user && j.user.id, email: j.user && j.user.email, anon: !!(j.user && j.user.is_anonymous) };
    this.saveCfg(c);
    return c.session;
  },
  signIn(email, password) { return this.auth({ email, password }, 'password'); },
  async call(path, method, body, tok) {
    const c = this.cfg();
    const r = await fetch(c.url.replace(/\/$/, '') + '/auth/v1/' + path, {
      method, headers: Object.assign({ apikey: c.anon, 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(authMsg(j));
    return j;
  },
  // 註冊：關掉「確認信」時會直接登入；開著時回傳 needConfirm
  async signUp(email, password) {
    const j = await this.call('signup?redirect_to=' + encodeURIComponent(APP_URL), 'POST', { email, password });
    if (j.access_token) { this.keep(j); return { session: true }; }
    return { needConfirm: true };
  },
  // 免登入：家人點連結就自動建一個匿名帳號（不用 Email、密碼）
  async signInAnon() { const j = await this.call('signup', 'POST', {}); const ses = this.keep(j); ses.anon = true; const c = this.cfg(); c.session = ses; this.saveCfg(c); return ses; },
  isAnon() { const c = this.cfg(); return !!(c.session && c.session.anon); },
  // 匿名帳號補上 Email＋密碼：之後換手機也能登入
  async upgrade(email, password) { const j = await this.call('user', 'PUT', { email, password }, await this.token()); const c = this.cfg(); c.session.anon = false; c.session.email = (j && j.email) || email; this.saveCfg(c); return j; },
  recover(email) { return this.call('recover?redirect_to=' + encodeURIComponent(APP_URL), 'POST', { email }); },
  async setPassword(password) { return this.call('user', 'PUT', { password }, await this.token()); },
  keep(j) {
    const c = this.cfg();
    c.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + ((+j.expires_in || 3600) - 60) * 1000, user_id: j.user && j.user.id, email: j.user && j.user.email, anon: !!(j.user && j.user.is_anonymous) };
    this.saveCfg(c); return c.session;
  },
  // 信裡的連結點回來時（確認信、重設密碼），網址後面會帶登入資訊
  async fromLink() {
    const h = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    if (!h.get('access_token') && !h.get('error')) return null;
    history.replaceState(null, '', location.pathname + location.search);
    if (h.get('error')) return { error: h.get('error_description') || '連結已失效，請重新寄一次' };
    const user = await this.call('user', 'GET', null, h.get('access_token')).catch(() => ({}));
    this.keep({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: h.get('expires_in'), user });
    return { type: h.get('type') || 'signup' };
  },
  async token() {
    const c = this.cfg();
    if (!c.session) throw new Error('尚未登入');
    if (Date.now() < c.session.expires_at) return c.session.access_token;
    const s = await this.auth({ refresh_token: c.session.refresh_token }, 'refresh_token');
    return s.access_token;
  },
  signOut() { const c = this.cfg(); delete c.session; this.saveCfg(c); },

  async rest(path, opts) {
    const c = this.cfg();
    const tok = await this.token();
    const r = await fetch(c.url.replace(/\/$/, '') + '/rest/v1/' + path, Object.assign({}, opts, {
      headers: Object.assign({ apikey: c.anon, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, (opts && opts.headers) || {}),
    }));
    if (!r.ok) { const t = await r.text(); throw new Error('雲端錯誤 ' + r.status + '：' + t.slice(0, 120)); }
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  },

  // 推送本機變更 → 拉回雲端變更（含 COROS 活動與教練回饋）→ 送出同步請求
  async sync(requestDate) {
    if (!this.configured() || !this.signedIn()) throw new Error('還沒設定雲端同步');
    const c = this.cfg();
    const uid = c.session.user_id;
    const dirty = Store.data.meta.dirty;
    const rows = Object.keys(dirty).map(key => {
      const i = key.indexOf('|'); const kind = key.slice(0, i); const k = key.slice(i + 1);
      const val = Store.get(kind, k);
      return { user_id: uid, kind, k, data: val == null ? null : val, deleted: val == null, updated_at: dirty[key] };
    });
    for (let i = 0; i < rows.length; i += 200) {
      await this.rest('entries?on_conflict=user_id,kind,k', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(rows.slice(i, i + 200)) });
    }
    const pushed = new Set(Object.keys(dirty));
    const since = Store.data.meta.lastPull;
    let q = 'entries?select=kind,k,data,deleted,updated_at&order=updated_at.asc&limit=1000';
    if (since) q += '&updated_at=gt.' + encodeURIComponent(since);
    const remote = await this.rest(q, { method: 'GET' });
    let newest = since;
    let gotCoach = 0, gotAct = 0, keepOwner = false;
    for (const r of remote || []) {
      if (!KIND_KEY[r.kind]) continue;
      const key = r.kind + '|' + r.k;
      const localTs = Store.data.meta.dirty[key];
      // 主人課表不會被雲端的其他使用方式蓋掉（主人在 App 裡本來就不能換使用方式）→ 反過來把主人設定推回雲端
      const lp = Store.data.prefs.profile;
      if (r.kind === 'pref' && r.k === 'profile' && lp && lp.mode === 'owner' && !(r.data && r.data.mode === 'owner')) {
        keepOwner = true;
        if (!newest || r.updated_at > newest) newest = r.updated_at;
        continue;
      }
      if (!(localTs && localTs > r.updated_at && !pushed.has(key))) {
        Store.set(r.kind, r.k, r.deleted ? null : r.data, { remote: true });
        if (r.kind === 'coach') gotCoach++;
        if (r.kind === 'activity') gotAct++;
      }
      if (!newest || r.updated_at > newest) newest = r.updated_at;
    }
    for (const key of pushed) delete Store.data.meta.dirty[key];
    if (keepOwner) Store.data.meta.dirty['pref|profile'] = new Date().toISOString();
    Store.data.meta.lastPull = newest;
    Store.data.meta.lastSync = new Date().toISOString();
    Store.save();
    if (!requestDate) return { pushed: rows.length, coach: gotCoach, activities: gotAct, requested: false };
    // 請雲端的小咩教練去抓 COROS 資料並寫回饋（幾分鐘後再同步一次就會出現）
    let requested = false;
    try {
      const r = await fetch(c.url.replace(/\/$/, '') + '/functions/v1/request-sync', {
        method: 'POST', headers: { apikey: c.anon, Authorization: 'Bearer ' + (await this.token()), 'Content-Type': 'application/json' },
        body: JSON.stringify({ for_date: requestDate }),
      });
      requested = r.ok;
    } catch (e) { /* 教練功能還沒設定也沒關係 */ }
    return { pushed: rows.length, coach: gotCoach, activities: gotAct, requested };
  },
};
