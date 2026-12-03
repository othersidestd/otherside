// Illustrations for "Why Small-Minded People Always Reject New Ideas". Usage: node props.mjs <workdir>
import { RED, bust, svg, photoBg, shadow, label, renderProps } from '../../tools/editorial/props_lib.mjs';
const out = process.argv[2];

await renderProps({
  // light bulb with a red filament
  'bulb.color.png': [1080, 1150, svg(1080, 1150, `
    <circle cx="540" cy="520" r="330" fill="url(#glow)"/>
    <path d="M540 230 C700 230 780 350 780 470 C780 590 690 640 660 740 L420 740 C390 640 300 590 300 470 C300 350 380 230 540 230Z" fill="#d9d8d2" opacity=".25" stroke="#ecebe6" stroke-width="8"/>
    <path d="M470 700 L470 560 C470 500 610 500 610 560 L610 700 M480 560 c20 -40 40 40 60 0 c20 -40 40 40 60 0" stroke="${RED}" stroke-width="10" fill="none"/>
    <rect x="420" y="750" width="240" height="40" rx="8" fill="#77756f"/><rect x="430" y="800" width="220" height="40" rx="8" fill="#5a5954"/>
    <rect x="445" y="850" width="190" height="40" rx="8" fill="#77756f"/><path d="M490 900 L590 900 L560 950 L520 950Z" fill="#35342f"/>`)],
  // cracked stone column labelled THE OLD WAY
  'column.color.png': [1480, 1280, svg(1480, 1280, `
    ${shadow(740, 1180, 380, 50, .8)}
    <rect x="560" y="300" width="360" height="860" fill="url(#body)"/>
    <rect x="510" y="250" width="460" height="70" fill="#5a5954"/><rect x="510" y="1140" width="460" height="70" fill="#5a5954"/>
    ${[600, 660, 720, 780, 840].map((x) => `<line x1="${x + 20}" y1="320" x2="${x + 20}" y2="1140" stroke="#1a1a18" stroke-width="6"/>`).join('')}
    <path d="M700 300 L760 460 L700 560 L800 720 L740 860 L820 1140" stroke="${RED}" stroke-width="12" fill="none"/>
    ${label(600, 230, 'THE OLD WAY', 70, 0, '#d9d8d2')}`, photoBg(1480, 1280))],
  // ego: head with red cracks (cutout)
  'ego.color.png': [1080, 1200, svg(1080, 1200, `
    ${bust(540, 1160, 2.0)}
    <path transform="translate(0 230)" d="M520 360 L560 450 L510 520 L580 610 L540 700 M560 450 L640 480 M510 520 L440 560" stroke="${RED}" stroke-width="9" fill="none"/>`)],
  // old captain's leaking ship going down
  'ship.color.png': [1480, 1280, svg(1480, 1280, `
    <g transform="rotate(-9 740 700)">
      <path d="M260 640 L1220 640 L1080 900 L400 900Z" fill="url(#body)"/>
      <rect x="560" y="470" width="320" height="170" fill="#3a3934"/><rect x="700" y="260" width="22" height="210" fill="#5a5954"/>
      <path d="M722 270 L900 330 L722 390Z" fill="#9e9d97"/>
      ${[520, 680, 840].map((x) => `<circle cx="${x}" cy="760" r="26" fill="#121212" stroke="#6d6c67" stroke-width="5"/>`).join('')}
      <path d="M980 780 c10 60 -20 90 0 140" stroke="${RED}" stroke-width="10" fill="none"/></g>
    <rect y="860" width="1480" height="420" fill="url(#water)" opacity=".92"/>
    <path d="M0 860 C300 840 600 880 900 850 C1150 830 1300 870 1480 850" stroke="#9aa2a4" stroke-width="6" fill="none"/>`, photoBg(1480, 1280))],
  // one eye, red iris (cutout)
  'eye.color.png': [1080, 1200, svg(1080, 1200, `
    <path d="M140 640 C340 380 740 380 940 640 C740 900 340 900 140 640Z" fill="#ecebe6"/>
    <circle cx="540" cy="640" r="150" fill="${RED}"/><circle cx="540" cy="640" r="70" fill="#0a0a0a"/>
    <circle cx="590" cy="590" r="24" fill="#fff" opacity=".8"/>
    <path d="M140 640 C340 380 740 380 940 640" stroke="#121212" stroke-width="14" fill="none"/>`)],
}, out);
