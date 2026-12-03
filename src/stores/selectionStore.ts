import { create } from 'zustand';

interface SelectionState {
  selectionStart: number | null;
  selectionEnd: number | null;
  cursorPosition: number;

  hoveredFeatureId: string | null;
  selectedFeatureId: string | null;
  revealPosition: number | null;
  revealVersion: number;

  setSelection: (start: number, end: number) => void;
  clearSelection: () => void;
  setCursor: (position: number) => void;
  setHoveredFeature: (id: string | null) => void;
  setSelectedFeature: (id: string | null) => void;
  revealRange: (start: number, end: number, featureId?: string | null) => void;

  hasSelection: () => boolean;
  selectionLength: () => number;
}

export const useSelectionStore = create<SelectionState>((set, get) => ({
  selectionStart: null,
  selectionEnd: null,
  cursorPosition: 0,
  hoveredFeatureId: null,
  selectedFeatureId: null,
  revealPosition: null,
  revealVersion: 0,

  setSelection: (start, end) => {
    const s = Math.min(start, end);
    const e = Math.max(start, end);
    set({ selectionStart: s, selectionEnd: e });
  },
  clearSelection: () => set({ selectionStart: null, selectionEnd: null }),
  setCursor: (position) => set({ cursorPosition: position }),
  setHoveredFeature: (id) => set({ hoveredFeatureId: id }),
  setSelectedFeature: (id) => set({ selectedFeatureId: id }),
  revealRange: (start, end, featureId = null) => set((state) => ({
    selectionStart: Math.min(start, end),
    selectionEnd: Math.max(start, end),
    cursorPosition: Math.min(start, end),
    selectedFeatureId: featureId,
    revealPosition: Math.min(start, end),
    revealVersion: state.revealVersion + 1,
  })),

  hasSelection: () => get().selectionStart !== null,
  selectionLength: () => {
    const { selectionStart, selectionEnd } = get();
    if (selectionStart !== null && selectionEnd !== null) {
      return selectionEnd - selectionStart + 1;
    }
    return 0;
  }
}));
