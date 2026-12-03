// Illustrations for "The Silent Parenting Mistake". Usage: node props.mjs <workdir>
import { RED, bust, svg, photoBg, shadow, label, renderProps } from '../../tools/editorial/props_lib.mjs';
const out = process.argv[2];

const chainLink = (x, y, rot, stroke = '#6d6c67') =>
  `<rect x="${x - 70}" y="${y - 40}" width="140" height="80" rx="40" fill="none" stroke="${stroke}" stroke-width="22" transform="rotate(${rot} ${x} ${y})"/>`;

await renderProps({
  // child dwarfed by a looming adult shadow
  'cover.color.png': [1080, 1150, svg(1080, 1150, `
    ${bust(560, 1010, 2.2, '#242422')}
    ${bust(560, 880, 0.95)}
    <path d="M540 640 l22 34 l-16 26 l28 40" stroke="${RED}" stroke-width="7" fill="none"/>`)],
  // small child under a pile of heavy boxes labelled with the parent's baggage
  'burden.color.png': [1480, 1280, svg(1480, 1280, `
    ${shadow(740, 1230, 420, 60, .8)}
    ${bust(740, 1290, 1.5)}
    <g transform="translate(740 560) scale(1.45) translate(-740 -560)">
      <rect x="470" y="680" width="540" height="150" fill="#2b2a27" stroke="#4a4944" stroke-width="4"/>${label(520, 785, 'STRESS', 70, 0, RED)}
      <rect x="520" y="520" width="440" height="150" fill="#232220" stroke="#4a4944" stroke-width="4" transform="rotate(-3 740 595)"/>${label(560, 625, 'BITTERNESS', 58, -3, '#d9d8d2')}
      <rect x="570" y="370" width="360" height="140" fill="#2b2a27" stroke="#4a4944" stroke-width="4" transform="rotate(4 750 440)"/>${label(610, 465, 'REGRETS', 64, 4, RED)}
    </g>`, photoBg(1480, 1280))],
  // glass: clean on top, muddy swirl poured in
  'glass.png': [1080, 1200, svg(1080, 1200, `
    ${shadow(540, 1140, 260, 40, .4)}
    <path d="M330 420 L750 420 L700 1120 L380 1120Z" fill="#cfd6d8" opacity=".18" stroke="#e8ecee" stroke-width="6"/>
    <path d="M352 640 L728 640 L700 1112 L380 1112Z" fill="#4b3f33" opacity=".9"/>
    <path d="M360 640 C430 610 470 670 540 640 C610 610 650 670 722 640" stroke="#7a6a58" stroke-width="10" fill="none"/>
    <path d="M520 120 C520 300 560 420 540 640" stroke="#4b3f33" stroke-width="44" fill="none" stroke-linecap="round" opacity=".95"/>
    <path d="M560 760 c40 60 -60 90 -20 160 c30 50 90 30 60 100" stroke="#2a221b" stroke-width="16" fill="none"/>
    <path d="M330 420 L750 420" stroke="#ffffff" stroke-width="8" opacity=".7"/>`)],
  // three generations linked by a red thread
  'generations.color.png': [1480, 1280, svg(1480, 1280, `
    ${bust(340, 1300, 1.6)}${bust(800, 1300, 1.25)}${bust(1180, 1300, 0.9)}
    <path d="M340 820 C520 700 620 960 800 900 C960 850 1040 1020 1180 1010" stroke="${RED}" stroke-width="10" fill="none"/>
    ${label(190, 260, 'PARENT', 84, 0, '#bdbcb6')}${label(680, 400, 'CHILD', 84, 0, '#bdbcb6')}${label(1060, 600, 'NEXT', 84, 0, RED)}`, photoBg(1480, 1280))],
  // chain with one red link snapped open
  'chain.color.png': [1080, 1200, svg(1080, 1200, `<g transform="translate(540 620) scale(1.35) translate(-540 -845)">
    ${chainLink(160, 820, 20)}${chainLink(290, 860, -15)}${chainLink(420, 830, 25)}
    <path d="M560 790 a50 50 0 0 0 -60 70" stroke="${RED}" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M610 880 a50 50 0 0 0 60 -70" stroke="${RED}" stroke-width="22" fill="none" stroke-linecap="round"/>
    ${chainLink(760, 860, -20)}${chainLink(890, 830, 15)}${chainLink(1020, 860, -25)}
    <path d="M585 760 l10 -60 M600 900 l20 50 M560 820 l-50 -30" stroke="#e9e8e3" stroke-width="5"/></g>`)],
}, out);
