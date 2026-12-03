# 🧬 SeqLens — Free DNA Sequence Analysis Tool

> *The beautiful, free alternative to SnapGene. Made by the people who freed GraphPad.*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth+Firestore-orange.svg)](https://firebase.google.com/)
[![Deploy: Vercel](https://img.shields.io/badge/Deploy-Vercel-black.svg)](https://vercel.com/)

---

## What is SeqLens?

SeqLens is a **free, browser-based DNA sequence analysis tool** that covers 80% of what researchers use SnapGene for every day — without the \$295–\$1,845/year price tag.

Everything runs in your browser. No installation. No account required (account optional for saving sequences).

**Target URL:** [seqlens.app](https://seqlens.app)

---

## Features (MVP — Phase 1)

| Feature | Status |
|---------|--------|
| 🧬 DNA Sequence Viewer (color-coded bases) | 🔨 Building |
| 🔵 Circular Plasmid Map (D3.js, interactive) | 🔨 Building |
| 📂 GenBank / FASTA File Import | 🔨 Building |
| ✂️ Restriction Enzyme Analysis (REBASE, 600+ enzymes) | 🔨 Building |
| 🏷️ Annotation System (add/edit/delete features) | 🔨 Building |
| 🔍 ORF Finder (all 6 reading frames) | 🔨 Building |
| 📊 GC Content Analysis (sliding window plot) | 🔨 Building |
| 💾 Export (GenBank, FASTA, SVG, PNG) | 🔨 Building |

**Deferred to Phase 2:** Primer design, gel simulation, Sanger trace (.ab1), AI auto-annotation, team collaboration, codon usage, protein view.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + Vite 5 |
| Language | TypeScript 5.x (strict) |
| State | Zustand |
| Routing | React Router v6 |
| Styling | CSS Modules + CSS Variables |
| Visualization | D3.js v7 (custom circular map) |
| Sequence Rendering | react-window (virtualized) |
| Animations | Framer Motion |
| UI Primitives | Radix UI (accessible, unstyled) |
| Auth & DB | Firebase Auth + Firestore |
| Backend | Vercel Serverless Functions (Node.js/TypeScript) |
| Deployment | Vercel |
| Testing | Vitest + React Testing Library |

---

## Project Structure

```
SeqLens/
├── api/                    # Vercel serverless functions
│   ├── addgene/search.ts   # Addgene API proxy
│   ├── ncbi/fetch.ts       # NCBI E-utils proxy
│   └── health.ts
├── public/
│   └── data/
│       ├── rebase-enzymes.json     # REBASE enzyme database
│       └── templates/              # Pre-loaded plasmid .gb files
├── src/
│   ├── config/             # Firebase initialization
│   ├── styles/             # CSS variables, global styles, animations
│   ├── types/              # TypeScript type definitions
│   ├── stores/             # Zustand state stores
│   ├── hooks/              # Custom React hooks
│   ├── lib/
│   │   ├── bio/            # Bioinformatics functions (complement, translation, GC, ORF)
│   │   ├── parsers/        # GenBank + FASTA parsers
│   │   ├── enzymes/        # REBASE loading + cut site finding
│   │   └── export/         # Export utilities (GenBank, FASTA, SVG, PNG)
│   ├── components/
│   │   ├── layout/         # Navbar, LeftPanel, MainViewer, BottomPanel, StatusBar
│   │   ├── sequence/       # Sequence viewer, editor, input
│   │   ├── circularMap/    # D3.js circular plasmid map
│   │   ├── linearMap/      # Linear sequence map
│   │   ├── enzymes/        # Restriction enzyme panel + selector
│   │   ├── annotations/    # Annotation panel + editor
│   │   ├── analysis/       # GC content chart, ORF viewer, stats
│   │   ├── import/         # File import, Addgene search, NCBI import
│   │   ├── export/         # Export dialog
│   │   └── common/         # Shared UI components
│   └── pages/              # LandingPage, AppPage, LibraryPage, TemplatesPage
├── tests/                  # Vitest unit tests
├── scripts/                # Build scripts (parseRebase.ts)
├── SEQLENS.md              # Full feature specification
├── README.md               # This file
├── CHANGELOG.md            # Version history + agent handoff notes
└── AGENT_HANDOFF.md        # Current build state for next agent
```

---

## Getting Started (Development)

### Prerequisites
- Node.js 20+
- npm or pnpm
- Firebase project (free Spark plan)
- Vercel account (free)

### 1. Clone & Install
```bash
git clone https://github.com/your-org/seqlens.git
cd seqlens
npm install
```

### 2. Environment Setup
```bash
cp .env.example .env.local
```

Fill in your Firebase config in `.env.local`:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

### 4. Run Tests
```bash
npm run test
```

### 5. Build for Production
```bash
npm run build
```

---

## Deployment (Vercel)

```bash
npm i -g vercel
vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard. The `vercel.json` handles SPA routing rewrites and serverless function config automatically.

**Required Vercel Environment Variables:**
- All `VITE_FIREBASE_*` vars from `.env.local`

---

## Design System

### Colors
```css
--bg:       #0D1117   /* Deep dark background */
--bg2:      #161B22   /* Surface */
--surface:  #1C2128   /* Elevated surface */
--text:     #E6EDF3   /* Primary text */
--text2:    #8B949E   /* Secondary text */

/* DNA Bases */
--base-A:   #FF6B6B   /* Adenine — red */
--base-T:   #4ECDC4   /* Thymine — teal */
--base-G:   #45B7D1   /* Guanine — blue */
--base-C:   #96CEB4   /* Cytosine — green */
```

### Fonts
- **UI:** Inter (sans-serif)
- **Sequence:** IBM Plex Mono (monospace)

Full design specification in [SEQLENS.md](./SEQLENS.md).

---

## External Data Sources

| Source | Usage | License |
|--------|-------|---------|
| [REBASE](http://rebase.neb.com/) | Restriction enzyme database | Free for non-commercial |
| [Addgene](https://www.addgene.org/) | Plasmid sequence import | Public repository |
| [NCBI E-utils](https://www.ncbi.nlm.nih.gov/books/NBK25499/) | Sequence fetching by accession | Free, no key required |
| [pLannotate](https://github.com/barricklab/pLannotate) | Auto-annotation logic (Phase 2) | MIT |

---

## Contributing

SeqLens is open source. Contributions welcome!

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/gel-simulation`
3. Write tests for bioinformatics functions
4. Submit a PR

---

## License

MIT License — Free to use, modify, and distribute.

---

## Roadmap

**Phase 1 (Current):** Core viewer, circular map, restriction analysis, annotations, ORF finder, GC content, import/export

**Phase 2:** Primer design, gel simulation, AI auto-annotation (Claude API), Sanger trace (.ab1), codon usage analysis

**Phase 3:** Team collaboration, sharing links, SeqLens Pro subscription, SnapGene .dna import

---

*SeqLens is made by the same team that built [BioLens](https://biolens.app), freeing GraphPad Prism. Now we're freeing SnapGene.*
