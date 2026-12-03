// Illustrations for "Duck Syndrome". Usage: node props.mjs <workdir>
import { RED, bust, svg, photoBg, shadow, label, renderProps } from '../../tools/editorial/props_lib.mjs';
const out = process.argv[2];

// side-view duck body (head right), origin at waterline centre
const duck = (x, y, s = 1, fill = '#d9d8d2') => `<g transform="translate(${x},${y}) scale(${s})">
  <path d="M-220 0 C-240 -90 -150 -150 -40 -140 C40 -135 90 -120 120 -150 C130 -230 190 -260 240 -230 C285 -200 280 -150 250 -130 L320 -120 L250 -95 C220 -60 170 -10 120 0Z" fill="${fill}"/>
  <circle cx="225" cy="-200" r="11" fill="#121212"/>
  <path d="M-150 -70 C-80 -110 20 -100 60 -60" stroke="#9e9d97" stroke-width="10" fill="none"/></g>`;
const feet = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" stroke="${RED}" stroke-width="16" fill="none" stroke-linecap="round">
  <path d="M-40 0 L-90 150 M-90 150 l-60 30 M-90 150 l-20 60 M-90 150 l30 50"/>
  <path d="M60 0 L110 130 M110 130 l60 10 M110 130 l20 60 M110 130 l-30 50"/>
  <path d="M-150 90 c-30 0 -30 30 -60 30 M180 70 c30 0 30 30 60 30 M-120 220 c-20 10 -40 0 -60 10" stroke="#8a8f91" stroke-width="7"/></g>`;

await renderProps({
  // phone with a perfect post: hearts everywhere
  'phone.color.png': [1080, 1150, svg(1080, 1150, `
    ${shadow(540, 1080, 330, 50, .5)}
    <rect x="290" y="250" width="500" height="900" rx="60" fill="#151515" stroke="#4a4a47" stroke-width="6"/>
    <rect x="320" y="330" width="440" height="520" rx="10" fill="url(#spot)"/>
    ${bust(540, 850, .9)}
    <rect x="320" y="870" width="440" height="20" rx="10" fill="#3a3a38"/><rect x="320" y="905" width="300" height="20" rx="10" fill="#3a3a38"/>
    <path d="M360 980 c0 -30 40 -30 40 0 c0 -30 40 -30 40 0 c0 30 -40 50 -40 60 c0 -10 -40 -30 -40 -60z" fill="${RED}"/>
    ${label(470, 1020, '12.4K', 44, 0, '#d9d8d2')}`)],
  // duck name card for the serif scene
  'duck.png': [1080, 1200, svg(1080, 1200, `
    ${shadow(540, 990, 380, 40, .45)}
    ${duck(500, 960, 1.4)}
    <path d="M60 990 C260 960 820 960 1020 990" stroke="#5d6466" stroke-width="6" fill="none"/>`)],
  // calm surface only
  'lake.png': [1480, 1280, svg(1480, 1280, `
    <rect y="760" width="1480" height="520" fill="url(#water)"/>
    ${duck(740, 780, 1.6)}
    <path d="M200 820 C400 800 600 840 800 810 M900 840 C1100 820 1250 850 1400 830" stroke="#8a9294" stroke-width="5" fill="none" opacity=".6"/>`, photoBg(1480, 1280))],
  // cross-section: calm above, frantic red feet below (cutout)
  'underwater.color.png': [1080, 1200, svg(1080, 1200, `
    <rect y="520" width="1080" height="680" fill="url(#water)" opacity=".85"/>
    ${duck(520, 540, 1.25)}
    ${feet(560, 540, 1.6)}
    <path d="M0 520 C200 505 400 535 540 518 C700 500 900 530 1080 515" stroke="#c9d0d2" stroke-width="6" fill="none"/>`)],
  // behind the scenes vs highlight reel
  'reel.color.png': [1480, 1280, svg(1480, 1280, `
    <rect x="120" y="260" width="560" height="760" fill="#1d1d1c" stroke="#3a3a38" stroke-width="6" transform="rotate(-4 400 640)"/>
    ${[[230, 420], [420, 520], [300, 700], [520, 820], [250, 900]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="60" fill="#4a4945"/><path d="M${x - 40} ${y - 20} l70 30 M${x - 30} ${y + 25} l60 -40" stroke="#2a2a28" stroke-width="8"/>`).join('')}
    ${label(170, 1100, 'BEHIND', 72, -4, '#9e9d97')}
    <rect x="800" y="220" width="560" height="800" rx="40" fill="#efeee9" transform="rotate(4 1080 620)"/>
    <rect x="840" y="280" width="480" height="560" rx="8" fill="url(#spot)" transform="rotate(4 1080 620)"/>
    ${bust(1080, 830, 1.05)}
    <path d="M900 930 c0 -30 40 -30 40 0 c0 -30 40 -30 40 0 c0 30 -40 50 -40 60 c0 -10 -40 -30 -40 -60z" fill="${RED}" transform="rotate(4 1080 620)"/>
    ${label(840, 1110, 'HIGHLIGHT', 72, 4, RED)}`, photoBg(1480, 1280))],
  // ruler measuring against nothing (cutout)
  'ruler.color.png': [1080, 1200, svg(1080, 1200, `
    <g transform="translate(540 640) rotate(-12)">
      <rect x="-460" y="-70" width="920" height="140" fill="#d9d8d2" stroke="#8a8984" stroke-width="4"/>
      ${Array.from({ length: 31 }, (_, k) => `<line x1="${-440 + k * 29}" y1="-70" x2="${-440 + k * 29}" y2="${k % 5 ? -30 : 0}" stroke="#121212" stroke-width="4"/>`).join('')}
      <path d="M-380 -170 L380 170 M380 -170 L-380 170" stroke="${RED}" stroke-width="22" stroke-linecap="round" opacity=".9"/></g>`)],
}, out);
