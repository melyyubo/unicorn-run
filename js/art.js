// 原創手繪綿羊「小咩」（SVG）。variant：run / walk / sleep / race / medal / hike / idle
'use strict';

const ART_COLORS = {
  line: '#4A2A1F', body: '#FFFDF8', pink: '#F7A9CB', pinkLight: '#FBD3E4',
  lav: '#C9B3F5', violet: '#8B6BD6', butter: '#FFE68A', butterDeep: '#F5CF4F', blush: '#F6A3C4',
};

let _artId = 0;

function starPath(cx, cy, r, inner) {
  const ir = inner || r * 0.45;
  let d = '';
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : ir;
    d += (i === 0 ? 'M' : 'L') + (cx + rr * Math.cos(rad)).toFixed(1) + ' ' + (cy + rr * Math.sin(rad)).toFixed(1) + ' ';
  }
  return d + 'Z';
}

function unicornSVG(opts) { // 名稱沿用，畫的是主角「小咩」綿羊。variant：run / walk / sleep / race / medal / hike / idle
  const o = Object.assign({ variant: 'run', size: 160, trail: true, ground: false, cls: '' }, opts || {});
  const id = 'u' + (++_artId);
  const C = ART_COLORS, v = o.variant, I = C.line, sw = 4;
  const animated = (v === 'run' || v === 'walk' || v === 'race');
  const puffs = [];
  for (let i = 0; i < 14; i++) { const a = (Math.PI * 2 * i) / 14; puffs.push([110 + Math.cos(a) * 58, 78 + Math.sin(a) * 32, 21]); }
  puffs.push([110, 78, 44]);
  const wool = (fill, stroke) => puffs.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" ${stroke ? `stroke="${I}" stroke-width="${sw * 2}"` : ''}/>`).join('');
  const leg = (x, cls) => `<g class="leg ${cls}" style="transform-origin:${x + 6}px 104px"><path d="M${x} 100 L${x} 136 Q${x} 142 ${x + 6} 142 Q${x + 12} 142 ${x + 12} 136 L${x + 12} 100 Z" fill="${I}"/></g>`;
  const eye = v === 'sleep'
    ? `<path d="M179 60 Q183 64 188 60" fill="none" stroke="#FFF7EC" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="183" cy="59" r="4.6" fill="#FFF7EC"/><circle cx="184.4" cy="59" r="2.3" fill="${I}"/>`;
  const curls = [[86, 66], [112, 60], [138, 70], [96, 92], [124, 92], [70, 84]].map(([x, y]) => `<path d="M${x - 6} ${y} q6 -8 12 0" fill="none" stroke="${C.lav}" stroke-width="3" stroke-linecap="round"/>`).join('');
  let extra = '';
  if (v === 'race') extra += `<g transform="rotate(-4 108 84)"><rect x="90" y="70" width="36" height="26" rx="4" fill="#fff" stroke="${I}" stroke-width="3"/><text x="108" y="89" font-size="14" font-weight="800" text-anchor="middle" fill="#E8502E" font-family="system-ui">42</text></g>`;
  if (v === 'medal') extra += `<path d="M160 70 L170 96 M178 70 L170 96" stroke="#E8502E" stroke-width="4" stroke-linecap="round"/><circle cx="170" cy="100" r="10" fill="${C.butter}" stroke="${I}" stroke-width="3"/><path d="${starPath(170, 100, 5)}" fill="${C.butterDeep}"/>`;
  if (v === 'hike') extra += `<path d="M160 36 Q174 18 190 32 L194 38 Q176 34 160 40 Z" fill="#3FA37A" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle cx="175" cy="24" r="3.6" fill="${C.pink}" stroke="${I}" stroke-width="2"/>`;
  const zzz = v === 'sleep' ? `<g class="zzz" fill="${C.violet}" font-family="system-ui" font-weight="800"><text x="198" y="30" font-size="14">z</text><text x="208" y="18" font-size="11">z</text></g>` : '';
  const hp = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 C-9 0 -8 -7 -3 -7 C-1 -7 0 -5 0 -4 C0 -5 1 -7 3 -7 C8 -7 9 0 0 6 Z" fill="${f}" stroke="${I}" stroke-width="${2 / s}" stroke-linejoin="round"/>`;
  const trail = (o.trail && animated) ? `<g class="trail"><g class="tw t1">${hp(26, 60, 1.4, C.pink)}</g><g class="tw t2">${hp(12, 88, 1.1, '#E8502E')}</g><g class="tw t3">${hp(28, 116, 1, C.butter)}</g></g>` : '';
  const ground = o.ground ? `<path class="ground" d="M0 150 Q55 145 110 150 T220 150" fill="none" stroke="${C.lav}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/>` : '';
  return `
<svg class="unicorn sheep u-${v} ${o.cls}" viewBox="0 -4 220 160" width="${o.size}" height="${Math.round(o.size * 160 / 220)}" role="img" aria-label="小咩" xmlns="http://www.w3.org/2000/svg">
  <defs><filter id="${id}w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>
  ${ground}${trail}
  <g filter="url(#${id}w)"><g class="bob">
    ${leg(72, 'lb2')}${leg(134, 'lf2')}${leg(90, 'lb1')}${leg(152, 'lf1')}
    <circle cx="50" cy="70" r="13" fill="${C.body}" stroke="${I}" stroke-width="${sw}"/>
    ${wool('none', true)}${wool(C.body, false)}${curls}
    <ellipse cx="163" cy="48" rx="15" ry="7" transform="rotate(-25 163 48)" fill="${I}"/>
    <ellipse cx="163" cy="48" rx="8" ry="3" transform="rotate(-25 163 48)" fill="${C.pink}"/>
    <ellipse cx="180" cy="66" rx="21" ry="26" transform="rotate(18 180 66)" fill="${I}"/>
    <circle cx="170" cy="40" r="11" fill="${C.body}" stroke="${I}" stroke-width="3.4"/><circle cx="183" cy="38" r="9" fill="${C.body}" stroke="${I}" stroke-width="3.4"/>
    ${eye}
    <ellipse cx="190" cy="74" rx="5" ry="3.4" fill="${C.pink}"/>
    ${extra}
  </g></g>
  ${zzz}
</svg>`;
}

// App 圖示：小咩頭特寫（粉紫背景）
function iconSVG(size) {
  const s = size || 512;
  const inner = unicornSVG({ variant: 'idle', trail: false, size: 400 })
    .replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 512 512">
  <defs><linearGradient id="ibg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBD3E4"/><stop offset=".55" stop-color="#E4D6FB"/><stop offset="1" stop-color="#C9B3F5"/></linearGradient></defs>
  <rect width="512" height="512" fill="#F6D86B"/>
  <path d="${starPath(92, 96, 26)}" fill="#FFE68A" stroke="#4A3358" stroke-width="6" stroke-linejoin="round"/>
  <path d="${starPath(420, 420, 20)}" fill="#FFFDF8" stroke="#4A3358" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="440" cy="110" r="10" fill="#F7A9CB" stroke="#4A3358" stroke-width="4"/>
  <circle cx="80" cy="410" r="9" fill="#FFFDF8" stroke="#4A3358" stroke-width="4"/>
  <g transform="translate(-470 -30) scale(4.3)">${inner}</g>
</svg>`;
}



// ===== 手繪小圖示（取代 emoji）：深咖啡線條＋平塗色塊 =====
const L = '#4A2A1F', Y = '#F6D86B', P = '#F4A6C8', V = '#B9A3E8', M = '#BFE6E8', G = '#3FA37A', R = '#E8502E', W = '#FFFDF8';
const ST = (cx, cy, r, f) => `<path d="${starPath(cx, cy, r)}" fill="${f || Y}"/>`;
const ICONS = {
  uni: `<circle cx="14" cy="14" r="8" fill="${W}"/><circle cx="26" cy="10" r="8" fill="${W}"/><circle cx="36" cy="16" r="7" fill="${W}"/><ellipse cx="8" cy="24" rx="7" ry="4" fill="${L}" transform="rotate(-25 8 24)"/><ellipse cx="40" cy="24" rx="7" ry="4" fill="${L}" transform="rotate(25 40 24)"/><ellipse cx="24" cy="30" rx="13" ry="15" fill="${L}"/><circle cx="19" cy="28" r="2.6" fill="${W}" stroke="none"/><circle cx="29" cy="28" r="2.6" fill="${W}" stroke="none"/><ellipse cx="24" cy="37" rx="4" ry="2.4" fill="${P}" stroke="none"/>`,
  cal: `<rect x="6" y="10" width="36" height="32" rx="6" fill="${M}"/><path d="M6 19 H42 M15 5 V14 M33 5 V14" fill="none"/>${ST(24, 31, 7)}`,
  onsen: `<path d="M4 28 H44 Q44 44 24 44 Q4 44 4 28 Z" fill="${P}"/><path d="M14 22 Q10 16 14 11 Q18 6 14 2 M24 22 Q20 16 24 11 Q28 6 24 2 M34 22 Q30 16 34 11 Q38 6 34 2" fill="none"/>`,
  castle: `<path d="M8 44 V20 H4 V12 H10 V16 H14 V12 H20 V20 H28 V12 H34 V16 H38 V12 H44 V20 H40 V44 Z" fill="${V}"/><path d="M20 44 V34 Q24 28 28 34 V44" fill="${Y}"/><path d="M24 20 V4 L34 8 L24 11" fill="${P}"/>`,
  mtn: `<path d="M2 42 L18 14 L26 26 L32 18 L46 42 Z" fill="${G}"/><path d="M13 23 L18 14 L23 22 L20 20 L17 24 Z" fill="${W}"/>${ST(38, 9, 5)}`,
  star: ST(24, 25, 20), star0: ST(24, 25, 20, W),
  spark: `<path d="M24 3 Q26 20 44 24 Q26 28 24 45 Q22 28 4 24 Q22 20 24 3 Z" fill="${Y}"/>`,
  pencil: `<path d="M8 40 L10 30 L34 6 L42 14 L18 38 Z" fill="${Y}"/><path d="M28 12 L36 20" fill="none"/><path d="M8 40 L10 30 L18 38 Z" fill="${P}"/>`,
  note: `<rect x="9" y="5" width="30" height="38" rx="5" fill="${W}"/><path d="M16 16 H32 M16 24 H32 M16 32 H26" fill="none"/>`,
  check: `<circle cx="24" cy="24" r="19" fill="${G}"/><path d="M14 24 L21 31 L34 17" fill="none" stroke="${W}" stroke-width="5"/>`,
  wrench: `<circle cx="24" cy="24" r="19" fill="${Y}"/><path d="M14 30 H34 M14 18 H34" fill="none"/><circle cx="20" cy="18" r="4" fill="${W}"/><circle cx="29" cy="30" r="4" fill="${W}"/>`,
  zzz: `<path d="M30 6 Q14 10 14 26 Q14 42 32 42 Q42 40 44 32 Q26 36 24 22 Q22 12 30 6 Z" fill="${V}"/><path d="M34 12 H42 L34 20 H42" fill="none" stroke-width="2.6"/>`,
  moon: `<path d="M30 4 Q10 8 10 26 Q10 44 30 44 Q40 42 44 34 Q24 36 22 22 Q20 10 30 4 Z" fill="${Y}"/>`,
  medal: `<path d="M14 2 L22 20 M34 2 L26 20" fill="none" stroke="${R}" stroke-width="5"/><circle cx="24" cy="30" r="14" fill="${Y}"/>${ST(24, 30, 7, W)}`,
  bell: `<path d="M10 36 Q12 32 12 22 Q12 10 24 10 Q36 10 36 22 Q36 32 38 36 Z" fill="${Y}"/><circle cx="24" cy="41" r="4" fill="${P}"/><path d="M24 4 V10" fill="none"/>`,
  save: `<path d="M6 8 Q6 6 8 6 H36 L42 12 V40 Q42 42 40 42 H8 Q6 42 6 40 Z" fill="${M}"/><rect x="14" y="6" width="18" height="11" fill="${W}"/><rect x="13" y="26" width="22" height="16" fill="${W}"/>`,
  trash: `<path d="M10 14 H38 L35 43 H13 Z" fill="${P}"/><path d="M6 13 H42 M18 13 V7 H30 V13 M20 21 V36 M28 21 V36" fill="none"/>`,
  share: `<path d="M10 20 V42 H38 V20" fill="${M}"/><path d="M24 30 V4 M15 12 L24 3 L33 12" fill="none"/>`,
  clip: `<rect x="9" y="8" width="30" height="36" rx="5" fill="${W}"/><rect x="17" y="4" width="14" height="8" rx="3" fill="${V}"/><path d="M16 22 H32 M16 30 H28" fill="none"/>`,
  chart: `<rect x="6" y="26" width="9" height="16" fill="${P}"/><rect x="20" y="14" width="9" height="28" fill="${V}"/><rect x="34" y="6" width="9" height="36" fill="${Y}"/><path d="M3 43 H46" fill="none"/>`,
  target: `<circle cx="24" cy="24" r="20" fill="${R}"/><circle cx="24" cy="24" r="13" fill="${W}"/><circle cx="24" cy="24" r="6" fill="${R}"/>`,
  film: `<rect x="4" y="9" width="40" height="30" rx="7" fill="${V}"/><path d="M19 17 L32 24 L19 31 Z" fill="${W}"/>`,
  fire: `<path d="M24 4 V16 M24 32 V44 M4 24 H16 M32 24 H44 M10 10 L18 18 M30 30 L38 38 M38 10 L30 18 M18 30 L10 38" fill="none" stroke="${R}" stroke-width="4"/>${ST(24, 24, 7)}`,
  honey: `<path d="M12 16 H36 Q42 26 38 40 Q36 44 30 44 H18 Q12 44 10 40 Q6 26 12 16 Z" fill="${Y}"/><rect x="14" y="8" width="20" height="8" rx="2" fill="${P}"/>`,
  candy: `<circle cx="24" cy="24" r="11" fill="${P}"/><path d="M13 24 L3 16 V32 Z M35 24 L45 16 V32 Z" fill="${V}"/><path d="M18 18 Q24 24 30 30" fill="none" stroke="${W}" stroke-width="3"/>`,
  drop: `<path d="M24 4 Q38 22 38 30 Q38 44 24 44 Q10 44 10 30 Q10 22 24 4 Z" fill="${M}"/><path d="M17 30 Q17 36 22 38" fill="none" stroke="${W}" stroke-width="3"/>`,
  bulb: `<path d="M14 24 Q10 6 24 5 Q38 6 34 24 Q30 30 30 34 H18 Q18 30 14 24 Z" fill="${Y}"/><path d="M18 39 H30 M20 44 H28" fill="none"/>`,
  heart: `<path d="M24 42 Q4 28 6 16 Q8 6 17 6 Q22 6 24 12 Q26 6 31 6 Q40 6 42 16 Q44 28 24 42 Z" fill="${P}"/>`,
  dice: `<rect x="6" y="6" width="36" height="36" rx="8" fill="${W}"/><circle cx="16" cy="16" r="3" fill="${L}"/><circle cx="24" cy="24" r="3" fill="${L}"/><circle cx="32" cy="32" r="3" fill="${L}"/>`,
  stop: `<circle cx="24" cy="24" r="19" fill="${R}"/><path d="M14 24 H34" fill="none" stroke="${W}" stroke-width="5"/>`,
  warn: `<path d="M24 4 L45 42 H3 Z" fill="${Y}"/><path d="M24 17 V29" fill="none"/><circle cx="24" cy="35" r="2" fill="${L}"/>`,
  gear: `<path d="M24 3 L28 10 L36 8 L36 16 L44 20 L38 26 L42 34 L34 35 L32 43 L24 39 L16 43 L14 35 L6 34 L10 26 L4 20 L12 16 L12 8 L20 10 Z" fill="${V}"/><circle cx="24" cy="24" r="7" fill="${W}"/>`,
  cloud: `<path d="M12 38 Q2 38 3 29 Q4 21 13 22 Q14 10 26 10 Q37 10 38 22 Q46 22 45 30 Q44 38 36 38 Z" fill="${M}"/>`,
  sleep: `<circle cx="24" cy="24" r="19" fill="${Y}"/><path d="M14 22 Q17 25 20 22 M28 22 Q31 25 34 22 M20 32 Q24 34 28 32" fill="none"/>`,
  smile: `<circle cx="24" cy="24" r="19" fill="${Y}"/><circle cx="17" cy="21" r="2.4" fill="${L}"/><circle cx="31" cy="21" r="2.4" fill="${L}"/><path d="M16 29 Q24 36 32 29" fill="none"/>`,
  yawn: `<circle cx="24" cy="24" r="19" fill="${V}"/><path d="M14 20 H20 M28 20 H34" fill="none"/><ellipse cx="24" cy="32" rx="5" ry="4" fill="${L}"/>`,
  watch: `<rect x="16" y="2" width="16" height="44" rx="5" fill="${V}"/><circle cx="24" cy="24" r="12" fill="${W}"/><path d="M24 17 V24 L29 27" fill="none"/>`,
  rainbow: `<path d="M4 38 Q4 12 24 12 Q44 12 44 38" fill="none" stroke="${R}" stroke-width="5"/><path d="M11 38 Q11 19 24 19 Q37 19 37 38" fill="none" stroke="${Y}" stroke-width="5"/><path d="M18 38 Q18 26 24 26 Q30 26 30 38" fill="none" stroke="${M}" stroke-width="5"/><path d="M2 40 H46" fill="none"/>`,
  bolt: `<path d="M28 3 L10 27 H22 L18 45 L38 19 H26 Z" fill="${Y}"/>`,
  flame: `<path d="M24 45 Q8 43 9 29 Q10 18 20 10 Q20 20 26 22 Q26 10 32 4 Q40 18 39 30 Q38 43 24 45 Z" fill="${R}"/><path d="M24 44 Q17 42 18 35 Q19 29 24 26 Q30 31 30 36 Q30 42 24 44 Z" fill="${Y}"/>`,
  leaf: `<path d="M8 40 Q6 12 40 6 Q44 36 14 40 Z" fill="${G}"/><path d="M8 40 Q20 26 32 16" fill="none"/>`,
  bandage: `<rect x="3" y="16" width="42" height="16" rx="8" fill="${P}" transform="rotate(-30 24 24)"/><rect x="16" y="17" width="16" height="14" fill="${W}" transform="rotate(-30 24 24)"/>`,
  bow: `<path d="M24 24 L6 12 V36 Z M24 24 L42 12 V36 Z" fill="${P}"/><circle cx="24" cy="24" r="5" fill="${R}"/>`,
  camera: `<rect x="5" y="14" width="38" height="26" rx="6" fill="${V}"/><rect x="15" y="8" width="14" height="8" rx="3" fill="${V}"/><circle cx="24" cy="27" r="8" fill="${W}"/><circle cx="24" cy="27" r="3.5" fill="${L}"/><circle cx="37" cy="20" r="2" fill="${Y}" stroke="none"/>`,
  speech: `<path d="M8 10 H40 Q44 10 44 14 V30 Q44 34 40 34 H22 L13 42 L15 34 H8 Q4 34 4 30 V14 Q4 10 8 10 Z" fill="${W}"/><circle cx="16" cy="22" r="2.5" fill="${L}" stroke="none"/><circle cx="24" cy="22" r="2.5" fill="${L}" stroke="none"/><circle cx="32" cy="22" r="2.5" fill="${L}" stroke="none"/>`,
  shoe: `<path d="M5 30 Q6 18 12 16 L20 22 Q26 26 34 26 Q43 27 44 34 V37 H5 Z" fill="${P}"/><path d="M5 37 H44" /><path d="M16 22 L19 19 M21 25 L24 22" /><rect x="5" y="37" width="39" height="5" rx="2.5" fill="${W}"/>`,
  swim: `<circle cx="17" cy="15" r="7" fill="${Y}"/><path d="M11 13 H23" stroke-width="3"/><path d="M4 30 Q10 25 16 30 T28 30 T40 30 T46 29" fill="none"/><path d="M4 39 Q10 34 16 39 T28 39 T40 39 T46 38" fill="none" stroke="${V}"/><path d="M24 20 L34 26" />`,
  climb: `<path d="M8 44 L16 6 H40 L44 44 Z" fill="${V}"/><circle cx="22" cy="16" r="4" fill="${Y}"/><circle cx="33" cy="24" r="4.5" fill="${P}"/><circle cx="20" cy="33" r="4" fill="${M}"/><circle cx="34" cy="38" r="3.5" fill="${R}"/>`,
  bike: `<circle cx="12" cy="32" r="9" fill="${W}"/><circle cx="36" cy="32" r="9" fill="${W}"/><path d="M12 32 L20 18 H32 L36 32 M20 18 L26 32 H12 M30 13 H35 M18 15 H23" fill="none"/><circle cx="26" cy="32" r="2.5" fill="${L}"/>`,
  gym: `<rect x="4" y="16" width="7" height="16" rx="2" fill="${P}"/><rect x="11" y="12" width="6" height="24" rx="2" fill="${R}"/><rect x="37" y="16" width="7" height="16" rx="2" fill="${P}"/><rect x="31" y="12" width="6" height="24" rx="2" fill="${R}"/><rect x="17" y="21" width="14" height="6" rx="2" fill="${W}"/>`,
  trail: `<path d="M24 4 L38 22 H31 L42 36 H6 L17 22 H10 Z" fill="${G}"/><rect x="21" y="36" width="6" height="8" rx="1.5" fill="${Y}"/>`,
  walk: `<path d="M10 30 Q6 18 12 13 Q19 10 20 20 Q20 28 16 31 Q12 33 10 30 Z" fill="${P}"/><circle cx="9" cy="8" r="2.6" fill="${P}"/><circle cx="15" cy="6" r="2.6" fill="${P}"/><circle cx="21" cy="8" r="2.4" fill="${P}"/><path d="M28 42 Q24 30 30 25 Q37 22 38 32 Q38 40 34 43 Q30 45 28 42 Z" fill="${M}"/><circle cx="27" cy="20" r="2.6" fill="${M}"/><circle cx="33" cy="18" r="2.6" fill="${M}"/><circle cx="39" cy="20" r="2.4" fill="${M}"/>`,
  yoga: `<circle cx="24" cy="10" r="6" fill="${Y}"/><path d="M24 17 V30 M12 22 Q18 26 24 24 Q30 26 36 22" fill="none"/><path d="M6 40 Q14 30 24 34 Q34 30 42 40 Z" fill="${V}"/>`,
  ball: `<path d="M20 30 L8 8 Q14 4 20 6 Q24 3 28 6 Q34 4 40 8 L28 30 Z" fill="${W}"/><path d="M20 6 L22 30 M28 6 L26 30" fill="none"/><rect x="18" y="29" width="12" height="8" rx="3" fill="${R}"/><circle cx="24" cy="41" r="4" fill="${R}"/>`,
  paddle: `<path d="M10 6 L30 30" fill="none" stroke-width="4"/><ellipse cx="34" cy="34" rx="6" ry="10" fill="${Y}" transform="rotate(-42 34 34)"/><path d="M4 42 Q10 37 16 42 T28 42 T40 42 T46 41" fill="none" stroke="${V}"/>`,
  dance: `<path d="M18 36 V10 L40 5 V30" fill="none"/><path d="M18 10 L40 5 V12 L18 17 Z" fill="${L}"/><ellipse cx="13" cy="37" rx="6" ry="5" fill="${P}"/><ellipse cx="35" cy="31" rx="6" ry="5" fill="${V}"/>`,
  crown: `<path d="M6 38 V16 L16 26 L24 8 L32 26 L42 16 V38 Z" fill="${Y}"/><circle cx="6" cy="14" r="3" fill="${Y}"/><circle cx="24" cy="7" r="3" fill="${Y}"/><circle cx="42" cy="14" r="3" fill="${Y}"/><circle cx="24" cy="30" r="3.5" fill="${P}"/>`,
  bubble: `<circle cx="18" cy="28" r="12" fill="${M}"/><circle cx="34" cy="14" r="8" fill="${P}"/><circle cx="38" cy="36" r="5" fill="${W}"/>`,
  eye: `<path d="M4 24 Q24 7 44 24 Q24 41 4 24 Z" fill="${W}"/><circle cx="24" cy="24" r="7.5" fill="${V}"/>`,
  music: `<path d="M18 36 V11 L40 6 V30" fill="none"/><path d="M18 11 L40 6 V13 L18 18 Z" fill="${P}"/><ellipse cx="13" cy="37" rx="6" ry="5" fill="${Y}"/><ellipse cx="35" cy="31" rx="6" ry="5" fill="${M}"/>`,
};
const EMOJI_ICON = {
  '🦄': 'uni', '📅': 'cal', '🌸': 'onsen', '🏰': 'castle', '⭐': 'star', '🌟': 'star', '☆': 'star0', '✨': 'spark', '✏': 'pencil',
  '📝': 'note', '✅': 'check', '🔧': 'wrench', '💤': 'zzz', '🌙': 'moon', '⛰': 'mtn', '🏅': 'medal', '🔔': 'bell', '💾': 'save',
  '🗑': 'trash', '📤': 'share', '📋': 'clip', '📊': 'chart', '🎯': 'target', '🎬': 'film', '🎆': 'fire', '🍯': 'honey', '🍬': 'candy',
  '💧': 'drop', '💡': 'bulb', '💜': 'heart', '💗': 'heart', '♥': 'heart', '🎲': 'dice', '👑': 'crown', '👟': 'shoe', '🏊': 'swim', '🧗': 'climb', '🚴': 'bike', '🏋': 'gym', '🌲': 'trail', '🚶': 'walk', '🧘': 'yoga', '🏸': 'ball', '🚣': 'paddle', '💃': 'dance', '📷': 'camera', '📸': 'camera', '💬': 'speech', '⛔': 'stop', '⚠': 'warn', '⚙': 'gear',
  '☁': 'cloud', '😴': 'sleep', '🙂': 'smile', '🥱': 'yawn', '⌚': 'watch', '🫧': 'bubble', '🌈': 'rainbow', '⚡': 'bolt', '🔥': 'flame', '🍃': 'leaf', '🩹': 'bandage', '🎀': 'bow', '🧾': 'note', '👀': 'eye', '🎵': 'music',
};
function ic(name, cls) {
  const b = ICONS[name]; if (!b) return '';
  return `<svg class="ic ${cls || ''}" viewBox="0 0 48 48" aria-hidden="true"><g stroke="${L}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
}
const EMOJI_RE = new RegExp('(' + Object.keys(EMOJI_ICON).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')[\\uFE0E\\uFE0F]?', 'gu');
// 把畫面上的 emoji 全換成手繪圖示
function ICO(html) { return String(html).replace(/⚙︎/g, '⚙').replace(EMOJI_RE, (m, e) => ic(EMOJI_ICON[e])); }

// ===== 場景插圖：城堡 / 泡溫泉 / 爬山 =====
function scene(kind) {
  const dots = (c) => `<pattern id="sd${kind}" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="${c}"/></pattern>`;
  const u = (v, x, y, s) => `<g stroke="none" transform="translate(${x} ${y}) scale(${s})">${unicornSVG({ variant: v, size: 220, trail: false }).replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</g>`;
  let bg, body;
  if (kind === 'castle') {
    bg = '#E9C6E0'; body = `<path d="M0 118 Q80 104 160 116 T340 112 V140 H0 Z" fill="${G}"/>
      <g transform="translate(206 20)"><path d="M10 100 V44 H2 V28 H14 V36 H22 V28 H34 V44 H54 V28 H66 V36 H74 V28 H86 V44 H78 V100 Z" fill="${W}"/><path d="M34 100 V78 Q44 64 54 78 V100" fill="${Y}"/><path d="M44 28 V2 L62 9 L44 15" fill="${P}"/><path d="M14 28 L8 14 L20 14 Z M72 28 L66 14 L78 14 Z" fill="${V}"/>${ST(22, 60, 6)}${ST(66, 60, 6)}</g>
      ${u('run', 24, 40, 0.5)}${ST(150, 26, 8)}${ST(180, 60, 5, W)}${ST(20, 24, 6, W)}`;
  } else if (kind === 'onsen') {
    bg = '#BFE6E8'; body = `<path d="M150 18 Q142 10 150 2 M170 22 Q162 12 170 4 M190 18 Q182 10 190 2" fill="none"/>
      ${u('sleep', 104, 12, 0.55)}
      <path d="M40 78 Q60 66 100 70 Q170 62 250 70 Q300 68 310 80 Q320 124 170 126 Q30 126 40 78 Z" fill="${P}"/>
      <path d="M70 92 Q120 84 170 92 T270 92" fill="none" stroke="${W}" stroke-width="3"/>
      <circle cx="30" cy="104" r="12" fill="#B8B2A8"/><circle cx="318" cy="100" r="14" fill="#B8B2A8"/><circle cx="300" cy="120" r="9" fill="#B8B2A8"/>${ST(40, 24, 7)}${ST(300, 30, 6, W)}`;
  } else {
    bg = '#F6D86B'; body = `<path d="M0 130 L90 38 L140 86 L190 30 L300 130 Z" fill="${G}"/><path d="M76 52 L90 38 L104 52 L96 48 L90 56 L84 48 Z M176 44 L190 30 L204 44 L196 40 L190 48 L184 40 Z" fill="${W}"/>
      <path d="M190 30 V8 L206 13 L190 18" fill="${R}"/>
      <path d="M30 130 Q120 100 150 112 Q200 120 260 96" fill="none" stroke="${W}" stroke-width="3" stroke-dasharray="4 8"/>
      ${u('hike', 196, 58, 0.36)}${ST(300, 24, 7, W)}${ST(30, 30, 6)}`;
  }
  return `<svg class="scene" viewBox="0 0 340 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${dots('rgba(74,42,31,.18)')}</defs>
    <rect width="340" height="140" fill="${bg}"/><rect width="340" height="140" fill="url(#sd${kind})"/>
    <g stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}

if (typeof module !== 'undefined') module.exports = { unicornSVG, iconSVG, starPath, ic, ICO, scene };
