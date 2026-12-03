// Illustrations for "Why You Should NEVER Shrink Yourself to Fit In". Usage: node props.mjs <workdir>
import { RED, bust, svg, photoBg, shadow, label, renderProps } from '../../tools/editorial/props_lib.mjs';
const out = process.argv[2];

const tree = (x, y, s = 1, fill = '#2e2d29') => `<g transform="translate(${x},${y}) scale(${s})">
  <rect x="-22" y="-260" width="44" height="260" fill="${fill}"/>
  <path d="M0 -900 L170 -560 L90 -560 L220 -300 L-220 -300 L-90 -560 L-170 -560Z" fill="${fill}"/></g>`;

await renderProps({
  // figure whose glow has been dimmed: a faint red halo
  'cover.color.png': [1080, 1150, svg(1080, 1150, `
    <circle cx="540" cy="520" r="360" fill="url(#glow)" opacity=".55"/>
    ${bust(540, 1000, 1.9)}
    <path d="M330 300 C360 250 420 230 470 240" stroke="#9e9d97" stroke-width="6" fill="none" opacity=".6"/>`)],
  // a row of people, one crouching down to fit in (red outline)
  'shrink.color.png': [1480, 1280, svg(1480, 1280, `
    ${bust(230, 1300, 1.15)}${bust(530, 1300, 1.15)}${bust(1110, 1300, 1.15)}${bust(1350, 1300, 1.15)}
    ${bust(820, 1340, 0.7, '#3a3934')}
    <g transform="translate(820,1340) scale(0.7)"><ellipse cx="0" cy="-210" rx="94" ry="110" fill="none" stroke="${RED}" stroke-width="10"/></g>
    ${label(700, 900, 'ME', 90, 0, RED)}`, photoBg(1480, 1280))],
  // big crowd from behind, tiny figure facing it (cutout)
  'overlooked.png': [1080, 1200, svg(1080, 1200, `
    ${bust(200, 1260, 1.3)}${bust(540, 1300, 1.5)}${bust(880, 1260, 1.3)}
    ${bust(540, 760, 0.45, '#9e9d97')}`)],
  // one tall tree reaching a red sun, bushes below
  'tree.color.png': [1480, 1280, svg(1480, 1280, `
    <circle cx="1120" cy="250" r="120" fill="${RED}" opacity=".85"/><circle cx="1120" cy="250" r="260" fill="url(#glow)"/>
    <rect y="1150" width="1480" height="130" fill="#141413"/>
    ${tree(740, 1170, 1.15, '#3a3934')}
    ${[200, 380, 1060, 1260].map((x) => `<ellipse cx="${x}" cy="1150" rx="120" ry="70" fill="#22221f"/>`).join('')}`, photoBg(1480, 1280))],
  // balance scale: YOU vs APPROVAL (cutout)
  'scale.color.png': [1080, 1200, svg(1080, 1200, `
    <rect x="526" y="420" width="28" height="560" fill="#77756f"/><rect x="420" y="970" width="240" height="40" fill="#5a5954"/>
    <g transform="rotate(-12 540 440)"><rect x="140" y="430" width="800" height="20" fill="#9e9d97"/>
      <path d="M180 450 L120 640 M180 450 L260 640" stroke="#77756f" stroke-width="5"/><path d="M90 640 L290 640 L250 700 L130 700Z" fill="#d9d8d2"/>
      <path d="M900 450 L840 640 M900 450 L980 640" stroke="#77756f" stroke-width="5"/><path d="M810 640 L1010 640 L970 700 L850 700Z" fill="#d9d8d2"/></g>
    ${label(130, 600, 'APPROVAL', 46, -12, '#9e9d97')}${label(860, 420, 'YOU', 70, -12, RED)}`)],
}, out);
