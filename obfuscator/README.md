# Alvin's Obfuscator v2.3.0

Based on Prometheus by Elias Oelschner, https://github.com/prometheus-lua/Prometheus

Discord-approved Roblox Luau workspace. Processing runs locally after the authenticated engine is downloaded. Choose preset, flattening, or strict AO bytecode. AO layouts: adaptive fusion (default), compact, columnar, shuffled operands. AO1 payloads optionally use Plane 15 private-use Unicode; glyph appearance depends on your font. AO emits no Vmify fallback, but retains this fork's shared parser/AST/subset frontend. Unsupported constructs return an error; use presets/flattening for full supported Luau coverage. No deobfuscator-immunity claim.

Source/output filenames and output byte caps are editable. Interface text is in strings.json. Fonts use SF Pro with monospace code, and icons use SVG. Runtime/API values remain observable. Attribution and third-party licenses are retained. No source ZIP, engine or WASM is hosted on public Pages.

See CHANGELOG.md for releases beginning at v1.5.7.
