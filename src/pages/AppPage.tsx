import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import LeftPanel from '@/components/layout/LeftPanel';
import MainViewer from '@/components/layout/MainViewer';
import BottomPanel from '@/components/layout/BottomPanel';
import StatusBar from '@/components/layout/StatusBar';
import { useViewStore, useSequenceStore } from '@/stores';
import { FileImportDialog } from '@/components/import';
import { ExportDialog } from '@/components/export';
import { AnnotationEditor } from '@/components/annotations';
import { DEMO_SEQUENCE } from '@/lib/data/demoSequence';
import { loadLocalDocument, saveLocalDocument } from '@/lib/storage/localDocument';
import styles from './AppPage.module.css';

export default function AppPage() {
  const { leftPanelCollapsed, activeView } = useViewStore();
  const { sequence, loadSequence, undo, redo, canUndo, canRedo, setSaveState } = useSequenceStore();
  const [documentReady, setDocumentReady] = useState(false);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAnnotationOpen, setIsAnnotationOpen] = useState(false);

  // Start with an explicitly illustrative fragment until the user imports a record.
  useEffect(() => {
    let active = true;
    loadLocalDocument().catch(() => null).then((saved) => {
      if (!active) return;
      if (!useSequenceStore.getState().sequence) {
        const legacyDemo = saved?.id === 'puc19' && saved.sequence.length === 2241 && saved.name === 'pUC19';
        const next = legacyDemo ? DEMO_SEQUENCE : saved ?? DEMO_SEQUENCE;
        if (next) loadSequence(next);
      }
      setDocumentReady(true);
    });
    return () => { active = false; };
  }, [loadSequence]);

  useEffect(() => {
    if (!documentReady || !sequence) return;
    setSaveState('saving');
    const timer = window.setTimeout(() => {
      saveLocalDocument(sequence)
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('error'));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [documentReady, sequence, setSaveState]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      // Handle Ctrl / Cmd combos
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'z') {
          if (e.shiftKey) {
            e.preventDefault();
            if (canRedo()) redo();
          } else {
            e.preventDefault();
            if (canUndo()) undo();
          }
        } else if (key === 'y') {
          e.preventDefault();
          if (canRedo()) redo();
        } else if (key === 'o') {
          e.preventDefault();
          setIsImportOpen(true);
        } else if (key === 's') {
          e.preventDefault();
          setIsExportOpen(true);
        }
      } else if (!isInput) {
        // Single key shortcuts when not focused on an input field
        if (e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          setIsAnnotationOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canUndo, canRedo, undo, redo]);

  return (
    <div className={styles.appContainer}>
      <Navbar />

      <div className={styles.workspaceBody}>
        {!leftPanelCollapsed && <LeftPanel />}
        <div className={styles.mainColumn}>
          <MainViewer />
          {activeView !== 'sequence' && activeView !== 'features' && activeView !== 'enzymes' && <BottomPanel />}
        </div>
      </div>

      <StatusBar />

      {/* Global Shortcut-Triggered Modals */}
      <FileImportDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
      />

      <ExportDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      <AnnotationEditor
        open={isAnnotationOpen}
        onClose={() => setIsAnnotationOpen(false)}
      />
    </div>
  );
}
