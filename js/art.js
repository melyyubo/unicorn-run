// 原創手繪線條感獨角獸（SVG）。variant：run / walk / sleep / race / medal / hike / idle
'use strict';

const ART_COLORS = {
  line: '#4A3358', body: '#FFFDF8', pink: '#F7A9CB', pinkLight: '#FBD3E4',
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

function unicornSVG(opts) {
  const o = Object.assign({ variant: 'run', size: 160, trail: true, ground: false, cls: '' }, opts || {});
  const id = 'u' + (++_artId);
  const C = ART_COLORS;
  const v = o.variant;
  const sw = 4;
  const animated = (v === 'run' || v === 'walk' || v === 'race');
  const silhouette = 'M62 72 C70 56 100 54 124 58 C132 50 138 38 146 30 C154 20 172 16 186 26 C196 33 200 46 192 53 C186 58 176 56 170 58 C162 62 158 74 152 84 C152 102 140 112 112 112 L84 112 C64 112 56 98 58 86 C58 80 60 76 62 72 Z';
  const leg = (x, cls, hoof) => `
    <g class="leg ${cls}" style="transform-origin:${x + 6.5}px 100px">
      <path d="M${x} 98 L${x} 140 Q${x} 146 ${x + 6.5} 146 Q${x + 13} 146 ${x + 13} 140 L${x + 13} 98 Z" fill="${C.body}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${x} 136 L${x + 13} 136 L${x + 13} 140 Q${x + 13} 146 ${x + 6.5} 146 Q${x} 146 ${x} 140 Z" fill="${hoof}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
    </g>`;
  const eye = v === 'sleep'
    ? `<path d="M174 37 Q178 41 183 37" fill="none" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="178" cy="36" r="3.4" fill="${C.line}"/><circle cx="179.2" cy="34.8" r="1" fill="#fff"/><path d="M181 31 l3 -3" stroke="${C.line}" stroke-width="2.4" stroke-linecap="round"/>`;
  const pattern = `
    <g clip-path="url(#${id}c)">
      <path d="${starPath(92, 76, 9)}" fill="${C.butter}" stroke="${C.line}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="${starPath(120, 96, 6)}" fill="${C.lav}" stroke="${C.line}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="72" cy="94" r="4.5" fill="${C.pink}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="108" cy="64" r="3.6" fill="${C.pink}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="136" cy="76" r="3.2" fill="${C.butter}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="98" cy="102" r="3" fill="${C.lav}" stroke="${C.line}" stroke-width="2"/>
    </g>`;
  let extra = '';
  if (v === 'race') {
    extra += `<g transform="rotate(-4 104 90)"><rect x="88" y="78" width="34" height="24" rx="4" fill="#fff" stroke="${C.line}" stroke-width="3"/><text x="105" y="95" font-size="13" font-weight="800" text-anchor="middle" fill="${C.violet}" font-family="system-ui">42</text></g>`;
  }
  if (v === 'medal') {
    extra += `<path d="M150 60 L160 86 M168 58 L160 86" stroke="${C.violet}" stroke-width="4" stroke-linecap="round"/><circle cx="160" cy="92" r="9" fill="${C.butter}" stroke="${C.line}" stroke-width="3"/><path d="${starPath(160, 92, 4.5)}" fill="${C.butterDeep}"/>`;
  }
  if (v === 'hike') {
    extra += `<path d="M156 22 Q168 6 182 18 L186 24 Q170 20 156 26 Z" fill="${C.lav}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/><circle cx="168" cy="11" r="3.4" fill="${C.pink}" stroke="${C.line}" stroke-width="2"/>`;
  }
  let zzz = '';
  if (v === 'sleep') {
    zzz = `<g class="zzz" fill="${C.violet}" font-family="system-ui" font-weight="800"><text x="196" y="20" font-size="14">z</text><text x="206" y="8" font-size="11">z</text></g>`;
  }
  const trail = (o.trail && animated) ? `
    <g class="trail">
      <path class="tw t1" d="${starPath(22, 60, 7)}" fill="${C.butter}" stroke="${C.line}" stroke-width="2"/>
      <path class="tw t2" d="${starPath(10, 90, 5)}" fill="${C.pink}" stroke="${C.line}" stroke-width="2"/>
      <path class="tw t3" d="${starPath(26, 118, 4.5)}" fill="${C.lav}" stroke="${C.line}" stroke-width="2"/>
    </g>` : '';
  const ground = o.ground ? `<path class="ground" d="M0 152 Q55 147 110 152 T220 152" fill="none" stroke="${C.lav}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/>` : '';
  return `
<svg class="unicorn u-${v} ${o.cls}" viewBox="0 -4 220 160" width="${o.size}" height="${Math.round(o.size * 160 / 220)}" role="img" aria-label="獨角獸" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}c"><path d="${silhouette}"/></clipPath>
    <filter id="${id}w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
  </defs>
  ${ground}${trail}
  <g filter="url(#${id}w)">
   <g class="bob">
    <path class="tail" d="M64 80 C48 68 34 74 28 90 C38 86 46 92 40 106 C54 102 60 94 64 88 Z" fill="${C.pink}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M58 84 C48 82 42 88 40 96" fill="none" stroke="${C.lav}" stroke-width="3" stroke-linecap="round"/>
    ${leg(68, 'lb2', C.lav)}${leg(124, 'lf2', C.lav)}
    ${leg(84, 'lb1', C.pink)}${leg(140, 'lf1', C.pink)}
    <path d="M160 26 L163 8 L172 22 Z" fill="${C.body}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M164 22 L166 14 L169 21 Z" fill="${C.pinkLight}"/>
    <path d="M167 24 Q181 6 196 -6 Q190 12 187 29 Z" fill="${C.butter}" stroke="${C.line}" stroke-width="${sw * 0.85}" stroke-linejoin="round"/>
    <path d="M174 18 Q181 19 187 15 M180 10 Q186 11 191 6" fill="none" stroke="${C.butterDeep}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="${silhouette}" fill="${C.body}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${pattern}
    <path class="mane" d="M150 24 C140 26 134 36 132 44 C128 52 130 60 120 66 C134 68 140 60 142 52 C146 60 152 62 158 58 C150 52 150 44 154 38 C158 34 161 29 159 24 Z" fill="${C.pink}" stroke="${C.line}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M141 40 C138 46 138 52 134 58" fill="none" stroke="${C.lav}" stroke-width="3" stroke-linecap="round"/>
    <path d="M158 22 C164 14 174 16 177 23 C171 23 167 27 164 32 Z" fill="${C.lav}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>
    ${eye}
    <ellipse cx="185" cy="46" rx="5" ry="3.2" fill="${C.blush}" opacity=".75"/>
    <circle cx="194" cy="47" r="1.6" fill="${C.line}"/>
    ${extra}
   </g>
  </g>
  ${zzz}
</svg>`;
}

// App 圖示：獨角獸頭特寫（粉紫背景）
function iconSVG(size) {
  const s = size || 512;
  const inner = unicornSVG({ variant: 'idle', trail: false, size: 400 })
    .replace(/<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 512 512">
  <defs><linearGradient id="ibg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBD3E4"/><stop offset=".55" stop-color="#E4D6FB"/><stop offset="1" stop-color="#C9B3F5"/></linearGradient></defs>
  <rect width="512" height="512" fill="url(#ibg)"/>
  <path d="${starPath(92, 96, 26)}" fill="#FFE68A" stroke="#4A3358" stroke-width="6" stroke-linejoin="round"/>
  <path d="${starPath(420, 420, 20)}" fill="#FFFDF8" stroke="#4A3358" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="440" cy="110" r="10" fill="#F7A9CB" stroke="#4A3358" stroke-width="4"/>
  <circle cx="80" cy="410" r="9" fill="#FFFDF8" stroke="#4A3358" stroke-width="4"/>
  <g transform="translate(-520 110) scale(4.6)">${inner}</g>
</svg>`;
}

if (typeof module !== 'undefined') module.exports = { unicornSVG, iconSVG, starPath };
