import { useState, useMemo } from 'react';
import { useSequenceStore, useViewStore } from '@/stores';
import { findORFs } from '@/lib/bio';
import type { ORF } from '@/types/sequence';

export interface UseORFinderResult {
  orfs: ORF[];
  count: number;
  minLength: number;
  setMinLength: (len: number) => void;
  selectedOrf: ORF | null;
  setSelectedOrf: (orf: ORF | null) => void;
}

/**
 * Custom hook to find Open Reading Frames (ORFs) in the active DNA sequence.
 * Computes ORFs across all 6 reading frames with configurable minimum length.
 */
export function useORFinder(): UseORFinderResult {
  const sequence = useSequenceStore((state) => state.sequence);
  const orfMinLength = useViewStore((state) => state.orfMinLength);
  const setORFMinLength = useViewStore((state) => state.setORFMinLength);

  const [selectedOrf, setSelectedOrf] = useState<ORF | null>(null);

  const orfs = useMemo(() => {
    if (!sequence || !sequence.sequence) {
      return [];
    }
    return findORFs(sequence.sequence, {
      minLength: orfMinLength,
      topology: sequence.topology,
    });
  }, [sequence?.sequence, sequence?.topology, orfMinLength]);

  return {
    orfs,
    count: orfs.length,
    minLength: orfMinLength,
    setMinLength: setORFMinLength,
    selectedOrf,
    setSelectedOrf,
  };
}

export default useORFinder;
