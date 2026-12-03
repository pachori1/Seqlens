import React, { useState, useMemo } from 'react';
import {
  Binary,
  Download,
  Copy,
  Check,
  Plus,
  Search,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useSequenceStore, useSelectionStore } from '@/stores';
import { useORFinder } from '@/hooks/useORFinder';
import { formatRange, formatBP } from '@/lib/utils';
import { downloadTextFile } from '@/lib/utils/fileHelpers';
import { Button } from '@/components/common';
import type { ORF } from '@/types/sequence';
import styles from './ORFViewer.module.css';

type StrandFilter = 'all' | '+' | '-';

/**
 * Open Reading Frame (ORF) finder and viewer component.
 * Allows interactive discovery of potential coding sequences across all 6 frames,
 * copy of protein translations, direct addition as CDS features, and FASTA export.
 */
export function ORFViewer() {
  const sequence = useSequenceStore((state) => state.sequence);
  const addFeature = useSequenceStore((state) => state.addFeature);
  const setSelection = useSelectionStore((state) => state.setSelection);

  const { orfs, count, minLength, setMinLength, selectedOrf, setSelectedOrf } = useORFinder();

  const [strandFilter, setStrandFilter] = useState<StrandFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  // Filtered ORFs based on search and strand
  const filteredOrfs = useMemo(() => {
    return orfs.filter((orf) => {
      if (strandFilter !== 'all' && orf.strand !== strandFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSeq = orf.proteinSequence.toLowerCase().includes(q);
        const matchesCodon =
          orf.startCodon.toLowerCase().includes(q) ||
          (orf.stopCodon && orf.stopCodon.toLowerCase().includes(q));
        const matchesPos = `${orf.start + 1}..${orf.end + 1}`.includes(q);
        if (!matchesSeq && !matchesCodon && !matchesPos) {
          return false;
        }
      }
      return true;
    });
  }, [orfs, strandFilter, searchQuery]);

  const handleSelectOrf = (orf: ORF) => {
    setSelectedOrf(orf);
    setSelection(orf.start, orf.end);
  };

  const handleCopyTranslation = (e: React.MouseEvent, orf: ORF) => {
    e.stopPropagation();
    navigator.clipboard.writeText(orf.proteinSequence);
    setCopiedId(orf.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddAsFeature = (e: React.MouseEvent, orf: ORF) => {
    e.stopPropagation();
    addFeature({
      name: `ORF ${orf.strand}${orf.frame + 1} (${orf.start + 1}..${orf.end + 1})`,
      type: 'CDS',
      start: orf.start,
      end: orf.end,
      strand: orf.strand,
      notes: `Predicted ORF (${orf.proteinLength} aa, ${orf.startCodon}..${orf.stopCodon || 'end'})`,
      qualifiers: {
        translation: [orf.proteinSequence],
        codon_start: [String(orf.frame + 1)],
      },
      translation: orf.proteinSequence,
      color: '#39D353',
    });
    setAddedIds((prev) => new Set(prev).add(orf.id));
  };

  const handleExportFasta = () => {
    if (filteredOrfs.length === 0) return;
    const seqName = sequence?.name || 'sequence';
    const lines = filteredOrfs.map((orf, i) => {
      const header = `>ORF_${i + 1}_[${orf.strand}${orf.frame + 1}]_${orf.start + 1}..${orf.end + 1} len=${orf.length}bp aa=${orf.proteinLength}aa start=${orf.startCodon} stop=${orf.stopCodon || 'none'}`;
      return `${header}\n${orf.proteinSequence}`;
    });
    const content = lines.join('\n\n');
    downloadTextFile(
      content,
      `${seqName.replace(/\s+/g, '_')}_ORFs.fasta`,
      'text/plain'
    );
  };

  return (
    <div className={styles.container}>
      {/* Top Header Bar */}
      <div className={styles.topBar}>
        <div className={styles.titleGroup}>
          <Binary size={16} className={styles.titleIcon} />
          <span className={styles.title}>Open Reading Frames</span>
          <span className={styles.countBadge} title="Total ORFs found with current min length">
            {count} {count === 1 ? 'ORF' : 'ORFs'}
          </span>
        </div>

        <div className={styles.actionsGroup}>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportFasta}
            disabled={filteredOrfs.length === 0}
            leftIcon={<Download size={13} />}
          >
            Export FASTA
          </Button>
        </div>
      </div>

      {/* Controls Bar: Min Length Slider & Filters */}
      <div className={styles.controlsBar}>
        <div className={styles.sliderGroup}>
          <span className={styles.sliderLabel}>Min Length:</span>
          <input
            type="range"
            min={90}
            max={1500}
            step={30}
            value={minLength}
            onChange={(e) => setMinLength(Number(e.target.value))}
            className={styles.slider}
          />
          <input
            type="number"
            min={30}
            max={100000}
            step={30}
            value={minLength}
            onChange={(e) => setMinLength(Math.max(30, Number(e.target.value)))}
            className={styles.sliderValueInput}
            aria-label="Minimum ORF length in base pairs"
          />
          <span className={styles.sliderLabel}>bp</span>
        </div>

        <div className={styles.filterGroup}>
          <div className={styles.strandFilter}>
            <button
              type="button"
              className={`${styles.strandBtn} ${strandFilter === 'all' ? styles.strandBtnActive : ''}`}
              onClick={() => setStrandFilter('all')}
            >
              All Strands
            </button>
            <button
              type="button"
              className={`${styles.strandBtn} ${strandFilter === '+' ? styles.strandBtnActive : ''}`}
              onClick={() => setStrandFilter('+')}
            >
              + (Forward)
            </button>
            <button
              type="button"
              className={`${styles.strandBtn} ${strandFilter === '-' ? styles.strandBtnActive : ''}`}
              onClick={() => setStrandFilter('-')}
            >
              - (Reverse)
            </button>
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={13} style={{ position: 'absolute', left: 8, color: 'var(--text3)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search protein..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
              style={{ paddingLeft: 26 }}
            />
          </div>
        </div>
      </div>

      {/* ORFs Table */}
      <div className={styles.tableContainer}>
        {filteredOrfs.length === 0 ? (
          <div className={styles.emptyState}>
            <Sparkles size={28} />
            <p className={styles.emptyStateText}>No ORFs match the current criteria</p>
            <p className={styles.emptyStateSubtext}>
              Try lowering the minimum length slider to discover shorter reading frames.
            </p>
          </div>
        ) : (
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>Frame</th>
                <th className={styles.th}>Range</th>
                <th className={styles.th}>Length</th>
                <th className={styles.th}>Codons</th>
                <th className={styles.th}>Protein Translation</th>
                <th className={styles.th} style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrfs.map((orf) => {
                const isSelected = selectedOrf?.id === orf.id;
                const isAdded = addedIds.has(orf.id);
                const isCopied = copiedId === orf.id;
                const frameLabel = `${orf.strand}${orf.frame + 1}`;

                return (
                  <tr
                    key={orf.id}
                    className={`${styles.tr} ${isSelected ? styles.trSelected : ''}`}
                    onClick={() => handleSelectOrf(orf)}
                  >
                    <td className={styles.td}>
                      <span
                        className={`${styles.frameBadge} ${
                          orf.strand === '+' ? styles.frameForward : styles.frameReverse
                        }`}
                      >
                        {frameLabel}
                      </span>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.posText}>
                        {formatRange(orf.start + 1, orf.end + 1)}
                      </span>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.lenText}>{formatBP(orf.length)}</span>
                      <span className={styles.aaText}>({orf.proteinLength} aa)</span>
                    </td>

                    <td className={styles.td}>
                      <span className={styles.codonBadge} title="Start Codon">
                        {orf.startCodon}
                      </span>
                      <span style={{ color: 'var(--text3)', margin: '0 4px' }}>→</span>
                      <span className={styles.codonBadge} title="Stop Codon">
                        {orf.stopCodon || 'none'}
                      </span>
                    </td>

                    <td className={styles.td}>
                      <div
                        className={styles.proteinPreview}
                        title={orf.proteinSequence}
                      >
                        {orf.proteinSequence}
                      </div>
                    </td>

                    <td className={styles.td} style={{ textAlign: 'right' }}>
                      <div className={styles.rowActions} style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className={styles.actionBtn}
                          onClick={(e) => handleCopyTranslation(e, orf)}
                          title="Copy protein translation sequence"
                        >
                          {isCopied ? <Check size={12} style={{ color: 'var(--green)' }} /> : <Copy size={12} />}
                          <span>{isCopied ? 'Copied' : 'Copy'}</span>
                        </button>

                        <button
                          type="button"
                          className={`${styles.actionBtn} ${
                            isAdded ? styles.actionBtnAdded : styles.actionBtnPrimary
                          }`}
                          onClick={(e) => handleAddAsFeature(e, orf)}
                          disabled={isAdded}
                          title="Add as CDS feature annotation"
                        >
                          {isAdded ? <CheckCircle2 size={12} /> : <Plus size={12} />}
                          <span>{isAdded ? 'Added' : 'Add CDS'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ORFViewer;
