import React, { useState, useEffect, useMemo } from 'react';
import { Trash2, Copy, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { Modal, Button, ColorPicker } from '@/components/common';
import { useSequenceStore, useSelectionStore } from '@/stores';
import type { Feature, FeatureType } from '@/types/sequence';
import { featureColor, formatBP, formatPercent } from '@/lib/utils';
import { translateDNA, gcContentPercent, reverseComplement } from '@/lib/bio';
import styles from './AnnotationEditor.module.css';

export interface AnnotationEditorProps {
  open: boolean;
  onClose: () => void;
  featureToEdit?: Feature | null;
  initialRange?: { start: number; end: number } | null;
}

const FEATURE_TYPE_OPTIONS: { value: FeatureType; label: string }[] = [
  { value: 'CDS', label: 'CDS (Coding Sequence)' },
  { value: 'promoter', label: 'Promoter' },
  { value: 'terminator', label: 'Terminator' },
  { value: 'RBS', label: 'RBS (Ribosome Binding Site)' },
  { value: 'rep_origin', label: 'Origin of Replication (ori)' },
  { value: 'resistance', label: 'Antibiotic Resistance' },
  { value: 'tag', label: 'Affinity / Epitope Tag' },
  { value: 'primer_bind', label: 'Primer Binding Site' },
  { value: 'restriction_site', label: 'Restriction Site' },
  { value: 'misc_feature', label: 'Miscellaneous Feature' },
  { value: 'custom', label: 'Custom Feature' },
];

export default function AnnotationEditor({
  open,
  onClose,
  featureToEdit,
  initialRange,
}: AnnotationEditorProps) {
  const { sequence, addFeature, updateFeature, removeFeature, duplicateFeature } = useSequenceStore();
  const { setSelection, setSelectedFeature } = useSelectionStore();

  const [name, setName] = useState('');
  const [type, setType] = useState<FeatureType>('CDS');
  const [startStr, setStartStr] = useState('1');
  const [endStr, setEndStr] = useState('100');
  const [strand, setStrand] = useState<'+' | '-'>('+');
  const [color, setColor] = useState(featureColor('CDS'));
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const seqLen = sequence ? sequence.sequence.length : 0;

  // Initialize or reset form when modal opens or featureToEdit changes
  useEffect(() => {
    if (!open) return;
    setError(null);

    if (featureToEdit) {
      setName(featureToEdit.name);
      setType(featureToEdit.type);
      setStartStr((featureToEdit.start + 1).toString());
      setEndStr((featureToEdit.end + 1).toString());
      setStrand(featureToEdit.strand);
      setColor(featureToEdit.color || featureColor(featureToEdit.type));
      setNotes(featureToEdit.notes || '');
    } else {
      setName('');
      setType('CDS');
      const defaultStart = initialRange ? initialRange.start + 1 : 1;
      const defaultEnd = initialRange
        ? initialRange.end + 1
        : seqLen > 0
        ? Math.min(100, seqLen)
        : 100;

      setStartStr(defaultStart.toString());
      setEndStr(defaultEnd.toString());
      setStrand('+');
      setColor(featureColor('CDS'));
      setNotes('');
    }
  }, [open, featureToEdit, initialRange, seqLen]);

  const handleTypeChange = (newType: FeatureType) => {
    // If color was default for the current type, automatically update to new type default color
    if (color === featureColor(type)) {
      setColor(featureColor(newType));
    }
    setType(newType);
  };

  // Parse and validate positions
  const startNum = parseInt(startStr, 10);
  const endNum = parseInt(endStr, 10);
  const isStartValid = !isNaN(startNum) && startNum >= 1 && (seqLen === 0 || startNum <= seqLen);
  const isEndValid = !isNaN(endNum) && endNum >= 1 && (seqLen === 0 || endNum <= seqLen);

  const rangeValid = isStartValid && isEndValid && (sequence?.topology === 'circular' || startNum <= endNum);

  // Compute subsequence & stats for preview
  const previewData = useMemo(() => {
    if (!sequence || !isStartValid || !isEndValid || seqLen === 0) {
      return null;
    }

    const start0 = startNum - 1;
    const end0 = endNum - 1;
    let rawSubseq = '';

    if (start0 <= end0) {
      rawSubseq = sequence.sequence.slice(start0, end0 + 1);
    } else if (sequence.topology === 'circular') {
      // wraps around origin
      rawSubseq = sequence.sequence.slice(start0) + sequence.sequence.slice(0, end0 + 1);
    } else {
      return null;
    }

    if (!rawSubseq) return null;

    const effectiveDna = strand === '-' ? reverseComplement(rawSubseq) : rawSubseq;
    const gc = gcContentPercent(rawSubseq);
    const translation = type === 'CDS' ? translateDNA(effectiveDna, 0) : undefined;

    return {
      length: rawSubseq.length,
      gc,
      rawSubseq,
      effectiveDna,
      translation,
    };
  }, [sequence, isStartValid, isEndValid, startNum, endNum, strand, type, seqLen]);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sequence) {
      setError('No sequence loaded.');
      return;
    }

    const trimmedName = name.trim() || `${type}_${startNum}_${endNum}`;

    if (!isStartValid || !isEndValid) {
      setError(`Positions must be numbers between 1 and ${seqLen}.`);
      return;
    }

    if (sequence.topology !== 'circular' && startNum > endNum) {
      setError('Start position must be less than or equal to End position.');
      return;
    }

    const start0 = startNum - 1;
    const end0 = endNum - 1;
    const computedTranslation = previewData?.translation;

    if (featureToEdit) {
      const locationChanged = featureToEdit.start !== start0 || featureToEdit.end !== end0;
      const biologyChanged = locationChanged || featureToEdit.strand !== strand || featureToEdit.type !== type;
      updateFeature(featureToEdit.id, {
        name: trimmedName,
        type,
        start: start0,
        end: end0,
        strand,
        color,
        notes: notes.trim(),
        translation: biologyChanged ? undefined : featureToEdit.translation,
        segments: locationChanged ? undefined : featureToEdit.segments,
        originalType: featureToEdit.type === type ? featureToEdit.originalType : type,
      });
      setSelectedFeature(featureToEdit.id);
      setSelection(start0, end0);
    } else {
      addFeature({
        name: trimmedName,
        type,
        start: start0,
        end: end0,
        strand,
        color,
        notes: notes.trim(),
        qualifiers: {},
        translation: computedTranslation,
      });
      setSelection(start0, end0);
    }

    onClose();
  };

  const handleDelete = () => {
    if (featureToEdit) {
      removeFeature(featureToEdit.id);
      setSelectedFeature(null);
      onClose();
    }
  };

  const handleDuplicate = () => {
    if (featureToEdit) {
      duplicateFeature(featureToEdit.id);
      onClose();
    }
  };

  const footer = (
    <div className={styles.footerContainer}>
      <div className={styles.leftActions}>
        {featureToEdit && (
          <>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 size={14} />}
              onClick={handleDelete}
              type="button"
            >
              Delete
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Copy size={14} />}
              onClick={handleDuplicate}
              type="button"
            >
              Duplicate
            </Button>
          </>
        )}
      </div>
      <div className={styles.rightActions}>
        <Button variant="ghost" size="sm" onClick={onClose} type="button">
          Cancel
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={handleSave}
          disabled={!rangeValid || seqLen === 0}
          type="button"
        >
          {featureToEdit ? 'Save Changes' : 'Create Annotation'}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={featureToEdit ? `Edit Annotation: ${featureToEdit.name}` : 'New Annotation'}
      description="Add or modify a sequence feature annotation"
      size="md"
      footer={footer}
    >
      <form className={styles.form} onSubmit={handleSave}>
        {error && (
          <div className={styles.errorMessage}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        {/* Feature Name */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="annotation-name">
            Feature Name
          </label>
          <input
            id="annotation-name"
            className={styles.input}
            type="text"
            placeholder="e.g. AmpR, T7 Promoter, GFP..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>

        {/* Feature Type */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="annotation-type">
            Feature Type
          </label>
          <select
            id="annotation-type"
            className={styles.select}
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as FeatureType)}
          >
            {FEATURE_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Range & Strand */}
        <div className={styles.formRow}>
          <div className={`${styles.formGroup} ${styles.formGroupSmall}`}>
            <label className={styles.label} htmlFor="annotation-start">
              Start (1..{seqLen || 'N'})
            </label>
            <input
              id="annotation-start"
              className={`${styles.input} ${styles.inputMono} ${!isStartValid ? styles.inputError : ''}`}
              type="number"
              min={1}
              max={seqLen || 999999}
              value={startStr}
              onChange={(e) => setStartStr(e.target.value)}
            />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupSmall}`}>
            <label className={styles.label} htmlFor="annotation-end">
              End (1..{seqLen || 'N'})
            </label>
            <input
              id="annotation-end"
              className={`${styles.input} ${styles.inputMono} ${!isEndValid ? styles.inputError : ''}`}
              type="number"
              min={1}
              max={seqLen || 999999}
              value={endStr}
              onChange={(e) => setEndStr(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Strand</label>
            <div className={styles.strandGroup}>
              <button
                type="button"
                className={`${styles.strandButton} ${strand === '+' ? styles.strandButtonActive : ''}`}
                onClick={() => setStrand('+')}
                title="Forward 5' to 3'"
              >
                <ArrowRight size={13} />
                <span>+ Forward</span>
              </button>
              <button
                type="button"
                className={`${styles.strandButton} ${strand === '-' ? styles.strandButtonActive : ''}`}
                onClick={() => setStrand('-')}
                title="Reverse 3' to 5'"
              >
                <ArrowLeft size={13} />
                <span>- Reverse</span>
              </button>
            </div>
          </div>
        </div>

        {/* Color Picker */}
        <div className={styles.formGroup}>
          <label className={styles.label}>Feature Color</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>

        {/* Sequence Preview Box */}
        {previewData && (
          <div className={styles.previewBox}>
            <div className={styles.previewHeader}>
              <span className={styles.previewTitle}>Sequence Preview</span>
              <div className={styles.previewStats}>
                <div className={styles.previewStatItem}>
                  <span>Length:</span>
                  <span className={styles.statHighlight}>{formatBP(previewData.length)}</span>
                </div>
                <div className={styles.previewStatItem}>
                  <span>GC:</span>
                  <span className={styles.statHighlight}>{formatPercent(previewData.gc)}</span>
                </div>
              </div>
            </div>

            <div className={styles.previewSeq}>
              {previewData.rawSubseq.length > 150
                ? `${previewData.rawSubseq.slice(0, 150)}... (+${previewData.rawSubseq.length - 150} bp)`
                : previewData.rawSubseq}
            </div>

            {type === 'CDS' && previewData.translation && (
              <div className={styles.translationBox}>
                <div className={styles.translationLabel}>
                  Translation Preview ({previewData.translation.length} aa):
                </div>
                <div className={styles.translationSeq}>
                  {previewData.translation.length > 80
                    ? `${previewData.translation.slice(0, 80)}...`
                    : previewData.translation || '(no open reading frame)'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notes / Description */}
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="annotation-notes">
            Notes / Description
          </label>
          <textarea
            id="annotation-notes"
            className={styles.textarea}
            placeholder="Add optional notes, function, or literature references..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}
