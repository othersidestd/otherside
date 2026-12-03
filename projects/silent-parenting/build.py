"""The Silent Parenting Mistake. Usage: python3 build.py <workdir>  (workdir has vo.mp3 + script.txt)"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools/editorial"))
from build_lib import Timeline, build  # noqa: E402

W = Path(sys.argv[1])
tl = Timeline(str(W / "vo.mp3"), (W / "script.txt").read_text())
a, cut = tl.at, tl.cut_before

cuts = [0, cut("too"), cut("think"), cut("kids", 20), cut("when", 25), cut("break"), cut("heal"), round(tl.dur + 0.6, 2)]
scenes = [
    {"type": "cover", "chapter": "UNHEALED", "kicker": "DARK PSYCHOLOGY", "title": ["UNHEALED", "*WOUNDS*"], "title_size": 165,
     "media": "cover.color.png", "stamp": "NOT A PUNCHING BAG", "stamp_size": 80, "stamp_y": 960, "stamp_at": a("punching")},
    {"type": "polaroid", "chapter": "THE BURDEN", "media": "burden.color.png", "caption": "EXHIBIT / 2026 — 02", "label": "CHILDHOOD",
     "lines": [{"k": "TOO MANY PARENTS UNLOAD", "at": a("unload")}, {"h": "STRESS,", "at": a("stress")},
               {"h": "BITTERNESS,", "at": a("bitterness")}, {"hr": "& REGRETS", "at": a("regrets")},
               {"k": "ONTO SHOULDERS TOO SMALL", "at": a("shoulders")}]},
    {"type": "serif", "chapter": "THE GLASS", "title": "GLASS,", "subtitle": "OF *CLEAN* WATER",
     "scatter": ["STRESS", "?", "ANGER", "FEAR", "?"], "media": "glass.png",
     "tags": [{"text": "MUDDY WATER", "at": a("muddy")}, {"text": "EVERY SINGLE DAY", "at": a("every")},
              {"text": "TOXIC", "at": a("toxic")}]},
    {"type": "cards", "chapter": "ABSORB",
     "cards": [{"style": "black", "text": "LISTEN", "meta": "KIDS DON'T JUST", "at": a("listen")},
               {"style": "white", "text": "ADVICE", "meta": "TO YOUR", "at": a("advice")},
               {"style": "red", "text": "ABSORB", "meta": "THEY", "at": a("absorb")},
               {"style": "black", "text": "SYSTEM.", "meta": "YOUR NERVOUS", "at": a("nervous")}]},
    {"type": "polaroid", "chapter": "TRAUMA", "media": "generations.color.png", "caption": "EXHIBIT / 2026 — 05", "label": "INHERITED",
     "lines": [{"k": "LOSING CONTROL ISN'T", "at": a("lose")}, {"h": "DISCIPLINE.", "at": a("discipline")},
               {"k": "IT'S PASSING DOWN", "at": a("passing")}, {"hr": "GENERATIONAL", "at": a("generational")},
               {"h": "TRAUMA.", "at": a("trauma")}]},
    {"type": "serif", "chapter": "THE CYCLE", "title": "BREAK,", "subtitle": "THE *CYCLE*", "scatter": ["YOU", "FIRST", "?"],
     "media": "chain.color.png", "sfx": [{"t": a("break"), "name": "low_hit", "gain_db": -16}]},
    {"type": "cards", "chapter": "SAFE HOME",
     "cards": [{"style": "black", "text": "HEAL", "meta": "YOUR TRIGGERS", "at": a("heal")},
               {"style": "white", "text": "REGULATE", "meta": "YOUR EMOTIONS", "at": a("regulate")},
               {"style": "red", "text": "SAFE HOME", "meta": "GIVE THEM A", "at": a("safe")},
               {"style": "black", "text": "BATTLEFIELD", "meta": "NOT A", "at": a("battlefield")}],
     "sfx": [{"t": a("battlefield"), "name": "low_hit", "gain_db": -16}]},
]
build(tl, cuts, scenes, W / "project.json", theme="dark", series="DARK PSYCHOLOGY / 2026", output="silent_parenting.mp4",
      audio={"voice": "vo.mp3", "music": str(Path(__file__).resolve().parents[2] / "assets/licensed/bed_the_unknown.wav"), "music_db": -20},
      archive=["burden.color.png", "generations.color.png", "glass.png"])
print("ok", [round(c, 2) for c in cuts])
