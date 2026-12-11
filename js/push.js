// 推播通知：開通知 → 跟手機要訂閱 → 存到雲端 push_subs；伺服器（supabase/functions/push）定時發送
'use strict';

const Push = (() => {
  const LS = 'ur:push';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } };
  const save = o => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { /* ignore */ } };
  const fnUrl = () => Cloud.cfg().url.replace(/\/$/, '') + '/functions/v1/push';

  const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const on = () => !!load().endpoint && supported() && Notification.permission === 'granted';
  const prefs = () => Object.assign({ morning: true, evening: true, friends: true }, load().prefs || {});

  function b64ToU8(s) {
    const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from([...b].map(c => c.charCodeAt(0)));
  }

  async function enable(upcoming) {
    if (!supported()) throw new Error(isIOS() && !standalone() ? '請先把 App 加到主畫面，從主畫面打開再開通知' : '這個瀏覽器不支援通知');
    if (!Cloud.signedIn()) throw new Error('要先登入才能收通知');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('沒有允許通知：到 iPhone「設定 → 通知 → 跑跑小咩」打開');
    const c = Cloud.cfg();
    const r = await fetch(fnUrl(), { headers: { apikey: c.anon } });
    const { key, error } = await r.json();
    if (!key) throw new Error('拿不到推播金鑰：' + (error || r.status));
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(key) });
    const j = sub.toJSON(), p = prefs();
    await Cloud.rest('push_subs?on_conflict=endpoint', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ endpoint: j.endpoint, user_id: c.session.user_id, p256dh: j.keys.p256dh, auth: j.keys.auth, ...p, upcoming: upcoming || {}, updated_at: new Date().toISOString() }) });
    save(Object.assign(load(), { endpoint: j.endpoint, prefs: p, upAt: todayTW() }));
  }

  async function disable() {
    const o = load();
    try { if (o.endpoint && Cloud.signedIn()) await Cloud.rest('push_subs?endpoint=eq.' + encodeURIComponent(o.endpoint), { method: 'DELETE' }); } catch (e) { /* ignore */ }
    try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { /* ignore */ }
    save({ prefs: o.prefs });
  }

  const patch = body => Cloud.rest('push_subs?endpoint=eq.' + encodeURIComponent(load().endpoint), { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(body) });

  async function setPref(k, v) {
    const o = load(); o.prefs = Object.assign(prefs(), { [k]: v }); save(o);
    if (on()) await patch({ [k]: v });
  }
  // 每天第一次打開 App：更新未來 14 天早上要說的話
  async function refresh(upcoming, force) {
    const o = load();
    if (!on() || !Cloud.signedIn() || (!force && o.upAt === todayTW())) return;
    await patch({ upcoming, updated_at: new Date().toISOString() });
    o.upAt = todayTW(); save(o);
  }
  // 今天記錄了 → 晚上不提醒
  function markDone(d) { if (on() && Cloud.signedIn() && d === todayTW()) patch({ last_done: d }).catch(() => {}); }

  async function test() {
    const c = Cloud.cfg();
    const r = await fetch(fnUrl(), { method: 'POST', headers: { apikey: c.anon, Authorization: 'Bearer ' + (await Cloud.token()), 'Content-Type': 'application/json' }, body: JSON.stringify({ test: true, endpoint: load().endpoint }) });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || r.status);
    if (!j.sent) throw new Error(j.err || '沒有找到這支手機的訂閱');
    return j.sent;
  }

  return { supported, isIOS, standalone, on, prefs, enable, disable, setPref, refresh, markDone, test };
})();
