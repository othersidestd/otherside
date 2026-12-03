"""Why You Should NEVER Shrink Yourself to Fit In. Usage: python3 build.py <workdir>"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools/editorial"))
from build_lib import Timeline, build  # noqa: E402

W = Path(sys.argv[1])
tl = Timeline(str(W / "vo.mp3"), (W / "script.txt").read_text())
a, cut = tl.at, tl.cut_before

cuts = [0, cut("you", 4), cut("here"), cut("think"), cut("the", 28), cut("stop"), cut("stand"), round(tl.dur + 0.6, 2)]
scenes = [
    {"type": "cover", "chapter": "DIMMED", "kicker": "DARK PSYCHOLOGY", "title": ["DON'T", "*SHRINK*"],
     "media": "cover.color.png", "stamp": "DIMMED", "stamp_y": 1060, "stamp_at": a("dimmed")},
    {"type": "polaroid", "chapter": "FITTING IN", "media": "shrink.color.png", "caption": "EXHIBIT / 2026 — 02", "label": "SMALLER",
     "lines": [{"k": "YOU DOWNPLAY", "at": a("downplay")}, {"h": "YOUR WINS,", "at": a("wins")},
               {"k": "HOLD BACK", "at": a("hold")}, {"h": "YOUR IDEAS,", "at": a("ideas")},
               {"hr": "JUST TO FIT IN.", "at": a("fit")}]},
    {"type": "serif", "chapter": "HARSH TRUTH", "title": "TRUTH,", "subtitle": "THE *HARSH* ONE", "scatter": ["SMALL", "?", "QUIET"],
     "media": "overlooked.png",
     "tags": [{"text": "NO RESPECT", "at": a("respect")}, {"text": "OVERLOOKED", "at": a("overlook")}],
     "sfx": [{"t": a("harsh"), "name": "low_hit", "gain_db": -16}]},
    {"type": "polaroid", "chapter": "THE TREE", "media": "tree.color.png", "caption": "EXHIBIT / 2026 — 04", "label": "BUILT TO GROW",
     "lines": [{"k": "A TALL TREE DOESN'T", "at": a("tall")}, {"h": "APOLOGIZE.", "at": a("apologize")},
               {"k": "IT GROWS", "at": a("grows")}, {"hr": "TOWARD THE SUN", "at": a("sun")}]},
    {"type": "cards", "chapter": "RIGHT PEOPLE",
     "cards": [{"style": "black", "text": "RIGHT PEOPLE", "meta": "THE", "at": a("right")},
               {"style": "white", "text": "PLAY SMALL", "meta": "WON'T ASK YOU TO", "at": a("play")},
               {"style": "red", "text": "RISE", "meta": "THEY", "at": a("rise")},
               {"style": "black", "text": "YOUR LEVEL.", "meta": "TO MEET", "at": a("level")}]},
    {"type": "serif", "chapter": "AUTHENTIC", "title": "APPROVAL,", "title_size": 175, "subtitle": "ISN'T WORTH *YOU*",
     "scatter": ["LIKES", "?", "FIT IN"], "media": "scale.color.png",
     "tags": [{"text": "STOP TRADING", "at": a("trading")}]},
    {"type": "cards", "chapter": "STAND TALL",
     "cards": [{"style": "black", "text": "STAND TALL", "at": a("stand")},
               {"style": "red", "text": "TAKE UP SPACE", "at": a("take")},
               {"style": "white", "text": "WALK AWAY.", "meta": "LET THE WRONG CROWD", "at": a("walk")}],
     "sfx": [{"t": a("walk"), "name": "low_hit", "gain_db": -16}]},
]
build(tl, cuts, scenes, W / "project.json", theme="dark", series="DARK PSYCHOLOGY / 2026", output="never_shrink.mp4",
      audio={"voice": "vo.mp3", "music": str(Path(__file__).resolve().parents[2] / "assets/licensed/bed_the_unknown.wav"), "music_db": -20},
      archive=["shrink.color.png", "tree.color.png", "cover.color.png"])
print("ok", [round(c, 2) for c in cuts])
