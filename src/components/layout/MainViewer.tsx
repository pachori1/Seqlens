import { useViewStore } from '@/stores';
import { Tabs } from '@/components/common';
import { CircularMap } from '@/components/circularMap';
import LinearMap from '@/components/linearMap/LinearMap';
import SequenceWorkspace from '@/components/sequence/SequenceWorkspace';
import { EnzymePanel } from '@/components/enzymes';
import FeatureWorkspace from '@/components/annotations/FeatureWorkspace';
import { SequenceStats, GCContentChart, ORFViewer } from '@/components/analysis';
import { Circle, AlignLeft, BarChart2, Dna, Scissors, Tags } from 'lucide-react';
import styles from './MainViewer.module.css';

export default function MainViewer() {
  const { activeView, setActiveView } = useViewStore();

  return (
    <div className={styles.mainViewer}>
      <Tabs
        tabs={[
          { id: 'circular', label: 'Circular Map', icon: <Circle size={14} /> },
          { id: 'linear', label: 'Linear View', icon: <AlignLeft size={14} /> },
          { id: 'sequence', label: 'Sequence', icon: <Dna size={14} /> },
          { id: 'enzymes', label: 'Enzymes', icon: <Scissors size={14} /> },
          { id: 'features', label: 'Features', icon: <Tags size={14} /> },
          { id: 'analysis', label: 'Analysis', icon: <BarChart2 size={14} /> },
        ]}
        activeTab={activeView}
        onTabChange={(id) => setActiveView(id as any)}
      />
      <div className={styles.viewContent}>
        {activeView === 'circular' && <CircularMap />}
        {activeView === 'linear' && <LinearMap />}
        {activeView === 'sequence' && <SequenceWorkspace />}
        {activeView === 'enzymes' && <div className={styles.workspacePanel}><EnzymePanel compact={false} /></div>}
        {activeView === 'features' && <FeatureWorkspace />}
        {activeView === 'analysis' && (
          <div className={styles.analysisContainer}>
            <SequenceStats />
            <GCContentChart />
            <ORFViewer />
          </div>
        )}
      </div>
    </div>
  );
}
