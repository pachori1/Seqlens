import { useEffect, useMemo } from 'react';
import { useEnzymeStore, useSequenceStore } from '@/stores';
import { loadEnzymeDatabase, COMMON_ENZYMES } from '@/lib/enzymes';
import type { RestrictionEnzyme, CutSite } from '@/types/enzyme';
import { analyzeInWorker } from '@/lib/enzymes/analyzeInWorker';

export interface RestrictionAnalysisHookResult {
  cutSitesByEnzyme: Map<string, CutSite[]>;
  allEnzymes: RestrictionEnzyme[];
  selectedEnzymes: RestrictionEnzyme[];
  isLoading: boolean;
  loadError: string | null;
  isAnalyzing: boolean;
  analysisError: string | null;
  totalCutCount: number;
  singleCutterNames: string[];
  noCutterNames: string[];
}

/**
 * Custom hook for restriction enzyme analysis.
 * - Loads the enzyme database on mount if not already loaded.
 * - Initializes selected enzymes with COMMON_ENZYMES if empty.
 * - Memoizes cut site analysis for current sequence and selected enzymes.
 * - Updates enzymeStore cut sites map.
 */
export function useRestrictionAnalysis(): RestrictionAnalysisHookResult {
  const {
    allEnzymes,
    isLoaded,
    isLoading,
    loadError,
    isAnalyzing,
    analysisError,
    cutSitesByEnzyme,
    selectedEnzymeNames,
    setAllEnzymes,
    setLoading,
    setLoadError,
    selectPresetEnzymes,
  } = useEnzymeStore();

  const sequence = useSequenceStore((state) => state.sequence);

  // 1. Load enzyme database on mount if needed
  useEffect(() => {
    // Loading belongs to the shared store, so it must finish even if a
    // consumer rerenders or unmounts (including React StrictMode replay).
    const current = useEnzymeStore.getState();
    if (!current.isLoaded && !current.isLoading && !current.loadError) {
      setLoading(true);
      loadEnzymeDatabase()
        .then((enzymes) => {
          setAllEnzymes(enzymes);
          setLoading(false);
        })
        .catch((err) => {
          setLoadError(err instanceof Error ? err.message : 'Failed to load enzyme database');
          setLoading(false);
        });
    }
  }, [isLoaded, isLoading, setAllEnzymes, setLoading, setLoadError]);

  // 2. Initialize selected enzymes if database loaded and selection is empty
  useEffect(() => {
    if (isLoaded && selectedEnzymeNames.length === 0 && allEnzymes.length > 0) {
      selectPresetEnzymes(COMMON_ENZYMES);
    }
  }, [isLoaded, selectedEnzymeNames.length, allEnzymes.length, selectPresetEnzymes]);

  // Selected enzyme objects
  const selectedEnzymes = useMemo(() => {
    const nameSet = new Set(selectedEnzymeNames);
    return allEnzymes.filter((e) => nameSet.has(e.name));
  }, [allEnzymes, selectedEnzymeNames]);

  // Run expensive genome-scale scans away from the UI thread.
  useEffect(() => {
    if (!sequence?.sequence || selectedEnzymes.length === 0) {
      useEnzymeStore.getState().setCutSites(new Map());
      useEnzymeStore.getState().setAnalyzing(false);
      return;
    }
    let active = true;
    const key = `${sequence.id}:${sequence.updatedAt?.toString()}:${sequence.topology}:${selectedEnzymeNames.join(',')}`;
    useEnzymeStore.getState().setAnalyzing(true);
    useEnzymeStore.getState().setAnalysisError(null);
    analyzeInWorker(sequence.sequence, selectedEnzymes, sequence.topology, key)
      .then((sites) => { if (active) useEnzymeStore.getState().setCutSites(sites); })
      .catch((error) => { if (active) useEnzymeStore.getState().setAnalysisError(error instanceof Error ? error.message : String(error)); })
      .finally(() => { if (active) useEnzymeStore.getState().setAnalyzing(false); });
    return () => { active = false; };
  }, [sequence?.sequence, sequence?.topology, selectedEnzymes, selectedEnzymeNames]);

  // Computed metrics
  const totalCutCount = useMemo(() => {
    let count = 0;
    cutSitesByEnzyme.forEach((sites) => {
      count += sites.length;
    });
    return count;
  }, [cutSitesByEnzyme]);

  const singleCutterNames = useMemo(() => {
    const result: string[] = [];
    cutSitesByEnzyme.forEach((sites, name) => {
      if (sites.length === 1) {
        result.push(name);
      }
    });
    return result;
  }, [cutSitesByEnzyme]);

  const noCutterNames = useMemo(() => {
    return selectedEnzymes
      .filter((e) => !cutSitesByEnzyme.has(e.name) || (cutSitesByEnzyme.get(e.name)?.length || 0) === 0)
      .map((e) => e.name);
  }, [selectedEnzymes, cutSitesByEnzyme]);

  return {
    cutSitesByEnzyme,
    allEnzymes,
    selectedEnzymes,
    isLoading,
    loadError,
    isAnalyzing,
    analysisError,
    totalCutCount,
    singleCutterNames,
    noCutterNames,
  };
}

export default useRestrictionAnalysis;
