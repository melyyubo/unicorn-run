// 古典樂：App 自己用音符演奏（曲子都已是公有領域，也沒有用任何錄音，所以沒有版權問題）
const Music = (() => {
  const PIECES = { canon: '卡農', ode: '快樂頌', night: '小夜曲' };
  const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const hz = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * Math.pow(2, (N[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  // [音, 拍數]；null 是休止
  const SCORE = {
    // 帕海貝爾〈D 大調卡農〉
    canon: {
      bpm: 92,
      mel: [['F#5', 2], ['E5', 2], ['D5', 2], ['C#5', 2], ['B4', 2], ['A4', 2], ['B4', 2], ['C#5', 2],
        ['D5', 2], ['C#5', 2], ['B4', 2], ['A4', 2], ['G4', 2], ['F#4', 2], ['G4', 2], ['E4', 2],
        ['D4', 1], ['F#4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['D4', 1], ['F#4', 1], ['E4', 1],
        ['D4', 1], ['B3', 1], ['D4', 1], ['A4', 1], ['G4', 1], ['B4', 1], ['A4', 1], ['G4', 1]],
      bass: Array(3).fill([['D3', 2], ['A2', 2], ['B2', 2], ['F#2', 2], ['G2', 2], ['D2', 2], ['G2', 2], ['A2', 2]]).flat().slice(0, 16),
    },
    // 貝多芬〈快樂頌〉
    ode: {
      bpm: 120,
      mel: [['F#4', 1], ['F#4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['E4', 1],
        ['D4', 1], ['D4', 1], ['E4', 1], ['F#4', 1], ['F#4', 1.5], ['E4', .5], ['E4', 2],
        ['F#4', 1], ['F#4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 1], ['F#4', 1], ['E4', 1],
        ['D4', 1], ['D4', 1], ['E4', 1], ['F#4', 1], ['E4', 1.5], ['D4', .5], ['D4', 2]],
      bass: [['D3', 4], ['A2', 4], ['D3', 4], ['A2', 4], ['D3', 4], ['A2', 4], ['D3', 2], ['A2', 2], ['D3', 4]],
    },
    // 莫札特〈弦樂小夜曲〉
    night: {
      bpm: 132,
      mel: [['G4', 1], [null, .5], ['D4', .5], ['G4', 1], [null, .5], ['D4', .5], ['G4', .5], ['D4', .5], ['G4', .5], ['B4', .5], ['D5', 2],
        ['C5', 1], [null, .5], ['A4', .5], ['C5', 1], [null, .5], ['A4', .5], ['C5', .5], ['A4', .5], ['F#4', .5], ['A4', .5], ['D4', 2],
        ['G4', .5], ['B4', .5], ['D5', .5], ['G5', .5], ['G5', 1], ['F#5', 1], ['E5', .5], ['D5', .5], ['C5', .5], ['B4', .5], ['A4', 1], [null, 1],
        ['D5', .5], ['C5', .5], ['B4', .5], ['A4', .5], ['G4', 2], [null, 1]],
      bass: [['G2', 4], ['G2', 4], ['D3', 4], ['D3', 4], ['G2', 2], ['C3', 2], ['D3', 4], ['G2', 4]],
    },
  };
  const CHEER = { bpm: 150, mel: [['G4', .5], ['D4', .5], ['G4', .5], ['B4', .5], ['D5', 1], ['G5', 2]], bass: [['G2', 2], ['G3', 2.5]] };
  const len = s => s.mel.reduce((a, n) => a + n[1], 0) * 60 / s.bpm;

  let ctx = null, bg = null;
  const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };

  // 音色：像音樂盒＋鋼琴，柔和不刺耳
  function voice(c, out, f, t, dur, vol, low) {
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = low ? 'triangle' : 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
    const g2 = c.createGain(); g2.gain.value = low ? 0 : 0.18;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
    const end = t + dur + (low ? 0.2 : 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.start(t); o2.start(t); o.stop(end + 0.05); o2.stop(end + 0.05);
  }
  // 把一首曲子排進時間軸；maxSec 之後的音不排
  function play(c, out, s, t0, maxSec) {
    const beat = 60 / s.bpm;
    [[s.mel, 0.22, false], [s.bass, 0.12, true]].forEach(([line, vol, low]) => {
      let t = 0;
      for (const [n, b] of line) { if (maxSec != null && t >= maxSec) break; if (n) voice(c, out, hz(n), t0 + t, b * beat * 0.92, vol, low); t += b * beat; }
    });
  }
  function bus(c, vol) { // 小小的殘響讓聲音比較溫暖
    const g = c.createGain(), d = c.createDelay(), fb = c.createGain(), wet = c.createGain();
    g.gain.value = vol; d.delayTime.value = 0.18; fb.gain.value = 0.25; wet.gain.value = 0.3;
    g.connect(d); d.connect(fb); fb.connect(d); d.connect(wet);
    return { in: g, outs: [g, wet] };
  }
  const to = (b, dest) => b.outs.forEach(n => n.connect(dest));

  return {
    PIECES,
    // 完成時的慶祝音效（約 2 秒）
    cheer() {
      if (Store.pref('musicSfx', true) === false) return;
      const c = ac(); if (!c) return;
      const b = bus(c, 0.9); to(b, c.destination); play(c, b.in, CHEER, c.currentTime + 0.05);
    },
    // 背景音樂：一直循環
    startBg(key) {
      const c = ac(); if (!c) return; this.stopBg();
      const s = SCORE[key] || SCORE.canon, b = bus(c, 0.35), master = c.createGain();
      master.gain.value = 1; b.outs.forEach(n => n.connect(master)); master.connect(c.destination);
      bg = { master, timer: 0 };
      let t = c.currentTime + 0.1;
      const loop = () => { play(c, b.in, s, t); t += len(s) + 0.6; bg.timer = setTimeout(loop, Math.max(200, (t - c.currentTime - 1.5) * 1000)); };
      loop();
    },
    stopBg() {
      if (!bg) return; clearTimeout(bg.timer);
      const m = bg.master, c = ctx; bg = null;
      try { m.gain.setTargetAtTime(0, c.currentTime, 0.15); setTimeout(() => m.disconnect(), 800); } catch (e) { /* ignore */ }
    },
    bgOn() { return !!bg; },
    // 分享影片試聽
    preview(key, sec) {
      const c = ac(); if (!c || !SCORE[key]) return;
      if (this._pv) { try { this._pv.disconnect(); } catch (e) { /* ignore */ } }
      const b = bus(c, 0.9), m = c.createGain(); b.outs.forEach(n => n.connect(m)); m.connect(c.destination); this._pv = m;
      const t0 = c.currentTime + 0.05; play(c, b.in, SCORE[key], t0, sec || 4.6);
      m.gain.setValueAtTime(1, t0 + (sec || 4.6) - 0.6); m.gain.linearRampToValueAtTime(0, t0 + (sec || 4.6));
    },
    // 影片配樂：回傳一條音軌，同時開始演奏（不會從喇叭出聲）
    track(key, sec) {
      const c = ac(); if (!c || !SCORE[key] || !c.createMediaStreamDestination) return null;
      const dest = c.createMediaStreamDestination(), b = bus(c, 0.9), m = c.createGain();
      b.outs.forEach(n => n.connect(m)); m.connect(dest);
      const t0 = c.currentTime + 0.05; play(c, b.in, SCORE[key], t0, sec);
      m.gain.setValueAtTime(1, t0 + sec - 0.6); m.gain.linearRampToValueAtTime(0, t0 + sec);
      return dest.stream.getAudioTracks()[0] || null;
    },
  };
})();
