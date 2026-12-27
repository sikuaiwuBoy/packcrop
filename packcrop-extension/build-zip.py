import os
import struct
import zipfile
import zlib

ROOT = os.path.dirname(os.path.abspath(__file__))
ICONS_DIR = os.path.join(ROOT, "icons")
os.makedirs(ICONS_DIR, exist_ok=True)


def make_png(size: int) -> bytes:
    """Generate a crisp PackCrop brand PNG icon (slate rounded square, white label, orange crop corners)."""
    raw = bytearray()
    for y in range(size):
        raw.append(0)  # filter type 0
        ny = y / max(1, size - 1)
        for x in range(size):
            nx = x / max(1, size - 1)
            # Base dark slate background #0F172A
            r, g, b, a = 15, 23, 42, 255

            # White label card center
            if 0.22 <= nx <= 0.78 and 0.18 <= ny <= 0.82:
                r, g, b = 248, 250, 252
                # Header bar inside label
                if 0.30 <= nx <= 0.70 and 0.28 <= ny <= 0.36:
                    r, g, b = 15, 23, 42
                # Barcode stripes
                if 0.30 <= nx <= 0.70 and 0.50 <= ny <= 0.72:
                    stripe = int((nx - 0.30) * 32)
                    if stripe % 2 == 0 and stripe % 5 != 0:
                        r, g, b = 15, 23, 42

            # Orange crop brackets #EA580C (top-left & bottom-right)
            thick = 0.08
            if (0.10 <= nx <= 0.34 and 0.10 <= ny <= 0.10 + thick) or (
                0.10 <= nx <= 0.10 + thick and 0.10 <= ny <= 0.34
            ):
                r, g, b = 234, 88, 12
            if (0.66 <= nx <= 0.90 and 0.90 - thick <= ny <= 0.90) or (
                0.90 - thick <= nx <= 0.90 and 0.66 <= ny <= 0.90
            ):
                r, g, b = 234, 88, 12

            raw.extend((r, g, b, a))

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack("!IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


for s in (16, 48, 128):
    with open(os.path.join(ICONS_DIR, f"icon{s}.png"), "wb") as f:
        f.write(make_png(s))

zip_path = os.path.join(ROOT, "packcrop-extension-v1.0.0.zip")
include_files = [
    "manifest.json",
    "popup.html",
    "popup.css",
    "popup.js",
    "icons/icon16.png",
    "icons/icon48.png",
    "icons/icon128.png",
]
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for rel in include_files:
        zf.write(os.path.join(ROOT, rel), rel)

print(f"Built {zip_path} ({os.path.getsize(zip_path)} bytes)")
