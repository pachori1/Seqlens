import { useState, useMemo } from 'react';
import { Modal, Button } from '@/components/common';
import { useSequenceStore } from '@/stores';
import {
  exportToGenBank,
  exportToFasta,
  exportToProteinFasta,
  exportMapToSvg,
  exportMapToPng
} from '@/lib/export';
import { downloadTextFile } from '@/lib/utils';
import { exportProjectFile } from '@/lib/storage/projectFile';
import {
  FileCode,
  Dna,
  Layers,
  Image as ImageIcon,
  FileType,
  Copy,
  Check,
  Download,
  AlertCircle
} from 'lucide-react';
import styles from './ExportDialog.module.css';

export type ExportFormat = 'genbank' | 'fasta' | 'svg' | 'png' | 'faa' | 'project';

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  defaultFormat?: ExportFormat;
}

export default function ExportDialog({
  open,
  onClose,
  defaultFormat = 'genbank'
}: ExportDialogProps) {
  const { sequence } = useSequenceStore();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>(defaultFormat);
  const [copied, setCopied] = useState(false);
  const [pngScale, setPngScale] = useState<number>(2);
  const [backgroundColor, setBackgroundColor] = useState<string>('#0D1117');
  const [customFilename, setCustomFilename] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  const baseFilename = useMemo(() => {
    if (customFilename.trim()) return customFilename.trim();
    if (!sequence) return 'sequence';
    return (sequence.name || 'sequence').replace(/[^a-zA-Z0-9_-]/g, '_');
  }, [customFilename, sequence]);

  const textPreview = useMemo(() => {
    if (!open || !sequence) return '';
    switch (selectedFormat) {
      case 'genbank':
        return exportToGenBank(sequence);
      case 'fasta':
        return exportToFasta(sequence);
      case 'faa':
        return exportToProteinFasta(sequence);
      case 'project':
        return exportProjectFile(sequence);
      default:
        return '';
    }
  }, [sequence, selectedFormat, open]);

  const handleCopy = async () => {
    if (!textPreview) return;
    try {
      await navigator.clipboard.writeText(textPreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy sequence text:', err);
    }
  };

  const handleDownload = async () => {
    if (!sequence) return;
    setIsExporting(true);

    try {
      if (selectedFormat === 'genbank') {
        const content = exportToGenBank(sequence);
        downloadTextFile(content, `${baseFilename}.gb`, 'chemical/seq-na-genbank;charset=utf-8');
      } else if (selectedFormat === 'fasta') {
        const content = exportToFasta(sequence);
        downloadTextFile(content, `${baseFilename}.fasta`, 'text/plain;charset=utf-8');
      } else if (selectedFormat === 'faa') {
        const content = exportToProteinFasta(sequence);
        downloadTextFile(content, `${baseFilename}.faa`, 'text/plain;charset=utf-8');
      } else if (selectedFormat === 'project') {
        downloadTextFile(exportProjectFile(sequence), `${baseFilename}.seqlens.json`, 'application/json;charset=utf-8');
      } else if (selectedFormat === 'svg') {
        const svgEl = document.querySelector('main svg, [class*="CircularMap"] svg, svg') as SVGSVGElement | null;
        if (!svgEl) {
          alert('Could not locate SVG map element. Make sure Circular Map is active.');
          return;
        }
        exportMapToSvg(svgEl, `${baseFilename}.svg`, backgroundColor);
      } else if (selectedFormat === 'png') {
        const svgEl = document.querySelector('main svg, [class*="CircularMap"] svg, svg') as SVGSVGElement | null;
        if (!svgEl) {
          alert('Could not locate SVG map element. Make sure Circular Map is active.');
          return;
        }
        await exportMapToPng(svgEl, `${baseFilename}.png`, pngScale, backgroundColor);
      }
    } catch (err) {
      console.error('Export error:', err);
      alert('Error during export: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsExporting(false);
    }
  };

  const formats: { id: ExportFormat; name: string; ext: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'project',
      name: 'SeqLens Project',
      ext: '.seqlens.json',
      icon: <FileCode size={20} />,
      desc: 'Editable local backup with sequence, feature colors, notes, and qualifiers.'
    },
    {
      id: 'genbank',
      name: 'GenBank',
      ext: '.gb',
      icon: <FileCode size={20} />,
      desc: 'Complete record with all features, annotations, qualifiers, and topology.'
    },
    {
      id: 'fasta',
      name: 'FASTA',
      ext: '.fasta',
      icon: <Dna size={20} />,
      desc: 'Standard nucleotide sequence with descriptive header.'
    },
    {
      id: 'svg',
      name: 'Vector Map',
      ext: '.svg',
      icon: <Layers size={20} />,
      desc: 'Scalable vector graphic for Illustrator, Inkscape, or publication.'
    },
    {
      id: 'png',
      name: 'High-Res PNG',
      ext: '.png',
      icon: <ImageIcon size={20} />,
      desc: 'Crisp raster image for slides, documentation, and papers.'
    },
    {
      id: 'faa',
      name: 'Protein FASTA',
      ext: '.faa',
      icon: <FileType size={20} />,
      desc: 'Translated amino acid sequences for all CDS annotations.'
    }
  ];

  const currentMeta = formats.find((f) => f.id === selectedFormat)!;

  return (
    <Modal open={open} onClose={onClose} title="Export Sequence & Map" size="lg">
      <div className={styles.dialogContainer}>
        {!sequence ? (
          <div className={styles.noSequenceWarning}>
            <AlertCircle size={28} color="var(--orange)" style={{ margin: '0 auto var(--space-2)' }} />
            <p>No active sequence loaded. Please import or create a sequence first.</p>
          </div>
        ) : (
          <>
            <div className={styles.formatSelector}>
              {formats.map((fmt) => (
                <button
                  key={fmt.id}
                  className={`${styles.formatCard} ${selectedFormat === fmt.id ? styles.active : ''}`}
                  onClick={() => setSelectedFormat(fmt.id)}
                  type="button"
                >
                  <div className={styles.formatIcon}>{fmt.icon}</div>
                  <span className={styles.formatName}>{fmt.name}</span>
                  <span className={styles.formatExt}>{fmt.ext}</span>
                </button>
              ))}
            </div>

            <div className={styles.detailsSection}>
              <div className={styles.detailsHeader}>
                <div>
                  <div className={styles.formatTitle}>
                    {currentMeta.name} ({currentMeta.ext})
                  </div>
                  <div className={styles.formatDesc}>{currentMeta.desc}</div>
                </div>
              </div>

              {/* Text Formats Preview */}
              {(selectedFormat === 'genbank' || selectedFormat === 'fasta' || selectedFormat === 'faa' || selectedFormat === 'project') && (
                <div className={styles.previewContainer}>
                  <div className={styles.previewLabel}>File Preview</div>
                  <pre className={styles.codePreview}>
                    {textPreview.slice(0, 1500)}
                    {textPreview.length > 1500 ? '\n... [truncated preview]' : ''}
                  </pre>
                </div>
              )}

              {/* Graphic Formats Options */}
              {(selectedFormat === 'svg' || selectedFormat === 'png') && (
                <div className={styles.optionsRow}>
                  {selectedFormat === 'png' && (
                    <div className={styles.optionGroup}>
                      <label htmlFor="png-scale">Resolution:</label>
                      <select
                        id="png-scale"
                        className={styles.selectInput}
                        value={pngScale}
                        onChange={(e) => setPngScale(Number(e.target.value))}
                      >
                        <option value={1}>1x (Standard 72 DPI)</option>
                        <option value={2}>2x (Retina 144 DPI - Recommended)</option>
                        <option value={3}>3x (Print 216 DPI)</option>
                        <option value={4}>4x (Ultra 300 DPI)</option>
                      </select>
                    </div>
                  )}

                  <div className={styles.optionGroup}>
                    <label htmlFor="bg-color">Background:</label>
                    <select
                      id="bg-color"
                      className={styles.selectInput}
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                    >
                      <option value="#0D1117">Dark Theme (#0D1117)</option>
                      <option value="#FFFFFF">White (#FFFFFF)</option>
                      <option value="transparent">Transparent</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Filename Input */}
              <div className={styles.filenameRow}>
                <label className={styles.filenameLabel} htmlFor="export-filename">
                  File Name:
                </label>
                <input
                  id="export-filename"
                  type="text"
                  className={styles.filenameInput}
                  value={customFilename}
                  placeholder={`${(sequence.name || 'sequence').replace(/[^a-zA-Z0-9_-]/g, '_')}${currentMeta.ext}`}
                  onChange={(e) => setCustomFilename(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className={styles.actionsRow}>
                {(selectedFormat === 'genbank' || selectedFormat === 'fasta' || selectedFormat === 'faa') && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={copied ? <Check size={14} color="var(--green)" /> : <Copy size={14} />}
                    onClick={handleCopy}
                  >
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </Button>
                )}

                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isExporting}
                  leftIcon={<Download size={14} />}
                  onClick={handleDownload}
                >
                  Download {currentMeta.ext}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
