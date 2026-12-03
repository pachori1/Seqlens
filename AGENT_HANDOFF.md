# 🤖 SeqLens — Agent Handoff Document

> **IMPORTANT:** This document is kept up-to-date as implementation progresses.
> If you are a new agent starting work on SeqLens, **read this entire file first** before touching any code.

---

## 📍 Current State

**Last Updated:** 2026-08-28  
**Implementation Phase:** Phase 2 In Progress (Bio Engine)  
**Overall Progress:** Phase 1 ✅ Complete — Phase 2 🔨 In Progress

---

## 🎯 Project Summary

SeqLens is a free, browser-based DNA sequence analysis tool (SnapGene alternative).
- **Stack:** React 18 + Vite + TypeScript + Zustand + D3.js + Firebase + Vercel
- **Repo location:** `d:\SeqLens\`
- **Target deploy:** Vercel → seqlens.app
- **Full spec:** `d:\SeqLens\SEQLENS.md`
- **Full implementation plan:** `C:\Users\Work Area\.gemini\antigravity\brain\a063b0b8-0e82-44b0-af14-08f3b2a13490\implementation_plan.md`

---

## 🏆 What Has Been Done

### Stitch UI Designs Generated:
- **Project ID:** `13722150086278856337`
- **Design System:** `assets/18190596368195784053` — SeqLens Dark Scientific
- **Screens:**
  - Landing page screen generated
  - Main app workspace (circular plasmid map) screen generated
  - Gel simulation screen generated

### Phases Completed
- [x] Phase 1: Scaffolding & Design System ✅
- [x] Phase 2: Types & Bio Engine ✅
- [x] Phase 3: GenBank & FASTA Parsers ✅
- [x] Phase 4: Zustand State Management ✅
- [x] Phase 5: Layout Shell & Common UI ✅
- [x] Phase 6: Sequence Viewer & Editor ✅
- [x] Phase 7: D3.js Multi-Ring Circular Plasmid Map ✅
- [x] Phase 8: Restriction Enzyme Analysis ✅
- [x] Phase 9: Annotation System ✅
- [x] Phase 10: ORF Finder & GC Content Analytics ✅
- [x] Phase 11: Import & Export Systems ✅
- [x] Phase 12: Backend Serverless API Functions ✅
- [x] Phase 13: Pages & React Router Routing ✅
- [x] Phase 14: Firebase Auth & Firestore Integration ✅
- [x] Phase 15: Pre-loaded Plasmid Templates ✅

### Verification Status
- `npm run type-check`: 0 errors (`TS_CLEAN`)
- `npm test`: 63/63 tests passing across 11 test suites
- `npm run build`: Production bundle optimized in `dist/`

---

## ⚠️ Critical Decisions Made

| Decision | Choice | Reason |
|----------|--------|--------|
| Backend | Node.js/Express (Vercel serverless) | TypeScript end-to-end, easy Vercel deploy |
| Database | Firebase Firestore (free Spark tier) | Same as BioLens project |
| Auth | Firebase Auth (Google + Email/Password) | Same as BioLens |
| Circular map library | D3.js v7 — CUSTOM BUILT (no wrapper libs) | Spec requires custom, full control |
| Sequence renderer | react-window (virtualized) | Performance for 10kb+ sequences |
| CSS approach | CSS Modules + CSS Variables (NO Tailwind) | Spec explicitly requires precision UI |
| Styling fonts | Inter (UI) + IBM Plex Mono (sequence) | Spec requirement |
| MVP scope | 8 core features only (Phase 1) | User approved — no primer design, gel, AI yet |

---

## 🏗️ Directory Structure Reference

All code lives in `d:\SeqLens\`. Key directories:

```
d:\SeqLens\
├── api/                    ← Vercel serverless functions (Node/TS)
├── public/data/            ← Static data (REBASE JSON, template .gb files)
├── src/
│   ├── config/             ← firebase.ts
│   ├── styles/             ← CSS variables, global, fonts, animations
│   ├── types/              ← sequence.ts, enzyme.ts, primer.ts, genbank.ts
│   ├── stores/             ← Zustand stores (sequence, view, selection, enzyme, auth)
│   ├── hooks/              ← Custom hooks
│   ├── lib/
│   │   ├── bio/            ← Pure bioinformatics functions (NO React)
│   │   ├── parsers/        ← GenBank + FASTA parsers
│   │   ├── enzymes/        ← REBASE + cut site finder
│   │   └── export/         ← Export formatters
│   ├── components/         ← React components (CSS Modules)
│   └── pages/              ← Route-level page components
└── tests/                  ← Vitest tests
```

---

## 🔑 Environment Variables Required

Create `d:\SeqLens\.env.local` with:
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

**Note:** User needs to create a Firebase project and fill these in. Check if `.env.local` exists before running dev server.

---

## 📦 Key npm Packages

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "zustand": "^4.5.0",
    "d3": "^7.9.0",
    "react-window": "^1.8.10",
    "framer-motion": "^11.3.0",
    "@radix-ui/react-dialog": "^1.1.0",
    "@radix-ui/react-dropdown-menu": "^2.1.0",
    "@radix-ui/react-tooltip": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.0",
    "firebase": "^10.13.0",
    "html2canvas": "^1.4.1",
    "jspdf": "^2.5.1",
    "lucide-react": "^0.400.0"
  },
  "devDependencies": {
    "@types/d3": "^7.4.3",
    "@types/react-window": "^1.8.8",
    "vitest": "^1.6.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "@vitejs/plugin-react": "^4.3.0"
  }
}
```

---

## 🎨 Design System Quick Reference

```css
/* Backgrounds */
--bg:          #0D1117
--bg2:         #161B22
--surface:     #1C2128
--surface2:    #21262D
--border:      rgba(255,255,255,0.09)
--border2:     rgba(255,255,255,0.15)

/* Text */
--text:        #E6EDF3
--text2:       #8B949E
--text3:       #484F58

/* DNA Bases */
--base-A:      #FF6B6B
--base-T:      #4ECDC4
--base-G:      #45B7D1
--base-C:      #96CEB4

/* Feature Colors */
--green:       #39D353    /* CDS/gene */
--blue:        #58A6FF    /* Promoter, links */
--purple:      #BC8CFF    /* Origin of rep */
--orange:      #FFA657    /* Resistance gene */
--red:         #FF7B72    /* Terminator */
--gold:        #E3B341    /* Primer */

/* Fonts */
--font:        'IBM Plex Mono', monospace   /* sequence display */
--font-ui:     'Inter', sans-serif          /* UI elements */
--radius:      8px
```

---

## 🧬 Core Type Definitions (Reference)

```typescript
// src/types/sequence.ts
interface DNASequence {
  id: string;
  name: string;
  sequence: string;           // Raw ATGC string
  topology: 'circular' | 'linear';
  features: Feature[];
  annotations: Annotation[];
  description?: string;
  accession?: string;
  source?: 'paste' | 'file' | 'addgene' | 'ncbi' | 'template';
  createdAt: Date;
  updatedAt: Date;
}

interface Feature {
  id: string;
  name: string;
  type: FeatureType;
  start: number;              // 0-indexed
  end: number;                // 0-indexed, inclusive
  strand: '+' | '-';
  color: string;
  notes: string;
  qualifiers: Record<string, string>;
  translation?: string;
}

type FeatureType =
  | 'CDS' | 'promoter' | 'terminator' | 'RBS'
  | 'rep_origin' | 'resistance' | 'tag'
  | 'primer_bind' | 'restriction_site' | 'custom';

// src/types/enzyme.ts
interface RestrictionEnzyme {
  name: string;
  recognitionSeq: string;
  cutTop: number;
  cutBottom: number;
  overhang: '5prime' | '3prime' | 'blunt';
  isCommon: boolean;
  supplier: string[];
}

interface CutSite {
  enzyme: RestrictionEnzyme;
  position: number;
  topCut: number;
  bottomCut: number;
  fragment5: string;
  fragment3: string;
}
```

---

## 🔄 Build Order (Follow This Exactly)

Execute phases in this order — each depends on the previous:

1. **Phase 1** → Project scaffold (package.json, vite.config, tsconfig, vercel.json, CSS design system, Firebase config)
2. **Phase 2** → Types + pure bio functions (complement, translation, GC, ORF, MW, validation) + REBASE engine
3. **Phase 3** → Parsers (GenBank, FASTA, format detector)
4. **Phase 4** → Zustand stores (sequence, view, selection, enzyme, auth)
5. **Phase 5** → Layout shell (Navbar, LeftPanel, MainViewer, BottomPanel, StatusBar) + common components
6. **Phase 6** → Sequence viewer (virtualized, color-coded, editing)
7. **Phase 7** → Circular plasmid map (D3.js — THE KEY FEATURE)
8. **Phase 8** → Restriction enzyme analysis panel
9. **Phase 9** → Annotation system (add/edit/delete)
10. **Phase 10** → ORF finder + GC content chart
11. **Phase 11** → Import/Export dialogs
12. **Phase 12** → Backend API functions (Vercel)
13. **Phase 13** → Pages + React Router
14. **Phase 14** → Firebase auth + Firestore
15. **Phase 15** → Pre-loaded templates

---

## 🚨 Known Issues / Blockers

None yet — build hasn't started.

---

## 📋 How to Resume Work

If you are a new agent picking up this project:

1. **Read this file** (AGENT_HANDOFF.md) fully
2. **Check CHANGELOG.md** to see what phases are done
3. **Find the last completed phase** in the checklist above
4. **Run `npm run dev`** to check current state compiles
5. **Run `npm test`** to see what tests pass
6. **Continue from the next uncompleted phase**

### Quick status check commands:
```bash
cd d:\SeqLens

# Check what files exist
ls src/

# Check if it builds
npm run build

# Check test status
npm test

# Check TypeScript errors
npx tsc --noEmit
```

---

## 🎨 UI Design References (Stitch)

UI mockups are available in Google Stitch:
- **Project:** `projects/13722150086278856337`
- **Design System:** `assets/18190596368195784053` (SeqLens Dark Scientific)

Screens generated:
- Landing page (screen ID: `b091af610b5e43ebbb6e14929046af5f`)
- Main app workspace/circular map (screen ID: `a14cfb9e256645bb8babf3dd8ef3c3e4`)
- Gel simulation (screen ID: in progress)

To view: use the StitchMCP tool `get_screen` with these IDs.

---

## 💬 Contact

Original conversation: `a063b0b8-0e82-44b0-af14-08f3b2a13490`

Read the original conversation transcript at:
`C:\Users\Work Area\.gemini\antigravity\brain\a063b0b8-0e82-44b0-af14-08f3b2a13490\.system_generated\logs\transcript.jsonl`
