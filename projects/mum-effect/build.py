"""Build bed.wav + project.json for the Mum Effect video from VO pauses and the script."""
import json
import re
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
SR = 48000

# ---- dark ambient bed: A-minor drone, slow swell, soft heartbeat ----
d = 46.0
t = np.arange(int(SR * d)) / SR
pad = sum(a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.07 * t * (k + 1)))
          for k, (f, a) in enumerate([(55, .5), (55.4, .4), (82.4, .3), (130.8, .18), (164.8, .1)]))
pad *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 11) ** 2
beat = np.zeros_like(t)
for b in np.arange(0.4, d, 1.25):
    for off, g in ((0, 1), (0.22, .6)):
        s = int(SR * (b + off))
        x = np.arange(int(SR * .18)) / SR
        hit = np.sin(2 * np.pi * 48 * x) * np.exp(-x / .05) * g
        beat[s:s + len(hit)] += hit[: len(beat) - s]
bed = pad * 0.5 + beat * 0.5
bed *= np.minimum(1, t / 2) * np.minimum(1, (d - t) / 2)
bed = bed / np.abs(bed).max() * 0.8
with wave.open(str(HERE / "bed.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((bed * 32767).astype("<i2").tobytes())

# ---- word timings: 13 speech segments (silencedetect -35 dB) <-> 13 script clauses ----
SEG = [(0.0, 4.81), (5.31, 11.70), (12.18, 13.54), (13.79, 16.25), (16.93, 21.74), (22.29, 24.16), (24.39, 25.70),
       (26.31, 29.49), (29.87, 32.58), (32.99, 35.27), (35.67, 37.49), (38.00, 39.74), (40.15, 44.27)]
CLAUSES = [
    "There is a silent killer in relationships and workplaces called the Mum Effect.",
    "It happens when people withhold bad news or uncomfortable truths just to avoid conflict or protect someone's feelings.",
    "You think you're being polite,",
    "but you're actually creating a ticking time bomb.",
    "Imagine smelling smoke in a crowded theater and staying quiet because you don't want to ruin the movie.",
    "By the time everyone sees the flames,",
    "it's too late to escape.",
    "Real care isn't keeping the peace at the expense of the truth.",
    "Whether it's with your partner, your team, or your friends,",
    "withholding hard feedback doesn't protect them—",
    "it robs them of the chance to grow.",
    "Stop sugarcoating reality.",
    "Speak the truth with empathy before silence destroys what you're trying to save.",
]
WORDS = []  # (word, abs_time)
for (a, b), text in zip(SEG, CLAUSES):
    ws = text.replace("—", " ").split()
    wt = [len(re.sub(r"\W", "", w)) + 2 for w in ws]  # rough syllable weight
    pos = a + 0.04
    for w, k in zip(ws, wt):
        WORDS.append((w, round(pos, 3)))
        pos += (b - a - 0.08) * k / sum(wt)


def at(word, after=0.0):
    """Absolute time of first spoken word matching `word` after time `after`."""
    return next(tm for w, tm in WORDS if tm >= after and re.sub(r"\W", "", w).lower().startswith(word.lower()))


CUTS = [0, 5.06, 11.94, 16.59, 22.02, 26.0, 29.68, 35.47, 37.75, 45.3]
S = lambda i: CUTS[i]
rel = lambda word, i, lead=0.08: round(max(0.05, at(word, S(i)) - S(i) - lead), 2)

scenes = [
    {"type": "cover", "chapter": "THE MUM EFFECT", "kicker": "DARK PSYCHOLOGY", "title": ["THE MUM", "*EFFECT*"], "title_size": 200,
     "media": "cover.color.png", "stamp": "SILENT KILLER", "stamp_y": 1010, "stamp_at": rel("silent", 0)},
    {"type": "serif", "chapter": "SILENCE", "title": "SILENCE,", "title_size": 190, "subtitle": "TO AVOID *CONFLICT* . . .",
     "scatter": ["BAD NEWS", "?", "FEEDBACK", "TRUTH", "?", "CONFLICT"], "media": "envelope.color.png",
     "polaroid": "cover.color.png", "polaroid_label": "MUM",
     "tags": [{"text": "BAD NEWS", "at": rel("bad", 1)}, {"text": "HARD TRUTHS", "at": rel("uncomfortable", 1)}]},
    {"type": "polaroid", "chapter": "TIME BOMB", "media": "bomb.color.png", "caption": "EXHIBIT / 2026 — 03", "label": "WARNING",
     "lines": [{"k": "YOU THINK YOU'RE", "at": rel("think", 2)}, {"h": "BEING POLITE", "at": rel("polite", 2, .25)},
               {"k": "BUT YOU'RE CREATING", "at": rel("but", 2)}, {"hr": "A TIME BOMB.", "at": rel("ticking", 2, .2)}],
     "sfx": [{"t": rel("ticking", 2, 0), "name": "counting", "gain_db": -12}]},
    {"type": "serif", "chapter": "THE THEATER", "title": "SMOKE,", "subtitle": "IN A *CROWDED* THEATER",
     "scatter": ["SHH", "?", "QUIET", "MOVIE", "…"], "media": "theater.png",
     "tags": [{"text": "STAY QUIET", "at": rel("staying", 3)}, {"text": "DON'T RUIN THE MOVIE", "at": rel("ruin", 3)}]},
    {"type": "polaroid", "chapter": "TOO LATE", "media": "flames.color.png", "caption": "EXHIBIT / 2026 — 05", "label": "ESCAPE",
     "lines": [{"k": "BY THE TIME EVERYONE SEES", "at": rel("by", 4)}, {"h": "THE FLAMES,", "at": rel("flames", 4, .25)},
               {"hr": "IT'S TOO LATE.", "at": rel("late", 4, .25)}],
     "sfx": [{"t": rel("flames", 4, 0.3), "name": "fire_ignite", "gain_db": -12, "dur": 2.5}, {"t": rel("late", 4, 0), "name": "low_hit", "gain_db": -18}]},
    {"type": "cards", "chapter": "REAL CARE",
     "cards": [{"style": "black", "text": "REAL CARE", "at": rel("real", 5)},
               {"style": "red", "text": "≠", "big": True, "meta": "ISN'T", "at": rel("isn", 5)},
               {"style": "white", "text": "THE PEACE", "meta": "KEEPING", "at": rel("keeping", 5)},
               {"style": "black", "text": "THE TRUTH.", "meta": "AT THE EXPENSE OF", "at": rel("truth", 5, .3)}]},
    {"type": "polaroid", "chapter": "THE PEOPLE", "media": "people.color.png", "caption": "EXHIBIT / 2026 — 07", "label": "FEEDBACK",
     "lines": [{"k": "YOUR PARTNER. YOUR TEAM.", "at": rel("partner", 6)}, {"k": "YOUR FRIENDS.", "at": rel("friends", 6)},
               {"h": "SILENCE", "at": rel("withholding", 6)}, {"hr": "DOESN'T PROTECT", "at": rel("protect", 6, .25)},
               {"h": "THEM.", "at": rel("them", 6, .1)}]},
    {"type": "serif", "chapter": "GROWTH", "title": "ROBBED,", "title_size": 200, "subtitle": "OF THE CHANCE TO *GROW*",
     "scatter": ["GROW", "?", "LEARN"], "media": "sprout.png",
     "sfx": [{"t": rel("robs", 7, 0), "name": "low_hit", "gain_db": -18}]},
    {"type": "cards", "chapter": "THE TRUTH",
     "cards": [{"style": "black", "text": "STOP", "at": rel("stop", 8)},
               {"style": "red", "text": "SUGARCOATING", "at": rel("sugarcoating", 8)},
               {"style": "white", "text": "THE TRUTH", "meta": "SPEAK", "at": rel("speak", 8)},
               {"style": "black", "text": "WITH EMPATHY.", "at": rel("empathy", 8, .2)}],
     "sfx": [{"t": rel("destroys", 8, 0), "name": "low_hit", "gain_db": -18}]},
]
for i, sc in enumerate(scenes):
    sc["dur"] = round(CUTS[i + 1] - CUTS[i], 3)
    sc["sub_words"] = [[w, round(tm - CUTS[i], 3)] for w, tm in WORDS if CUTS[i] <= tm < CUTS[i + 1]]

proj = {"theme": "dark", "series": "DARK PSYCHOLOGY / 2026", "output": "mum_effect.mp4",
        "audio": {"voice": "vo.mp3", "music": "/home/user/otherside/assets/licensed/bed_the_unknown.wav", "music_db": -20},
        "archive": ["bomb.color.png", "people.color.png", "envelope.color.png", "sugar.png", "flames.color.png"],
        "scenes": scenes}
(HERE / "project.json").write_text(json.dumps(proj, indent=2, ensure_ascii=False))
print(len(WORDS), "words;", sum(s["dur"] for s in scenes), "s")
