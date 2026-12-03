// Draw the B&W "archive photo" illustrations for the Mum Effect video.
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = dirname(fileURLToPath(import.meta.url));
const RED = '#FA381E';

const grain = `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/>
<feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="18"/></filter><filter id="soft2"><feGaussianBlur stdDeviation="6"/></filter>`;
const bust = (x, y, s = 1, fill = 'url(#body)') => `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-210" rx="88" ry="104" fill="${fill}"/>
  <path d="M-40 -120 L40 -120 L48 -70 L-48 -70Z" fill="${fill}"/>
  <path d="M-185 140 C-185 -20 -110 -82 0 -82 C110 -82 185 -20 185 140Z" fill="${fill}"/></g>`;
const defs = `<defs>${grain}
  <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#77756f"/><stop offset=".55" stop-color="#35342f"/><stop offset="1" stop-color="#1a1a18"/></linearGradient>
  <radialGradient id="spot" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#8a8a86"/><stop offset=".55" stop-color="#2b2b2a"/><stop offset="1" stop-color="#0b0b0b"/></radialGradient>
  <radialGradient id="ball" cx=".35" cy=".32" r=".8"><stop offset="0" stop-color="#9a9a96"/><stop offset=".25" stop-color="#3a3a39"/><stop offset="1" stop-color="#050505"/></radialGradient>
  <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6e8"/><stop offset=".35" stop-color="${RED}"/><stop offset="1" stop-color="#3a0a04" stop-opacity="0"/></linearGradient>
</defs>`;
const svg = (w, h, body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${bg}${body}${bg ? `<rect width="${w}" height="${h}" filter="url(#g)" opacity=".9" style="mix-blend-mode:overlay"/>` : ''}</svg>`; // grain only on photo-style props: on transparent cutouts it leaves a gray box
const photoBg = (w, h) => `<rect width="${w}" height="${h}" fill="url(#spot)"/>`;

const P = {
  // cover: silhouette, mouth taped shut with red tape (cutout on paper, blends to white)
  'cover.color.png': [1080, 1150, svg(1080, 1150, `
    <ellipse cx="540" cy="1180" rx="520" ry="240" fill="#000" opacity=".25" filter="url(#soft)"/>
    ${bust(540, 1020, 2.15)}
    <g transform="translate(540,712) rotate(-9)"><rect x="-150" y="-30" width="300" height="62" fill="${RED}"/></g>
    <g transform="translate(540,716) rotate(11)"><rect x="-140" y="-26" width="280" height="54" fill="${RED}" opacity=".92"/></g>
    <path d="M330 470 C380 420 420 410 460 420" stroke="#777" stroke-width="5" fill="none" opacity=".6"/>`)],
  // envelope, sealed and padlocked
  'envelope.color.png': [1080, 1200, svg(1080, 1200, `
    <g transform="translate(560,560) rotate(-8)">
      <rect x="-420" y="-260" width="840" height="540" fill="#000" opacity=".35" filter="url(#soft)" transform="translate(30,40)"/>
      <rect x="-420" y="-260" width="840" height="540" fill="#e9e8e3" stroke="#bdbcb6" stroke-width="3"/>
      <path d="M-420 -260 L0 60 L420 -260" fill="none" stroke="#a9a8a2" stroke-width="4"/>
      <path d="M-420 280 L-80 20 M420 280 L80 20" stroke="#c9c8c2" stroke-width="3"/>
      <circle cx="0" cy="60" r="70" fill="${RED}"/><circle cx="0" cy="60" r="48" fill="none" stroke="#b02410" stroke-width="6"/>
      <text x="-300" y="210" font-family="serif" font-weight="900" font-size="92" fill="${RED}" transform="rotate(-6)" opacity=".9">BAD NEWS</text>
      <g transform="translate(250,-150)"><path d="M-55 0 V-60 a55 55 0 0 1 110 0 V0" fill="none" stroke="#2a2a2a" stroke-width="22"/>
        <rect x="-90" y="-6" width="180" height="150" rx="14" fill="url(#ball)"/><circle cx="0" cy="60" r="16" fill="#000"/></g>
    </g>`)],
  // ticking bomb with LED timer, spotlit
  'bomb.color.png': [1480, 1280, svg(1480, 1280, `
    <ellipse cx="740" cy="1120" rx="420" ry="70" fill="#000" opacity=".7" filter="url(#soft)"/>
    <circle cx="700" cy="760" r="340" fill="url(#ball)"/>
    <rect x="640" y="380" width="130" height="90" rx="10" fill="#2b2b2a"/>
    <path d="M705 380 C700 260 820 230 900 170" stroke="#8d8880" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="905" cy="165" r="70" fill="${RED}" opacity=".45" filter="url(#soft2)"/><circle cx="905" cy="165" r="22" fill="#fff4e0"/>
    <g transform="translate(860,820) rotate(6)"><rect x="-10" y="-10" width="470" height="200" rx="12" fill="#0a0a0a" stroke="#444" stroke-width="5"/>
      <text x="30" y="148" font-family="monospace" font-weight="700" font-size="160" fill="${RED}">00:03</text></g>`, photoBg(1480, 1280))],
  // theater rows seen from behind, smoke rising (cutout)
  'theater.png': [1080, 1200, svg(1080, 1200, `
    ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${120 + i * 70}" cy="${430 - i * 70}" rx="${90 + i * 30}" ry="${60 + i * 20}" fill="#9a9a96" opacity="${0.35 - i * 0.05}" filter="url(#soft)"/>`).join('')}
    ${[[780, 0.62, 7], [960, 0.82, 5], [1180, 1.05, 4]].map(([y, s, n]) => Array.from({ length: n }, (_, k) =>
      bust(1080 / (n - 1) * k + (y % 2 ? 0 : 60) - 30, y, s * 0.62)).join('') +
      `<rect x="-20" y="${y + 20 * s}" width="1120" height="${300 * s}" rx="30" fill="#141414"/>`).join('')}`)],
  // flames behind theater seats
  'flames.color.png': [1480, 1280, svg(1480, 1280, `
    ${Array.from({ length: 9 }, (_, k) => `<path d="M${80 + k * 160} 1000 C${20 + k * 160} 760 ${200 + k * 160} 620 ${150 + k * 160} ${330 + (k % 3) * 90} C${300 + k * 160} 560 ${330 + k * 160} 780 ${260 + k * 160} 1000Z" fill="url(#fl)" opacity=".9"/>`).join('')}
    <rect width="1480" height="1280" fill="${RED}" opacity=".12"/>
    ${Array.from({ length: 6 }, (_, k) => bust(130 + k * 245, 1250, 0.95, '#050505')).join('')}
    <rect x="0" y="1090" width="1480" height="200" fill="#050505"/>`, `<rect width="1480" height="1280" fill="#0b0b0b"/>`)],
  // partner, team, friends: three silhouettes, an empty speech bubble
  'people.color.png': [1480, 1280, svg(1480, 1280, `
    ${bust(400, 1250, 1.45)}${bust(1080, 1250, 1.35)}${bust(740, 1300, 1.7, '#151515')}
    <g transform="translate(980,300)"><path d="M-230 -130 H230 a40 40 0 0 1 40 40 V90 a40 40 0 0 1 -40 40 H-60 L-140 210 L-130 130 H-230 a40 40 0 0 1 -40 -40 V-90 a40 40 0 0 1 40 -40Z" fill="#efeeea"/>
      <circle cx="-90" cy="0" r="22" fill="#121212"/><circle cx="0" cy="0" r="22" fill="#121212"/><circle cx="90" cy="0" r="22" fill="${RED}"/></g>`, photoBg(1480, 1280))],
  // sprout that never got to grow (cutout)
  'sprout.png': [1080, 1200, svg(1080, 1200, `
    <ellipse cx="540" cy="1160" rx="330" ry="50" fill="#000" opacity=".3" filter="url(#soft)"/>
    <path d="M330 760 L750 760 L700 1150 L380 1150Z" fill="url(#body)"/><rect x="300" y="720" width="480" height="70" rx="8" fill="#2a2a29"/>
    <path d="M540 730 C540 600 520 520 470 470" stroke="#3a3a38" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M470 470 C380 470 330 420 320 360 C410 350 470 400 470 470Z" fill="#4a4a47"/>
    <path d="M500 560 C590 540 650 480 650 420 C570 430 510 480 500 560Z" fill="#5a5a57" transform="rotate(30 500 560)"/>`)],
  // sugar cube for the "sugarcoating" card
  'sugar.png': [600, 600, svg(600, 600, `
    <ellipse cx="300" cy="470" rx="190" ry="40" fill="#000" opacity=".7" filter="url(#soft)"/>
    <path d="M300 170 L470 250 L300 330 L130 250Z" fill="#f2f1ec"/><path d="M130 250 L300 330 V480 L130 400Z" fill="#c9c8c2"/><path d="M470 250 L300 330 V480 L470 400Z" fill="#9e9d97"/>
    ${Array.from({ length: 40 }, (_, k) => `<circle cx="${150 + (k * 53) % 300}" cy="${200 + (k * 37) % 250}" r="2.5" fill="#fff" opacity=".7"/>`).join('')}`, photoBg(600, 600))],
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [w, h, s]] of Object.entries(P)) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
  await page.locator('svg').screenshot({ path: `${OUT}/${name}`, omitBackground: true });
  console.log(name);
}
await browser.close();
