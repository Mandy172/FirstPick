"""Create the offline FirstPick download from the reviewed project files."""

from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "FirstPick.zip"
DOWNLOAD_LINK = b'<a href="FirstPick.zip" download>Download source</a>'
SOURCE_FILES = (
    ".gitignore",
    ".nojekyll",
    "README.md",
    "index.html",
    "assets/app.js",
    "assets/bookmarks.js",
    "assets/flag.svg",
    "assets/landscape.js",
    "assets/sample.js",
    "assets/style.css",
    "docs/DEPLOYMENT.md",
    "docs/profile/firstpick-light.png",
    "docs/profile/firstpick-dark.png",
    "docs/audit/README.md",
    "docs/audit/desktop.png",
    "docs/audit/mobile.png",
    "docs/phase-2/README.md",
    "docs/phase-2/desktop.png",
    "docs/phase-2/issue-preview.png",
    "docs/phase-2/mobile.png",
    "docs/phase-2/test-results.txt",
    "docs/phase-2/verify.cjs",
    "scripts/package_source.py",
)


def build_archive():
    with TemporaryDirectory(dir=ROOT) as directory:
        temporary_archive = Path(directory) / ARCHIVE.name
        with ZipFile(temporary_archive, "w", ZIP_DEFLATED) as archive:
            for name in SOURCE_FILES:
                data = (ROOT / name).read_bytes()
                if name == "index.html":
                    data = data.replace(DOWNLOAD_LINK, b"FirstPick")
                archive.writestr(name, data)

        with ZipFile(temporary_archive) as archive:
            damaged = archive.testzip()
            if damaged:
                raise RuntimeError(f"Archive integrity check failed for {damaged}")
        temporary_archive.replace(ARCHIVE)
    print(f"Wrote {ARCHIVE.name} with {len(SOURCE_FILES)} files")


if __name__ == "__main__":
    build_archive()
