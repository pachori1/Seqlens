import React, { useState, useRef } from 'react';
import SequenceViewer from './SequenceViewer';
import SelectionOverlay from './SelectionOverlay';
import { useSequenceStore, useSelectionStore } from '@/stores';

export default function SequenceEditor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  
  const { sequence, insertBases, deleteBases } = useSequenceStore();
  const { cursorPosition, setCursor, clearSelection } = useSelectionStore();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      clearSelection();
    } else if (e.key.length === 1 && /^[ATGCUatgcuNn]$/.test(e.key)) {
      if (sequence && cursorPosition !== null) {
        insertBases(cursorPosition, e.key.toUpperCase());
        setCursor(cursorPosition + 1);
      }
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (sequence && cursorPosition !== null && cursorPosition > 0) {
        deleteBases(cursorPosition - 1, cursorPosition - 1);
        setCursor(cursorPosition - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      if (cursorPosition !== null && cursorPosition > 0) {
        setCursor(cursorPosition - 1);
      }
    } else if (e.key === 'ArrowRight') {
      if (cursorPosition !== null && sequence && cursorPosition < sequence.sequence.length) {
        setCursor(cursorPosition + 1);
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  return (
    <div 
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onContextMenu={handleContextMenu}
      style={{ width: '100%', height: '100%', outline: 'none' }}
    >
      <SequenceViewer />
      {contextMenu && (
        <SelectionOverlay 
          anchorX={contextMenu.x} 
          anchorY={contextMenu.y} 
          onClose={() => setContextMenu(null)} 
        />
      )}
    </div>
  );
}
