import { useState } from 'react';
import type { DNASequence } from '@/types/sequence';
import { parseGenBank } from '@/lib/parsers/genbank';
import { useSequenceStore } from '@/stores';
import { Button, LoadingSpinner } from '@/components/common';
import { formatBP } from '@/lib/utils';
import { AlertCircle, CheckCircle, ArrowRight, Globe } from 'lucide-react';
import styles from './NCBIImport.module.css';

interface NCBIImportProps {
  onSequenceLoaded: (seq: DNASequence) => void;
}

const EXAMPLE_ACCESSIONS = [
  { label: 'pUC19', acc: 'L09137' },
  { label: 'pBR322', acc: 'J01749' },
  { label: 'Human TP53', acc: 'NM_000546' },
  { label: 'SARS-CoV-2', acc: 'NC_045512' },
  { label: 'E. coli lac', acc: 'J01636' }
];

export default function NCBIImport({ onSequenceLoaded }: NCBIImportProps) {
  const [accession, setAccession] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedSequence, setFetchedSequence] = useState<DNASequence | null>(null);
  const { loadSequence } = useSequenceStore();

  const handleFetch = async (targetAcc?: string) => {
    const acc = (targetAcc || accession).trim();
    if (!acc) return;

    setIsLoading(true);
    setError(null);
    setFetchedSequence(null);

    try {
      const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&id=${encodeURIComponent(
        acc
      )}&rettype=gbwithparts&retmode=text`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`NCBI server returned HTTP ${response.status}: ${response.statusText}`);
      }

      const text = await response.text();
      if (!text || text.includes('Error:') || text.includes('Cannot process ID')) {
        throw new Error(`No valid nucleotide record found for accession "${acc}".`);
      }

      const parsedSeq = parseGenBank(text);
      if (!parsedSeq.sequence || parsedSeq.sequence.length === 0) {
        throw new Error(`Could not parse nucleotide sequence for accession "${acc}".`);
      }

      parsedSeq.source = 'ncbi';
      parsedSeq.accession = acc;
      setFetchedSequence(parsedSeq);
    } catch (err) {
      console.error('NCBI Fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch from NCBI Entrez.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!fetchedSequence) return;
    loadSequence(fetchedSequence);
    onSequenceLoaded(fetchedSequence);
  };

  const handleChipClick = (acc: string) => {
    setAccession(acc);
    handleFetch(acc);
  };

  return (
    <div className={styles.container}>
      <div className={styles.searchSection}>
        <form
          className={styles.inputRow}
          onSubmit={(e) => {
            e.preventDefault();
            handleFetch();
          }}
        >
          <input
            type="text"
            className={styles.accessionInput}
            placeholder="Enter NCBI Accession Number (e.g. NC_005816, L09137, NM_000546)..."
            value={accession}
            onChange={(e) => setAccession(e.target.value)}
            autoFocus
          />
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            leftIcon={<Globe size={15} />}
          >
            Fetch NCBI
          </Button>
        </form>

        <div className={styles.quickChips}>
          <span className={styles.chipLabel}>Examples:</span>
          {EXAMPLE_ACCESSIONS.map((item) => (
            <button
              key={item.acc}
              type="button"
              className={styles.chip}
              onClick={() => handleChipClick(item.acc)}
            >
              {item.label} ({item.acc})
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className={styles.loadingState}>
          <LoadingSpinner size="md" />
          <span>Fetching GenBank record from NCBI Entrez API...</span>
        </div>
      )}

      {error && (
        <div className={styles.errorBox}>
          <AlertCircle size={20} color="var(--red)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div className={styles.errorTitle}>Failed to Import Record</div>
            <div className={styles.errorDesc}>{error}</div>
          </div>
        </div>
      )}

      {fetchedSequence && !isLoading && (
        <div className={styles.resultBox}>
          <div className={styles.successHeader}>
            <div>
              <div className={styles.recordTitle}>{fetchedSequence.name}</div>
              <div className={styles.recordAccession}>
                Accession: {fetchedSequence.accession || accession}
              </div>
            </div>
            <CheckCircle size={20} color="var(--green)" />
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Length</span>
              <span className={styles.statValue}>{formatBP(fetchedSequence.sequence.length)}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Topology</span>
              <span className={styles.statValue} style={{ textTransform: 'capitalize' }}>
                {fetchedSequence.topology}
              </span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Features</span>
              <span className={styles.statValue}>{fetchedSequence.features.length}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Source</span>
              <span className={styles.statValue}>NCBI Entrez</span>
            </div>
          </div>

          {fetchedSequence.description && (
            <div className={styles.featuresPreview}>
              <strong>Definition: </strong>
              {fetchedSequence.description}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowRight size={16} />}
              onClick={handleApply}
            >
              Load into Editor
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
