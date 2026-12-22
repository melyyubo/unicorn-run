// 朋友：邀請碼、愛心牆、今天的動態、加油／戳一下（只分享一行摘要，不分享課表、疼痛、心得）
'use strict';

const FR_COLORS = {
  pink: ['#F4A6C8', '#7A2348'], mint: ['#BFE6E8', '#1F5C60'], butter: ['#F6D86B', '#6B5310'],
  lav: ['#D9C8F2', '#4B2E83'], peach: ['#F8C3A0', '#7A3B12'], tomato: ['#E8502E', '#FFFFFF'],
};
const LS_SOCIAL = 'ur:social';
const LS_INVITE = 'ur:invite';

// 一筆紀錄 → 朋友看得到的一行（運動＋最主要的數字）與分鐘數
function feedOf(r) {
  if (!r || !r.status || r.status === 'rest') return null;
  const sp = sportOf(r), st = sportStats(r)[0];
  const label = (SPORTS[sp] ? SPORTS[sp].name : '運動') + (st && st[3] ? ' ' + st[3] + (st[4] ? ' ' + st[4] : '') : '');
  const mins = r.timeSec ? Math.round(r.timeSec / 60) : (r.km && r.paceSec ? Math.round(r.km * r.paceSec / 60) : (r.steps ? Math.round(r.steps / 100) : 0)) + Math.round(Day.others(r).reduce((n, p) => n + (p.timeSec || 0), 0) / 60); // 步數約 100 步／分鐘
  if (sp === 'walk' && r.steps && !r.km) return { sport: sp, label: `走了 ${fmtNum(r.steps)} 步`, mins: Math.min(1440, mins) };
  return { sport: sp, label: label.slice(0, 40), mins: Math.min(1440, mins) };
}
function weekMon(d) { return addDays(d, -((dObj(d).getUTCDay() + 6) % 7)); }

const Social = {
  state: Object.assign({ me: null, people: [], feed: [], cheers: [], reqs: [], at: 0, missing: false }, lsGet(LS_SOCIAL) || {}),
  busy: false,
  uid() { const c = Cloud.cfg(); return c.session && c.session.user_id; },
  save() { lsSet(LS_SOCIAL, this.state); },
  clear() { this.state = { me: null, people: [], feed: [], cheers: [], reqs: [], at: 0, missing: false }; this.save(); },
  rpc(fn, args) { return Cloud.rest('rpc/' + fn, { method: 'POST', body: JSON.stringify(args || {}) }); },

  async refresh() {
    const uid = this.uid(); if (!uid) return;
    const mon = weekMon(todayTW());
    try {
      const people = await Cloud.rest('profiles?select=id,name,color,code', { method: 'GET' });
      const me = (people || []).find(p => p.id === uid) || null;
      let feed = [], cheers = [], reqs = [];
      if (me) {
        try { reqs = await Cloud.rest(`friend_requests?select=from_id,to_id`, { method: 'GET' }) || []; } catch (e) { reqs = []; } // 舊資料庫沒有這張表也沒關係
        await this.post([...Array(8)].map((_, i) => addDays(todayTW(), -i)));
        feed = await Cloud.rest(`feed?select=user_id,d,sport,label,mins&d=gte.${addDays(mon, -7)}&order=d.desc`, { method: 'GET' });
        cheers = await Cloud.rest(`cheers?select=from_id,to_id,d,kind&d=gte.${addDays(todayTW(), -2)}`, { method: 'GET' });
      }
      const all = (people || []).filter(p => p.id !== uid);
      // people = 真的朋友；reqs = 邀請（in：別人邀請我，out：我邀請別人）
      const friendIds = new Set((await Cloud.rest('friends?select=b', { method: 'GET' }) || []).map(f => f.b));
      this.state = {
        me, people: all.filter(p => friendIds.has(p.id)), feed: feed || [], cheers: cheers || [], at: Date.now(), missing: false,
        reqs: reqs.map(r => { const inc = r.to_id === uid, other = all.find(p => p.id === (inc ? r.from_id : r.to_id)); return other ? Object.assign({ dir: inc ? 'in' : 'out' }, other) : null; }).filter(Boolean),
      };
      this.save();
      await this.useInvite();
    } catch (e) {
      if (/404|PGRST20|does not exist|schema cache/i.test(e.message)) { this.state.missing = true; this.save(); return; }
      throw e;
    }
  },
  async saveMe(name, color) {
    const uid = this.uid();
    await Cloud.rest('profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: uid, name, color, updated_at: new Date().toISOString() }) });
  },
  // 把這幾天的紀錄（只有摘要）放到朋友看得到的動態
  async post(dates) {
    const uid = this.uid(); if (!uid || !this.state.me) return;
    const up = [], del = [];
    for (const d of dates) { const f = feedOf(Store.get('record', d)); if (f) up.push(Object.assign({ user_id: uid, d, updated_at: new Date().toISOString() }, f)); else del.push(d); }
    if (up.length) await Cloud.rest('feed?on_conflict=user_id,d', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(up) });
    if (del.length) await Cloud.rest(`feed?user_id=eq.${uid}&d=in.(${del.join(',')})`, { method: 'DELETE' });
  },
  async addFriend(code) {
    try { const r = await this.rpc('add_friend', { p_code: String(code).replace(/\s+/g, '') }); return Object.assign({ status: 'friends' }, r); }
    catch (e) {
      if (/code not found/.test(e.message)) throw new Error('找不到這組邀請碼，再確認一下');
      if (/own code/.test(e.message)) throw new Error('這是你自己的邀請碼喔');
      if (/no profile/.test(e.message)) throw new Error('先建立你的朋友名片');
      throw e;
    }
  },
  removeFriend(id) { return this.rpc('remove_friend', { p_id: id }); },
  answer(id, ok) { return this.rpc('answer_friend', { p_id: id, p_ok: !!ok }); },
  cancelRequest(id) { return this.rpc('cancel_request', { p_id: id }); },
  inbox() { return (this.state.reqs || []).filter(r => r.dir === 'in'); },
  async cheer(to, d, kind) {
    await Cloud.rest('cheers?on_conflict=from_id,to_id,d,kind', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ from_id: this.uid(), to_id: to, d, kind }) });
    this.state.cheers.push({ from_id: this.uid(), to_id: to, d, kind }); this.save();
  },
  // 從邀請連結打開：登入、建好名片後自動加朋友
  async useInvite() {
    const code = localStorage.getItem(LS_INVITE);
    if (!code || !this.state.me) return;
    localStorage.removeItem(LS_INVITE);
    if (code === this.state.me.code) return;
    try { const f = await this.addFriend(code); App.toast(f.status === 'requested' ? `已送出邀請，等 ${f.name} 按同意 💌` : `和 ${f.name} 成為朋友了 💗`); await this.refresh(); } catch (e) { App.toast(e.message); }
  },
  inviteUrl() { return APP_URL + '?f=' + encodeURIComponent(this.state.me ? this.state.me.code : ''); },

  // 本週分鐘數（自己用手機裡的紀錄算，朋友用雲端動態算）
  weekMins(id) {
    const mon = weekMon(todayTW());
    if (id === 'me') { let m = 0, n = 0; for (let i = 0; i < 7; i++) { const f = feedOf(Store.get('record', addDays(mon, i))); if (f) { m += f.mins; n++; } } return { m, n }; }
    const rows = this.state.feed.filter(f => f.user_id === id && f.d >= mon);
    return { m: rows.reduce((a, f) => a + (f.mins || 0), 0), n: rows.length };
  },
};
