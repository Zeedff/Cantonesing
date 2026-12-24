"""Exercise IPA validation on Linux with temporary ZIP fixtures, no Xcode required."""
import json
import plistlib
import unittest
from io import BytesIO
from tempfile import TemporaryDirectory
from pathlib import Path
from zipfile import ZipFile, ZipInfo

from verify_ipa import APP, ROOT, verify


def fixture(*, platform="iPhoneOS", count=5358, version=None, credit="ATTRIBUTION.txt"):
    data = BytesIO()
    with ZipFile(data, "w") as archive:
        info = plistlib.loads((ROOT / "ios/App/App/Info.plist").read_bytes())
        info.update(
            CFBundleIdentifier="com.cantonesing.app", CFBundleExecutable="App",
            CFBundleVersion="1", CFBundleSupportedPlatforms=[platform],
            CFBundleShortVersionString=version or json.loads((ROOT / "package.json").read_text())["version"],
        )
        archive.writestr(APP + "Info.plist", plistlib.dumps(info))
        binary = ZipInfo(APP + "App")
        binary.external_attr = 0o100755 << 16
        archive.writestr(binary, b"fixture")
        for name in ("Assets.car", "capacitor.config.json", "public/index.html",
                     "public/LICENSE", "public/NOTICE.md", "public/PRIVACY.md"):
            archive.writestr(APP + name, b"fixture")
        bank = APP + "public/audio/jyutnet/"
        archive.writestr(bank + credit, b"fixture")
        for n in range(count):
            archive.writestr(f"{bank}{n}.opus", b"fixture")
    return data


class TestIPA(unittest.TestCase):
    def test_accept_current_and_legacy_attribution(self):
        for name in ("ATTRIBUTION.txt", "ATTRIBUTION-README.md"):
            verify(fixture(credit=name))

    def test_reject_invalid_builds(self):
        for params, reason in [
            (dict(platform="iPhoneSimulator"), "iPhoneOS"),
            (dict(version="invalid"), "version mismatch"),
            (dict(count=5357), "Incomplete offline"),
            (dict(credit="unknown"), "Missing jyutnet"),
        ]:
            with self.subTest(params=params), self.assertRaisesRegex(ValueError, reason):
                verify(fixture(**params))

    def test_dist_comparison(self):
        with TemporaryDirectory() as folder:
            dist = Path(folder)
            (dist / "index.html").write_text("stale")
            with self.assertRaisesRegex(ValueError, "Web asset mismatch"):
                verify(fixture(), dist)


if __name__ == "__main__":
    unittest.main()
