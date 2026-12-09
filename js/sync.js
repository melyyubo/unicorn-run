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

const Cloud = {
  cfg() { return lsGet(LS_CLOUD) || {}; },
  saveCfg(c) { lsSet(LS_CLOUD, c); },
  configured() { const c = this.cfg(); return !!(c.url && c.anon); },
  signedIn() { const c = this.cfg(); return !!(c.session && c.session.refresh_token); },

  async auth(body, grant) {
    const c = this.cfg();
    const r = await fetch(c.url.replace(/\/$/, '') + '/auth/v1/token?grant_type=' + grant, {
      method: 'POST', headers: { apikey: c.anon, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error_description || j.msg || '登入失敗');
    c.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in - 60) * 1000, user_id: j.user && j.user.id, email: j.user && j.user.email };
    this.saveCfg(c);
    return c.session;
  },
  signIn(email, password) { return this.auth({ email, password }, 'password'); },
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
    let gotCoach = 0, gotAct = 0;
    for (const r of remote || []) {
      if (!KIND_KEY[r.kind]) continue;
      const key = r.kind + '|' + r.k;
      const localTs = Store.data.meta.dirty[key];
      if (!(localTs && localTs > r.updated_at && !pushed.has(key))) {
        Store.set(r.kind, r.k, r.deleted ? null : r.data, { remote: true });
        if (r.kind === 'coach') gotCoach++;
        if (r.kind === 'activity') gotAct++;
      }
      if (!newest || r.updated_at > newest) newest = r.updated_at;
    }
    for (const key of pushed) delete Store.data.meta.dirty[key];
    Store.data.meta.lastPull = newest;
    Store.save();
    // 請雲端的獨角獸教練去抓 COROS 資料並寫回饋（幾分鐘後再同步一次就會出現）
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
