"""python web-packs/audit-swf.py SWF_DIRECTORY > web-packs/source-audit.json

Read extracted fighter SWFs only. Never run ActionScript or count root
frames as playable forms. Duplicate names must resolve to the same bytes.
"""
import hashlib
import json
import lzma
from pathlib import Path
import struct
import sys
import zlib


def inspect(data):
    size = int.from_bytes(data[4:8], "little") - 8
    if not 0 < size <= 512 * 1024**2:
        raise ValueError("Invalid uncompressed length")
    row = {"sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
    kind = data[:3]
    if kind == b"CWS":
        inflater = zlib.decompressobj()
        body = inflater.decompress(data[8:], size + 1)
        if not inflater.eof:
            row["warning"] = "incomplete zlib stream"
    elif kind == b"ZWS":
        stream = data[12:17] + size.to_bytes(8, "little") + data[17:]
        body = lzma.LZMADecompressor(format=lzma.FORMAT_ALONE).decompress(stream, size + 1)
    elif kind == b"FWS":
        body = data[8:]
    else:
        raise ValueError("Invalid signature")
    if len(body) != size:
        raise ValueError("Length mismatch")
    i = ((body[0] >> 3) * 4 + 12) // 8
    fps, frames = struct.unpack_from("<HH", body, i)
    i += 4
    row.update(fps=fps / 256, rootFrames=frames, sprites=0, sounds=0, abc=0)
    fields = {39: "sprites", 14: "sounds", 82: "abc"}
    while i + 2 <= size:
        header = struct.unpack_from("<H", body, i)[0]
        i += 2
        tag, length = header >> 6, header & 63
        if length == 63 and i + 4 <= size:
            length = struct.unpack_from("<I", body, i)[0]
            i += 4
        i += length
        if i > size:
            break
        if not tag:
            return row
        if tag in fields:
            row[fields[tag]] += 1
    row["endTagMissing"] = True
    return row


if __name__ == "__main__":
    inventory = {}
    for path in sorted(Path(sys.argv[1]).rglob("*.swf")):
        data = inspect(path.read_bytes())
        if inventory.setdefault(path.name, data) != data:
            raise ValueError(f"Conflicting versions for {path.name}")
    if not inventory:
        raise ValueError("No SWFs found")
    print(json.dumps(inventory, indent=2, ensure_ascii=False))
