// Editorial-collage Shorts renderer (paper bg, B&W photos, red accent, karaoke subs).
// Usage: node tools/editorial/render.mjs project.json [--preview]   (--preview = 12 fps, fast check)
// Schema + scene types: see .claude/skills/editorial-style/SKILL.md
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright'); // CJS require sees the global install
const HERE = dirname(fileURLToPath(import.meta.url));
const SFX = resolve(HERE, '../../assets/sfx');
const LICENSED = resolve(HERE, '../../assets/licensed'); // Artlist files (git-ignored) win over the synthesized kit
const [projPath, flag] = process.argv.slice(2);
const P = JSON.parse(readFileSync(projPath, 'utf8'));
const BASE = dirname(resolve(projPath));
const FPS = flag === '--preview' ? 12 : (P.fps || 30);
const W = 1080, H = 1920;
const url = (p) => pathToFileURL(resolve(BASE, p)).href;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// *word* in any text = red accent
const rich = (s = '') => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const isVideo = (p = '') => /\.(mp4|mov|webm|m4v)$/i.test(p);

// ---------- timeline ----------
let t0 = 0;
const scenes = P.scenes.map((s, i) => {
  const sc = { ...s, i, start: t0, n: String(i + 1).padStart(2, '0') };
  t0 += s.dur;
  return sc;
});
const TOTAL = t0;

function words(sc) {
  if (sc.sub_words) return sc.sub_words.map(([w, t]) => ({ w, t: sc.start + t, s: sc.i }));
  const ws = (sc.sub || '').split(/\s+/).filter(Boolean);
  const lead = 0.15, span = sc.dur - 0.35;
  return ws.map((w, k) => ({ w, t: sc.start + lead + (span * k) / ws.length, s: sc.i }));
}
const SUBS = scenes.flatMap(words);

// ---------- scene markup ----------
const d = (sc, off) => `animation-delay:${(sc.start + off).toFixed(3)}s`;
// files named *.color.* keep their color (red accents in illustrations); everything else goes B&W
function media(p, cls = '') {
  if (!p) return '';
  if (/\.color\./.test(p)) cls = cls.replace('bw', 'keep');
  return isVideo(p)
    ? `<video class="${cls}" src="${url(p)}" muted playsinline preload="auto"></video>`
    : `<img class="${cls}" src="${url(p)}">`;
}

function floaters(sc, n = 9, seed = sc.i * 7 + 3) {
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const kinds = ['k', 'r', 'w', 'w', 'k', 'p'];
  return Array.from({ length: n }, (_, j) => {
    const x = rnd() * 1000 - 100, y = 560 + rnd() * 1250, rot = rnd() * 60 - 30;
    const z = rnd(), blur = (z * 6).toFixed(1), sz = 120 + z * 200;
    const kind = kinds[Math.floor(rnd() * kinds.length)];
    const img = kind === 'p' && P.archive?.length ? `background-image:url(${url(P.archive[j % P.archive.length])})` : '';
    return `<div class="fl fl-${kind}" style="left:${x}px;top:${y}px;width:${sz}px;height:${sz * 0.72}px;
      --rot:${rot}deg;filter:blur(${blur}px) grayscale(1);${img};${d(sc, 0)};animation-duration:${sc.dur + 2}s"></div>`;
  }).join('');
}

const X = (x, y, s = 1) => `<svg class="xm" style="left:${x}px;top:${y}px;transform:scale(${s})" viewBox="0 0 60 60"><path d="M8 10 L52 50 M50 8 L12 54"/></svg>`;

const SCENE = {
  cover: (sc) => `
    <div class="kicker-serif rise" style="${d(sc, 0.25)}">${esc(sc.kicker)}</div>
    <h1 class="serif-xl" style="${sc.title_size ? `font-size:${sc.title_size}px` : ''}">${(sc.title || []).map((l, k) => `<span class="rise" style="${d(sc, 0.05 + k * 0.12)}">${rich(l)}</span>`).join('')}</h1>
    ${X(760, 360)}${X(180, 640, 0.7)}${X(820, 880, 0.8)}
    <div class="cover-photo zoomin" style="${d(sc, 0)}">${media(sc.media, 'bw')}<div class="halftone"></div></div>
    ${sc.stamp ? `<div class="stamp" style="${d(sc, sc.stamp_at ?? 1.0)}${sc.stamp_y ? `;top:${sc.stamp_y}px` : ''}"><span${sc.stamp_size ? ` style="font-size:${sc.stamp_size}px"` : ''}>${esc(sc.stamp)}</span>
      <svg viewBox="0 0 1000 200" preserveAspectRatio="none"><ellipse cx="500" cy="100" rx="490" ry="80" pathLength="1" style="${d(sc, (sc.stamp_at ?? 1.0) + 0.1)}"/></svg></div>` : ''}`,

  serif: (sc) => `
    <h1 class="serif-l rise" style="${d(sc, 0.05)}${sc.title_size ? `;font-size:${sc.title_size}px` : ''}">${rich(sc.title)}</h1>
    <div class="serif-sub rise" style="${d(sc, 0.5)}">${rich(sc.subtitle)}</div>
    ${(sc.scatter || []).map((w, k) => `<div class="scatter" style="left:${(k * 337) % 820 + 60}px;top:${(k * 211) % 900 + 300}px;--rot:${(k * 23) % 40 - 20}deg;${d(sc, 0.2 + k * 0.08)}">${esc(w)}</div>`).join('')}
    ${X(820, 300)}${X(700, 520, 0.6)}
    ${sc.media ? `<div class="serif-media rise-big" style="${d(sc, 0.3)}">${media(sc.media, 'bw')}</div>` : ''}
    ${sc.polaroid ? `<div class="mini-polaroid drop" style="${d(sc, 0.8)}">${media(sc.polaroid, 'bw')}<span>${esc(sc.polaroid_label || '')}</span></div>` : ''}
    ${(sc.tags || []).map((tg, k) => `<div class="redtag drop" style="top:${720 + k * 130}px;right:${60 + (k % 2) * 70}px;--rot:${k % 2 ? 4 : -3}deg;${d(sc, tg.at ?? 1.2 + k * 0.6)}">${esc(tg.text ?? tg)}</div>`).join('')}`,

  polaroid: (sc) => `
    ${floaters(sc)}
    <div class="stack">${(sc.lines || []).map((ln, k) => {
      const at = ln.at ?? 0.1 + k * 0.45;
      if (ln.k) return `<div class="kick wipe" style="${d(sc, at)}"><i></i>${esc(ln.k)}</div>`;
      if (ln.hr) return `<div class="hl-red"><b class="boxin" style="${d(sc, at)}"></b><span class="rise" style="${d(sc, at + 0.08)}">${esc(ln.hr)}</span></div>`;
      return `<div class="hl"><span class="rise" style="${d(sc, at)}">${esc(ln.h)}</span></div>`;
    }).join('')}</div>
    <div class="polaroid drop" style="${d(sc, 0.15)};--rot:${sc.i % 2 ? 2 : -2}deg">
      <div class="ph">${media(sc.media, 'bw')}</div>
      <div class="cap"><span>${esc(sc.caption || `ARSIP / ${new Date().getFullYear()} — ${sc.n}`)}</span><span><i></i>${esc(sc.label || 'KONTEN')}</span></div>
    </div>`,

  cards: (sc) => `
    ${floaters(sc, 6)}
    <div class="deck">${(sc.cards || []).map((c, k) => `
      <div class="card3d card-${c.style || 'white'}" style="top:${260 + k * 300}px;${d(sc, (c.at ?? 0.1 + k * 0.55))}">
        ${c.media ? `<div class="card-media">${media(c.media, 'bw')}</div>` : ''}
        <div class="card-meta">${esc(c.meta || P.series || '')}</div>
        <div class="card-text ${c.big || /^\d+$/.test(c.text) ? 'num' : ''}">${esc(c.text)}</div><div class="dots">●●●</div>
      </div>`).join('')}</div>`,
};

const sceneHTML = scenes.map((sc) => `
  <section class="scene" id="s${sc.i}" data-start="${sc.start}" data-end="${sc.start + sc.dur}">
    <div class="cam" style="${d(sc, 0)};animation-duration:${sc.dur}s">${SCENE[sc.type](sc)}</div>
    <header><span class="hl-l">N°${sc.n} — ${esc(sc.chapter || '')}</span><span>${esc(P.series || '')}</span></header>
  </section>`).join('');

// "theme": "dark" (dark-psychology niche): ink-black paper, bone text, same red. Polaroids stay white = archive prints.
const DARK = `
:root{--paper:#0D0D0D;--ink:#ECEBE6}
.scene{background:radial-gradient(120% 80% at 50% 42%,#1d1d1c 0%,#0d0d0d 55%,#040404 100%)}
.scene::after{mix-blend-mode:screen;opacity:.16}
header{color:#8f8f8a;border-bottom-color:#2a2a28}
.scatter{color:#fff;opacity:.07}
.cover-photo,.serif-media{background:radial-gradient(55% 45% at 50% 72%,rgba(255,255,255,.09),transparent 70%)}
.cover-photo img,.serif-media img{filter:drop-shadow(0 0 1.5px rgba(255,255,255,.5)) drop-shadow(0 0 40px rgba(255,255,255,.07))}
.halftone{opacity:.18}
.card-black{background:#1b1b1a;box-shadow:0 30px 60px rgba(0,0,0,.7),inset 0 0 0 1px #2e2e2c}
.fl-k{background-color:#1e1e1d}.fl-w{background-color:#3a3a38}
.fl,.polaroid,.mini-polaroid,.redtag{box-shadow:0 30px 70px rgba(0,0,0,.75)}
#sub{background:#161615;color:#ECEBE6;box-shadow:0 8px 24px rgba(0,0,0,.6),inset 0 0 0 1px #2a2a28}
#sub .fut{color:#5c5c58}
.card-white{color:#121212}`;
const F = (f) => pathToFileURL(join(HERE, 'fonts', f)).href;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Serif;font-weight:900;src:url(${F('playfair-display-latin-900-normal.woff2')})}
@font-face{font-family:Serif;font-weight:700;src:url(${F('playfair-display-latin-700-normal.woff2')})}
@font-face{font-family:Grot;src:url(${F('archivo-black-latin-400-normal.woff2')})}
@font-face{font-family:Mono;src:url(${F('jetbrains-mono-latin-500-normal.woff2')})}
@font-face{font-family:Ui;font-weight:700;src:url(${F('inter-latin-700-normal.woff2')})}
@font-face{font-family:Ui;font-weight:800;src:url(${F('inter-latin-800-normal.woff2')})}
:root{--paper:#EDEDEA;--ink:#121212;--red:#FA381E;--mute:#9a9a96}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--paper)}
*{animation-fill-mode:both;animation-play-state:paused;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
em{font-style:normal;color:var(--red)}
.scene{position:absolute;inset:0;opacity:0;overflow:hidden;
  background:radial-gradient(120% 80% at 50% 40%,#f6f6f3 0%,var(--paper) 55%,#dcdcd8 100%)}
.scene::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;
  background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .25 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
.cam{position:absolute;inset:0;animation-name:push;animation-timing-function:linear}
@keyframes push{from{transform:scale(1)}to{transform:scale(1.045)}}
header{position:absolute;top:52px;left:48px;right:48px;display:flex;justify-content:space-between;
  font:500 19px Mono;letter-spacing:.14em;color:#3a3a38;padding-bottom:14px;border-bottom:2px solid #cfcfca}
header .hl-l{position:relative}
header .hl-l::after{content:"";position:absolute;left:0;bottom:-16px;height:4px;width:var(--prog,0%);background:var(--red)}
/* motion primitives */
.rise{display:inline-block;animation-name:rise;animation-duration:.55s}
@keyframes rise{from{opacity:0;transform:translateY(40%);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}
.rise-big{animation-name:riseBig;animation-duration:.8s}
@keyframes riseBig{from{transform:translateY(35%)}to{transform:none}}
.drop{animation-name:drop;animation-duration:.6s;transform:rotate(var(--rot,0))}
@keyframes drop{from{opacity:0;transform:translateY(-60px) scale(1.15) rotate(calc(var(--rot,0deg) - 8deg))}to{opacity:1;transform:rotate(var(--rot,0deg))}}
.zoomin{animation-name:zoomin;animation-duration:1.2s}
@keyframes zoomin{from{transform:scale(1.12);opacity:.3}to{transform:none;opacity:1}}
.wipe{animation-name:wipe;animation-duration:.45s}
@keyframes wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.boxin{animation-name:boxin;animation-duration:.35s;transform-origin:left}
@keyframes boxin{from{transform:scaleX(0)}to{transform:scaleX(1)}}
img.bw,video.bw,img.keep,video.keep{width:100%;height:100%;object-fit:cover}
img.bw,video.bw{filter:grayscale(1) contrast(1.15) brightness(.95)}
/* cover */
.kicker-serif{position:absolute;top:250px;width:100%;text-align:center;font:700 44px Serif;letter-spacing:.32em;color:var(--ink)}
.serif-xl{position:absolute;top:310px;width:100%;text-align:center;font:900 250px/0.86 Serif;color:var(--ink);letter-spacing:-.01em}
.serif-xl span{display:block}
.cover-photo{position:absolute;left:0;right:0;bottom:0;height:1150px;
  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 18%,#000 70%,transparent 100%)}
.halftone{position:absolute;inset:0;mix-blend-mode:screen;opacity:.35;background:radial-gradient(circle,#fff 1.4px,transparent 1.6px) 0 0/9px 9px}
.stamp{position:absolute;z-index:5;left:40px;right:40px;top:1380px;text-align:center;animation-name:stampIn;animation-duration:.35s}
.stamp span{font:900 118px Serif;color:var(--red);letter-spacing:-.01em}
.stamp svg{position:absolute;left:-10px;right:-10px;top:-20px;width:calc(100% + 20px);height:200px;overflow:visible}
.stamp ellipse{fill:none;stroke:var(--red);stroke-width:7;stroke-dasharray:1;stroke-dashoffset:1;animation-name:draw;animation-duration:.6s}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes stampIn{from{opacity:0;transform:scale(1.6) rotate(-4deg)}to{opacity:1;transform:rotate(-2deg)}}
.xm{position:absolute;width:60px;height:60px;overflow:visible;opacity:.55}
.xm path{fill:none;stroke:var(--red);stroke-width:3;stroke-linecap:round}
/* serif */
.serif-l{position:absolute;top:200px;left:70px;font:900 230px/.9 Serif;color:var(--ink)}
.serif-sub{position:absolute;top:420px;left:80px;font:700 62px Serif;color:var(--ink)}
.scatter{position:absolute;font:700 64px Serif;color:#000;opacity:.13;transform:rotate(var(--rot));animation-name:fadeIn;animation-duration:.8s}
@keyframes fadeIn{from{opacity:0}}
.serif-media{position:absolute;left:0;right:0;bottom:0;height:1200px;-webkit-mask-image:linear-gradient(to bottom,transparent,#000 20%)}
.mini-polaroid{position:absolute;left:60px;top:600px;width:240px;height:290px;background:#fff;padding:14px 14px 50px;box-shadow:0 18px 40px rgba(0,0,0,.28)}
.mini-polaroid::before{content:"";position:absolute;top:-10px;left:104px;width:22px;height:22px;border-radius:50%;background:var(--red);box-shadow:0 3px 6px rgba(0,0,0,.4)}
.mini-polaroid span{position:absolute;bottom:14px;left:16px;font:500 16px Mono;letter-spacing:.1em}
.redtag{position:absolute;white-space:nowrap;background:var(--red);color:#fff;font:900 56px/1 Serif;padding:12px 22px;box-shadow:0 10px 24px rgba(0,0,0,.25)}
/* polaroid */
.stack{position:absolute;top:150px;left:56px;right:56px;z-index:3}
.kick{font:500 30px Mono;letter-spacing:.12em;color:var(--ink);margin:10px 0 4px;display:flex;align-items:center;gap:12px}
.kick i{width:16px;height:16px;background:var(--red);display:inline-block}
.hl,.hl-red{font:96px/1.02 Grot;letter-spacing:-.035em;color:var(--ink);text-transform:uppercase;overflow:hidden}
.hl-red{position:relative;display:inline-block;color:#fff;padding:2px 20px 6px;margin:6px 0}
.hl-red b{position:absolute;inset:0;background:var(--red);z-index:-1}
.hl-red{isolation:isolate}
.polaroid{position:absolute;left:170px;width:740px;top:800px;background:#f8f8f6;padding:26px 26px 84px;z-index:2;
  box-shadow:0 30px 70px rgba(0,0,0,.32),0 4px 10px rgba(0,0,0,.2)}
.polaroid .ph{width:100%;height:640px;overflow:hidden;background:#222}
.cap{position:absolute;left:30px;right:30px;bottom:26px;display:flex;justify-content:space-between;font:500 19px Mono;letter-spacing:.1em;color:#333}
.cap i{display:inline-block;width:12px;height:12px;background:var(--red);margin-right:8px}
.fl{position:absolute;transform:rotate(var(--rot));box-shadow:0 20px 40px rgba(0,0,0,.25);background-size:cover;background-position:center;
  animation-name:drift;animation-timing-function:linear}
@keyframes drift{from{transform:rotate(var(--rot)) translateY(40px)}to{transform:rotate(calc(var(--rot) + 6deg)) translateY(-60px)}}
.fl-k{background-color:#141414}.fl-r{background-color:var(--red)}.fl-w{background-color:#fafaf8}.fl-p{background-color:#555}
/* cards */
.deck{position:absolute;inset:0;perspective:1800px}
.card3d{position:absolute;left:110px;width:860px;height:380px;padding:40px 48px;transform-style:preserve-3d;
  box-shadow:0 30px 60px rgba(0,0,0,.35);animation-name:flip;animation-duration:.7s;overflow:hidden}
@keyframes flip{from{opacity:0;transform:rotateX(-85deg) rotateZ(-6deg) translateY(-120px)}to{opacity:1;transform:rotateX(14deg) rotateZ(-8deg) skewX(-4deg)}}
.card-black{background:#141414;color:#fff}.card-red{background:var(--red);color:#fff}.card-white{background:#f4f4f1;color:var(--ink)}
.card-meta{font:500 17px Mono;letter-spacing:.12em;opacity:.7}
.card-text{position:absolute;left:48px;bottom:110px;font:92px Grot;letter-spacing:-.03em;text-transform:uppercase}
.card-text.num{right:60px;left:auto;bottom:10px;font-size:330px;line-height:1}
.card-red .card-text.num{color:#f3f3f0}
.dots{position:absolute;right:48px;bottom:36px;font-size:14px;letter-spacing:4px}
.card-media{position:absolute;left:0;top:0;bottom:0;width:42%}
.card-media ~ .card-meta,.card-media ~ .card-text{left:46%}
.card-media ~ .card-text{font-size:68px}
/* karaoke subtitles */
#sub{position:absolute;left:50%;top:1610px;transform:translateX(-50%);background:#fff;padding:14px 28px;
  font:700 46px Ui;color:var(--ink);white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.12);display:none;z-index:9}
#sub .fut{color:#a8a8a4}#sub .now{color:var(--red)}
${P.theme === 'dark' ? DARK : ''}</style></head><body>${sceneHTML}<div id="sub"></div></body></html>`;

// ---------- render ----------
const tmp = mkdtempSync(join(tmpdir(), 'editorial-'));
const htmlPath = join(tmp, 'index.html');
writeFileSync(htmlPath, html);
const silent = join(tmp, 'video.mp4');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(pathToFileURL(htmlPath).href);
await page.evaluate(() => document.fonts.ready);
await page.evaluate((SUBS) => {
  window.__subs = SUBS;
  window.__chunks = [];
  // chunks of <=4 words, never crossing a scene cut
  let a = 0;
  for (let i = 1; i <= SUBS.length; i++)
    if (i === SUBS.length || i - a === 4 || SUBS[i].s !== SUBS[a].s) { window.__chunks.push([a, i]); a = i; }
}, SUBS);

const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS),
  '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', flag === '--preview' ? 'ultrafast' : 'medium',
  '-crf', '18', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });

const N = Math.round(TOTAL * FPS);
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  await page.evaluate(async ([t, total]) => {
    for (const a of document.getAnimations()) a.currentTime = t * 1000;
    const vids = [];
    for (const s of document.querySelectorAll('.scene')) {
      const on = t >= +s.dataset.start && t < +s.dataset.end;
      s.style.opacity = on ? 1 : 0;
      s.style.setProperty('--prog', `${(100 * (t - s.dataset.start)) / (s.dataset.end - s.dataset.start)}%`);
      if (on) for (const v of s.querySelectorAll('video')) {
        const want = Math.min(t - s.dataset.start, (v.duration || 1e9) - 0.05);
        if (Math.abs(v.currentTime - want) > 0.001) { v.currentTime = want; vids.push(new Promise((r) => v.addEventListener('seeked', r, { once: true }))); }
      }
    }
    await Promise.all(vids);
    const S = window.__subs, sub = document.getElementById('sub');
    let cur = -1;
    for (let i = 0; i < S.length; i++) if (S[i].t <= t) cur = i;
    const ch = window.__chunks.find(([a, b]) => cur >= a && cur < b);
    if (!ch) { sub.style.display = 'none'; return; }
    sub.style.display = 'block';
    sub.innerHTML = S.slice(ch[0], ch[1]).map((s, k) => {
      const i = ch[0] + k;
      return `<span class="${i === cur ? 'now' : i > cur ? 'fut' : ''}">${s.w}</span>`;
    }).join(' ');
  }, [t, TOTAL]);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % (FPS * 5) === 0) process.stderr.write(`frame ${f}/${N}\n`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
await browser.close();

// ---------- audio: voice + ducked music + sfx, -14 LUFS like the reference ----------
const out = resolve(BASE, P.output || 'final.mp4');
const A = P.audio || {};
const inputs = ['-i', silent], parts = [], mix = [];
let n = 1;
const fmt = 'aresample=48000,aformat=channel_layouts=stereo';
if (A.voice) { inputs.push('-i', resolve(BASE, A.voice)); parts.push(`[${n}:a]${fmt},asplit=3[vo][key][key2]`); mix.push('[vo]'); n++; }
if (A.music) {
  inputs.push('-stream_loop', '-1', '-i', resolve(BASE, A.music));
  parts.push(`[${n}:a]${fmt},volume=${A.music_db ?? -18}dB,atrim=0:${TOTAL},afade=t=in:d=1,afade=t=out:st=${Math.max(0, TOTAL - 2)}:d=2${A.voice ? '[mu];[mu][key]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[mus]' : '[mus]'}`);
  mix.push('[mus]'); n++;
} else if (A.voice) parts.push('[key]anullsink');
// SFX stay a garnish: quiet defaults, ducked hard while the VO talks, and a hard ceiling on the whole SFX bus.
const autoSfx = P.auto_sfx === false ? [] : scenes.flatMap((sc) => [
  // no whoosh on cuts (user: too ugly); each visual pop-out gets its own kit sound instead
  ...(sc.type === 'cover' && sc.stamp ? [{ t: sc.start + (sc.stamp_at ?? 1.0), name: 'low_hit', gain_db: -16 }] : []),
  ...(sc.type === 'serif' ? [{ t: sc.start + 0.05, name: 'pop', gain_db: -12 },
    ...(sc.tags || []).map((tg, k) => ({ t: sc.start + (tg.at ?? 1.2 + k * 0.6), name: 'pop', gain_db: -12 }))] : []),
  ...(sc.type === 'polaroid' ? [{ t: sc.start + 0.15, name: 'camera_flash', gain_db: -14 },
    ...(sc.lines || []).flatMap((ln, k) => ln.hr ? [{ t: sc.start + (ln.at ?? 0.1 + k * 0.45), name: 'pop', gain_db: -12 }] : [])] : []),
  ...(sc.type === 'cards' ? (sc.cards || []).map((c, k) => ({ t: sc.start + (c.at ?? 0.1 + k * 0.55), name: 'page_flip', gain_db: -10 })) : []),
]);
const sfx = [...autoSfx, ...scenes.flatMap((sc) => (sc.sfx || []).map((s) => ({ ...s, t: sc.start + s.t })))];
const bus = [];
for (const s of sfx) {
  const ms = Math.max(0, Math.round(s.t * 1000));
  const lic = join(LICENSED, `${s.name}.wav`);
  inputs.push('-i', existsSync(lic) ? lic : join(SFX, `${s.name}.wav`));
  const trim = s.dur ? `atrim=0:${s.dur},afade=t=out:st=${Math.max(0, s.dur - 0.4)}:d=0.4,` : '';
  parts.push(`[${n}:a]${trim}volume=${(s.gain_db ?? -18) + (A.sfx_db ?? 6)}dB,${fmt},adelay=${ms}|${ms}[x${n}]`);
  bus.push(`[x${n}]`); n++;
}
const ceiling = Math.pow(10, (A.sfx_ceiling_db ?? -4) / 20).toFixed(3);
if (bus.length) {
  parts.push(`${bus.join('')}amix=inputs=${bus.length}:normalize=0:duration=longest[sfxraw]`);
  parts.push(A.voice
    ? `[sfxraw][key2]sidechaincompress=threshold=0.08:ratio=2.5:attack=5:release=250,alimiter=limit=${ceiling}:level=false[sfx]`
    : `[sfxraw]alimiter=limit=${ceiling}:level=false[sfx]`);
  mix.push('[sfx]');
} else if (A.voice) parts.push('[key2]anullsink');
const args = ['-hide_banner', '-loglevel', 'error', '-y', ...inputs];
if (mix.length) {
  parts.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=longest,apad,atrim=0:${TOTAL},loudnorm=I=-14:TP=-1.5:LRA=7,alimiter=limit=0.84:level=false[aout]`);
  args.push('-filter_complex', parts.join(';'), '-map', '0:v', '-map', '[aout]', '-c:a', 'aac', '-b:a', '192k');
} else args.push('-map', '0:v');
args.push('-c:v', 'copy', '-movflags', '+faststart', '-t', String(TOTAL), out);
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log(out);
