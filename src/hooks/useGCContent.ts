import { useMemo } from 'react';
import { useSequenceStore, useViewStore } from '@/stores';
import { gcContentSlidingWindow, baseComposition, gcContentPercent } from '@/lib/bio';
import type { GCDataPoint } from '@/types/sequence';

export interface BaseStats {
  A: number;
  T: number;
  G: number;
  C: number;
  N: number;
  other: number;
}

export interface UseGCContentResult {
  windowData: GCDataPoint[];
  baseStats: BaseStats;
  gcPercent: number;
  atPercent: number;
  windowSize: number;
  setWindowSize: (size: number) => void;
}

/**
 * Custom hook for GC/AT content calculation and sliding window analysis.
 * Computes windowed GC distributions and single-base compositions.
 */
export function useGCContent(): UseGCContentResult {
  const sequence = useSequenceStore((state) => state.sequence);
  const gcWindowSize = useViewStore((state) => state.gcWindowSize);
  const setGCWindowSize = useViewStore((state) => state.setGCWindowSize);

  const stepSize = Math.max(1, Math.floor(gcWindowSize / 4));

  const windowData = useMemo(() => {
    if (!sequence || !sequence.sequence) return [];
    return gcContentSlidingWindow(sequence.sequence, gcWindowSize, stepSize);
  }, [sequence?.sequence, gcWindowSize, stepSize]);

  const baseStats = useMemo(() => {
    if (!sequence || !sequence.sequence) {
      return { A: 0, T: 0, G: 0, C: 0, N: 0, other: 0 };
    }
    return baseComposition(sequence.sequence);
  }, [sequence?.sequence]);

  const gcPercent = useMemo(() => {
    if (!sequence || !sequence.sequence) return 0;
    return gcContentPercent(sequence.sequence);
  }, [sequence?.sequence]);

  const atPercent = useMemo(() => {
    if (!sequence || !sequence.sequence) return 0;
    return Math.max(0, 100 - gcPercent);
  }, [sequence?.sequence, gcPercent]);

  return {
    windowData,
    baseStats,
    gcPercent,
    atPercent,
    windowSize: gcWindowSize,
    setWindowSize: setGCWindowSize,
  };
}

export default useGCContent;
