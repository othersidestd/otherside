"""Why Everyone Looks Successful Except You (Duck Syndrome). Usage: python3 build.py <workdir>"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools/editorial"))
from build_lib import Timeline, build  # noqa: E402

W = Path(sys.argv[1])
tl = Timeline(str(W / "vo.mp3"), (W / "script.txt").read_text())
a, cut = tl.at, tl.cut_before

cuts = [0, cut("psychologists"), cut("picture"), cut("but", 15), cut("social"), cut("when", 29), cut("stop", 36),
        cut("focus"), round(tl.dur + 0.6, 2)]
scenes = [
    {"type": "cover", "chapter": "EFFORTLESS", "kicker": "DARK PSYCHOLOGY", "title": ["THEY LOOK", "*EFFORTLESS*"], "title_size": 150,
     "media": "phone.color.png", "stamp": "BARELY AFLOAT", "stamp_size": 96, "stamp_y": 1000, "stamp_at": a("afloat")},
    {"type": "serif", "chapter": "THE SYNDROME", "title": "DUCK", "subtitle": "*SYNDROME*", "scatter": ["CALM", "?", "SUCCESS"],
     "media": "duck.png", "sfx": [{"t": a("duck"), "name": "low_hit", "gain_db": -16}]},
    {"type": "polaroid", "chapter": "THE SURFACE", "media": "lake.png", "caption": "EXHIBIT / 2026 — 03", "label": "SURFACE",
     "lines": [{"k": "ON THE SURFACE IT LOOKS", "at": a("surface")}, {"h": "PEACEFUL,", "at": a("peaceful")},
               {"h": "GRACEFUL,", "at": a("graceful")}, {"hr": "UNBOTHERED.", "at": a("unbothered")}]},
    {"type": "serif", "chapter": "UNDERNEATH", "title": "UNDERNEATH,", "title_size": 118, "subtitle": "PADDLING *FURIOUSLY*",
     "scatter": ["PANIC", "?", "TIRED"], "media": "underwater.color.png",
     "tags": [{"text": "PADDLING", "at": a("paddling")}, {"text": "JUST TO NOT SINK", "at": a("sinking")}]},
    {"type": "polaroid", "chapter": "THE FEED", "media": "reel.color.png", "caption": "EXHIBIT / 2026 — 05", "label": "FILTERED",
     "lines": [{"k": "YOUR BEHIND-THE-SCENES", "at": a("messy")}, {"h": "STRUGGLE", "at": a("struggle")},
               {"k": "VS THEIR FILTERED", "at": a("filtered")}, {"hr": "HIGHLIGHT REEL", "at": a("highlight")}]},
    {"type": "cards", "chapter": "NOT BROKEN",
     "cards": [{"style": "black", "text": "BEHIND?", "meta": "FEEL LIKE YOU'RE FALLING", "at": a("falling")},
               {"style": "red", "text": "NOT BROKEN.", "at": a("broken")},
               {"style": "white", "text": "THE SURFACE", "meta": "YOU'RE ONLY SEEING", "at": a("surface", 33)},
               {"style": "black", "text": "THEIR LAKE.", "meta": "OF SOMEONE ELSE'S", "at": a("lake", 33)}]},
    {"type": "serif", "chapter": "ILLUSION", "title": "ILLUSION,", "title_size": 185, "subtitle": "STOP *MEASURING* AGAINST IT",
     "scatter": ["LIKES", "?", "FOLLOWERS"], "media": "ruler.color.png", "sfx": [{"t": a("stop", 36), "name": "low_hit", "gain_db": -16}]},
    {"type": "cards", "chapter": "YOUR LAKE",
     "cards": [{"style": "black", "text": "OWN LANE", "meta": "FOCUS ON YOUR", "at": a("focus")},
               {"style": "white", "text": "KEEP PADDLING", "at": a("keep")},
               {"style": "red", "text": "THE WORK", "meta": "TRUST", "at": a("trust")},
               {"style": "black", "text": "NO ONE SEES.", "at": a("no", 43)}]},
]
build(tl, cuts, scenes, W / "project.json", theme="dark", series="DARK PSYCHOLOGY / 2026", output="duck_syndrome.mp4",
      audio={"voice": "vo.mp3", "music": str(Path(__file__).resolve().parents[2] / "assets/licensed/bed_the_unknown.wav"), "music_db": -20},
      archive=["lake.png", "reel.color.png", "phone.color.png"])
print("ok", [round(c, 2) for c in cuts])
