"""Helpers to turn (VO + script) into an editorial project.json.

align(): word timings without a speech model. Speech segments come from ffmpeg silencedetect;
words are spread over speech time by length, and every pause is pinned to the nearest
punctuation boundary so phrases start and end on the real pauses.
"""
import json
import re
import subprocess

import numpy as np


def segments(vo, db=-35, min_sil=0.18):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", vo, "-af", f"silencedetect=n={db}dB:d={min_sil}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo],
                               capture_output=True, text=True).stdout)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    segs, s = [], 0.0
    for a, b in zip(starts, ends + [dur]):
        if a - s > 0.05:
            segs.append((s, a))
        s = b
    if dur - s > 0.15:
        segs.append((s, dur))
    return segs, dur


def align(vo, text):
    segs, dur = segments(vo)
    words = text.replace("—", " — ").split()
    words = [w for w in words if w != "—"]
    wt = np.array([len(re.sub(r"\W", "", w)) + 2 for w in words], float)
    cw = np.concatenate([[0], np.cumsum(wt)])  # word boundary positions in "weight space"
    speech = np.array([b - a for a, b in segs])
    cs = np.concatenate([[0], np.cumsum(speech)])  # speech-time position of each segment start
    n, K = len(words), len(segs)
    punct = {i + 1 for i, w in enumerate(words[:-1]) if re.search(r"[.,?!:;]$", w)}
    dash, c = set(), 0  # word boundaries where the script has a dash
    for tok in text.replace("—", " — ").split():
        if tok == "—":
            dash.add(c)
        else:
            c += 1
    rate = cw[-1] / cs[-1]
    # DP: give each speech segment a contiguous word span so the speaking rate stays even;
    # a span ending without punctuation costs extra (a breath pause mid-clause is rare in TTS).
    INF = 1e18
    f = np.full((K + 1, n + 1), INF)
    back = np.zeros((K + 1, n + 1), int)
    f[0][0] = 0
    for k in range(1, K + 1):
        for j in range(1, n + 1):
            for i in range(k - 1, j):
                if f[k - 1][i] >= INF:
                    continue
                r = (cw[j] - cw[i]) / speech[k - 1]
                c = np.log(r / rate) ** 2 + (0 if j == n or j in punct or j in dash else 0.6)
                if f[k - 1][i] + c < f[k][j]:
                    f[k][j], back[k][j] = f[k - 1][i] + c, i
    bounds, j = [n], n
    for k in range(K, 0, -1):
        j = back[k][j]
        bounds.append(j)
    bounds = bounds[::-1]  # word index where each segment starts
    anchors = [(cw[bounds[k]], cs[k]) for k in range(K)] + [(cw[-1], cs[-1])]
    aw, at_ = zip(*anchors)
    sp = np.interp(cw[:-1], aw, at_)  # speech-time of each word start

    def real(t):  # speech-time -> clock time (skip the silences)
        k = min(np.searchsorted(cs, t, side="right") - 1, len(segs) - 1)
        return segs[k][0] + (t - cs[k])

    return [(w, round(real(t) + 0.02, 3)) for w, t in zip(words, sp)], segs, dur


class Timeline:
    def __init__(self, vo, text):
        self.words, self.segs, self.dur = align(vo, text)

    def at(self, word, after=0.0):
        for w, t in self.words:
            if t >= after - 1e-6 and re.sub(r"\W", "", w).lower().startswith(re.sub(r"\W", "", word).lower()):
                return t
        raise KeyError(f"{word!r} not spoken after {after}s")

    def cut_before(self, word, after=0.0):
        """Scene cut in the middle of the pause right before `word` (or just before it if no pause)."""
        t = self.at(word, after)
        gaps = [(b, c) for (a, b), (c, d) in zip(self.segs, self.segs[1:]) if b <= t + 0.05]
        if gaps and t - gaps[-1][1] < 0.4:
            return round((gaps[-1][0] + gaps[-1][1]) / 2, 3)
        return round(t - 0.12, 3)


def build(tl, cuts, scenes, out_path, **proj):
    """cuts: scene start times incl. 0 and the final end. Element `at` values in scenes are absolute
    seconds and are converted to scene-relative here (keys: stamp_at, at, t)."""
    assert len(cuts) == len(scenes) + 1
    for i, sc in enumerate(scenes):
        s0 = cuts[i]
        sc["dur"] = round(cuts[i + 1] - s0, 3)
        rel = lambda t: round(max(0.05, t - s0), 2)
        if "stamp_at" in sc:
            sc["stamp_at"] = rel(sc["stamp_at"])
        for key in ("lines", "cards", "tags"):
            for el in sc.get(key, []):
                if isinstance(el, dict) and "at" in el:
                    el["at"] = rel(el["at"])
        for s in sc.get("sfx", []):
            s["t"] = round(s["t"] - s0, 2)
        sc["sub_words"] = [[w, round(t - s0, 3)] for w, t in tl.words if s0 <= t < cuts[i + 1]]
    proj["scenes"] = scenes
    with open(out_path, "w") as f:
        json.dump(proj, f, indent=2, ensure_ascii=False)
    return proj


if __name__ == "__main__":  # self-check against the hand-aligned Mum Effect timings
    import sys
    words, segs, _ = align(sys.argv[1], open(sys.argv[2]).read())
    print(len(segs), "segments;", " ".join(f"{w}@{t}" for w, t in words[:12]))
