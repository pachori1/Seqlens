import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Modal, Button } from '@/components/common';
import styles from './SequenceInput.module.css';
import { useSequenceStore } from '@/stores';
import { parseAny } from '@/lib/parsers';

interface SequenceInputProps {
  open: boolean;
  onClose: () => void;
}

export default function SequenceInput({ open, onClose }: SequenceInputProps) {
  const [inputText, setInputText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { loadSequence } = useSequenceStore();

  const detectedFormat = 'Raw';
  const cleanedLength = inputText.replace(/\s/g, '').length;
  const gcPercent = cleanedLength > 0 ? ((inputText.match(/[GCgc]/g)?.length || 0) / cleanedLength * 100).toFixed(1) : '0.0';

  const handleImport = () => {
    try {
      const parsed = parseAny(inputText);
      loadSequence(parsed);
    } catch {
      loadSequence({
        id: 'seq-' + Date.now(),
        name: 'Imported Sequence',
        sequence: inputText.replace(/\s/g, '').toUpperCase(),
        topology: 'linear',
        features: [],
        description: '',
        accession: '',
        source: 'paste',
        organism: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    onClose();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        try {
          const parsed = parseAny(text);
          loadSequence(parsed);
        } catch {
          loadSequence({
            id: 'seq-' + Date.now(),
            name: file.name,
            sequence: text.replace(/\s/g, '').toUpperCase(),
            topology: 'linear',
            features: [],
            description: '',
            accession: '',
            source: 'file',
            organism: '',
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
        onClose();
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        try {
          const parsed = parseAny(text);
          loadSequence(parsed);
        } catch {
          loadSequence({
            id: 'seq-' + Date.now(),
            name: file.name,
            sequence: text.replace(/\s/g, '').toUpperCase(),
            topology: 'linear',
            features: [],
            description: '',
            accession: '',
            source: 'file',
            organism: '',
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        }
        onClose();
      };
      reader.readAsText(file);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Import Sequence">
      <Tabs.Root defaultValue="paste" style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Tabs.List style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
          <Tabs.Trigger value="paste" style={{ background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', padding: '0.5rem 1rem' }}>Paste</Tabs.Trigger>
          <Tabs.Trigger value="upload" style={{ background: 'transparent', border: 'none', color: 'var(--text)', cursor: 'pointer', padding: '0.5rem 1rem' }}>Upload File</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="paste">
          <textarea
            className={styles.sequenceTextarea}
            placeholder="Paste DNA sequence, FASTA, or GenBank format here..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            rows={12}
            spellCheck={false}
          />
          {inputText && (
            <div className={styles.preview}>
              <span>Format: <strong>{detectedFormat}</strong></span>
              <span>Length: <strong>{cleanedLength} bp</strong></span>
              <span>GC: <strong>{gcPercent}%</strong></span>
            </div>
          )}
          <Button onClick={handleImport}>Import Sequence</Button>
        </Tabs.Content>

        <Tabs.Content value="upload">
          <div
            className={`${styles.dropZone} ${isDragging ? styles.dropZoneDragging : ''}`}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <p>Drop a .gb, .gbk, or .fasta file here</p>
            <p>or <button style={{ background: 'none', border: 'none', color: 'var(--blue)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => fileInputRef.current?.click()}>browse files</button></p>
            <input ref={fileInputRef} type="file" accept=".gb,.gbk,.genbank,.fasta,.fa,.fna" hidden onChange={handleFileChange} />
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </Modal>
  );
}
