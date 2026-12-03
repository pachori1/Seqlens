# 🧬 SeqLens — Free DNA Sequence Analysis Tool
> *The beautiful, free alternative to SnapGene. Made by the people who freed GraphPad.*

**Type:** Web App (React + Vite)  
**URL:** seqlens.app (target domain)  
**Positioning:** Free, open, browser-based SnapGene  
**Design:** Dark scientific aesthetic — precise, powerful, alive

---

## The Pitch

SnapGene costs $295–$1,845/year. It's owned by Dotmatics — the same company that owns GraphPad Prism. BioLens already freed GraphPad. SeqLens frees SnapGene.

Everything SnapGene does for daily molecular biology workflows — sequence viewing, plasmid mapping, restriction analysis, primer design — available free in any browser.

**Phase 1 covers 80% of what researchers use SnapGene for every day.**

---

## Design System

### Visual Identity
```
Dark scientific theme — feels like looking at data through a microscope.
Not intimidating — precise and elegant.
Think: Linear App meets a DNA visualization tool.
```

### Colors
```css
--bg:          #0D1117   (GitHub-dark — deep, focused)
--bg2:         #161B22
--surface:     #1C2128
--surface2:    #21262D
--border:      rgba(255,255,255,0.09)
--border2:     rgba(255,255,255,0.15)

--text:        #E6EDF3
--text2:       #8B949E
--text3:       #484F58

/* DNA Base Colors — universally recognizable */
--base-A:      #FF6B6B   (adenine — warm red)
--base-T:      #4ECDC4   (thymine — teal)
--base-G:      #45B7D1   (guanine — blue)
--base-C:      #96CEB4   (cytosine — green)
--base-U:      #FFEAA7   (uracil — yellow)

/* Feature colors */
--green:       #39D353   (success, active)
--blue:        #58A6FF   (info, links)
--purple:      #BC8CFF   (annotations)
--orange:      #FFA657   (warnings, primers)
--red:         #FF7B72   (stop codons, critical)
--gold:        #E3B341   (features, highlight)

--radius:      8px
--font:        'IBM Plex Mono', monospace (sequence)
--font-ui:     'Inter', sans-serif (UI elements)
```

### Animations
```
Circular plasmid map:  Smooth rotate on hover, zoom on scroll
Restriction sites:     Animate in sequentially
Sequence highlight:    Smooth color transition 200ms
Panel transitions:     Slide 300ms ease
Loading:               DNA helix spinner (custom SVG)
```

---

## Layout Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  NAVBAR: SeqLens logo | File menu | Tools | Share | Settings │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  LEFT PANEL  │           MAIN VIEWER                        │
│  (280px)     │                                              │
│              │  ┌─────────────────────────────────────┐    │
│  Sequence    │  │                                     │    │
│  Info        │  │   Circular Plasmid Map (default)   │    │
│  ----------  │  │          OR                         │    │
│  Features    │  │   Linear Sequence View              │    │
│  List        │  │          OR                         │    │
│  ----------  │  │   Gel Simulation                    │    │
│  RE Sites    │  │                                     │    │
│  ----------  │  └─────────────────────────────────────┘    │
│  Primers     │                                              │
│              │  LINEAR SEQUENCE PANEL (bottom, resizable)   │
│  ----------  │  ATGCGATCGATCGATCGATCGATCGATCGATCGATCG...   │
│  Annotations │                                              │
│              ├──────────────────────────────────────────────┤
│              │  BOTTOM TOOLBAR: Position | GC% | Length    │
└──────────────┴──────────────────────────────────────────────┘
```

### View Modes (tabs at top of main viewer)
```
🔵 Circular Map    — default for plasmids
📏 Linear View     — for linear sequences
🧫 Gel Simulation  — in-silico digest visualization
🔬 Protein View    — translation + protein sequence
📊 Analysis        — GC content, codon usage charts
```

---

## Feature 1 — DNA Sequence Viewer & Editor

### Sequence Display
```
ATGCGATCGATCGATCGATCGATCGATCGATCGATCGATCGATCGATCG
||||||||||||||||||||||||||||||||||||||||||||||||||||
TACGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGCTAGC

Color coding:
A = #FF6B6B (red)
T = #4ECDC4 (teal)
G = #45B7D1 (blue)
C = #96CEB4 (green)

Display options:
- Show/hide complement strand
- Show/hide amino acid translation (all 3 frames)
- Show/hide position numbers (every 10, 50, or 100 bp)
- Font size slider
- Wrap at: 60, 80, 100, or custom bp per line
```

### Sequence Input Methods
```
1. Paste raw sequence (ATGC format)
2. Paste FASTA format
3. Upload .gb (GenBank) file
4. Upload .fasta file
5. Upload .ab1 (Sanger trace) — shows chromatogram
6. Search Addgene by plasmid name/number → auto-import
7. Search NCBI accession number → auto-import via API
```

### Editing
```
Click any base → select it (highlights in gold)
Click + drag → select range
Selected range options:
  → Copy
  → Delete
  → Replace with (type new sequence)
  → Add annotation
  → Add primer here
  → BLAST this region

Type to insert at cursor position
Undo/Redo: Ctrl+Z / Ctrl+Y (50 step history)
```

### Sequence Validation
```
On paste → automatically detects:
  → Invalid characters (flags them in red)
  → If sequence is circular or linear
  → Approximate size (show: "4,261 bp")
  → GC content (show: "52.3% GC")
  → Any ambiguous bases (N, R, Y, etc.)
```

---

## Feature 2 — Circular Plasmid Map

### Visual Design
```
Beautiful circular map — the centerpiece of SeqLens.
Dark background with glowing feature tracks.
Multiple concentric rings:

Outer ring:     Feature annotations (genes, promoters, etc.)
Middle ring:    Restriction enzyme sites
Inner ring:     GC content plot (heat gradient)
Center:         Plasmid name + size

All rings interactive — hover for tooltip, click for details.
```

### Rendering
```
Library: D3.js custom circular plot
Performance: SVG-based, smooth at 10kb+ plasmids
Zoom: scroll to zoom in/out (shows more detail)
Rotate: click + drag to rotate
```

### Features Shown on Map
```
Each feature rendered as an arc:
- Color: based on feature type (see color scheme below)
- Arrow: shows direction/orientation
- Label: feature name, auto-positioned to avoid overlap

Feature type colors:
  CDS (gene):          #39D353  (green arc)
  Promoter:            #58A6FF  (blue arc)
  Terminator:          #FF7B72  (red arc)
  Rep origin:          #BC8CFF  (purple arc)
  Resistance gene:     #FFA657  (orange arc)
  RBS:                 #4ECDC4  (teal arc)
  Primer:              #E3B341  (gold marker)
  Restriction site:    White tick marks
  User annotation:     Custom color picker
```

### Interaction
```
Hover any feature → tooltip shows:
  Name, position (start-end), length, strand, notes

Click any feature → left panel updates to show:
  Full annotation details + sequence + options

Click + drag any label → reposition label
Double click → open feature editor dialog
```

### Map Controls (floating toolbar)
```
[ Circular | Linear ]  — toggle view mode
[ Zoom + | Zoom - ]    — zoom buttons
[ Rotate left | right ] — rotate 15° per click
[ RE sites: ON | OFF ] — toggle restriction sites display
[ Labels: ON | OFF ]   — toggle feature labels
[ Export SVG ] [ Export PNG ]
```

---

## Feature 3 — Restriction Enzyme Analysis

### Enzyme Database
```
Source: REBASE (Restriction Enzyme Database) — free, comprehensive
Total enzymes: 4,000+
Filter to show:
  → All enzymes
  → Common (HindIII, EcoRI, BamHI, etc.)
  → 6-cutters only
  → 4-cutters only
  → Blunt end cutters
  → Single cutters (most useful for cloning)
  → Commercially available only
```

### Restriction Map Display
```
On circular map: tick marks at every cut site
On linear view: vertical lines with enzyme name above

Table view (left panel):
┌──────────────┬────────┬──────────┬──────────────┐
│ Enzyme       │ Cuts   │ Position │ Overhang     │
├──────────────┼────────┼──────────┼──────────────┤
│ EcoRI        │ 1      │ 1,204    │ 5' AATTC     │
│ HindIII      │ 1      │ 2,847    │ 5' AGCTT     │
│ BamHI        │ 0      │ —        │ —            │
│ NcoI         │ 3      │ multiple │ 5' CATG      │
└──────────────┴────────┴──────────┴──────────────┘

Click enzyme → highlights all cut sites on map
```

### Gel Simulation View
```
Select: which enzymes to use for digest
Select: ladder (1kb, 100bp, etc.)
→ Shows in-silico gel with:
   - Band sizes labeled
   - Correct proportional spacing
   - Faint bands for minor fragments
   - Hoverable bands showing exact size

Export gel image as PNG.
```

### Clone Finder
```
"I want to clone my insert into this vector.
 My insert has these restriction sites: [sites]
 Show me compatible sites in the multiple cloning site (MCS)"

→ Highlights compatible restriction sites
→ Shows compatible combinations
→ Notes if site is within your insert (would cut it)
```

---

## Feature 4 — Primer Design

### Input
```
Select a region on the sequence (click + drag)
OR enter start/end positions
→ Click "Design Primers"

Optional parameters (with smart defaults):
  Product size range: [min] to [max] bp  (default: 100-500)
  Primer length: [min] to [max] nt       (default: 18-24)
  Tm range: [min] to [max] °C            (default: 55-65°C)
  Max GC: [%]                            (default: 40-60%)
  Max self-complementarity: [score]
```

### Tm Calculation
```
Two methods shown simultaneously:
1. Wallace Rule (fast): Tm = 2(A+T) + 4(G+C)
2. Nearest-Neighbor (accurate): Full thermodynamic calculation

For each primer:
  Length: 21 nt
  Tm (Wallace): 58.0°C
  Tm (NN): 60.4°C
  GC content: 52.4%
  Recommended annealing: 55.4°C
```

### Quality Checks
```
For each designed primer, automatically checks:
  ✅ or ❌ GC content 40-60%
  ✅ or ❌ GC clamp (ends with G or C)
  ✅ or ❌ No runs of 4+ same base
  ✅ or ❌ No hairpin formation (ΔG > -3 kcal/mol)
  ✅ or ❌ No self-dimer formation
  ✅ or ❌ No primer-dimer with the partner primer

Score: 94/100 (all checks passed)
```

### Primer Visualization
```
Shown on sequence view:
  Forward primer: orange bar above sequence, arrow →
  Reverse primer: blue bar below sequence, arrow ←
  Product: highlighted region between primers

Shown on circular map:
  Gold markers at primer positions
```

### Primer Actions
```
[ Copy forward primer sequence ]
[ Copy reverse primer sequence ]
[ Copy both + metadata for ordering ]
[ Add to primer library ]
[ Save as IDT order format (.csv) ]
[ Save as Sigma order format ]
```

### Primer Library
```
Save primers to your library.
Each saved primer stores:
  Name, sequence, Tm, target region, date, notes

Search your library.
Use saved primers on new sequences (shows binding sites).
Export full library as CSV.
```

---

## Feature 5 — Annotations

### Built-in Feature Types
```
Keyboard shortcut to add annotation: [A]
Right-click on sequence → Add Annotation

Types:
  CDS (coding sequence)  → auto-translates
  Promoter
  Terminator
  RBS (ribosome binding site)
  Origin of replication
  Antibiotic resistance
  Tag (His, FLAG, GFP, etc.)
  Primer binding site
  Restriction site
  Custom (your own label)
```

### Auto-Annotation (AI-Powered)
```
Upload/paste sequence → click "Auto-Annotate"
→ AI identifies common elements:
   Known promoters (T7, CMV, EF1a, etc.)
   Common resistance genes (AmpR, KanR, etc.)
   Common origins (pUC ori, ColE1, etc.)
   Common tags (6xHis, FLAG, HA, GFP, etc.)
→ Each suggestion shown with confidence %
→ User accepts or rejects each one
→ Uses pLannotate logic (open source)
```

### Feature Editor (click any feature)
```
Panel shows:
  Name: [editable]
  Type: [dropdown]
  Position: [start] to [end]
  Strand: [+ / -]
  Color: [color picker]
  Notes: [text area]
  Sequence: [shown, copyable]
  Translation: [shown for CDS]

[ Save ] [ Delete ] [ Duplicate ]
```

---

## Feature 6 — File Import/Export

### Import
```
.gb / .gbk (GenBank format)  — primary format
.fasta / .fa                  — plain sequence
.dna (SnapGene format)        — partially supported (read-only)
.ab1 (Sanger trace)           — shows chromatogram + sequence
Direct Addgene import         — type plasmid number → fetch
NCBI import                   — type accession → fetch via API
```

### Export
```
Sequence formats:
  .gb (GenBank) — standard, preserves all annotations
  .fasta — plain sequence only
  .txt — raw sequence with features as comments

Image exports:
  Circular map → SVG (vector, publication quality)
  Circular map → PNG (300 DPI)
  Linear map → SVG
  Linear map → PNG
  Gel simulation → PNG

Report:
  PDF report — plasmid details, all features, restriction sites,
               primer list, GC analysis
```

---

## Feature 7 — Addgene Integration

```
Search bar in left panel: "Search Addgene"
→ Type plasmid name, number, or gene
→ Results shown as cards with:
   Plasmid name, PI, institution, purpose, cost
→ Click → Opens plasmid in SeqLens immediately
   (fetches .gb file directly from Addgene API)

Addgene library: 200,000+ plasmids, all free to import

Show:
  Full annotation
  Backbone features
  Insert details
  Resistance markers
  Known restriction sites
```

---

## Feature 8 — Analysis Tools

### GC Content Plot
```
Sliding window GC% across sequence.
Window size: adjustable (default 100 bp)
Shown as:
  - Heat gradient overlay on linear view
  - Inner ring on circular map
  - Standalone chart in Analysis tab
```

### Codon Usage Analysis
```
For any CDS region:
  → Show codon usage table
  → Compare to E. coli / S. cerevisiae / Human codon preference
  → Highlight rare codons (red)
  → Suggest optimized synonymous codons
```

### ORF Finder
```
Find all Open Reading Frames:
  → All 6 reading frames
  → Minimum ORF size filter (default 300 bp)
  → Shown as colored arrows on map
  → Ranked by size
  → Click to select and auto-translate
```

### Sequence Statistics Panel
```
Always visible in left panel:
  Total length: 4,261 bp
  Topology: Circular
  GC content: 52.3%
  AT content: 47.7%
  Molecular weight: 2.80 MDa
  Features: 8 annotated
  Restriction sites: 24 unique enzymes
```

---

## Tech Stack

```javascript
Framework:      React 18 + Vite
Language:       TypeScript
State:          Zustand
Routing:        React Router v6

Sequence visualization:
  Circular map:   D3.js custom (NOT a library — custom built)
  Linear viewer:  Custom virtualized sequence renderer
  Chromatogram:   Custom canvas renderer

Bioinformatics:
  Restriction enzymes: REBASE data (JSON, local)
  Tm calculation:      Custom implementation (Primer3 algorithm)
  ORF finding:         Custom JS
  Translation:         Standard genetic code table
  GC content:          Custom
  Hairpin/dimer:       Custom thermodynamic calculation

File parsing:
  GenBank parser:   bionode-genbank (npm) or custom parser
  FASTA parser:     Custom (simple)
  SnapGene .dna:    Partially reverse-engineered binary parser
  Addgene API:      REST fetch
  NCBI API:         E-utils REST API (free, no key needed)

AI features:
  Auto-annotation:  Claude API via backend proxy
  pLannotate logic: Python service (Flask microservice)

Export:
  SVG:    Direct DOM serialization
  PNG:    html2canvas
  PDF:    jsPDF + custom layout
  GenBank: Custom formatter

Styling:
  CSS Modules + CSS Variables
  No Tailwind (too generic for this precision UI)
```

---

## Pages / Routes

```
/                 → Landing page (with live demo)
/app              → Main application (authenticated or guest)
/app/new          → New sequence input
/app/[id]         → Open saved sequence
/library          → Your saved sequences
/addgene          → Addgene browser
/templates        → Common vectors (pUC19, pET-28a, pcDNA3.1, etc.)
/docs             → Documentation
```

---

## Pre-loaded Templates
```
Common vectors available immediately (no upload):
  pUC19         (2,686 bp, cloning)
  pET-28a       (5,369 bp, expression, His-tag)
  pCDNA3.1      (5,428 bp, mammalian expression)
  pGEX-4T-1     (4,970 bp, GST fusion)
  pBR322        (4,361 bp, classic)
  pACYC184      (4,245 bp, low copy)
  pBluescript   (2,961 bp, cloning)

Load any template → opens instantly → start working
```

---

## Monetization
```
Free forever:
  Unlimited sequences
  All core features
  Addgene import
  Basic export (PNG, FASTA, GenBank)

SeqLens Pro (₹599/month or ₹4,999/year):
  AI auto-annotation (unlimited)
  SnapGene .dna file import
  Batch restriction analysis
  Team sharing and collaboration
  Priority support
```

---

## Key Differentiators vs SnapGene
```
SeqLens:           SnapGene:
✅ Free             ❌ $295-1845/year
✅ Browser-based    ❌ Desktop install required
✅ Any OS           ❌ Windows/Mac only
✅ Instant open     ❌ Software to install
✅ Addgene direct   ✅ Addgene direct
✅ Sharing links    ❌ No sharing
✅ AI annotation    ❌ Manual only
✅ Beautiful dark UI ✅ OK UI
```

---

## Launch Checklist
- [ ] Sequence viewer with base color coding
- [ ] Circular plasmid map (D3.js)
- [ ] GenBank file import
- [ ] Restriction enzyme analysis (REBASE)
- [ ] Primer design with Tm calculation
- [ ] Basic annotation system
- [ ] PNG + SVG export
- [ ] 10 pre-loaded common vectors
- [ ] Addgene import via API
- [ ] ORF finder
- [ ] GC content plot
- [ ] Gel simulation
- [ ] Responsive layout (works on tablet)
- [ ] Landing page with live demo sequence
