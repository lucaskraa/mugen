# Anime crossover rebuild

This branch preserves the existing web game on main. No external characters have been copied yet. See sources.json for the target roster and pack links.

The first candidate is Anime JUS Battle Ultimate (Tower Games, 65 fighters, 27 stages, 3.19 GB RAR). It includes Dragon Ball, Naruto, One Piece, One Punch Man and Fullmetal Alchemist. Black Clover and Evangelion need separate candidates. Availability of downloads is not permission to redistribute; verify creator terms, credits and third-party asset rights before public upload.

## Character import (for a cloud runner or developer)
Use the original, authorized, already extracted archive. Never execute binaries from an unknown pack. The importer below validates local file references and inventories fighters, retaining the entire character directory and its credits. It does not convert MUGEN state controllers to JavaScript.

    python3 rebuild/import_chars.py /path/to/extracted-game /path/to/new-ikemen-game --allow Goku Naruto Luffy

The allow list matches folder names case-insensitively. Omit it to inventory only; include --copy to copy the selected directories after inspection. The destination must be separate from the source. Review licenses and scan files before using --copy. The generated select.imported.def is a list for review, not a replacement for a working screenpack.

## Engine
Native IKEMEN GO supports the MUGEN character formats. Existing JavaScript does not. For the no-install browser target, evaluate the experimental Fiiight WASM port from sources.json. Do not replace the current character selection until the real engine and imported fighters are tested. Native game executable files do not run on GitHub Pages.

## Acceptance checks
First verify sprites (.sff), animations (.air), commands (.cmd), states (.cns/.st), and sound files (.snd when specified), then test normal attacks, specials, supers, defense, hits, knockdowns, facing, and two-player battles. Only after that integrate stages, music, menus and browser deployment. No combat tests have been performed here.
