# Alvin's Obfuscator changelog

Based on Prometheus by Elias Oelschner, https://github.com/prometheus-lua/Prometheus

Versioning starts at v1.5.7. Very major changes bump major, normal changes bump
minor, and small changes bump patch; lower numbers reset after major/minor bumps.

## [1.20.1] — 2026-12-28

### Fixed

- Terminate VM execution with a real private nil value instead of reading a
  randomly named missing application global. Remove repeated environment probes
  and avoid failures or nontermination when an environment has an `__index` handler.
- Preserve product-owned global accesses, ordinary API output and selected Apex
  options. The fix applies to generated program VMs and helper VMs across presets.
- Route unsupported expanding returns, call arguments, table tails and multiple
  assignments in the beta Bytecode VM through the existing full-VM fallback.
  Preserve parenthesized single-result calls and fixed-width native subset cases.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- This removes an unnecessary compiler dependency on application globals. It does
  not prevent formatting, runtime instrumentation or observation of printed text.

## [1.20.0] — 2026-12-28

### Added

- Add optional Apex private state frames and extra dispatch mixing. Each option
  is independently selectable in the browser and native launcher, and increases
  runtime work. Keep two program VMs and respect user output limits.
- Assemble the runtime error label from build-specific numeric fragments instead
  of emitting its complete plaintext literal. Reported errors keep the same text.
- Assemble generated string data in bounded 256-byte pieces to reduce temporary
  one-character table entries for large values. Keep decoder containment and
  lazy private caches.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- Runtime state, API values and error branding remain observable. These changes
  do not establish LeakD immunity or prove devirtualization resistance.

## [1.19.0] — 2026-12-28

### Added

- Add Apex, a higher-cost preset with two enhanced VMs and keyed internal call
  frames. Keep bounded padding and give the new tier its own automatic size limit.
- Prefix escaping Luau runtime errors with `AlvinObf Script: ` and rethrow at
  level zero. Show browser build errors with the same label at the start of each
  console row, without an earlier level column.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- Roblox controls timestamps, icons and stack-trace formatting. The thrown message
  starts with the requested label. Host/external code outside generated boundaries
  is not renamed. The protected runtime wrapper targets Luau; classic Lua 5.1
  output keeps its prior yielding behavior.
- Apex increases structural obfuscation and runtime cost, not confidentiality or
  guaranteed resistance to a deobfuscator. Test actual products in Studio.

## [1.18.0] — 2026-12-28

### Added

- Randomize private VM storage layouts per build and combine eligible handlers
  into small bounded groups. Retain compact preset limits and product behavior.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- Layout changes and grouping do not hide values from a runtime owner or prevent
  formatters from assigning recognizable labels. Full Studio-product performance
  still needs testing with the actual product.

## [1.17.0] — 2026-12-28

### Changed

- Vary generated VM helper calling conventions and local name assignment between
  builds, including single-letter names, while retaining compact preset budgets.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- Formatting tools can rename locals again, and runtime values remain observable.
  Randomized helper layouts do not establish confidentiality or LeakD immunity.

## [1.16.0] — 2026-12-28

### Changed

- Reduce generated file sizes with bounded preset padding and automatic,
  source-scaled output ceilings. Higher presets receive larger allowances;
  an explicit size limit overrides the default. Never truncate product code.
- Remove the separate native plaintext memo adapters. Generated lookup caches
  stay with their decoder in the VM; runtime return values remain observable.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- A runtime owner can still observe values returned by VM calls, environment
  accesses and product APIs such as print. This reduces exposed interfaces and
  duplicate caches; it does not prevent runtime dumping or protect client secrets.

## [1.15.0] — 2026-12-27

### Fixed

- Fix string-decoder containment and decoded-table exposure across supported presets
  and option variants, with product compatibility and output-limit validation.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Limits

- This fixes exposed helper placement and avoidable table exposure. It does not
  prevent inspection of values in an attacker-controlled runtime or establish
  immunity to LeakD. Authoritative licensing must remain server-side.

## [1.14.1] — 2026-11-14

### Changed

- Cloud Store (Beta) loaders are now virtualized. The previous release obfuscated
  the pasted loader but did not run it through a VM, so the embedded interpreter's
  control flow was still recoverable. The loader — the environment check, the fetch
  and the interpreter that runs the fetched code — is now put through a VM-bearing
  obfuscation pass, so its logic executes inside a virtual machine instead of as
  readable code. What the loader does is unchanged, and as before this raises the
  cost of inspection but is **not** confidentiality: the authoritative license must
  stay on your server.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.14.0] — 2026-11-12

### Changed

- Cloud Store (Beta) loaders are now obfuscated. The loader you paste into your
  Roblox place previously shipped the store endpoint, the environment-attestation
  proof and the fetch flow in plain text; the loader is now run through the Studio
  obfuscation pass before it is shown, so those details are no longer readable in
  the pasted code. What the loader does is unchanged. As before, this raises the
  cost of inspection and casual copying; it is **not** confidentiality, so the
  authoritative license must stay on your server.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.13.2] — 2026-11-06

### Fixed

- Fix Cloud Store publishing, which failed with "Expected a bytecode-data blob."
  The build embedded the data blob as a JSON object, but the store (and the loader)
  expect the blob's JSON *text*; it is now emitted as a string, so publishing a
  supported module succeeds and returns the loader.

## [1.13.1] — 2026-11-06

### Changed

- Cloud Store (Beta) now accepts module-style scripts. The bytecode VM previously
  rejected any script using a table (`{}`), so publishing a normal product — which
  almost always returns a table — failed with no loader produced. The VM now
  compiles table constructors and table-field function definitions
  (`function m.fn(...)`), so typical `local m = {} … return m` modules publish.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.13.0] — 2026-10-31

### Added

- Cloud Store (Beta): an owner-only way to keep a product's code off the client
  until runtime. Publishing compiles your script to a protected data blob stored in
  the cloud; a small loader you paste into your Roblox place validates its
  environment and fetches the code at runtime with no loadstring. It raises the cost
  of casual copying and scraping; it is **not** confidentiality — anyone running a
  licensed client can still capture what the loader receives — so the authoritative
  license must stay on your server.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.12.1] — 2026-10-31

### Added

- The Bytecode VM (Beta) now compiles function definitions and calls to bytecode,
  so more real code runs through the pure-Lua interpreter instead of falling back.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Changed

- Strengthen the Bytecode VM (Beta) mode. It previously emitted a thin layer that
  left string constants readable, so a reader could recover them immediately; it
  now applies full string encryption and several additional protection layers, so
  product strings are no longer present in plaintext.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.12.0] — 2026-10-31

### Added

- Bytecode VM (Beta): a new experimental, opt-in protection mode. It is off by
  default and does not change the existing Studio, Super, Ultra or Legacy modes.
  It adds a freshly shaped protection layer per build to raise analysis cost; it is
  **not** confidentiality, and whoever runs the script can still observe the values
  it uses.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.11.0] — 2026-10-17

### Changed

- Harden the virtual machine against pattern-based deobfuscators. Routing and
  output behaviour are unchanged.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.10.0] — 2026-10-16

### Added

- MemeDump: an anti-dump pass in the Super and StudioUltra modes that frustrates
  commodity string dumpers. It raises analysis cost; it is **not** confidentiality,
  and whoever runs the script can still observe the values it uses.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.9.0] — 2026-10-16

### Added

- `StudioUltra` preset: a maximum-cost mode with two VM layers (no third) and the
  widest opaque-predicate coverage. It is heavier and slower than Super, so keep
  frequently executed game logic out of it.

### Changed

- Strengthen the automatic obfuscation again. Generated output stays functionally
  identical for your scripts.
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.8.0] — 2026-10-11

### Changed

- Strengthen the automatic obfuscation further. Generated output stays
  functionally identical for your scripts.
- **Confidential** — withheld to avoid aiding deobfuscation.
- Show the changelog's confidential sections to the owner as redacted by default
  with per-item Reveal/Hide controls, instead of returning the full text inline.
  Other approved users still see the redacted copy.

## [1.7.0] — 2026-10-10

### Changed

- Strengthen automatic obfuscation so injected guards resist common static
  deobfuscators. Generated output stays functionally identical for your scripts.
- **Confidential** — withheld to avoid aiding deobfuscation.
- Present the changelog as a styled in-app tab alongside Obfuscator and Access.
  The owner sees full release notes; others see a redacted copy from the Worker.

### Security findings
- **Confidential** — withheld to avoid aiding deobfuscation.

## [1.6.0] — 2026-10-10

### Changed

- Integrate the payload vault into the final VM and refresh string protection
  across the Studio presets and Super.
- **Confidential** — withheld to avoid aiding deobfuscation.
- Correct preset stage counts and publish a changelog with a footer link.
- Synchronize release versions across the engine, generated output, website and
  package metadata, with a build check to catch mismatches.

### Fixed

- Repair the published text catalog's missing quote while preserving customized
  copy and the required Prometheus attribution.
- **Confidential** — withheld to avoid aiding deobfuscation.

### Security findings
- **Confidential** — withheld to avoid aiding deobfuscation.
- The engine changes were originally validated under the v1.5.7 label, then issued
  as v1.6.0 under the new policy. Earlier raw results keep their original version
  identifiers. This is a minor release, rather than a full architecture replacement.

## [1.5.7] — 2026-10-10

Initial recorded baseline, before the VM-integrated vault changes above:

- Modern browser interface, larger SF Pro Display headings, SF Pro Text controls,
  SVG icons, editable filenames and an editable strings.json catalog.
- Typed Luau parsing, variable naming modes, Unicode transport and Super.
- UTF-8 output-size ceilings with bounded rebuilds.
- Generated scripts include the release version header.
- Discord login and owner-managed access, authenticated engine delivery and local
  browser processing through WASM. Prometheus attribution retained on the platform.
- **Confidential** — withheld to avoid aiding deobfuscation.
