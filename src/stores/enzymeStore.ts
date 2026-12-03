import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RestrictionEnzyme, CutSite, EnzymeFilterPreset } from '@/types/enzyme';

interface EnzymeState {
  allEnzymes: RestrictionEnzyme[];
  isLoaded: boolean;
  isLoading: boolean;
  loadError: string | null;
  isAnalyzing: boolean;
  analysisError: string | null;

  selectedEnzymeNames: string[];

  activePreset: EnzymeFilterPreset;
  searchQuery: string;

  cutSitesByEnzyme: Map<string, CutSite[]>;
  highlightedEnzymeName: string | null;

  setAllEnzymes: (enzymes: RestrictionEnzyme[]) => void;
  setLoading: (loading: boolean) => void;
  setLoadError: (error: string | null) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setAnalysisError: (error: string | null) => void;
  selectEnzyme: (name: string) => void;
  deselectEnzyme: (name: string) => void;
  toggleEnzyme: (name: string) => void;
  selectPresetEnzymes: (names: string[]) => void;
  clearSelectedEnzymes: () => void;
  setActivePreset: (preset: EnzymeFilterPreset) => void;
  setSearchQuery: (q: string) => void;
  setCutSites: (sites: Map<string, CutSite[]>) => void;
  setHighlightedEnzyme: (name: string | null) => void;

  isSelected: (name: string) => boolean;
  getSelectedEnzymes: () => RestrictionEnzyme[];
  getCutSites: (enzymeName: string) => CutSite[];
  getTotalCutCount: () => number;
  getSingleCutterNames: () => string[];
}

export const useEnzymeStore = create<EnzymeState>()(
  persist(
    (set, get) => ({
      allEnzymes: [],
      isLoaded: false,
      isLoading: false,
      loadError: null,
      isAnalyzing: false,
      analysisError: null,

      selectedEnzymeNames: [],

      activePreset: 'all' as unknown as EnzymeFilterPreset,
      searchQuery: '',

      cutSitesByEnzyme: new Map(),
      highlightedEnzymeName: null,

      setAllEnzymes: (enzymes) => set({ allEnzymes: enzymes, isLoaded: true }),
      setLoading: (loading) => set({ isLoading: loading }),
      setLoadError: (error) => set({ loadError: error }),
      setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
      setAnalysisError: (analysisError) => set({ analysisError }),
      selectEnzyme: (name) => set((state) => ({
        selectedEnzymeNames: state.selectedEnzymeNames.includes(name)
          ? state.selectedEnzymeNames
          : [...state.selectedEnzymeNames, name]
      })),
      deselectEnzyme: (name) => set((state) => ({
        selectedEnzymeNames: state.selectedEnzymeNames.filter(n => n !== name)
      })),
      toggleEnzyme: (name) => set((state) => ({
        selectedEnzymeNames: state.selectedEnzymeNames.includes(name)
          ? state.selectedEnzymeNames.filter(n => n !== name)
          : [...state.selectedEnzymeNames, name]
      })),
      selectPresetEnzymes: (names) => set({ selectedEnzymeNames: names }),
      clearSelectedEnzymes: () => set({ selectedEnzymeNames: [] }),
      setActivePreset: (preset) => set({ activePreset: preset }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      setCutSites: (sites) => set({ cutSitesByEnzyme: sites }),
      setHighlightedEnzyme: (name) => set({ highlightedEnzymeName: name }),

      isSelected: (name) => get().selectedEnzymeNames.includes(name),
      getSelectedEnzymes: () => {
        const { allEnzymes, selectedEnzymeNames } = get();
        return allEnzymes.filter(e => selectedEnzymeNames.includes(e.name));
      },
      getCutSites: (enzymeName) => {
        return get().cutSitesByEnzyme.get(enzymeName) || [];
      },
      getTotalCutCount: () => {
        let total = 0;
        get().cutSitesByEnzyme.forEach(sites => {
          total += sites.length;
        });
        return total;
      },
      getSingleCutterNames: () => {
        const singleCutters: string[] = [];
        get().cutSitesByEnzyme.forEach((sites, enzymeName) => {
          if (sites.length === 1) {
            singleCutters.push(enzymeName);
          }
        });
        return singleCutters;
      }
    }),
    {
      name: 'seqlens-enzymes',
      partialize: (state) => ({
        selectedEnzymeNames: state.selectedEnzymeNames,
        activePreset: state.activePreset,
      }),
    }
  )
);
