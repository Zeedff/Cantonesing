"""Verify a CantoneSing device test archive without requiring Xcode."""
import json
import plistlib
import struct
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
APP = "Payload/App.app/"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify(archive, dist=None):
    with ZipFile(archive) as ipa:
        files = set(ipa.namelist())
        require(len(files) == len(ipa.namelist()), "Duplicate archive entries")
        require(ipa.testzip() is None, "IPA checksum failure")
        info = plistlib.loads(ipa.read(APP + "Info.plist"))
        version = json.loads((ROOT / "package.json").read_text())["version"]
        require(info["CFBundleIdentifier"] == "com.cantonesing.app", "Unexpected bundle ID")
        require(info["CFBundleShortVersionString"] == version, "Product version mismatch")
        require(info["CFBundleSupportedPlatforms"] == ["iPhoneOS"], "Expected an iPhoneOS build")
        require(info.get("NSMicrophoneUsageDescription", "").strip(), "No microphone purpose")
        require(APP + "embedded.mobileprovision" not in files, "Unexpected provisioning profile")
        require(APP + "_CodeSignature/CodeResources" not in files, "Unexpected app signature")
        binary = ipa.getinfo(APP + info["CFBundleExecutable"])
        require(binary.file_size and (binary.external_attr >> 16) & 0o111, "Missing executable")
        # Release-iphoneos produces a thin little-endian 64-bit Mach-O for arm64.
        with ipa.open(binary) as executable:
            header = executable.read(16)
        require(len(header) == 16, "Truncated Mach-O")
        magic, cpu, _, kind = struct.unpack("<IIII", header)
        require((magic, cpu, kind) == (0xFEEDFACF, 0x0100000C, 2), "Expected arm64 Mach-O executable")
        for name in ("Assets.car", "capacitor.config.json", "public/index.html",
                     "public/LICENSE", "public/NOTICE.md", "public/PRIVACY.md"):
            require(ipa.getinfo(APP + name).file_size, f"Empty resource: {name}")
        attribution = ("ATTRIBUTION.txt", "ATTRIBUTION-README.md")
        require(any(APP + "public/audio/jyutnet/" + name in files for name in attribution),
                "Missing jyutnet attribution")
        clips = [f for f in files if f.startswith(APP + "public/audio/jyutnet/") and f.endswith(".opus")]
        require(len(clips) >= 5358, f"Incomplete offline audio bank: {len(clips)}")
        if dist is not None:
            for path in dist.rglob("*"):
                if path.is_file():
                    name = APP + "public/" + path.relative_to(dist).as_posix()
                    require(ipa.read(name) == path.read_bytes(), f"Web asset mismatch: {name}")
        print(f"Verified iPhoneOS {version} ({info['CFBundleVersion']}), {len(clips)} syllables")


if __name__ == "__main__":
    verify(Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv) > 2 else None)
