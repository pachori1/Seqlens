import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { DNASequence, Feature } from '@/types/sequence';
import { generateId } from '@/lib/utils/formatters';
import { featureColor } from '@/lib/utils/colors';
import { spliceSequence } from '@/lib/bio/sequenceEdits';

interface SequenceState {
  sequence: DNASequence | null;
  history: DNASequence[];
  future: DNASequence[];
  maxHistory: 50;
  isDirty: boolean;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  setSaveState: (state: 'idle' | 'saving' | 'saved' | 'error') => void;

  loadSequence: (seq: DNASequence) => void;
  clearSequence: () => void;

  updateRawSequence: (newSeq: string) => void;
  insertBases: (position: number, bases: string) => void;
  deleteBases: (start: number, end: number) => void;
  replaceBases: (start: number, end: number, newBases: string) => void;

  addFeature: (feature: Omit<Feature, 'id' | 'color'> & { color?: string }) => void;
  updateFeature: (id: string, updates: Partial<Omit<Feature, 'id'>>) => void;
  removeFeature: (id: string) => void;
  duplicateFeature: (id: string) => void;

  updateName: (name: string) => void;
  updateTopology: (topology: 'circular' | 'linear') => void;
  updateDescription: (description: string) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  _pushHistory: (seq: DNASequence) => void;
}

export const useSequenceStore = create<SequenceState>()(
  devtools(
    (set, get) => ({
      sequence: null,
      history: [],
      future: [],
      maxHistory: 50,
      isDirty: false,
      saveState: 'idle',
      setSaveState: (saveState) => set({ saveState }),

      loadSequence: (seq) => set({ sequence: seq, history: [], future: [], isDirty: false, saveState: 'idle' }),
      clearSequence: () => set({ sequence: null, history: [], future: [], isDirty: false }),

      updateRawSequence: (newSeq) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: spliceSequence(sequence, 0, sequence.sequence.length, newSeq), isDirty: true });
      },

      insertBases: (position, bases) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: spliceSequence(sequence, position, 0, bases), isDirty: true });
      },

      deleteBases: (start, end) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: spliceSequence(sequence, start, end - start + 1, ''), isDirty: true });
      },

      replaceBases: (start, end, newBases) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: spliceSequence(sequence, start, end - start + 1, newBases), isDirty: true });
      },

      addFeature: (featureInfo) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        const newFeature: Feature = {
          ...featureInfo,
          id: generateId(),
          color: featureInfo.color || featureColor(featureInfo.type)
        };
        set({
          sequence: { ...sequence, features: [...(sequence.features || []), newFeature] },
          isDirty: true
        });
      },

      updateFeature: (id, updates) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        const features = (sequence.features || []).map(f => f.id === id ? { ...f, ...updates } : f);
        set({ sequence: { ...sequence, features }, isDirty: true });
      },

      removeFeature: (id) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        const features = (sequence.features || []).filter(f => f.id !== id);
        set({ sequence: { ...sequence, features }, isDirty: true });
      },

      duplicateFeature: (id) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        const feature = (sequence.features || []).find(f => f.id === id);
        if (!feature) return;
        _pushHistory(sequence);
        const newFeature = { ...feature, id: generateId() };
        set({ sequence: { ...sequence, features: [...(sequence.features || []), newFeature] }, isDirty: true });
      },

      updateName: (name) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: { ...sequence, name }, isDirty: true });
      },

      updateTopology: (topology) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: { ...sequence, topology }, isDirty: true });
      },

      updateDescription: (description) => {
        const { sequence, _pushHistory } = get();
        if (!sequence) return;
        _pushHistory(sequence);
        set({ sequence: { ...sequence, description }, isDirty: true });
      },

      undo: () => {
        const { history, future, sequence } = get();
        if (history.length === 0 || !sequence) return;
        const previous = history[history.length - 1];
        const newHistory = history.slice(0, -1);
        set({
          sequence: previous,
          history: newHistory,
          future: [...future, sequence],
          isDirty: true
        });
      },

      redo: () => {
        const { history, future, sequence } = get();
        if (future.length === 0 || !sequence) return;
        const next = future[future.length - 1];
        const newFuture = future.slice(0, -1);
        set({
          sequence: next,
          history: [...history, sequence],
          future: newFuture,
          isDirty: true
        });
      },

      canUndo: () => get().history.length > 0,
      canRedo: () => get().future.length > 0,

      _pushHistory: (seq) => {
        const { history, maxHistory } = get();
        const newHistory = [...history, seq];
        const historyLimit = seq.sequence.length > 1_000_000 ? 5 : maxHistory;
        if (newHistory.length > historyLimit) {
          newHistory.shift();
        }
        set({ history: newHistory, future: [] });
      }
    }),
    { name: 'sequence' }
  )
);
