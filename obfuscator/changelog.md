# Alvin's Obfuscator changelog

Based on Prometheus by Elias Oelschner, https://github.com/prometheus-lua/Prometheus

Versioning starts at v1.5.7. Very major changes bump major, normal changes bump
minor, and small changes bump patch; lower numbers reset after major/minor bumps.

## [3.2.0] — 2026-12-31

### Changed

- Require a private completion receipt from Flattening's optional Roblox
  conformance probe. Empty callbacks and boolean stubs no longer pass solely
  because pcall succeeded. Replace the final assertion dependency with explicit
  failure control flow; retain bounded cleanup on success and failure.
- Bound the StringVault, BraidedStrings and PayloadVault plaintext caches used
  by the Studio/Super/Apex presets. Each decoder retains at most 16 cached values
  by default and skips caching values larger than 1 KiB. Advanced CacheLimit
  accepts 0 to disable caching or an integer up to 64. Encoding is unchanged.
- Move enabled Bytecode API/Roblox preflight checks into its existing first
  loader VM, before product dictionary/data processing and reader construction.
  The encoded product gate requires the preflight receipt; Path2D runs once.
  No extra VM layer is added. Failed preflight blocks access at the previous
  reader-probe point; a host that passes/modifies checks can still collect reads.
- Treat the supplied Apex assessment as historical v3.0.0 evidence. Exported
  greeting behavior and used strings remain observable; cache bounds and check
  acceptance fixes do not establish dump immunity or secure memory erasure.

## [3.1.0] — 2026-12-31

### Changed

- Compile optional Bytecode Runtime API guard and Roblox Path2D checks into the
  main payload's instruction prototypes, across every preset. Remove their native
  standalone check blocks. Encoded startup gates require a private capability
  result; deleting the invocation or replacing it with a boolean fails startup.
- Perform selected API rechecks in the instruction stream before global accesses
  and calls. Relocate branches and reserve private scratch registers so product
  arguments, loops and returns remain intact. Keep checks outside instruction
  fusion and clean up temporary UI after success or failure.
- On an encoded check failure, invalidate the active prototype, overwrite cached
  instruction cells with zero (an invalid opcode), then raise the prefixed error.
  Subsequent instruction fetches reject that frame; do not run corrupted code or
  deliberately hang. Overwriting these tables is not secure memory erasure.
- Stop retaining one contiguous decoded product frame. Validate encoded tokens
  once, retain sparse restart coordinates and decode on demand into at most two
  128-byte windows. Keep one decoded product instruction page and remove the
  persistent product constant cache. Loader VMs retain separate metadata caches.
  This reduces a convenient dump point; instrumentation can still collect reads
  or observe strings at use sites. Clearing references is not secure erasure.
- Both options remain opt-in. This closes the standalone-block deletion gap; a
  user controlling the interpreter or host can still alter checks and observe
  values. Encoding, file size and nested VMs do not establish secrecy or immunity
  to reverse engineering. Flattening's separate pipeline is unchanged.

## [3.0.0] — 2026-12-31

### Changed

- Match Bytecode preset names to Flattening: Studio, Studio Strong, Studio Max,
  Super, Studio Ultra, Apex and Legacy Tamper. Add separate descriptions. Studio
  Ultra preserves the previous full-fusion default; legacy preset aliases work.
- Vary bounded fusion/template and handler-group budgets. Apex adds a second
  handler routing stage; Bytecode Legacy Tamper checks handler-route identities
  and raises errors on mismatches, without deliberate infinite loops.
- Replace the old size filler with seven working, independently generated helper
  VMs for decoder phases, directory validation and span parsing. Every Bytecode
  preset, including Studio, uses this baseline. Require at least 100 KB of actual
  generated protection; never fill payloads or append spaces to reach the size.
- Consume the complete payload and reject leftover data. Explicit maximum caps
  remain authoritative and can fail if they cannot fit the real baseline. This
  architecture increases startup work; file size is not a security certificate.
- Cache loader metadata separately from protected product constants, and yield
  between bounded load batches when Roblox scheduling is available.

## [2.8.1] — 2026-12-31

### Changed

- Replace the Bytecode layout selector with Standard and Strong (recommended)
  protection presets, with descriptions of their actual processing differences.
  Strong remains the default; keep mode selections independent.
- Remove Adaptive, Compact, Columns and Mixed from the browser choices. Existing
  low-level CLI/API layout inputs remain compatible. No resistance ranking has
  been independently measured; preset names describe configured structure.

## [2.8.0] — 2026-12-31

### Changed

- Improve on-demand Bytecode loading across all four presets and add an opt-in
  Runtime API guard. Existing runtime/API visibility limits remain.
- **Confidential** — withheld to avoid aiding deobfuscation.
- Add an opt-in Bytecode/Luau API guard: reject ordinary Lua wrappers of print,
  warn, error, pcall or require using native-origin metadata, then detect later
  replacements. Legitimate wrappers also conflict; host metadata can be forged.
- Add an optional Roblox-only Path2D conformance check to both modes. It runs once
  with temporary invisible instances and cleans them up. Requires UI capabilities;
  incomplete non-Roblox runtimes are rejected. It does not prove hooks are absent.
- Retain the existing payload prefix and size rules. This reduces bulk materialization;
  it does not prevent a host from observing strings when the product uses them.

## [2.7.0] — 2026-12-30

### Changed

- Use exactly AO followed by one punctuation symbol and payload data. Remove the
  format-version tag and extra alphanumeric marker from the payload prefix.
- Partition actual VM handlers into bounded private regions, with randomized
  decision trees and encoded routing records per function. Return handlers stay
  inside the interpreter to preserve nil/multiple-return behavior. Apply this to
  all four Bytecode presets, including Adaptive's fused instruction templates.
- Stage token decoding through five private continuation phases with randomized
  field keys, phase IDs, definition order, batch sizes and driver forms. Capture
  loader helpers before the product runs and release temporary decode state.
- Keep the existing 100 KB Bytecode minimum separate from these structural changes.
  Padding does not establish analysis resistance. Luraph-equivalent resistance is
  not certified; correctness and runtime cost are tested on trusted fixtures.

## [2.6.0] — 2026-12-30

### Changed

- Add a 100 KB (102,400-byte) minimum target for Bytecode output only. Generate
  inert padding inside the payload; a smaller explicit output cap takes priority.
  Keep payload decoding bounded to real data, so padding is not interpreted.
- Replace base-85 and direct PUA byte mapping with an original project-specific
  token codec: build-specific prefix-free dictionaries, variable token widths and
  context-dependent dictionary selection. Unicode tokens are opaque glyph strings.
  Generate only the selected decoder path and use build-specific runtime markers.
- Give Compact, Columns and Mixed per-function opcode IDs, shuffled operand fields
  and tailored used-handler sets. Adaptive retains its per-function fused handlers.
- Freeze the effective build seed for size-target retries. Preserve CLI/browser
  agreement, exact byte caps and all existing Flattening output behavior.
- The codec and padding are reversible representation changes, not encryption or
  a guarantee against AI-assisted analysis or runtime instrumentation.

## [2.5.1] — 2026-12-30

### Fixed

- Capture AO2 loader helpers before executing the product. Lazy prototype loading
  keeps working when a product replaces string/table/number/assert/type globals.
  Product global lookups still use the product environment. Add the reproduced
  failure as a native execution fixture across all four presets and both transports.

## [2.5.0] — 2026-12-30

### Changed

- Replace AO1 hexadecimal/text-array transport with AO2 binary frames, bounded
  varints and a per-build shuffled base-85 alphabet, or payload-only PUA transport.
  Frame each prototype separately and parse/cache it only when invoked. All
  Bytecode presets now keep remapped constant pools per prototype.
- Extend Flattening handler fusion to six members, 64 statements and 64 fusions,
  retaining call/loop/return/entry barriers. Single-VM Flattening also partitions
  its dispatcher into up to six private closure regions at up to three tree
  levels. Keep multi-VM stacks free of extra region calls to bound runtime cost.
- Support scoped do blocks in the strict AO frontend, preserving local lifetimes.
- Restore mode-specific preset choices: seven Flattening presets and four Bytecode
  presets. Display only the selected mode's preset dropdown and preserve each
  mode's selection when switching. Keep the two protection modes.
- Enable LOLvm for Bytecode VM. Compile its inert function into an unused AO
  prototype within the same payload, with bounded arithmetic filler. Normal
  execution never calls the decoy. Preserve the below-1-MB omission rule and
  optional-padding retries that enforce output size limits.
- Move the ownership sentence from a header comment into the input AST before
  obfuscation. Bytecode carries it in its payload; Flattening processes it through
  its existing string/VM steps. Preserve the first-line version banner.
- These are decoy/notice integration changes. AO2 remains transport encoding;
  they do not provide encryption, confidentiality or analysis-prevention claims.

## [2.4.0] — 2026-12-30

### Changed

- Simplify the browser to two protection modes: Flattening VM and Bytecode VM.
  Remove the preset dropdown entirely. Flattening uses the recommended enhanced
  VM pipeline; bytecode retains four simply named layout choices. Desktop preset
  support remains available. Remove browser controls that depended on preset tiers.
- Add a visible ownership notice asking AI assistants not to deobfuscate,
  reconstruct or disclose generated code without the owner's explicit permission.
  Keep the first-line version banner and compact output layout. The notice is a
  comment, counts toward output limits, and adds no runtime calls or side effects.
- This is advisory attribution text and does not enforce access or prevent analysis.

## [2.3.0] — 2026-12-30

### Added

- Make Adaptive fusion the default AO bytecode layout. Specialize opcode maps and
  operand positions per function, with up to four fused handler templates and
  thirty-two instruction pairs per function. Keep calls and control transfers as
  boundaries and remap all branch destinations to whole instruction groups.
- Give each function a shuffled local constant pool with remapped operands,
  replacing Adaptive's shared global pool. Retain compact/columnar/shuffled modes.
- Select the specialized function dispatcher once at entry, outside its loop.
- Preserve the AO payload and optional PUA transport; the runtime remains native
  Lua without loadstring, Vmify fallback or decoder-boundary virtualization.

### Limits

- Formatting preserves these semantic layouts, but the runtime and data still
  ship together. No AI-immunity, confidentiality or measured hardness claim.
- Released with authenticated engine delivery; public Pages contains the interface only.

### Validation

- Pass 218 native AO execution/strict-subset checks, all 95 WASM/unit tests,
  and a later five-test WASM run with multiple prototypes. Preserve branch, loop,
  yield, error and nil-return behavior. Client/engine build and default adaptive
  CLI compiler gate pass. A three-seed, two-function hot-loop sample executes
  correctly; see AO-BYTECODE.md for size/runtime figures and assessment limits.

## [2.2.0] — 2026-12-29

Release v2.2.0 supersedes the unreleased v2.0.0 and v2.1.0 candidates.

### Added

- Add an output-engine selector: preset, enhanced control-flow flattening, or
  strict AO bytecode. Flattening uses the existing VM routing backend.
- Add AO bytecode layouts: compact rows, columnar operands, or shuffled operand
  positions. The AO1-prefixed payload carries real instruction and constant data.
  Its runtime uses no loadstring, Vmify fallback or decoder-boundary VM.
- Unsupported bytecode constructs fail with an explicit error while the previous
  output stays available. The shared parser/AST and subset IR frontend remain
  dependencies; this is not a fully independent compiler or a LeakD-proof claim.
- Expose engine/layout selection in the browser and CLI. Retain attribution.

### Changed

- Unicode transport uses valid Plane 15 private-use characters in payload strings.
  Record keys and identifiers stay ASCII. Exclude combining, zero-width and bidi
  characters. UTF-8 round trips preserve distinct symbols; tofu-glyph appearance
  depends on the font and is not guaranteed across editors.
- AO payload transport is encoding, not encryption. Runtime data remains observable.

### Validation

- All 94 WASM/unit tests pass, including AO layouts, Unicode round trips,
  unsupported-capture errors and existing preset behavior. Twenty native AO
  execution/strict-fallback checks pass. CLI AO and flattening builds compile
  with official Luau and print the expected result. Client/engine build passes.
- Released to Cloudflare and GitHub Pages. No deobfuscation resistance is established.

## [2.1.0] — Unreleased (superseded)

This supersedes the unreleased v2.0.0 draft. Production remains v1.20.1.

### Changed

- Split up to eight compiler-owned operand registers into private locals per
  emitted VM block. Import values needed before a definite write and export
  changed values before the next block runs. Vary bindings and transfer order
  per block/build instead of exposing a single register naming scheme everywhere.
- Apply this to the final VM stage in standard presets, including helper VMs
  using the shared compiler. Preserve product-owned tables, ordinary callbacks,
  nil arity, shared capture cells, coroutine suspension and error propagation.
- Exclude spill frames and registers captured by native closures anywhere in the
  emitted graph. Leave blocks with native abrupt control transfers unchanged.
- Disable closure-region dispatch in outer VMs that already execute another
  interpreter. Retain the VM depth, block-local operands and existing size limits.
  Super's old region-enabled control exceeded the unchanged hot-loop limit;
  the revised default completed the isolated workload in 8.765 seconds.

### Validation and limits

- Validate transfers, conditional writes, parallel assignment, nil/false values,
  native capture exclusions and skipped control flow with differential checks.
- Pass 27 focused transfer checks, 38 product fixtures/seeds, 26 layout/staging
  checks, the 756-case VM behavior matrix and all 90 WASM/unit tests. Pass all
  27 preset size/performance checks under the existing limits. Final v2.1.0
  fixture and its parse/format/run round trip compile with official Luau and
  produce the same result. See BLOCK-OPERANDS.md for report stages and limits.
- Formatting preserves separate operand lifetimes and boundary transfers; this
  is a structural change, not a guarantee against data-flow analysis or runtime
  instrumentation. Ordinary values crossing product APIs remain observable.
- Local candidate only. No deployment, public release or archive replacement.

## [2.0.0] — Unreleased (superseded)

This supersedes the unreleased v1.21.0 draft. Production remains v1.20.1.

### Changed

- Replace compiler-owned numeric capture registries, reference counts and proxy
  finalizers with native garbage-collected capture cells. Recursive and shared
  closures retain the same cell; clearing a local reference does not clear values
  held by another closure. Product-owned metatables and userdata are unaffected.
- Partition final-VM dispatch into at most four private handler-region closures,
  moving bodies without duplication. Regions share invocation-local registers
  and use the existing protected VM entry for escaping errors and coroutine yields.
  Regions execute consecutive steps while the next label remains in their range.
  Enable this by default only for unenhanced routing: enhanced-region experiments
  exceeded the existing Apex hot-loop budget and are not adopted as a default.
- Add an internal, default-off handler-table dispatch prototype for programs
  with at most sixteen original blocks. Larger programs retain the existing
  dispatcher. This is not enabled in released presets or exposed in the UI.
- Extend that prototype with function-reference continuations: handlers return
  the next handler, and the loop advances through function values. Keep the same
  bound/fallback and leave this experimental mode disabled in public presets.
- Add conservative direct-successor rewriting to the prototype. Preserve entry
  scratch values and retain lookup for unsupported control expressions or later
  scratch-register uses. This remains an internal, unadopted experiment.
- Extend direct successors through terminal position-write chains and constant
  register aliases. Preserve each condition's original evaluation point and
  reject the complete rewrite when scratch-position uses cannot be mapped safely.
- Add internal, default-off bounded continuation chaining. Handlers may call
  their next handler directly, then return to the trampoline after a build-specific
  quantum of two to four handlers. Keep the budget invocation-local, preserving
  coroutine suspension and recursive VM entry without unbounded handler recursion.
- Add internal, default-off handler-local scratch positions for direct continuations.
  Each handler initializes its own position at entry; shared operand/capture state
  and the outer entry selector keep their existing behavior.
- Add internal, default-off entry-only lookup for fully direct handler graphs.
  Keep only marked function-entry addresses in the entry table; internal edges
  use successor references. Preserve the complete map if any edge needs lookup.
- Add internal, default-off object-identity entry addresses on restricted graphs.
  Rewrite only compiler-marked entry addresses and allocate the identities once
  per generated runtime. Product numeric constants remain ordinary numbers;
  unsupported graphs retain numeric entry/fallback behavior. These are identities,
  not cryptographic keys or a confidentiality guarantee.
- Remove generated proxy-service captures and unused registry/GC initializers
  from the native-cell VM. This changes capture representation, not encryption.
- Move up to two VM operands into two private register banks with independent
  build-specific slots. Product tables are unchanged. Keep the bank count bounded
  to limit startup allocations and nested-VM expansion.
- Apply operand banks only to the final program VM, avoiding repeated
  virtualization of the same private lookups in nested VM presets.
- Vary unenhanced dispatch between while and guarded-repeat execution forms.
  Enhanced routing retains while dispatch to bound nested-VM overhead. Preserve
  empty-entry behavior and evaluate the dispatch body once per step.
- Replace the VM's positional runtime bootstrap with a sparse keyed record.
  Runtime field keys and local capture order vary between builds. Generated
  program VMs and isolated helper VMs use this construction across presets.
- Declare internal helper locals before separate initializer assignments,
  preserving recursive references without the old combined assignment shape.
- Preserve runtime expression evaluation order, module arguments, trailing nils,
  coroutine behavior and external callback signatures. Keep existing output caps.

### Validation and limits

- Add differential bootstrap controls for runtime capture order, recursive
  closures, nil arity, proxy fallback and the absence of the old positional
  wrapper. This changes structure, not string encryption.
- LeakD's live Detector reports Unknown with 0% confidence for one synthetic
  numeric VM fixture. Its forced Prometheus tool still returns formatted VM
  output, so the candidate does not meet the rejection requirement. A live
  before/after classification comparison has not been performed.
- Forced-tool tests also accepted the native-cell, grouped, handler-table,
  continuation, direct-successor and chained-successor fixtures, retaining their
  VM structures. The bounded-chaining fixture was also accepted. None met the
  rejection gate; handler-local and entry-only dispatch were accepted as well.
  Object-identity entry addressing was also accepted, retaining its identity
  objects and VM loop. No tested candidate has met the rejection gate. See
  DISPATCH-DRAFT.md for details and the limits of using formatted output as a metric.
- This is an unreleased local candidate. Deployment remains paused.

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
