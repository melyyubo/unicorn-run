// 主題色：一頁 3 色（背景 60％・主色 30％・點綴 10％），白色當留白
// 放在 <head> 最早載入，打開 App 就是對的顏色，不會閃一下舊顏色
const Theme = (() => {
  const LIST = {
    matcha: { name: '抹茶', bg: '#F3F7EA', ink: '#3F5B2C', acc: '#E99BB2' },
    inkpink: { name: '墨黑粉', bg: '#F6F6F4', ink: '#1A1A1A', acc: '#F7A8C8' },
    butter: { name: '鵝黃深藍', bg: '#FFF7D6', ink: '#22307A', acc: '#F4A6C8' },
    lake: { name: '湖水', bg: '#E9F6F9', ink: '#0B5F70', acc: '#FFB59E' },
    soda: { name: '汽水', bg: '#F2F4FF', ink: '#3B44A8', acc: '#FF88DC' },
  };
  const DEF = 'matcha';
  const mix = (a, b, p) => `color-mix(in srgb, ${a} ${p}%, ${b})`;
  const saved = () => { try { const d = JSON.parse(localStorage.getItem('ur:data:v1') || '{}'); return d.prefs && d.prefs.theme; } catch (e) { return null; } };
  function css(t) {
    const { bg, ink, acc } = t, tint = mix(acc, '#FFFFFF', 30), tint2 = mix(ink, '#FFFFFF', 9), muted = mix(ink, '#FFFFFF', 58);
    return `
  :root { --bg:${bg}; --card:#FFFFFF; --ink:${ink}; --text:${ink}; --line:${ink}; --muted:${muted};
    --lav:${tint2}; --lav2:${acc}; --violet:${ink}; --violet-d:${ink}; --pink:${tint}; --pink2:${acc}; --butter:${tint}; --butter2:${acc}; --ok:${ink};
    --hair:${mix(ink, 'transparent', 12)}; --soft-bg:${bg}; --t-bg:${bg}; --t-ink:${ink}; --t-acc:${acc}; --t-tint:${tint}; --t-tint2:${tint2}; }
  html, body { background:${bg} !important; background-image:none !important; color:${ink} !important; }
  .top { background:${bg} !important; } .top::before { opacity:0 !important; }
  .loading.splash, .loading { background:${bg} !important; background-image:none !important; }
  .stat { background:#FFFFFF !important; } .stat b { color:${ink} !important; } .stat span { color:${muted} !important; }
  .card.pinkish, .card.butterish, .card.mintish, .card.lavish { background:${tint2} !important; background-image:none !important; }
  .card.pinkish .card, .saved-summary > div, .metric { background:#FFFFFF !important; }
  .todo, .crown-chip, .btn.butter, .big-choice .e, .back-today { background:${tint} !important; color:${ink} !important; }
  .chip, .chip.pink, .chip.butter { background:${tint} !important; color:${ink} !important; }
  .banner, .banner.lav, .banner.pink { background:${tint2} !important; }
  .share-hero { background:${tint} !important; } .share-hero .sh-txt small { color:${muted} !important; } .sh-go { background:${ink} !important; }
  .share-hero .sh-art svg path, .me-head svg path { fill:${acc} !important; } .me-head svg text { fill:${ink} !important; }
  .wday { background:#FFFFFF !important; } .wday.today:not(.sel) { background:${tint} !important; } .wday .dot.done { background:${acc} !important; }
  .cal-d { background:#FFFFFF !important; } .cal-d.inplan { background:${tint2} !important; } .cal-d.did { background:${tint} !important; }
  .cal-d.today { box-shadow: inset 0 0 0 2px ${ink} !important; }
  .cal-legend .lg.did { background:${tint} !important; } .cal-legend .lg.inplan { background:${tint2} !important; }
  .cal-sum > div { background:${bg} !important; }
  .bar i.goal { background:${tint2} !important; } .bar i.ok, .bar i.low, .bar i.over { background:${ink} !important; }
  .tabbar { background:#FFFFFF !important; } .tabbar button { color:${muted} !important; } .tabbar button.on { background:${tint2} !important; color:${ink} !important; box-shadow:none !important; }
  .tabbar .today-tab.on .ti { background:${acc} !important; }
  .tabbar .today-tab:not(.on) .ti { box-shadow: 0 0 0 5px #FFFFFF, 0 0 0 7px ${acc} !important; }
  .tabbar button:not(.today-tab).on .ti { background:${tint2} !important; }
  .walk-goal i { background:${ink} !important; }
  .seg-tabs button.on, .pg-tabs button.on { background:${ink} !important; color:#FFFFFF !important; }
  .ob-choice button, .qr-sports button { background:#FFFFFF !important; }
  svg.ic [stroke="#4A2A1F"], svg.ic g { stroke:${ink} !important; }
  svg.ic [fill="#F6D86B"], svg.ic [fill="#F4A6C8"] { fill:${acc} !important; }
  svg.ic [fill="#B9A3E8"], svg.ic [fill="#BFE6E8"], svg.ic [fill="#3FA37A"], svg.ic [fill="#E8502E"] { fill:${mix(ink, '#FFFFFF', 35)} !important; }
  .muted { color:${muted} !important; }`;
  }
  function apply(k) {
    const t = LIST[k] || LIST[DEF];
    let st = document.getElementById('themeCss');
    if (!st) { st = document.createElement('style'); st.id = 'themeCss'; }
    st.textContent = css(t);
    // 放在所有樣式表最後面，才蓋得過原本的顏色
    const put = () => { if (st.parentNode !== document.head || document.head.lastElementChild !== st) document.head.appendChild(st); };
    put(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put);
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.bg;
  }
  const cur = () => (LIST[saved()] ? saved() : DEF);
  apply(cur());
  return { LIST, DEF, cur, apply, set(k) { if (!LIST[k]) return; Store.setPref('theme', k); apply(k); } };
})();
