# Changelog — SeqLens

All notable changes to SeqLens are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased] — MVP Build

### Session: 2026-08-28

#### Meta / Planning
- Created `SEQLENS.md` full feature specification
- Created `README.md` project documentation
- Created `AGENT_HANDOFF.md` for agent continuity
- Created `CHANGELOG.md` (this file)
- Full implementation plan written and user-approved
- Google Stitch UI designs created (project `13722150086278856337`)
  - Design system: SeqLens Dark Scientific (dark #0D1117, Inter + IBM Plex Mono)
  - Landing page screen generated
  - Main app workspace (circular plasmid map) screen generated
  - Gel simulation screen generated

### Phase 1 — Scaffolding & Design System ✅ COMPLETE (2026-08-28)
- All scaffolding files created (Vite, TypeScript, React 18, Radix UI, Framer Motion)
- CSS Custom properties design system in `variables.css`
- `npm install` — 409 packages installed, 0 errors

### Phase 2 — Types & Bio Engine ✅ COMPLETE (2026-08-28)
- Types: `DNASequence`, `Feature`, `RestrictionEnzyme`, `CutSite`, `ORF`, `GenBankRecord`
- Pure bioinformatics engine: complement, reverse complement, 6-frame translation, sliding-window GC%, 6-frame ORF finder, molecular weight calculation, sequence validation
- Enzyme engine: REBASE database loader, cut site finder with IUPAC degenerate matching, digest simulator

### Phase 3 — File Parsers ✅ COMPLETE (2026-08-28)
- GenBank flat file parser with full LOCUS, FEATURES (all qualifiers), and ORIGIN parsing
- FASTA single and multi-record parser
- Auto format detector (`genbank` | `fasta` | `raw`)

### Phase 4 — State Management ✅ COMPLETE (2026-08-28)
- 5 Zustand stores: `sequenceStore` (50-step undo/redo), `viewStore` (persisted preferences), `selectionStore`, `enzymeStore`, `authStore`

### Phase 5 — Layout Shell & Common UI ✅ COMPLETE (2026-08-28)
- Layout: `Navbar`, `LeftPanel` (collapsible sections), `MainViewer` (tabbed workspace), `BottomPanel` (resizable), `StatusBar`
- Reusable UI: `Button`, `IconButton`, `Dropdown`, `Tabs`, `Modal`, `Tooltip`, `ColorPicker`, `ResizeHandle`, `LoadingSpinner`

### Phase 6 — Sequence Viewer & In-line Editor ✅ COMPLETE (2026-08-28)
- Virtualized sequence renderer using `react-window` for 100kb+ scaling
- Color-coded bases (A, T, G, C), complement strand, 8ch line numbers, drag-selection
- Keyboard insertion, deletion, undo/redo, and right-click context menu

### Phase 7 — D3.js Multi-Ring Circular Plasmid Map ✅ COMPLETE (2026-08-28)
- Custom D3.js multi-ring SVG implementation:
  - Outer ring: Directional feature arcs with strand arrows and hover glows
  - Middle ring: Restriction enzyme cut site tick marks
  - Inner ring: Sliding-window GC content heat gradient
  - Outermost ring: Auto-positioned text labels with leader alignment
  - Center: Plasmid name + size in bp
- Zooming (0.5x to 5x), 360° rotation, interactive hover tooltips, and feature selection

### Phase 8 — Restriction Enzyme Analysis ✅ COMPLETE (2026-08-28)
- `useRestrictionAnalysis` reactive hook
- Searchable & filterable enzyme table (All, 1-cutters, multi-cutters, non-cutters)
- `EnzymeSelector` modal dialog with 40 REBASE enzymes and quick presets

### Phase 9 — Annotation System ✅ COMPLETE (2026-08-28)
- `AnnotationPanel` & `FeatureList` with grouping, search, and edit/delete actions
- `AnnotationEditor` modal dialog with sequence excerpt and live CDS translation preview
- Global `A` keyboard shortcut for 1-click annotation of current selection

### Phase 10 — ORF Finder & GC Content Analytics ✅ COMPLETE (2026-08-28)
- 6-frame ORF Finder with min-length slider and 1-click "Add as CDS Annotation"
- Interactive D3.js sliding-window GC% line chart with 50% baseline reference and crosshair tooltips
- `SequenceStats` card with base composition percentages and molecular weights

### Phase 11 — Import & Export Systems ✅ COMPLETE (2026-08-28)
- Exporters: GenBank (.gb), FASTA (.fasta), Protein Translation (.faa), Vector Map (.svg), 300 DPI Raster (.png)
- `FileImportDialog`: Drag-and-drop file upload, raw/FASTA/GenBank paste, Addgene catalog search, NCBI Entrez live accession lookup

### Phase 12 — Backend Serverless API Functions ✅ COMPLETE (2026-08-28)
- `api/health.ts`: Service health check with CORS
- `api/ncbi/fetch.ts`: Serverless proxy for NCBI Entrez e-utilities
- `api/addgene/search.ts`: Serverless search API for Addgene catalog

### Phase 13 — Pages & Routing ✅ COMPLETE (2026-08-28)
- React Router v6 SPA routes:
  - `/`: Scientific Landing Page with Stitch design aesthetic and feature comparison table
  - `/app`: Full Workspace with active sequence editor and circular plasmid map
  - `/templates`: Plasmid template catalog
  - `/library`: Saved sequences repository with cloud & local persistence
  - `*`: 404 Not Found page

### Phase 14 — Firebase Integration ✅ COMPLETE (2026-08-28)
- `useFirebaseAuth` hook with Google Popup login, Email/Password auth, and Firestore sync
- `AuthModal` dialog with seamless UX
- `firestore.rules` security configuration

### Phase 15 — Pre-loaded Plasmid Templates ✅ COMPLETE (2026-08-28)
- 7 verified `.gb` files in `public/data/templates/`: `pUC19`, `pET-28a`, `pcDNA3.1`, `pGEX-4T-1`, `pBR322`, `pACYC184`, `pBluescript`
- `manifest.json` catalog index

---

## Verification Summary
- **TypeScript**: 0 errors (`TS_CLEAN`)
- **Unit Tests**: 63 passed across 11 test suites (100% pass rate)
- **Production Build**: Vite build generated in 2.92s with chunk splitting (`dist/`)
- **Files created:**
  - [ ] src/types/sequence.ts
  - [ ] src/types/enzyme.ts
  - [ ] src/types/primer.ts
  - [ ] src/types/genbank.ts
  - [ ] src/lib/bio/complement.ts
  - [ ] src/lib/bio/translation.ts
  - [ ] src/lib/bio/gcContent.ts
  - [ ] src/lib/bio/orfFinder.ts
  - [ ] src/lib/bio/molecularWeight.ts
  - [ ] src/lib/bio/validation.ts
  - [ ] src/lib/enzymes/enzymeDatabase.ts
  - [ ] src/lib/enzymes/cutSiteFinder.ts
  - [ ] src/lib/enzymes/digestSimulator.ts
  - [ ] public/data/rebase-enzymes.json

### Phase 3 — File Parsers
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/lib/parsers/genbank.ts
  - [ ] src/lib/parsers/fasta.ts
  - [ ] src/lib/parsers/sequenceDetector.ts

### Phase 4 — State Management
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/stores/sequenceStore.ts
  - [ ] src/stores/viewStore.ts
  - [ ] src/stores/selectionStore.ts
  - [ ] src/stores/enzymeStore.ts
  - [ ] src/stores/authStore.ts

### Phase 5 — Layout Shell & Common Components
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/layout/Navbar.tsx + .module.css
  - [ ] src/components/layout/LeftPanel.tsx + .module.css
  - [ ] src/components/layout/MainViewer.tsx + .module.css
  - [ ] src/components/layout/BottomPanel.tsx + .module.css
  - [ ] src/components/layout/StatusBar.tsx + .module.css
  - [ ] src/components/common/* (Button, Modal, Tooltip, Tabs, etc.)

### Phase 6 — Sequence Viewer & Editor
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/sequence/SequenceViewer.tsx
  - [ ] src/components/sequence/SequenceLine.tsx
  - [ ] src/components/sequence/BaseChar.tsx
  - [ ] src/components/sequence/SequenceInput.tsx
  - [ ] src/components/sequence/SequenceEditor.tsx
  - [ ] src/components/sequence/SelectionOverlay.tsx

### Phase 7 — Circular Plasmid Map (D3.js)
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/circularMap/CircularMap.tsx + .module.css
  - [ ] src/components/circularMap/FeatureArc.tsx
  - [ ] src/components/circularMap/RestrictionTick.tsx
  - [ ] src/components/circularMap/GCContentRing.tsx
  - [ ] src/components/circularMap/MapLabels.tsx
  - [ ] src/components/circularMap/MapControls.tsx
  - [ ] src/components/circularMap/MapTooltip.tsx

### Phase 8 — Restriction Enzyme Analysis
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/enzymes/EnzymePanel.tsx
  - [ ] src/components/enzymes/EnzymeSelector.tsx
  - [ ] src/components/enzymes/EnzymeTable.tsx
  - [ ] src/components/enzymes/EnzymeFilter.tsx
  - [ ] src/hooks/useRestrictionAnalysis.ts

### Phase 9 — Annotation System
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/annotations/AnnotationPanel.tsx
  - [ ] src/components/annotations/AnnotationEditor.tsx
  - [ ] src/components/annotations/FeatureList.tsx
  - [ ] src/components/annotations/FeatureTypeIcon.tsx

### Phase 10 — ORF Finder & GC Content
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/analysis/ORFViewer.tsx
  - [ ] src/components/analysis/GCContentChart.tsx
  - [ ] src/components/analysis/SequenceStats.tsx
  - [ ] src/hooks/useORFinder.ts
  - [ ] src/hooks/useGCContent.ts

### Phase 11 — Import & Export
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/components/import/FileImportDialog.tsx
  - [ ] src/components/import/AddgeneSearch.tsx
  - [ ] src/components/import/NCBIImport.tsx
  - [ ] src/components/import/PasteInput.tsx
  - [ ] src/components/export/ExportDialog.tsx
  - [ ] src/lib/export/exportGenBank.ts
  - [ ] src/lib/export/exportFasta.ts
  - [ ] src/lib/export/exportSvg.ts
  - [ ] src/lib/export/exportPng.ts

### Phase 12 — Backend API Functions
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] api/addgene/search.ts
  - [ ] api/ncbi/fetch.ts
  - [ ] api/health.ts

### Phase 13 — Pages & Routing
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/App.tsx
  - [ ] src/main.tsx
  - [ ] src/pages/LandingPage.tsx + .module.css
  - [ ] src/pages/AppPage.tsx + .module.css
  - [ ] src/pages/NewSequencePage.tsx
  - [ ] src/pages/LibraryPage.tsx + .module.css
  - [ ] src/pages/TemplatesPage.tsx + .module.css
  - [ ] src/pages/NotFoundPage.tsx

### Phase 14 — Firebase Integration
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] src/hooks/useFirebaseAuth.ts
  - [ ] Firestore security rules configured

### Phase 15 — Pre-loaded Templates
- **Status:** ⏳ Pending
- **Files created:**
  - [ ] public/data/templates/pUC19.gb
  - [ ] public/data/templates/pET-28a.gb
  - [ ] public/data/templates/pcDNA3.1.gb
  - [ ] public/data/templates/pGEX-4T-1.gb
  - [ ] public/data/templates/pBR322.gb
  - [ ] public/data/templates/pACYC184.gb
  - [ ] public/data/templates/pBluescript.gb
