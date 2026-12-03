import { useViewStore } from '@/stores';
import { ResizeHandle, IconButton } from '@/components/common';
import { ChevronUp, ChevronDown } from 'lucide-react';
import styles from './BottomPanel.module.css';
import { SequenceEditor } from '@/components/sequence';

export default function BottomPanel() {
  const { bottomPanelCollapsed, toggleBottomPanel, bottomPanelHeight, setBottomPanelHeight } = useViewStore();

  return (
    <div
      className={styles.bottomPanel}
      style={{ height: bottomPanelCollapsed ? 0 : `${bottomPanelHeight}px` }}
    >
      <ResizeHandle 
        direction="vertical" 
        onResize={(delta) => {
          setBottomPanelHeight(Math.max(80, Math.min(400, bottomPanelHeight - delta)));
        }} 
      />
      <div className={styles.header}>
        <span className={styles.title}>Sequence</span>
        <IconButton 
          icon={bottomPanelCollapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />} 
          onClick={toggleBottomPanel} 
        />
      </div>
      <div className={styles.content}>
        <SequenceEditor />
      </div>
    </div>
  );
}
