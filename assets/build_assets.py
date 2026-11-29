"""Prepare website image assets from the game's real screenshots.

- crops the UID / version footer strip out of every gameplay screenshot
- resizes to a web-friendly width and re-encodes as optimised PNG
- converts the launcher icon into real PNG + favicon sizes
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "android")
SHOTS = os.path.join(SRC, "shots")
OUT = os.path.join(ROOT, "website", "assets", "shots")
IMG = os.path.join(ROOT, "website", "assets", "img")
os.makedirs(OUT, exist_ok=True)
os.makedirs(IMG, exist_ok=True)

# screenshot file -> (output name, footer crop ratio, target width)
PICKS = {
    "05-towers.png": ("towers", 0.06, 1800),
    "02-home.png": ("home", 0.06, 1600),
    "09-game-wave.png": ("battle", 0.06, 1600),
    "04-story.png": ("story", 0.06, 1600),
    "23-rank-anim.png": ("rank", 0.06, 1600),
    "19-pass.png": ("pass", 0.06, 1600),
    "18-codex.png": ("codex", 0.06, 1600),
    "16-confront-siege.png": ("confront", 0.075, 1600),
}

for src_name, (out_name, crop, width) in PICKS.items():
    path = os.path.join(SHOTS, src_name)
    if not os.path.exists(path):
        print("missing:", src_name)
        continue
    im = Image.open(path).convert("RGB")
    w, h = im.size
    cut = int(h * crop)
    im = im.crop((0, 0, w, h - cut))
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dst = os.path.join(OUT, out_name + ".png")
    im.save(dst, "PNG", optimize=True)
    print(f"{out_name}.png  {im.width}x{im.height}  {os.path.getsize(dst)//1024} KB")

icon = Image.open(os.path.join(SRC, "icon-512.png")).convert("RGB")
icon = icon.resize((512, 512), Image.LANCZOS)
icon.save(os.path.join(IMG, "icon-512.png"), "PNG", optimize=True)
icon.resize((192, 192), Image.LANCZOS).save(os.path.join(IMG, "icon-192.png"), "PNG", optimize=True)
icon.resize((64, 64), Image.LANCZOS).save(os.path.join(IMG, "favicon.png"), "PNG", optimize=True)
print("icon ok")
