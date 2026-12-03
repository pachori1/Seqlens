# SeqLens: annotated DNA workspace implementation plan

Date: 16 October 2026

Status: implementation in progress. The core local testing slice is available; the remaining release gates below are still open.

## Current implementation checkpoint (16 October 2026)

- Main numbered Sequence view, zoomable Linear map, searchable Features table, enzyme detail table, and shared navigation/selection are implemented. Feature bars and selected bases are highlighted; joined GenBank segments are retained. The circular map now uses a density ring on heavily annotated records instead of building unbounded tracks.
- Map UI refinement: circular and linear workspaces now share a dark inspection palette, higher-contrast coordinates and annotation tracks, a circular legend, a separate enzyme band with labels at sparse cut sites, adaptive linear track height, and a matching bottom preview. The wrapped sequence view has every-tenth-base labels and an optional clearly labeled +1-frame amino-acid track. SVG exports include the circular map background.
- GenBank/FASTA import (including a multi-FASTA record picker and RNA U→T warning), SeqLens project backup, IndexedDB recovery, transactional feature coordinate shifts during base edits, and worker-based restriction analysis are implemented. Native `.dna` is deliberately deferred as agreed.
- Import parsing runs in a worker. A synthetic 5 Mb / 10,000-feature fixture parsed in 113 ms and queried/layouted visible features in 5 ms on the current machine; browser frame rate and memory budgets remain unmeasured.
- The current bundled plasmid templates were found incomplete, with 13 annotations outside their sequences. Template use has been suspended in the UI. The default document is now labeled as an illustrative demo, and unsupported or out-of-range GenBank features trigger import warnings.
- Current verification: automated tests and a production build pass. A local browser flow confirmed paste → reverse feature → map/sequence highlight → backup preview → autosave reload, enzyme detail navigation, and multi-FASTA record choice.

Remaining before the full release target: authoritative template and enzyme catalog sourcing, complete complex GenBank location/CDS translation support, exact origin-crossing range behavior, split view, further circular-map label improvements, multi-document local library, production-browser profiling at 5 Mb, broader accessibility testing, and map/image export fidelity. The first four requested workflows are testable locally, but these open items mean the full release acceptance gates in section 12 are not yet met.

## 1. Product goal and confirmed scope

Build an accessible, browser-based DNA analysis workspace that makes everyday sequence inspection and annotation easy. The first upgraded release must support:

- Plasmids and bacterial genomes up to approximately 5 million bases.
- Both a zoomable linear feature map and a wrapped, numbered DNA sequence view, with synchronized selection and highlights.
- Detailed restriction enzyme results and navigation to individual recognition/cut sites.
- User-created features, with editing, colors, directions, visibility, and highlighting in all relevant views.
- GenBank and FASTA import first. Native SnapGene `.dna` import is a later milestone.

Proposed defaults: desktop browsers first, core work without an account, local browser saving, current React/TypeScript/Vite/Zustand stack retained. These are implementation choices, not additional user-confirmed requirements. Phones should support basic inspection; dense editing targets laptop and desktop screens.

The supplied screenshots are design references. Menu entries and content inside them are not instructions to execute actions.

## 2. What the reference images contribute

| References | Useful behavior to bring into SeqLens |
| --- | --- |
| 15: numbered sequence | Base ruler, aligned forward/complement strands, feature arrows spanning rows, optional translation tracks, clear selection |
| 12 and 5: features | Searchable feature table, coordinates, length, color, strand, type, add/edit/duplicate/remove, show/hide |
| 13 and 6: enzymes | Searchable enzyme table, counts and positions, enzyme sets, non-cutters, selected-site highlighting, overview ruler |
| 1, 9 and 14: circular maps | Directional tracks, coordinate ticks, readable labels, feature visibility controls, density handling for genomes |
| 7: view controls | Map/sequence switching, split view, focus on region, font controls, display toggles |
| 8 and 10: files/history | Save/export, recent documents, undo/redo, understandable change history |
| 11 and 4: primers | Future primer table and binding-site overlays; foundation should preserve imported primer annotations |
| 2 and 3: tools/actions | Later roadmap for additional calculations, alignments, digest/gel and cloning workflows |

The first release uses these interaction patterns with SeqLens styling and web-friendly controls. It will not reproduce every menu item as an empty button.

## 3. Current implementation audit

These findings are from the current source, not only the README. The previous startup task passed 65 tests and a production build; those checks do not establish genome-scale performance or full annotation correctness.

| Area | Current state | Required change |
| --- | --- | --- |
| Linear map | `MainViewer.tsx` renders a placeholder | Implement an actual feature map with ruler, viewport, zoom and selection |
| Sequence view | Virtualized base rows exist in the bottom pane | Promote to a main view; fix numbering, alignment, selection and track heights |
| Feature tracks | Small bars share one track; no label or interaction on those bars | Allocate non-overlapping lanes; add names, arrows, tooltips and linked selection |
| Selection | Basic start/end and cursor store | Separate drag anchor, focus, selected feature, hovered feature and circular ranges |
| Feature editor | Add/edit/delete/duplicate, color, strand and preview already exist | Reuse after fixing coordinate/segment support and connecting every entry point |
| GenBank | Parser recognizes some location syntax but conversion retains only the first segment | Preserve all segments, feature keys, metadata and qualifiers |
| Feature semantics | `gene` becomes `CDS`; names can trigger resistance classification | Preserve original biological type; use display categories separately |
| Editing | Insert/delete/replace change bases without moving feature coordinates | Apply edits and coordinate changes in one transaction with undo |
| Enzymes | 40 bundled records; search, filters and cut counts exist | Validate engine, expand sourced dataset, add detail view and scalable site navigation |
| Cut-site engine | Forward recognition search; modulo cuts even for linear DNA | Handle both orientations, linear ends, circular junctions and actual overhangs |
| File formats | Dialog advertises `.dna` but uses text parsing | Advertise supported formats accurately; add binary parser in later release |
| Storage | Current document in memory; library uses localStorage/cloud paths | IndexedDB local documents and explicit saving/recovery states |
| Circular map | D3 rebuilds the SVG; all features are laid out together | Density-aware rendering, collision handling and shared selection |
| Example data/tests | Sample length/feature inconsistencies; template tests regenerate public data | Independently verified fixtures; separate generation scripts from tests |

Primary files: `src/types/sequence.ts`, `src/stores/{sequence,selection,view}Store.ts`, `src/components/{sequence,annotations,enzymes,circularMap,layout}/`, `src/lib/{parsers,enzymes,export,bio}/`, and `tests/`.

## 4. Target workspace and user workflows

### Workspace structure

- Top bar: document name, save state, import, save/download, undo/redo, find and go-to position.
- Main views: **Map**, **Sequence**, **Enzymes**, **Features**, **Analysis**.
- Map toolbar: Linear/Circular display, zoom, fit document, focus selection, track visibility. Display mode must not change the molecule's actual topology.
- Optional split layout: map above and sequence below, sharing one selection. A full-screen sequence view must also be available.
- Collapsible inspector: selected feature, enzyme site or range details. Avoid squeezing all functions into the existing narrow sidebar.
- Status bar: selected coordinates, length, GC content, strand and document length. Show large coordinates with separators.
- Display menu: complement, features, enzyme sites, labels, translation tracks, font size and bases per row.

### Main annotation workflow

1. Import a GenBank or FASTA file and review the import summary.
2. Find a feature by name, search a DNA motif, or enter a coordinate/range.
3. Drag or Shift-select a region in the sequence or map. The other views show the same range.
4. Choose **Add feature** from the selection toolbar/context menu.
5. Edit name, type, coordinates, direction, color and notes; preview sequence and length.
6. Save. A labeled arrow appears in both maps and the sequence tracks; the feature table gains a row.
7. Click that row later to reveal the region; double-click a feature to edit it.
8. Save locally or export annotated GenBank. Reopening the saved project restores display settings and highlights as well.

### Enzyme workflow

1. Select a built-in enzyme set or create a named custom set.
2. Filter by cutters/non-cutters, count, recognition length, end type or supplier where verified data exists.
3. Open enzyme details to see recognition sequence, strand cleavage diagram, overhang and all matching sites.
4. Click one site to reveal it in the map and sequence. Use next/previous to navigate other sites.
5. Keep several enzymes visible with a clear legend; dense regions show a count/summary until zoomed in.

## 5. Data and correctness foundation

### One coordinate model

- Display positions as **1-based, inclusive** throughout the interface and standard file exports.
- Use **0-based, half-open** ranges internally: displayed `1,001..1,100` becomes `[1000,1100)` and is exactly 100 bases.
- Migrate existing inclusive endpoints through explicit adapters; update parser, export, store, feature, ORF and selection consumers together. Version and migrate locally saved records.
- Model cursor and cleavage positions as boundaries between bases, in `0..N`. Do not confuse recognition-site start with cut position.
- Keep circular origin crossing explicit using ordered segments; do not normalize every selection with `min/max`.
- First/last base, one-base ranges, wraparound and reverse-strand behavior get boundary tests before UI work.

### Features and imported annotations

- A feature has a stable ID, full name, original feature key, display category, ordered location segments, direction, color, notes, qualifiers and provenance (imported/user-created).
- Support forward, reverse and unspecified direction. Preserve `gene`, `CDS`, `repeat_region`, `variation`, RNA features and unrecognized imported keys.
- Preserve multi-segment, origin-crossing, partial and between-base locations. Keep original location text for unsupported expressions and report limitations instead of inventing coordinates.
- Preserve names/qualifiers without truncation in stored data; truncate only the displayed label.
- Keep visibility and temporary hover separate from biological data. Persistent highlights are named colored ranges in project data; converting a highlight to a feature is explicit.
- Respect CDS `codon_start`, strand, segments and supported `transl_table` when translating. Preserve imported translations and mark them stale after relevant edits; do not silently replace them with a different translation.

### Safe edit behavior

- Explicit Edit mode with a visible state; browsing and keyboard shortcuts must not insert bases accidentally.
- Validate IUPAC DNA input; reject protein FASTA and explain RNA handling. FASTA files with multiple records get a record picker rather than silent concatenation.
- Insertions before a feature shift it; insertions within a feature expand it and mark derived results stale. Define boundary affinity consistently and test it.
- Deletions/replacements shift later features and trim intersected segments. Preview affected annotations; fully removed features are handled explicitly and restored by undo.
- Update bases, affected features, cursor, selection, dirty state and document revision atomically. Cancel stale analysis jobs.
- Use bounded command/patch history to avoid retaining many full 5 Mb sequence versions. Provide a simple history list of user actions, separate from future cloning provenance.

## 6. Linear map and sequence view

### Zoomable linear map

- Full-sequence overview and a detailed viewport with an adaptive coordinate ruler.
- Pan, zoom, fit all, focus selected range, go to base/range and overview-window dragging.
- Directional feature arrows, stable colors and separate lanes for overlaps. Place labels inside when they fit, otherwise use nearby labels/tooltips.
- Show recognition spans and cleavage markers as separate visual elements.
- Click selects; hover previews; double-click edits a feature; drag selects a range. Right-click exposes relevant actions, also available through ordinary buttons.
- Selected features remain identifiable in dense regions. At genome zoom, aggregate density and show a hidden-label count; zooming reveals individual features.

### Wrapped sequence view

- Monospaced DNA, aligned complement with 5′/3′ labels, optional grouping every 10 bases.
- Ruler ticks at exact base columns, start and end numbers per row, adaptive bases-per-row plus fixed presets.
- Compute rulers, bases, highlights, feature spans and cut marks from the same measured column geometry. Do not rely on differing `ch` widths across font styles.
- Variable row height for feature, enzyme and optional translation tracks. Features continue correctly across line breaks, with strand arrows and segment connectors.
- Overlap lanes, accessible labels and a density limit with an explicit expansion control; no silent disappearance of annotations.
- Drag selection with a stable anchor, Shift extension, keyboard movement and auto-scroll across rows; release outside the view terminates the drag reliably.
- Find sequence/motif on both strands, next/previous match, go-to coordinate/range, copy selected sequence or reverse complement.
- Feature and enzyme clicks reveal/scroll the destination range rather than merely changing a store value.
- Translation tracks are optional and lazily computed for visible regions; support one-letter/three-letter display after frame and segment correctness is established.

## 7. Feature management

- A virtualized table with name, full location, spliced length, span where relevant, color, direction, original type and visibility.
- Search names/notes/qualifiers; filter by type, direction, imported/user-added and visible region; sort relevant columns.
- Add from selection or coordinates; edit, duplicate, remove, recolor and show/hide. Undo restores removals and edits.
- Include multi-segment location editing with per-segment validation. Provide simple contiguous fields by default.
- Inspector shows qualifiers and source metadata without forcing users to understand the internal schema.
- Clicking a table row selects all its segments across views. Hover is temporary; selection persists when changing tabs.
- Imported/user-created features use the same rendering and export path, preventing divergent behavior.

## 8. Restriction enzyme analysis

- Validate existing definitions and replace the implied “600+” coverage with an actual versioned dataset count.
- Record dataset source, version, attribution and redistribution terms. Target a substantially larger useful catalog; publish the verified count rather than promising the screenshots' exact total.
- Implement both recognition orientations, deduplication for palindromes, overlapping matches, circular junctions, linear end bounds and actual strand overhang sequences.
- Distinguish definite and possible matches in ambiguous input. Explicitly state that sequence-only predictions do not establish methylation or experimental cutting efficiency.
- Add Type IIS support with recognition orientation and cuts outside the motif; include it only after independent cases pass. Unsupported enzyme classes must be labeled.
- Table: enzyme, recognition pattern, number of sites, locations, overhang type/length and optional supplier data.
- Detail panel: aligned duplex cleavage diagram, recognition orientation, both cut coordinates, overhang sequence and expandable/virtualized site list.
- Sets: common, all supported, custom favorites, unique cutters, one/two cutters, non-cutters, recognition length and end type. Persist custom sets locally.
- Filters and counts operate on complete results, even if only a subset of site labels is drawn.
- Separate motif hits from physical digest cut boundaries; basic fragment-size results can be added after engine validation. Gel simulation is a later UI milestone.
- Link verified supplier/reference information; show unknown fields as unknown rather than inventing temperature, buffer or methylation data.

## 9. Genome-scale architecture

- Keep React, TypeScript, Zustand and D3 utilities. Refactor shared logic into coordinate, location, viewport, lane-layout and analysis modules.
- Store document data separately from viewport, selection and hover state. Narrow store subscriptions so moving the mouse does not rerun analysis.
- Parse large files and compute restriction, GC, ORF and motif searches in Web Workers. Use job IDs, document revisions, progress and cancellation; discard obsolete results.
- Cache analysis by sequence revision, topology, enzyme-set/data version and relevant settings. Recoloring a feature must not rerun restriction analysis.
- Use an interval index for features and sorted site arrays for viewport queries. Create row content only for visible sequence rows plus overscan, not an array of every row and its complement.
- Use canvas for dense genome overview tracks and SVG/HTML for rulers, accessible controls, selected features and detailed regions. Provide a consistent export path; canvas content must not disappear from exports.
- Use numeric site arrays and bounded caches rather than duplicating enzyme objects and substrings for every hit. Summaries load before expanded site lists.
- IndexedDB stores large documents and autosaves; localStorage is limited to small preferences. Show save failures and storage limits, and offer downloadable backups.
- Profile feature lane layout and circular rendering with 10,000 annotations and high overlap. Hide labels according to explicit density rules, not by dropping data.

## 10. Saving, import and export

- GenBank preserves supported annotation semantics, names, qualifiers and locations. Unknown location syntax is reported and preserved where possible.
- FASTA preserves sequence/header only; tell users that annotations are excluded before choosing this export.
- A versioned SeqLens project download preserves colors, highlights, visibility, enzyme sets and view state. GenBank export should not be advertised as lossless for app-specific settings.
- Local autosave and manual Save show “Saving”, “Saved locally” or a visible error. Refresh and reopen recover the last successful save.
- Export full sequence or selection; selected-region export rebases and clips feature locations under explicit rules.
- Export circular/linear maps and the visible sequence region as SVG/PNG, with legible labels and options for background. PDF/print can follow once layout/export fidelity is stable.
- Core annotation and file workflows require no Firebase login. Cloud persistence remains an optional later integration and must be evaluated separately for large document sizes.
- Keep one active document for the first milestone; local recent-document management supports reopening. Simultaneous document tabs can follow after state isolation is complete.

## 11. Delivery order and review checkpoints

| Phase | Deliverables | Completion gate |
| --- | --- | --- |
| 0 — Baseline and fixtures | Snapshot existing work, independent small/genome fixtures, sample-data audit, accurate capability labels, performance baseline | Known coordinate/data defects reproduced; test runs do not rewrite public templates |
| 1 — Shared data foundation | Coordinate migration, segmented features, import/export fixes, transactional edits, shared navigation/selection, revisioned worker protocol | Boundary/round-trip/edit tests pass; existing circular view consumes the new model |
| 2 — Numbered sequence workspace | Main Sequence tab, correct rulers/strands, reliable selection, feature lanes, add-from-selection, go-to/find | Import → select → add/edit feature works and is readable; first user review |
| 3 — Linear map and linkage | Overview/detail map, zoom/pan, feature labels, enzyme track interface, focus and synchronized split view | Selecting in map, sequence or feature table reveals the same exact bases |
| 4 — Feature and enzyme workspaces | Full feature table, expanded validated enzyme catalog, corrected analysis engine, site details, custom sets | Independent enzyme fixtures pass; users navigate every site and manage annotations |
| 5 — Circular map and saved projects | Shared display controls, density/label improvements, autosave, project backup, faithful exports, action history | Reopen/export preserves supported data and display behavior; second user review |
| 6 — Release verification | Genome benchmarks, browser/keyboard checks, storage failure recovery, final onboarding and regression suite | All release acceptance criteria below pass on the recorded test machine |

Workers, indexing, virtualized views and local saving are integrated as their consumers are built; phase 6 is validation rather than the first attempt at performance work.

No calendar estimate is asserted yet. Phase 0 measures the actual genome workload and catalog sourcing effort; those results support a credible delivery estimate.

## 12. Verification and release acceptance

### Correctness tests

- Independently sourced expected positions, not only files generated by our own exporter/parser.
- Single-base, first/last-base, reverse-strand, overlapping, partial, joined and origin-crossing features.
- GenBank import → edit → export → reimport preserves supported sequence, locations, original feature keys and qualifiers. Compare selected fixtures with an independent parser.
- Enzyme tests cover both orientations, palindromes, overlapping motifs, no/one/many cuts, ambiguity, Type IIS offsets and junction overhangs. Verify digest fragment lengths sum to molecule length.
- Insert/delete/replace before, inside and across features; undo/redo restores exact bases and metadata.
- CDS translation across wrapped rows and joined segments uses correct phase and genetic code; unsupported cases are explicitly surfaced.
- Canceling or changing a document mid-analysis cannot apply stale results.

### Browser acceptance scenarios

1. Open a GenBank file and check sequence length, topology, feature count and representative annotations.
2. Select displayed bases 1,001–1,100; all views report 100 bp and copy the same substring.
3. Add a named reverse-strand feature, recolor it, find it in the table and verify arrows/highlights in every view.
4. Select an overlapping or origin-crossing feature; every segment is highlighted and the length is correct.
5. Choose an enzyme, inspect its cleavage diagram and navigate all sites; no-site results remain visible as non-cutters.
6. Edit bases near an annotation; check the impact preview, adjusted coordinates and undo/redo.
7. Save, refresh, reopen and export; compare sequence and supported metadata.
8. Import a 5 Mb fixture with at least 10,000 features; pan, zoom, select and search while background analysis runs.
9. Test at 1366×768 and 1920×1080, a narrow embedded browser pane, keyboard-only controls and supported desktop browsers. Check long labels, high-density regions and dialog accessibility.

### Proposed performance budgets

Measure production builds on a documented reference machine/browser; these are acceptance targets to validate, not current performance claims.

- Visible interaction feedback within 100 ms for selection and ordinary controls.
- Typical map pan/zoom and sequence scrolling at least 30 fps on the 5 Mb/10,000-feature fixture.
- First usable document view within 5 seconds for that fixture, with progress shown promptly; enzyme scanning may finish separately.
- Set an explicit full-catalog analysis time budget after measuring the chosen catalog in phase 0. It must be cancelable, and the UI must stay responsive throughout.
- Bounded DOM nodes/cache/history memory; repeated open/close and analysis cancellation show no accumulating leak.
- Report measured import, analysis, frame time and peak memory results with the final build.

## 13. Later roadmap

1. Native SnapGene `.dna` import: binary signature/packet parser, versioned fixtures, preservation of supported features and primers, and a compatibility report for unsupported data. No claim of complete `.dna` round-trip support.
2. Primer workspace: add/import/edit primers, binding-site overlays and a searchable table. Thermodynamic calculations and PCR simulation require separate validation.
3. Digest fragment visualization and gel simulation based on the validated enzyme engine.
4. Additional translation/protein and codon-usage tools.
5. Multi-document tabs, comparisons, richer history and optional cloud synchronization.
6. Alignment/BLAST integrations and advanced cloning/assembly workflows as separately scoped projects.

## 14. Reference standards

- [NCBI feature-table documentation](https://www.ncbi.nlm.nih.gov/genbank/feature_table/) explains feature keys, qualifiers, partial locations, multiple intervals and CDS `codon_start`; it informs the annotation fidelity requirements above.
- [INSDC feature-table definition](https://www.insdc.org/submitting-standards/feature-table/) should be checked during parser implementation for full location and qualifier semantics.
- [Biopython SnapGene reader documentation](https://biopython.org/docs/latest/api/Bio.SeqIO.SnapGeneIO.html) provides an independent format-reader reference for the later `.dna` milestone; selecting a browser parser and its license remains part of that milestone.

## 15. First implementation slice

Start with phases 0–2: establish trustworthy coordinates/imports and deliver a numbered sequence workspace where a user can select bases, add a feature and see a readable labeled highlight. Then add the synchronized linear map, followed by the full enzyme and feature workspaces. This order makes each review demonstrate a usable end-to-end workflow.
