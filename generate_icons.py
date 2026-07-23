"""Generate simple PNG icons for the extension."""
import struct
import zlib
from pathlib import Path


def png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def make_png(size: int, rgb=(56, 189, 248), bg=(15, 23, 42)) -> bytes:
    width = height = size
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        for x in range(width):
            margin = max(1, size // 8)
            if margin <= x < width - margin and margin <= y < height - margin:
                raw.extend(rgb)
            else:
                raw.extend(bg)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    return b"\x89PNG\r\n\x1a\n" + png_chunk(b"IHDR", ihdr) + png_chunk(b"IDAT", idat) + png_chunk(b"IEND", b"")


def main() -> None:
    icons_dir = Path(__file__).resolve().parent / "icons"
    icons_dir.mkdir(exist_ok=True)
    for size in (16, 48, 128):
        (icons_dir / f"icon{size}.png").write_bytes(make_png(size))
    print(f"Wrote icons to {icons_dir}")


if __name__ == "__main__":
    main()
