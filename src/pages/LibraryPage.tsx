import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import { useFirebaseAuth } from '@/hooks/useFirebaseAuth';
import { useSequenceStore } from '@/stores';
import { DEMO_SEQUENCE } from '@/lib/data/demoSequence';
import { exportToGenBank } from '@/lib/export';
import { downloadTextFile, formatBP, formatDate } from '@/lib/utils';
import { Button, IconButton } from '@/components/common';
import { FileImportDialog, ImportTabId } from '@/components/import';
import { AuthModal } from '@/components/auth';
import type { DNASequence } from '@/types/sequence';
import { generateId } from '@/lib/utils/formatters';
import {
  Layers,
  Search,
  Plus,
  Upload,
  Cloud,
  HardDrive,
  Trash2,
  Download,
  ExternalLink,
  Dna,
  Calendar,
  Tag
} from 'lucide-react';
import styles from './LibraryPage.module.css';

const LOCAL_STORAGE_KEY = 'seqlens_user_library';

type SortOption = 'updated-desc' | 'updated-asc' | 'name-asc' | 'name-desc' | 'size-desc' | 'size-asc';

export default function LibraryPage() {
  const navigate = useNavigate();
  const { user, loadUserSequencesFromCloud, deleteSequenceFromCloud } = useFirebaseAuth();
  const { loadSequence } = useSequenceStore();

  const [sequences, setSequences] = useState<DNASequence[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated-desc');
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importTab, setImportTab] = useState<ImportTabId>('upload');
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Load sequences from Cloud (if logged in) or LocalStorage fallback
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      if (user) {
        try {
          const cloudSeqs = await loadUserSequencesFromCloud();
          if (isMounted) {
            if (cloudSeqs.length > 0) {
              setSequences(cloudSeqs);
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cloudSeqs));
              return;
            }
          }
        } catch (err) {
          console.warn('Could not fetch cloud sequences, falling back to local storage', err);
        }
      }

      // Local storage fallback
      const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (localData) {
        try {
          const parsed = JSON.parse(localData);
          const formatted: DNASequence[] = parsed.map((item: any) => ({
            ...item,
            createdAt: new Date(item.createdAt || Date.now()),
            updatedAt: new Date(item.updatedAt || Date.now())
          }));
          if (isMounted) setSequences(formatted);
          return;
        } catch (e) {
          console.error('Failed to parse local sequence library', e);
        }
      }

      // Use a clearly marked interface example while curated references are verified.
      const initialSeed = [DEMO_SEQUENCE];
      if (isMounted) {
        setSequences(initialSeed);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialSeed));
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [user, loadUserSequencesFromCloud]);

  // Sync state to local storage
  const updateLocalLibrary = (updated: DNASequence[]) => {
    setSequences(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const handleCreateNew = () => {
    const newSeq: DNASequence = {
      id: generateId(),
      name: 'Untitled Sequence',
      sequence: 'ATGCGATCGAATTCGGATCCGATATCGATGCCATGGTAA',
      topology: 'circular',
      features: [],
      description: 'New blank construct created in SeqLens',
      accession: '',
      organism: 'Synthetic DNA construct',
      source: 'paste',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const updated = [newSeq, ...sequences];
    updateLocalLibrary(updated);
    loadSequence(newSeq);
    navigate('/app');
  };

  const handleOpenSequence = (seq: DNASequence) => {
    loadSequence(seq);
    navigate('/app');
  };

  const handleExportGenBank = (seq: DNASequence) => {
    const gbContent = exportToGenBank(seq);
    const filename = `${(seq.name || 'sequence').replace(/[^a-zA-Z0-9_-]/g, '_')}.gb`;
    downloadTextFile(gbContent, filename, 'text/plain');
  };

  const handleDelete = async (seqId: string) => {
    if (confirm('Are you sure you want to delete this sequence from your library?')) {
      if (user) {
        try {
          await deleteSequenceFromCloud(seqId);
        } catch (err) {
          console.error('Error deleting from cloud:', err);
        }
      }
      const updated = sequences.filter((s) => s.id !== seqId);
      updateLocalLibrary(updated);
    }
  };

  const openImportDialog = (tab: ImportTabId) => {
    setImportTab(tab);
    setIsImportOpen(true);
  };

  // Filter & Sort
  const filteredAndSortedSequences = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    let result = sequences.filter((s) => {
      if (!query) return true;
      const matchesName = (s.name || '').toLowerCase().includes(query);
      const matchesDesc = (s.description || '').toLowerCase().includes(query);
      const matchesAcc = (s.accession || '').toLowerCase().includes(query);
      return matchesName || matchesDesc || matchesAcc;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case 'updated-desc':
          return (new Date(b.updatedAt).getTime() || 0) - (new Date(a.updatedAt).getTime() || 0);
        case 'updated-asc':
          return (new Date(a.updatedAt).getTime() || 0) - (new Date(b.updatedAt).getTime() || 0);
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'size-desc':
          return (b.sequence?.length || 0) - (a.sequence?.length || 0);
        case 'size-asc':
          return (a.sequence?.length || 0) - (b.sequence?.length || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [sequences, searchQuery, sortBy]);

  return (
    <div className={styles.container}>
      <Navbar />

      <main className={styles.mainContent}>
        {/* Page Header */}
        <header className={styles.pageHeader}>
          <div className={styles.titleArea}>
            <h1 className={styles.title}>
              <Layers size={28} color="var(--blue)" />
              <span>Sequence Library</span>
            </h1>
            <p className={styles.subtitle}>
              Your saved plasmids, annotations, and cloned constructs.
            </p>
          </div>

          <div className={styles.headerActions}>
            {user ? (
              <span className={`${styles.syncBadge} ${styles.syncCloud}`}>
                <Cloud size={14} />
                <span>Cloud Synced: {user.displayName || user.email}</span>
              </span>
            ) : (
              <button
                type="button"
                className={`${styles.syncBadge} ${styles.syncLocal}`}
                onClick={() => setIsAuthOpen(true)}
                title="Click to sign in and back up your sequences to the cloud"
                style={{ cursor: 'pointer', background: 'none' }}
              >
                <HardDrive size={14} />
                <span>Local Storage (Sign In to Sync)</span>
              </button>
            )}

            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Upload size={14} />}
              onClick={() => openImportDialog('upload')}
            >
              Import File
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={handleCreateNew}
            >
              Create Blank
            </Button>
          </div>
        </header>

        {/* Controls Bar */}
        <section className={styles.controlsBar}>
          <div className={styles.searchBox}>
            <Search size={15} color="var(--text2)" />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search your plasmids by name, notes, or accession..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className={styles.sortGroup}>
            <span className={styles.sortLabel}>Sort by:</span>
            <select
              className={styles.sortSelect}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="updated-desc">Updated: Newest</option>
              <option value="updated-asc">Updated: Oldest</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="size-desc">Size: Largest</option>
              <option value="size-asc">Size: Smallest</option>
            </select>
          </div>
        </section>

        {/* Sequence List */}
        {filteredAndSortedSequences.length > 0 ? (
          <div className={styles.sequenceList}>
            {filteredAndSortedSequences.map((seq) => (
              <div key={seq.id} className={styles.sequenceCard}>
                <div className={styles.seqMain}>
                  <div className={styles.seqHeaderRow}>
                    <span
                      className={styles.seqName}
                      onClick={() => handleOpenSequence(seq)}
                      title="Open in Workspace"
                    >
                      {seq.name || 'Untitled Sequence'}
                    </span>
                    <span className={styles.topologyBadge}>{seq.topology || 'circular'}</span>
                  </div>

                  {seq.description && (
                    <div className={styles.seqDesc}>{seq.description}</div>
                  )}

                  <div className={styles.seqMetaRow}>
                    <div className={styles.seqMetaItem}>
                      <Dna size={13} />
                      <span className={styles.seqMetaVal}>{formatBP(seq.sequence?.length || 0)}</span>
                    </div>
                    <div className={styles.seqMetaItem}>
                      <Tag size={13} />
                      <span>{seq.features?.length || 0} features</span>
                    </div>
                    <div className={styles.seqMetaItem}>
                      <Calendar size={13} />
                      <span>{formatDate(seq.updatedAt || seq.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.seqActions}>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<ExternalLink size={14} />}
                    onClick={() => handleOpenSequence(seq)}
                  >
                    Open
                  </Button>
                  <IconButton
                    icon={<Download size={15} />}
                    tooltip="Download GenBank (.gb)"
                    onClick={() => handleExportGenBank(seq)}
                  />
                  <IconButton
                    icon={<Trash2 size={15} color="var(--red)" />}
                    tooltip="Delete sequence"
                    onClick={() => handleDelete(seq.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Dna size={40} color="var(--text3)" />
            <div className={styles.emptyTitle}>No sequences found</div>
            <p className={styles.emptyDesc}>
              {searchQuery
                ? 'No plasmids match your search query. Try different terms.'
                : 'Your sequence library is empty. Import a GenBank file or create a new construct to get started.'}
            </p>
            <div className={styles.emptyActions}>
              <Button variant="primary" size="sm" onClick={handleCreateNew} leftIcon={<Plus size={14} />}>
                Create Blank Sequence
              </Button>
              <Button variant="secondary" size="sm" onClick={() => openImportDialog('upload')} leftIcon={<Upload size={14} />}>
                Import GenBank / FASTA
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* File Import Dialog */}
      <FileImportDialog
        open={isImportOpen}
        onClose={() => {
          setIsImportOpen(false);
          // Reload local library from localStorage
          const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (localData) {
            try {
              setSequences(JSON.parse(localData));
            } catch (e) {}
          }
        }}
        initialTab={importTab}
      />

      {/* Auth Modal */}
      <AuthModal
        open={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
}
