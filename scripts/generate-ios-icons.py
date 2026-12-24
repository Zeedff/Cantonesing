"""Build the iOS asset catalog from the existing CantoneSing brand drawing functions."""
from pathlib import Path
from runpy import run_path

from PIL import Image, ImageDraw

brand = run_path(str(Path(__file__).with_name("generate-android-icons.py")))
assets = brand["ROOT"] / "ios/App/App/Assets.xcassets"

# iOS applies its own corner mask. Fill the entire canvas with opaque paper.
icon = Image.new("RGB", (1024, 1024), brand["PAPER"][:3])
brand["draw_record"](ImageDraw.Draw(icon), 512, 512, 348)
icon.save(assets / "AppIcon.appiconset/AppIcon-512@2x.png")
for scale in (1, 2, 3):
    size = 480 * scale
    brand["splash"](size, size).save(assets / f"Splash.imageset/splash@{scale}x.png")
