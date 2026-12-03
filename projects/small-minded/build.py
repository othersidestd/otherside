"""Why Small-Minded People Always Reject New Ideas. Usage: python3 build.py <workdir>"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools/editorial"))
from build_lib import Timeline, build  # noqa: E402

W = Path(sys.argv[1])
tl = Timeline(str(W / "vo.mp3"), (W / "script.txt").read_text())
a, cut = tl.at, tl.cut_before

cuts = [0, cut("it"), cut("and", 10), cut("think"), cut("when", 27), cut("don't", 32), cut("stay"), round(tl.dur + 0.6, 2)]
scenes = [
    {"type": "cover", "chapter": "NEW IDEAS", "kicker": "DARK PSYCHOLOGY", "title": ["NEW", "*IDEAS*"],
     "media": "bulb.color.png", "stamp": "REJECTED", "stamp_y": 1080, "stamp_at": a("reject")},
    {"type": "polaroid", "chapter": "THE OLD WAY", "media": "column.color.png", "caption": "EXHIBIT / 2026 — 02", "label": "FLAWED",
     "lines": [{"k": "IT'S NOT THAT THE IDEA", "at": a("idea", 3)}, {"h": "IS BAD.", "at": a("bad")},
               {"k": "IT EXPOSES THAT", "at": a("exposes")}, {"hr": "THE OLD WAY", "at": a("old")},
               {"h": "WAS FLAWED.", "at": a("flawed")}]},
    {"type": "serif", "chapter": "EGO", "title": "EGO,", "subtitle": "FRAGILE AS *GLASS*", "scatter": ["PRIDE", "?", "ME"],
     "media": "ego.color.png",
     "tags": [{"text": "TAKEN PERSONALLY", "at": a("personally")}, {"text": "ATTACK THE MESSENGER", "at": a("attack")},
              {"text": "PROTECT THE PRIDE", "at": a("protect")}]},
    {"type": "polaroid", "chapter": "THE CAPTAIN", "media": "ship.color.png", "caption": "EXHIBIT / 2026 — 04", "label": "LEAKING",
     "lines": [{"k": "AN OLD CAPTAIN REFUSING", "at": a("captain")}, {"hr": "TO FIX THE LEAK", "at": a("leaking")},
               {"h": "HE'D RATHER SINK", "at": a("sink")}, {"h": "THAN ADAPT.", "at": a("adapt")}],
     "sfx": [{"t": a("sink"), "name": "low_hit", "gain_db": -16}]},
    {"type": "cards", "chapter": "PUSHBACK",
     "cards": [{"style": "black", "text": "YOUR GROWTH", "at": a("growth")},
               {"style": "white", "text": "THREATENS", "meta": "FRESH PERSPECTIVE", "at": a("threatens")},
               {"style": "red", "text": "EXPECT", "meta": "SO", "at": a("expect")},
               {"style": "black", "text": "PUSHBACK.", "at": a("pushback")}]},
    {"type": "serif", "chapter": "VISION", "title": "VISION,", "subtitle": "DON'T *DOUBT* IT", "scatter": ["THEIR", "INSECURITY", "?"],
     "media": "eye.color.png", "tags": [{"text": "THEIR INSECURITY", "at": a("insecurity")}]},
    {"type": "cards", "chapter": "OUTGROW",
     "cards": [{"style": "white", "text": "HUMBLE", "meta": "STAY", "at": a("humble")},
               {"style": "black", "text": "KEEP LEARNING", "at": a("learning")},
               {"style": "red", "text": "BOLD", "meta": "AND", "at": a("bold")},
               {"style": "black", "text": "OUTGROW ROOMS", "meta": "WHERE EGO > PROGRESS", "at": a("outgrow")}],
     "sfx": [{"t": a("progress"), "name": "low_hit", "gain_db": -16}]},
]
build(tl, cuts, scenes, W / "project.json", theme="dark", series="DARK PSYCHOLOGY / 2026", output="small_minded.mp4",
      audio={"voice": "vo.mp3", "music": str(Path(__file__).resolve().parents[2] / "assets/licensed/bed_the_unknown.wav"), "music_db": -20},
      archive=["column.color.png", "ship.color.png", "bulb.color.png"])
print("ok", [round(c, 2) for c in cuts])
