"""Synthesize the 10-SFX editing kit as royalty-free WAVs (48 kHz mono).

Usage: python3 tools/shorts_fx/sfx.py [out_dir]   (default: assets/sfx)
"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, attack=0.005, decay=0.2):
    x = np.arange(n) / SR
    return np.minimum(x / attack, 1) * np.exp(-x / decay)


def noise(d):
    return rng.uniform(-1, 1, int(SR * d))


def lowpass(x, a):  # one-pole; a in (0,1), smaller = darker
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def sweep(f0, f1, d):
    f = np.geomspace(f0, f1, int(SR * d))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def tick(d=0.04, f=2400):
    x = t(d)
    return (np.sin(2 * np.pi * f * x) + 0.4 * noise(d)) * env(len(x), 0.001, 0.008)


def counting():  # 3 ticks + higher final "ding": countdowns, numbers, lists
    out = np.zeros(int(SR * 1.6))
    for k in range(3):
        s = int(SR * 0.4 * k)
        out[s:s + int(SR * 0.04)] += tick()
    x = t(0.4)
    ding = (np.sin(2 * np.pi * 1760 * x) + 0.3 * np.sin(2 * np.pi * 3520 * x)) * env(len(x), 0.002, 0.12)
    s = int(SR * 1.2)
    out[s:s + len(ding)] += ding
    return out


def glitch():  # bit-crushed stutter: errors, digital text, cuts
    d = 0.45
    x = noise(d) * 0.6 + 0.6 * np.sign(np.sin(2 * np.pi * 180 * t(d)))
    gate = np.repeat(rng.integers(0, 2, int(d * 40)), int(SR / 40))[: len(x)]
    x = x[: len(gate)] * gate
    return np.round(x * 6) / 6 * env(len(x), 0.001, 0.4)


def whoosh():  # band-swept noise: transitions, scene changes
    d = 0.8
    n = noise(d)
    a = np.linspace(0.02, 0.5, len(n)) ** 1.5
    y = np.empty_like(n)
    acc = 0.0
    for i, v in enumerate(n):
        acc += a[i] * (v - acc)
        y[i] = acc
    shape = np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2
    return y * shape * 2.5


def soft_whoosh():  # airy, dark, slow-in/slow-out pass-by: smooth transition under VO
    d = 1.1
    n = noise(d)
    x = np.linspace(0, 1, len(n))
    a = 0.015 + 0.10 * np.sin(np.pi * x) ** 2  # cutoff rises then falls; stays below ~1.5 kHz
    y = np.empty_like(n)
    acc = acc2 = 0.0
    for i, v in enumerate(n):
        acc += a[i] * (v - acc)
        acc2 += a[i] * (acc - acc2)  # 2nd pole: no hiss on top
        y[i] = acc2
    return y * np.sin(np.pi * x) ** 2.5


def metallic_riser():  # rising inharmonic tone: build-up before a reveal
    d = 2.0
    x = sum(sweep(f, f * 4, d) / (k + 1) for k, f in enumerate([220, 331, 497, 743]))
    return x * np.linspace(0, 1, len(x)) ** 2 * 0.5


def low_hit():  # sub thump + noise burst: impact on a key word/number
    d = 1.2
    x = sweep(110, 35, d) * env(int(SR * d), 0.002, 0.35)
    return x + lowpass(noise(d), 0.08) * env(int(SR * d), 0.001, 0.05) * 2


def camera_flash():  # bright charge whine + click: reveal, "screenshot" moment
    d = 0.6
    whine = sweep(2000, 9000, 0.35) * np.linspace(0, 0.3, int(SR * 0.35))
    out = np.zeros(int(SR * d))
    out[: len(whine)] += whine
    s = len(whine)
    c = noise(0.05) * env(int(SR * 0.05), 0.0005, 0.01)
    out[s:s + len(c)] += c
    return out


def flash_shutter():  # flash followed by mechanical double-click shutter
    out = np.concatenate([camera_flash(), np.zeros(int(SR * 0.3))])
    for off in (0.62, 0.72):
        s = int(SR * off)
        c = lowpass(noise(0.03), 0.4) * env(int(SR * 0.03), 0.0005, 0.006) * 1.5
        out[s:s + len(c)] += c
    return out


def page_flip():  # papery noise swish: next point, list item, new section
    d = 0.35
    n = lowpass(noise(d), 0.35) - lowpass(noise(d), 0.02)
    shape = np.exp(-((np.linspace(-1, 1, len(n))) ** 2) * 6)
    return n * shape * 2


def shine():  # sparkle arpeggio: highlight, money, "the good part"
    out = np.zeros(int(SR * 1.0))
    for k, f in enumerate([2093, 2637, 3136, 4186]):
        x = t(0.5)
        s = int(SR * 0.06 * k)
        out[s:s + len(x)] += np.sin(2 * np.pi * f * x) * env(len(x), 0.002, 0.15) * 0.4
    return out


def pop():  # short bubble pop: text/emoji/sticker appearing
    d = 0.15
    return sweep(300, 1200, d) * env(int(SR * d), 0.001, 0.03)


def typing():  # 16 uneven keystrokes over ~1.6 s: pairs with typewriter text
    out = np.zeros(int(SR * 1.7))
    pos = 0.0
    for _ in range(16):
        s = int(SR * pos)
        k = tick(0.03, rng.uniform(1500, 3200)) * rng.uniform(0.6, 1)
        out[s:s + len(k)] += k
        pos += rng.uniform(0.06, 0.13)
    return out


def stretch():  # rubbery pitch bend down-up: pairs with squeeze text
    d = 0.4
    f = np.concatenate([np.geomspace(420, 140, int(SR * 0.22)), np.geomspace(140, 600, int(SR * 0.18))])
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * env(len(x), 0.01, 0.25)


def data_beeps():  # retro terminal bleeps: pairs with scramble text
    out = np.zeros(int(SR * 0.8))
    for k in range(10):
        x = t(0.05)
        b = np.sign(np.sin(2 * np.pi * rng.choice([880, 1175, 1568, 2093]) * x)) * 0.5
        s = int(SR * 0.07 * k)
        out[s:s + len(x)] += b * env(len(x), 0.001, 0.03)
    return out


KIT = {
    "counting": counting,
    "glitch": glitch,
    "whoosh": whoosh,
    "soft_whoosh": soft_whoosh,
    "metallic_riser": metallic_riser,
    "low_hit": low_hit,
    "camera_flash": camera_flash,
    "flash_shutter": flash_shutter,
    "page_flip": page_flip,
    "shine": shine,
    "pop": pop,
    "typing": typing,
    "stretch": stretch,
    "data_beeps": data_beeps,
}


def write(path, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.89  # ~ -1 dBFS peak
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "assets/sfx")
    out.mkdir(parents=True, exist_ok=True)
    for name, fn in KIT.items():
        write(out / f"{name}.wav", fn())
        print(out / f"{name}.wav")
