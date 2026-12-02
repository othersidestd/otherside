"""Burn animated text + SFX cues onto a video from a JSON cue sheet.

Usage: python3 tools/shorts_fx/render.py cues.json

cues.json:
{
  "input": "raw.mp4", "output": "final.mp4",
  "font": "/path/Bold.ttf",                         (optional)
  "texts": [{"t": 1.0, "dur": 2.0, "text": "3 TIPS", "anim": "typewriter",
             "y": 0.18, "size": 0.085, "sfx": true}],
  "sfx":   [{"t": 0.0, "name": "whoosh", "gain_db": -8}]
}
anim: typewriter | squeeze | scramble | flicker | pop
Each anim brings its paired sound (see PAIR) unless "sfx": false.
"""
import json
import math
import random
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SFX_DIR = HERE.parents[1] / "assets" / "sfx"
PAIR = {"typewriter": "typing", "squeeze": "stretch", "scramble": "data_beeps",
        "flicker": "glitch", "pop": "pop"}
FONTS = ["/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",
         "/usr/share/fonts/opentype/inter/Inter-Bold.otf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*"


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                          "stream=codec_type,width,height,r_frame_rate:format=duration",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    num, den = map(int, v["r_frame_rate"].split("/"))
    has_audio = any(s["codec_type"] == "audio" for s in j["streams"])
    return v["width"], v["height"], num / den, float(j["format"]["duration"]), has_audio


def wrap(draw, text, font, max_w):
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if cur and draw.textlength(trial, font=font) > max_w:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    return lines + [cur]


def ease_out_back(x):
    c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def render_text(cue, W, font_path, fps, out_dir):
    """Write one RGBA PNG per frame for a strip WxH_strip; return strip height."""
    size = int(W * cue.get("size", 0.085))
    font = ImageFont.truetype(font_path, size)
    probe_draw = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    full = cue["text"]
    lines = wrap(probe_draw, full, font, W * 0.86)
    line_h = int(size * 1.18)
    strip_h = line_h * len(lines) + size  # room for squeeze overshoot
    n = max(1, round(cue.get("dur", 2.0) * fps))
    anim = cue.get("anim", "pop")
    rnd = random.Random(full)
    total_chars = sum(len(l) for l in lines)
    resolve_at = [rnd.uniform(0.15, 0.55) * (i + 1) / total_chars + 0.1 for i in range(total_chars)]

    for f in range(n):
        tt = f / fps
        p = tt / max(1e-6, cue.get("dur", 2.0))
        alpha = min(1.0, (n - f) / max(1, round(0.2 * fps)))  # fade out last 0.2 s
        sx = sy = 1.0
        shown = lines
        if anim == "typewriter":
            k = int(tt * 18) + 1  # ~18 chars/s
            shown, left = [], k
            for l in lines:
                shown.append(l[:max(0, left)])
                left -= len(l)
        elif anim == "scramble":
            shown, i = [], 0
            for l in lines:
                s = ""
                for ch in l:
                    s += ch if ch == " " or tt >= resolve_at[i] * 1.6 else rnd.choice(GLYPHS)
                    i += 1
                shown.append(s)
        elif anim == "squeeze":
            q = ease_out_back(min(1.0, tt / 0.35))
            sx, sy = 1.6 - 0.6 * q, 0.3 + 0.7 * q
        elif anim == "flicker":
            if tt < 0.45 and rnd.random() < 0.45:
                alpha *= 0.15
        elif anim == "pop":
            s = ease_out_back(min(1.0, tt / 0.2))
            sx = sy = max(0.01, s)

        layer = Image.new("RGBA", (W, strip_h), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        y = size // 2
        for li, line in enumerate(shown):
            ref_w = d.textlength(lines[li], font=font)  # anchor on final width: no jitter
            x = (W - ref_w) / 2
            stroke = max(2, size // 14)
            d.text((x + size * 0.04, y + size * 0.06), line, font=font, fill=(0, 0, 0, 150),
                   stroke_width=stroke, stroke_fill=(0, 0, 0, 150))
            d.text((x, y), line, font=font, fill=(255, 255, 255, 255),
                   stroke_width=stroke, stroke_fill=(10, 10, 10, 255))
            if anim == "typewriter" and 0 < p < 0.85 and line != lines[li] and (f // 8) % 2 == 0:
                cx = x + d.textlength(line, font=font) + size * 0.05
                d.rectangle([cx, y + size * 0.1, cx + size * 0.08, y + size * 1.05], fill=(255, 255, 255, 255))
            y += line_h
        if (sx, sy) != (1.0, 1.0):
            w2, h2 = max(1, int(W * sx)), max(1, int(strip_h * sy))
            scaled = layer.resize((w2, h2), Image.LANCZOS)
            layer = Image.new("RGBA", (W, strip_h), (0, 0, 0, 0))
            layer.alpha_composite(scaled.crop((max(0, (w2 - W) // 2), max(0, (h2 - strip_h) // 2),
                                               max(0, (w2 - W) // 2) + min(W, w2),
                                               max(0, (h2 - strip_h) // 2) + min(strip_h, h2))),
                                  (max(0, (W - w2) // 2), max(0, (strip_h - h2) // 2)))
        if alpha < 1:
            a = layer.getchannel("A").point(lambda v: int(v * alpha))
            layer.putalpha(a)
        layer.save(out_dir / f"{f:04d}.png")
    return strip_h


def main(cue_path):
    cfg = json.loads(Path(cue_path).read_text())
    base = Path(cue_path).resolve().parent
    src = str((base / cfg["input"]).resolve())
    dst = str((base / cfg["output"]).resolve())
    W, H, fps, dur, has_audio = probe(src)
    font = cfg.get("font") or next(p for p in FONTS if Path(p).exists())
    sfx = list(cfg.get("sfx", []))

    with tempfile.TemporaryDirectory() as tmp:
        args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", src]
        vf, last = [], "[0:v]"
        for i, cue in enumerate(cfg.get("texts", [])):
            d = Path(tmp) / f"t{i}"
            d.mkdir()
            strip_h = render_text(cue, W, font, fps, d)
            args += ["-framerate", f"{fps}", "-i", str(d / "%04d.png")]
            y = int(H * cue.get("y", 0.18)) - strip_h // 2
            vf.append(f"[{i + 1}:v]setpts=PTS-STARTPTS+{cue['t']}/TB[o{i}]")
            vf.append(f"{last}[o{i}]overlay=0:{y}:eof_action=pass[v{i}]")
            last = f"[v{i}]"
            if cue.get("sfx", True) and cue.get("anim", "pop") in PAIR:
                sfx.append({"t": cue["t"], "name": PAIR[cue["anim"]], "gain_db": -10,
                            "max_dur": cue.get("dur", 2.0)})

        n_in = 1 + len(cfg.get("texts", []))
        af, mix = [], []
        if has_audio:
            mix.append("[0:a]")
        for j, s in enumerate(sfx):
            args += ["-i", str(SFX_DIR / f"{s['name']}.wav")]
            ms = int(s["t"] * 1000)
            trim = f"atrim=0:{s['max_dur']}," if "max_dur" in s else ""
            af.append(f"[{n_in + j}:a]{trim}volume={s.get('gain_db', -8)}dB,"
                      f"aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[s{j}]")
            mix.append(f"[s{j}]")
        if mix:
            af.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,"
                      f"alimiter=limit=0.89[aout]" if has_audio else
                      f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{dur},"
                      f"alimiter=limit=0.89[aout]")
        graph = ";".join(vf + af) or "[0:v]null[vout]"
        args += ["-filter_complex", graph, "-map", last if vf else "[vout]"]
        args += ["-map", "[aout]"] if mix else []
        args += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                 "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{dur}", dst]
        subprocess.run(args, check=True)
    print(dst)


if __name__ == "__main__":
    main(sys.argv[1])
