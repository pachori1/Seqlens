import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { useSequenceStore, useSelectionStore } from '@/stores';
import type { Feature } from '@/types/sequence';
import { Button } from '@/components/common';
import FeatureList from './FeatureList';
import AnnotationEditor from './AnnotationEditor';
import styles from './AnnotationPanel.module.css';

export default function AnnotationPanel() {
  const { sequence } = useSequenceStore();
  const { selectionStart, selectionEnd } = useSelectionStore();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
  const [editorRange, setEditorRange] = useState<{ start: number; end: number } | null>(null);

  const featureCount = sequence?.features?.length || 0;
  const hasSelection = selectionStart !== null && selectionEnd !== null;

  const handleOpenAdd = useCallback(() => {
    setEditingFeature(null);
    if (selectionStart !== null && selectionEnd !== null) {
      setEditorRange({ start: selectionStart, end: selectionEnd });
    } else {
      setEditorRange(null);
    }
    setIsEditorOpen(true);
  }, [selectionStart, selectionEnd]);

  const handleEditFeature = useCallback((feature: Feature) => {
    setEditingFeature(feature);
    setEditorRange(null);
    setIsEditorOpen(true);
  }, []);

  const handleCloseEditor = useCallback(() => {
    setIsEditorOpen(false);
    setEditingFeature(null);
    setEditorRange(null);
  }, []);

  // Listen to global keyboard shortcut 'A' / 'a' to annotate current selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'A') {
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const target = document.activeElement;
        if (target) {
          const tagName = target.tagName.toLowerCase();
          if (
            tagName === 'input' ||
            tagName === 'textarea' ||
            tagName === 'select' ||
            target.getAttribute('contenteditable') === 'true'
          ) {
            return;
          }
        }

        if (selectionStart !== null && selectionEnd !== null) {
          e.preventDefault();
          setEditingFeature(null);
          setEditorRange({ start: selectionStart, end: selectionEnd });
          setIsEditorOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectionStart, selectionEnd]);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <span className={styles.title}>Annotations</span>
          <span className={styles.counterBadge}>{featureCount}</span>
          {hasSelection && <span className={styles.shortcutHint}>Press 'A'</span>}
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Plus size={13} />}
          onClick={handleOpenAdd}
          disabled={!sequence}
          title={hasSelection ? 'Add annotation for current selection (A)' : 'Add annotation'}
        >
          Add
        </Button>
      </div>

      <div className={styles.content}>
        <FeatureList
          onEditFeature={handleEditFeature}
          onAddAnnotation={handleOpenAdd}
          showControls={true}
        />
      </div>

      <AnnotationEditor
        open={isEditorOpen}
        onClose={handleCloseEditor}
        featureToEdit={editingFeature}
        initialRange={editorRange}
      />
    </div>
  );
}
