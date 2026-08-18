# Rainbow Harmonium Player v0.1

Standalone local player for WhiteRabbitGeometry relational music files.

## Supported formats

- `.mld` — Mutable Lattice Data
- `.pms` — Persistent Merc Songbook
- WAV export — 44.1 kHz / 16-bit PCM audio rendering

The player reads files from the user's local system. Files are not uploaded anywhere.

## GitHub Pages

This repository is self-contained. `index.html` belongs at the repository root.

Enable GitHub Pages for the repository and serve from the branch/root you use for deployment.

## Relationship to the Musical Atlas Relational Lattice

The Musical Atlas Relational Lattice creates and edits MLD/PMS material.

Rainbow Harmonium interprets and plays those artifacts.

These are separate repositories so each component can evolve independently without rewriting the other.

## Architecture direction

v0.1 supports MLD and PMS only. The long-term Rainbow Harmonium is intended as a format-dispatch/player layer: recognized relational formats retain their own identity while the Harmonium selects the appropriate interpreter/renderer.

## Copyright

Copyright © 2026 Benjamin Jason Ortlip / Memetic Rabbit Productions / WhiteRabbitGeometry.

All rights reserved unless separately licensed in writing. Public source availability does not grant permission to redistribute, sublicense, sell, or publish modified versions.
