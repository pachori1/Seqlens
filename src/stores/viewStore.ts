import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ViewMode = 'circular' | 'linear' | 'sequence' | 'enzymes' | 'features' | 'gel' | 'protein' | 'analysis';
type PositionInterval = 10 | 50 | 100;
type BasesPerLine = 30 | 60 | 80 | 100;

interface ViewState {
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;

  mapZoom: number;
  mapRotation: number;
  showREsites: boolean;
  showMapLabels: boolean;
  showGCRing: boolean;
  setMapZoom: (zoom: number) => void;
  setMapRotation: (degrees: number) => void;
  rotateMap: (delta: number) => void;
  toggleREsites: () => void;
  toggleMapLabels: () => void;
  toggleGCRing: () => void;

  showComplement: boolean;
  showTranslation: boolean;
  showFeatures: boolean;
  showPositionNumbers: boolean;
  positionInterval: PositionInterval;
  basesPerLine: BasesPerLine;
  fontSize: number;
  setShowComplement: (v: boolean) => void;
  setShowTranslation: (v: boolean) => void;
  setShowFeatures: (v: boolean) => void;
  setBasesPerLine: (n: BasesPerLine) => void;
  setFontSize: (n: number) => void;
  setPositionInterval: (n: PositionInterval) => void;

  leftPanelWidth: number;
  bottomPanelHeight: number;
  leftPanelCollapsed: boolean;
  bottomPanelCollapsed: boolean;
  setLeftPanelWidth: (w: number) => void;
  setBottomPanelHeight: (h: number) => void;
  toggleLeftPanel: () => void;
  toggleBottomPanel: () => void;

  leftPanelSection: 'info' | 'features' | 'enzymes' | 'primers';
  setLeftPanelSection: (section: 'info' | 'features' | 'enzymes' | 'primers') => void;

  gcWindowSize: number;
  setGCWindowSize: (n: number) => void;

  orfMinLength: number;
  setORFMinLength: (n: number) => void;
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      activeView: 'circular',
      setActiveView: (view) => set({ activeView: view }),

      mapZoom: 1.0,
      mapRotation: 0,
      showREsites: true,
      showMapLabels: true,
      showGCRing: true,
      setMapZoom: (zoom) => set({ mapZoom: Math.max(0.5, Math.min(5.0, zoom)) }),
      setMapRotation: (degrees) => set({ mapRotation: degrees % 360 }),
      rotateMap: (delta) => set((state) => ({ mapRotation: (state.mapRotation + delta) % 360 })),
      toggleREsites: () => set((state) => ({ showREsites: !state.showREsites })),
      toggleMapLabels: () => set((state) => ({ showMapLabels: !state.showMapLabels })),
      toggleGCRing: () => set((state) => ({ showGCRing: !state.showGCRing })),

      showComplement: true,
      showTranslation: false,
      showFeatures: true,
      showPositionNumbers: true,
      positionInterval: 10,
      basesPerLine: 60,
      fontSize: 14,
      setShowComplement: (v) => set({ showComplement: v }),
      setShowTranslation: (v) => set({ showTranslation: v }),
      setShowFeatures: (v) => set({ showFeatures: v }),
      setBasesPerLine: (n) => set({ basesPerLine: n }),
      setFontSize: (n) => set({ fontSize: Math.max(12, Math.min(20, n)) }),
      setPositionInterval: (n) => set({ positionInterval: n }),

      leftPanelWidth: 280,
      bottomPanelHeight: 180,
      leftPanelCollapsed: false,
      bottomPanelCollapsed: false,
      setLeftPanelWidth: (w) => set({ leftPanelWidth: Math.max(200, Math.min(400, w)) }),
      setBottomPanelHeight: (h) => set({ bottomPanelHeight: Math.max(80, Math.min(400, h)) }),
      toggleLeftPanel: () => set((state) => ({ leftPanelCollapsed: !state.leftPanelCollapsed })),
      toggleBottomPanel: () => set((state) => ({ bottomPanelCollapsed: !state.bottomPanelCollapsed })),

      leftPanelSection: 'info',
      setLeftPanelSection: (section) => set({ leftPanelSection: section }),

      gcWindowSize: 100,
      setGCWindowSize: (n) => set({ gcWindowSize: n }),

      orfMinLength: 300,
      setORFMinLength: (n) => set({ orfMinLength: n })
    }),
    { name: 'seqlens-view' }
  )
);
