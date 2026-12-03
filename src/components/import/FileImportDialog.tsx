import { useState, useRef, useEffect } from 'react';
import type { DNASequence, Topology } from '@/types/sequence';
import { Modal, Tabs, Button } from '@/components/common';
import { Tab } from '@/components/common/Tabs';
import { useSequenceStore } from '@/stores';
import { parseAny, detectFormat } from '@/lib/parsers';
import { readFileAsText, formatBP } from '@/lib/utils';
import { validateAndCleanSequence } from '@/lib/bio/validation';
import { gcContentPercent } from '@/lib/bio/gcContent';
import { parseInWorker } from '@/lib/parsers/parseInWorker';
import NCBIImport from './NCBIImport';
import {
  UploadCloud,
  Clipboard,
  Globe,
  FileText,
  AlertCircle,
  ArrowRight,
  CheckCircle,
  X
} from 'lucide-react';
import styles from './FileImportDialog.module.css';

export type ImportTabId = 'upload' | 'paste' | 'ncbi';

interface FileImportDialogProps {
  open: boolean;
  onClose: () => void;
  initialTab?: ImportTabId;
}

export default function FileImportDialog({
  open,
  onClose,
  initialTab = 'upload'
}: FileImportDialogProps) {
  const [activeTab, setActiveTab] = useState<ImportTabId>(initialTab);
  const { loadSequence } = useSequenceStore();

  // Reset tab when modal opens or initialTab changes
  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setParsedFileSeq(null);
      setRecordChoices([]);
      setUploadedFileName('');
      setUploadError(null);
      setPasteText('');
      setPasteName('');
      setPasteTopology('circular');
    }
  }, [open, initialTab]);

  // --- TAB 1: Upload state ---
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [parsedFileSeq, setParsedFileSeq] = useState<DNASequence | null>(null);
  const [recordChoices, setRecordChoices] = useState<DNASequence[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  // --- TAB 2: Paste state ---
  const [pasteText, setPasteText] = useState('');
  const [pasteName, setPasteName] = useState('');
  const [pasteTopology, setPasteTopology] = useState<Topology>('circular');

  const detectedPasteFormat = detectFormat(pasteText);
  const validation = validateAndCleanSequence(pasteText);
  const gcPercent = validation.cleanedLength > 0 ? gcContentPercent(validation.cleanedSequence).toFixed(1) : '0';

  const handleProcessFile = async (file: File) => {
    setUploadError(null);
    setParsedFileSeq(null);
    setUploadedFileName(file.name);
    setIsParsing(true);

    try {
      if (file.name.toLowerCase().endsWith('.dna')) throw new Error('SnapGene .dna import is planned for a later release. Export the file as GenBank in SnapGene, then import the .gb file.');
      const text = await readFileAsText(file);
      const documents = await parseInWorker(text, file.name.toLowerCase().endsWith('.seqlens.json'));
      const seq = documents[0];
      if (!seq) throw new Error('No DNA records were found in this file.');
      if (!seq.name || seq.name === 'Untitled Sequence') {
        seq.name = file.name.replace(/\.[^/.]+$/, '');
      }
      seq.source = 'file';
      setRecordChoices(documents);
      setParsedFileSeq(seq);
    } catch (err) {
      console.error('File parsing error:', err);
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Failed to parse file. Make sure it is a valid GenBank (.gb) or FASTA (.fasta) file.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
  };

  const handleApplyUploaded = () => {
    if (!parsedFileSeq) return;
    loadSequence(parsedFileSeq);
    onClose();
  };

  const handleApplyPasted = () => {
    if (!pasteText.trim()) return;

    try {
      const format = detectFormat(pasteText);
      let seq: DNASequence;

      if (format === 'raw') {
        seq = {
          id: 'paste-' + Date.now(),
          name: pasteName.trim() || 'Pasted Sequence',
          sequence: validation.cleanedSequence.replace(/U/g, 'T'),
          topology: pasteTopology,
          features: [],
          description: `Pasted raw DNA (${validation.cleanedLength} bp)`,
          accession: '',
          organism: '',
          source: 'paste',
          createdAt: new Date(),
          updatedAt: new Date(),
          importWarnings: validation.cleanedSequence.includes('U') ? ['RNA U bases were converted to DNA T bases.'] : []
        };
      } else {
        seq = parseAny(pasteText);
        if (pasteName.trim()) {
          seq.name = pasteName.trim();
        }
        seq.source = 'paste';
      }

      loadSequence(seq);
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to import sequence.');
    }
  };

  const tabs: Tab[] = [
    { id: 'upload', label: 'Upload File', icon: <UploadCloud size={15} /> },
    { id: 'paste', label: 'Paste Sequence', icon: <Clipboard size={15} /> },
    { id: 'ncbi', label: 'NCBI GenBank', icon: <Globe size={15} /> }
  ];

  return (
    <Modal open={open} onClose={onClose} title="Import Sequence" size="lg">
      <div className={styles.container}>
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as ImportTabId)}
        />

        {/* TAB 1: UPLOAD FILE */}
        {activeTab === 'upload' && (
          <div className={styles.tabContent}>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".gb,.gbk,.genbank,.fasta,.fa,.fna,.ffn,.txt,.seqlens.json"
              onChange={handleFileInputChange}
            />

            {!parsedFileSeq ? (
              <div
                className={`${styles.dropzone} ${isDragOver ? styles.dragOver : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud size={36} className={styles.dropzoneIcon} />
                <div>
                  <div className={styles.dropzoneTitle}>Choose a file or drag & drop here</div>
                  <div className={styles.dropzoneSubtitle}>
                    Supports GenBank, FASTA, SeqLens projects, and plain text
                  </div>
                  <div className={styles.fileFormats}>.gb · .gbk · .fasta · .fa · .seqlens.json · .txt</div>
                </div>
                <Button variant="secondary" size="sm" style={{ pointerEvents: 'none' }}>
                  Browse Files
                </Button>
              </div>
            ) : (
              <div className={styles.filePreviewCard}>
                {recordChoices.length > 1 && <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 12 }}>FASTA record
                  <select aria-label="Choose FASTA record" value={recordChoices.indexOf(parsedFileSeq)} onChange={(event) => setParsedFileSeq(recordChoices[Number(event.target.value)])}>
                    {recordChoices.map((record, index) => <option key={index} value={index}>{record.name} · {record.sequence.length.toLocaleString()} bp</option>)}
                  </select>
                </label>}
                <div className={styles.filePreviewHeader}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <FileText size={18} color="var(--blue)" />
                    <span className={styles.fileName}>{uploadedFileName}</span>
                  </div>
                  <span className={styles.formatBadge}>{parsedFileSeq.topology}</span>
                </div>

                <div className={styles.statsBar}>
                  <div className={styles.statsItem}>
                    <span>Name:</span>
                    <strong>{parsedFileSeq.name}</strong>
                  </div>
                  <div className={styles.statsItem}>
                    <span>Length:</span>
                    <strong>{formatBP(parsedFileSeq.sequence.length)}</strong>
                  </div>
                  <div className={styles.statsItem}>
                    <span>Features:</span>
                    <strong>{parsedFileSeq.features.length}</strong>
                  </div>
                </div>

                {!!parsedFileSeq.importWarnings?.length && <div className={styles.errorBox} role="status"><AlertCircle size={16}/><span>{parsedFileSeq.importWarnings.join(' ')}</span></div>}

                <div className={styles.buttonRow}>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<X size={14} />}
                    onClick={() => {
                      setParsedFileSeq(null);
                      setRecordChoices([]);
                      setUploadedFileName('');
                    }}
                  >
                    Choose Different File
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight size={14} />}
                    onClick={handleApplyUploaded}
                  >
                    Import Sequence
                  </Button>
                </div>
              </div>
            )}

            {isParsing && <div className={styles.statsBar} role="status">Reading and indexing {uploadedFileName}…</div>}
            {uploadError && (
              <div className={styles.errorBox}>
                <AlertCircle size={16} />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PASTE SEQUENCE */}
        {activeTab === 'paste' && (
          <div className={styles.tabContent}>
            <textarea
              className={styles.pasteTextarea}
              placeholder="Paste raw nucleotide sequence (ATGC...), FASTA record (>name\nATGC...), or GenBank flat file text here..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              autoFocus
            />

            <div className={styles.metaRow}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel} htmlFor="paste-name">
                  Name:
                </label>
                <input
                  id="paste-name"
                  type="text"
                  className={styles.textInput}
                  placeholder="Untitled Sequence"
                  value={pasteName}
                  onChange={(e) => setPasteName(e.target.value)}
                />
              </div>

              <div className={styles.inputGroup} style={{ flex: '0 0 auto' }}>
                <label className={styles.inputLabel} htmlFor="paste-topology">
                  Topology:
                </label>
                <select
                  id="paste-topology"
                  className={styles.selectInput}
                  value={pasteTopology}
                  onChange={(e) => setPasteTopology(e.target.value as Topology)}
                >
                  <option value="circular">Circular</option>
                  <option value="linear">Linear</option>
                </select>
              </div>
            </div>

            <div className={styles.statsBar}>
              <div className={styles.statsItem}>
                <span>Format:</span>
                <strong style={{ color: detectedPasteFormat === 'unknown' ? 'var(--orange)' : 'var(--blue)' }}>
                  {detectedPasteFormat.toUpperCase()}
                </strong>
              </div>
              <div className={styles.statsItem}>
                <span>Length:</span>
                <strong>{formatBP(validation.cleanedLength)}</strong>
              </div>
              <div className={styles.statsItem}>
                <span>GC%:</span>
                <strong>{gcPercent}%</strong>
              </div>
            </div>

            {validation.warnings.length > 0 && (
              <div className={styles.errorBox}>
                <AlertCircle size={16} />
                <span>{validation.warnings.join(', ')}</span>
              </div>
            )}

            <div className={styles.buttonRow}>
              <Button
                variant="primary"
                size="sm"
                disabled={!pasteText.trim() || validation.cleanedLength === 0}
                rightIcon={<CheckCircle size={14} />}
                onClick={handleApplyPasted}
              >
                Import Sequence
              </Button>
            </div>
          </div>
        )}

        {/* NCBI GENBANK */}
        {activeTab === 'ncbi' && (
          <div className={styles.tabContent}>
            <NCBIImport onSequenceLoaded={() => onClose()} />
          </div>
        )}
      </div>
    </Modal>
  );
}
