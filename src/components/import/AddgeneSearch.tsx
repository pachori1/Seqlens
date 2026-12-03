import { useState, useMemo } from 'react';
import type { DNASequence } from '@/types/sequence';
import { POPULAR_PLASMIDS, PopularPlasmidMeta } from '@/lib/data/popularPlasmids';
import { Button } from '@/components/common';
import { useSequenceStore } from '@/stores';
import { Search, Dna, Shield, Zap, ArrowRight } from 'lucide-react';
import { formatBP } from '@/lib/utils';
import styles from './AddgeneSearch.module.css';

interface AddgeneSearchProps {
  onSequenceLoaded: (seq: DNASequence) => void;
}

export default function AddgeneSearch({ onSequenceLoaded }: AddgeneSearchProps) {
  const [query, setQuery] = useState('');
  const { loadSequence } = useSequenceStore();

  const filteredPlasmids = useMemo(() => {
    if (!query.trim()) return POPULAR_PLASMIDS;
    const q = query.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    return POPULAR_PLASMIDS.filter((p) => {
      const name = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const id = p.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const desc = p.description.toLowerCase();
      const res = p.resistance.toLowerCase();
      const addgene = p.addgeneId || '';
      return (
        name.includes(q) ||
        id.includes(q) ||
        desc.includes(q) ||
        res.includes(q) ||
        addgene.includes(query.trim())
      );
    });
  }, [query]);

  const handleImport = (plasmid: PopularPlasmidMeta) => {
    // Clone sequence with fresh dates
    const sequenceToLoad: DNASequence = {
      ...plasmid.sequence,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    loadSequence(sequenceToLoad);
    onSequenceLoaded(sequenceToLoad);
  };

  return (
    <div className={styles.container}>
      <div className={styles.searchBar}>
        <Search size={16} className={styles.searchIcon} />
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search by plasmid name (e.g. pUC19, pET-28a, pcDNA3.1) or Addgene ID (50005)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>
          {query.trim() ? `Search Results (${filteredPlasmids.length})` : 'Popular & Standard Plasmids'}
        </span>
      </div>

      <div className={styles.plasmidsGrid}>
        {filteredPlasmids.length === 0 ? (
          <div className={styles.noResults}>
            <p>No plasmids found matching "{query}".</p>
            <p style={{ marginTop: 'var(--space-2)', fontSize: '12px', color: 'var(--text3)' }}>
              Try searching via the <strong>NCBI GenBank</strong> tab using an accession number.
            </p>
          </div>
        ) : (
          filteredPlasmids.map((plasmid) => (
            <div key={plasmid.id} className={styles.plasmidCard}>
              <div className={styles.plasmidInfo}>
                <div className={styles.plasmidTitleRow}>
                  <span className={styles.plasmidName}>{plasmid.name}</span>
                  {plasmid.addgeneId && (
                    <span className={styles.addgeneBadge}>Addgene #{plasmid.addgeneId}</span>
                  )}
                  <span className={styles.sizeBadge}>{formatBP(plasmid.size)}</span>
                </div>
                <div className={styles.plasmidDesc}>{plasmid.description}</div>
                <div className={styles.tagsRow}>
                  <span className={styles.tag}>
                    <Shield size={12} color="var(--orange)" />
                    <strong>Resistance:</strong> {plasmid.resistance}
                  </span>
                  <span className={styles.tag}>
                    <Zap size={12} color="var(--blue)" />
                    <strong>Promoter:</strong> {plasmid.promoter}
                  </span>
                  <span className={styles.tag}>
                    <Dna size={12} color="var(--purple)" />
                    <strong>Type:</strong> {plasmid.vectorType}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight size={14} />}
                onClick={() => handleImport(plasmid)}
              >
                1-Click Import
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
