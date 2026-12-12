import struct, zlib, sys, os, collections, lzma, re
from pathlib import Path


def u(b, i=0):
    return int.from_bytes(b[i : i + 2], "little")


def rectsize(b, i=0):
    return ((b[i] >> 3) * 4 + 12) // 8


def tags(b, i):
    while i + 2 <= len(b):
        v = u(b, i)
        i += 2
        n = v & 63
        if n == 63:
            n = int.from_bytes(b[i : i + 4], "little")
            i += 4
        if not v:
            break
        yield v >> 6, b[i : i + n]
        i += n


def read(path):
    b = Path(path).read_bytes()
    if b[0] == 90:
        b = lzma.LZMADecompressor(format=lzma.FORMAT_ALONE).decompress(
            b[12:17]
            + (int.from_bytes(b[4:8], "little") - 8).to_bytes(8, "little")
            + b[17:]
        )
    else:
        b = zlib.decompressobj().decompress(b[8:])
    i = rectsize(b)
    return u(b, i) / 256, list(tags(b, i + 4))


def label(b):
    i = 0
    d = {}
    for t, v in tags(b, 4):
        if t == 1:
            i += 1
        if t == 43:
            d[v.split(b"\x00")[0].decode()] = i
    return d


def symbols(b):
    i = 2
    for _ in range(u(b)):
        n = u(b, i)
        j = b.index(0, i + 2)
        yield n, b[i + 2 : j].decode()
        i = j + 1


if __name__ == "__main__":
    for name in sys.argv[1:]:
        fps, ts = read("swfs/" + name + ".swf" if "/" not in name else name)
        print(name, fps, collections.Counter(t for t, b in ts))
        for t, b in ts:
            if t == 39 and len(label(b)) > 15:
                print(
                    u(b),
                    u(b, 2),
                    str(label(b))[:200] if name == "goku" else len(label(b)),
                )
            if t == 76:
                print(list(symbols(b))[:10])
            if t in (26, 70):
                print("root", b[:16].hex())
            if t == 82:
                Path(name.split("/")[-1] + ".abc").write_bytes(b)
