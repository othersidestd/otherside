// Shared SVG toolkit for "archive photo" illustrations (B&W, grain, one red accent).
// A project's props.mjs builds a { 'name.png': [w, h, svgString] } map and calls renderProps(map, outDir).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

export const RED = '#FA381E';
const grain = `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/>
<feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="18"/></filter><filter id="soft2"><feGaussianBlur stdDeviation="6"/></filter>`;
const defs = `<defs>${grain}
  <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#77756f"/><stop offset=".55" stop-color="#35342f"/><stop offset="1" stop-color="#1a1a18"/></linearGradient>
  <radialGradient id="spot" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#8a8a86"/><stop offset=".55" stop-color="#2b2b2a"/><stop offset="1" stop-color="#0b0b0b"/></radialGradient>
  <radialGradient id="ball" cx=".35" cy=".32" r=".8"><stop offset="0" stop-color="#9a9a96"/><stop offset=".25" stop-color="#3a3a39"/><stop offset="1" stop-color="#050505"/></radialGradient>
  <linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6e8"/><stop offset=".35" stop-color="${RED}"/><stop offset="1" stop-color="#3a0a04" stop-opacity="0"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6466"/><stop offset="1" stop-color="#141617"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${RED}" stop-opacity=".55"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
</defs>`;

// head-and-shoulders silhouette, origin at bottom centre; s=1 is ~370px wide
export const bust = (x, y, s = 1, fill = 'url(#body)') => `<g transform="translate(${x},${y}) scale(${s})">
  <ellipse cx="0" cy="-210" rx="88" ry="104" fill="${fill}"/>
  <path d="M-40 -120 L40 -120 L48 -70 L-48 -70Z" fill="${fill}"/>
  <path d="M-185 140 C-185 -20 -110 -82 0 -82 C110 -82 185 -20 185 140Z" fill="${fill}"/></g>`;
// grain only on photo-style props (with bg): on transparent cutouts it leaves a gray box
export const svg = (w, h, body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${bg}${body}${bg ? `<rect width="${w}" height="${h}" filter="url(#g)" opacity=".9" style="mix-blend-mode:overlay"/>` : ''}</svg>`;
export const photoBg = (w, h) => `<rect width="${w}" height="${h}" fill="url(#spot)"/>`;
export const shadow = (cx, cy, rx, ry = 50, o = 0.6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}" filter="url(#soft)"/>`;
export const label = (x, y, text, size = 56, rot = 0, fill = RED) =>
  `<text x="${x}" y="${y}" font-family="serif" font-weight="900" font-size="${size}" fill="${fill}" transform="rotate(${rot} ${x} ${y})">${text}</text>`;

export async function renderProps(props, outDir) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, [w, h, s]] of Object.entries(props)) {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;background:transparent">${s}</body></html>`);
    await page.locator('svg').screenshot({ path: `${outDir}/${name}`, omitBackground: true });
  }
  await browser.close();
  console.log(Object.keys(props).join(' '));
}
