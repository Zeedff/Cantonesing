#!/usr/bin/env python3
"""Generate CantoneSing Android launcher icons and splash images.

Design brief: a vinyl record on warm paper (record sleeve / lyric notebook).
Run from the repository root: python3 scripts/generate-android-icons.py
Requires Pillow (installed locally; not an app dependency).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

PAPER = (244, 235, 221, 255)
INK = (33, 26, 22, 255)
GROOVE = (59, 49, 42, 255)
VERMILION = (200, 85, 61, 255)

SERIF = "/usr/share/fonts/opentype/noto/NotoSerifCJK-SemiBold.ttc"

# Legacy launcher icons: (folder, size)
LEGACY = [
    ("mipmap-mdpi", 48),
    ("mipmap-hdpi", 72),
    ("mipmap-xhdpi", 96),
    ("mipmap-xxhdpi", 144),
    ("mipmap-xxxhdpi", 192),
]

# Adaptive foreground: 108dp canvas; mdpi is 108px.
FOREGROUND = [
    ("mipmap-mdpi", 108),
    ("mipmap-hdpi", 162),
    ("mipmap-xhdpi", 216),
    ("mipmap-xxhdpi", 324),
    ("mipmap-xxxhdpi", 432),
]

SPLASHES = [
    ("drawable/splash.png", 480, 320),
    ("drawable-land-mdpi/splash.png", 480, 320),
    ("drawable-land-hdpi/splash.png", 800, 480),
    ("drawable-land-xhdpi/splash.png", 1280, 720),
    ("drawable-land-xxhdpi/splash.png", 1600, 960),
    ("drawable-land-xxxhdpi/splash.png", 1920, 1280),
    ("drawable-port-mdpi/splash.png", 320, 480),
    ("drawable-port-hdpi/splash.png", 480, 800),
    ("drawable-port-xhdpi/splash.png", 720, 1280),
    ("drawable-port-xxhdpi/splash.png", 960, 1600),
    ("drawable-port-xxxhdpi/splash.png", 1280, 1920),
]


def draw_record(draw: ImageDraw.ImageDraw, cx: float, cy: float, radius: float) -> None:
    draw.ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius),
        fill=INK,
    )
    for factor in (0.84, 0.70, 0.56):
        r = radius * factor
        draw.ellipse(
            (cx - r, cy - r, cx + r, cy + r),
            outline=GROOVE,
            width=max(1, int(radius * 0.035)),
        )
    label = radius * 0.32
    draw.ellipse(
        (cx - label, cy - label, cx + label, cy + label),
        fill=VERMILION,
    )
    hole = radius * 0.075
    draw.ellipse(
        (cx - hole, cy - hole, cx + hole, cy + hole),
        fill=PAPER,
    )


def legacy_icon(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    inset = max(1, int(size * 0.02))
    draw.rounded_rectangle(
        (inset, inset, size - inset, size - inset),
        radius=int(size * 0.22),
        fill=PAPER,
    )
    draw_record(draw, size / 2, size / 2, size * 0.34)
    return image


def round_icon(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.ellipse((0, 0, size - 1, size - 1), fill=PAPER)
    draw_record(draw, size / 2, size / 2, size * 0.34)
    return image


def foreground(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_record(draw, size / 2, size / 2, size * 0.27)
    return image


def splash(width: int, height: int) -> Image.Image:
    image = Image.new("RGB", (width, height), PAPER[:3])
    draw = ImageDraw.Draw(image)
    short = min(width, height)
    radius = short * 0.10
    mark_cy = height * 0.43
    draw_record(draw, width / 2, mark_cy, radius)

    font_size = max(18, int(short * 0.065))
    font = ImageFont.truetype(SERIF, font_size)
    text = "CantoneSing"
    box = draw.textbbox((0, 0), text, font=font)
    text_width = box[2] - box[0]
    text_height = box[3] - box[1]
    draw.text(
        (width / 2 - text_width / 2, mark_cy + radius + short * 0.06),
        text,
        font=font,
        fill=INK[:3],
    )
    # Thin rule under the wordmark, like a lyric notebook margin.
    rule_y = mark_cy + radius + short * 0.06 + text_height + short * 0.045
    draw.line(
        (width / 2 - text_width * 0.36, rule_y, width / 2 + text_width * 0.36, rule_y),
        fill=(200, 185, 164),
        width=max(1, int(short * 0.003)),
    )
    return image


def main() -> None:
    for folder, size in LEGACY:
        target = RES / folder
        target.mkdir(parents=True, exist_ok=True)
        legacy_icon(size).save(target / "ic_launcher.png")
        round_icon(size).save(target / "ic_launcher_round.png")
    for folder, size in FOREGROUND:
        target = RES / folder
        target.mkdir(parents=True, exist_ok=True)
        foreground(size).save(target / "ic_launcher_foreground.png")
    for relative, width, height in SPLASHES:
        target = RES / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        splash(width, height).save(target)
    print(f"generated launcher icons and {len(SPLASHES)} splash images")


if __name__ == "__main__":
    main()
