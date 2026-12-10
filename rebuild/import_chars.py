#!/usr/bin/env python3
"""Inventory and copy explicitly selected, authorized MUGEN character folders."""
import argparse
import json
import shutil
from pathlib import Path

def inspect(definition):
    root = definition.parent
    files = {}
    section = ""
    for raw in definition.read_text(encoding="latin-1").splitlines():
        line = raw.split(";", 1)[0].strip()
        if line.startswith("["):
            section = line.strip("[] ").lower()
        elif section == "files" and "=" in line:
            key, value = (x.strip() for x in line.split("=", 1))
            if value:
                files[key.lower()] = value.strip('"')
    missing = []
    external = []
    for key, value in files.items():
        p = (root / value.replace("\\", "/")).resolve()
        if not p.is_relative_to(root.resolve()):
            external.append(value)
        elif not p.is_file():
            missing.append(value)
    required = [k for k in ("sprite", "anim", "cmd") if k not in files]
    if not any(k == "cns" or k == "st" or (k.startswith("st") and k[2:].isdigit()) for k in files):
        required.append("state file")
    return dict(folder=root.name, definition=definition.name, files=files,
                missing=missing, external=external, required_missing=required,
                valid=not (missing or external or required))

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path, help="Extracted authorized game directory containing chars/")
    p.add_argument("destination", type=Path)
    p.add_argument("--allow", nargs="+", default=[])
    p.add_argument("--copy", action="store_true")
    a = p.parse_args()
    source, dest = a.source.resolve(), a.destination.resolve()
    if source == dest or dest.is_relative_to(source) or source.is_relative_to(dest):
        p.error("Source and destination must be separate directories")
    chars = source / "chars"
    if not chars.is_dir():
        p.error("Source has no chars/ directory")
    if a.copy and not a.allow:
        p.error("--copy requires an explicit --allow list of authorized folders")
    selected = {x.casefold() for x in a.allow}
    report, imported = [], []
    for folder in sorted(chars.iterdir()):
        if not folder.is_dir() or folder.is_symlink():
            continue
        if selected and folder.name.casefold() not in selected:
            continue
        defs = sorted(folder.glob("*.def"))
        preferred = next((d for d in defs if d.stem.casefold() == folder.name.casefold()), None)
        candidates = [preferred] if preferred else defs
        for definition in candidates:
            if definition.is_symlink():
                continue
            item = inspect(definition)
            item["copied"] = False
            report.append(item)
            if not a.copy or not item["valid"]:
                continue
            target = dest / "chars" / folder.name
            if target.exists():
                item["copy_error"] = "destination exists; not overwritten"
                continue
            if any(x.is_symlink() for x in folder.rglob("*")):
                item["copy_error"] = "symlink in source; refused"
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(folder, target)
            item["copied"] = True
            imported.append(f"{folder.name}/{definition.name}")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if a.copy:
        dest.mkdir(parents=True, exist_ok=True)
        (dest / "select.imported.def").write_text("[Characters]\n" + "\n".join(imported) + "\n", encoding="utf-8")
    return 0 if report and all(x["valid"] and (not a.copy or x["copied"]) for x in report) else 1

if __name__ == "__main__":
    raise SystemExit(main())
