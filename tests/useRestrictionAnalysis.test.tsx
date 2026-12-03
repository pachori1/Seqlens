import { StrictMode, type ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRestrictionAnalysis } from '../src/hooks/useRestrictionAnalysis';
import { useEnzymeStore } from '../src/stores/enzymeStore';
import { loadEnzymeDatabase } from '../src/lib/enzymes';
import type { RestrictionEnzyme } from '../src/types/enzyme';

vi.mock('../src/lib/enzymes', async (importOriginal) => ({
  ...await importOriginal<typeof import('../src/lib/enzymes')>(),
  loadEnzymeDatabase: vi.fn(),
}));

describe('restriction database startup', () => {
  beforeEach(() => {
    useEnzymeStore.setState({
      allEnzymes: [], isLoaded: false, isLoading: false, loadError: null,
      selectedEnzymeNames: [],
    });
  });

  afterEach(() => vi.resetAllMocks());

  it('finishes a shared load after StrictMode replay and consumer unmount', async () => {
    let complete!: (enzymes: RestrictionEnzyme[]) => void;
    vi.mocked(loadEnzymeDatabase).mockReturnValue(new Promise((resolve) => {
      complete = resolve;
    }));
    const wrapper = ({ children }: { children: ReactNode }) => (
      <StrictMode>{children}</StrictMode>
    );
    const first = renderHook(() => useRestrictionAnalysis(), { wrapper });
    const second = renderHook(() => useRestrictionAnalysis(), { wrapper });
    expect(loadEnzymeDatabase).toHaveBeenCalledTimes(1);
    first.unmount();
    await act(async () => complete([]));
    await waitFor(() => expect(second.result.current.isLoading).toBe(false));
    expect(useEnzymeStore.getState().isLoaded).toBe(true);
    second.unmount();
  });

  it('reports a failed load without retrying continuously', async () => {
    vi.mocked(loadEnzymeDatabase).mockRejectedValue(new Error('Database unavailable'));
    const hook = renderHook(() => useRestrictionAnalysis());
    await waitFor(() => expect(hook.result.current.loadError).toBe('Database unavailable'));
    expect(hook.result.current.isLoading).toBe(false);
    expect(loadEnzymeDatabase).toHaveBeenCalledTimes(1);
    hook.unmount();
  });
});
