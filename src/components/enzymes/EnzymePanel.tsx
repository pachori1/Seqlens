import { useState } from 'react';
import { Plus, Scissors, Loader2 } from 'lucide-react';
import { useRestrictionAnalysis } from '@/hooks/useRestrictionAnalysis';
import { Button } from '@/components/common';
import EnzymeSelector from './EnzymeSelector';
import EnzymeTable from './EnzymeTable';
import EnzymeFilter from './EnzymeFilter';
import styles from './EnzymePanel.module.css';

/**
 * EnzymePanel lives in the LeftPanel for Restriction Enzymes.
 * Displays enzyme summary stats, selection controls, search filter, and the results table.
 */
export function EnzymePanel({ compact = true }: { compact?: boolean }) {
  const [selectorOpen, setSelectorOpen] = useState(false);

  const {
    cutSitesByEnzyme,
    selectedEnzymes,
    isLoading,
    loadError,
    isAnalyzing,
    analysisError,
    totalCutCount,
    singleCutterNames,
    noCutterNames,
  } = useRestrictionAnalysis();

  return (
    <div className={styles.container}>
      {/* Top Action Bar */}
      <div className={styles.topBar}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>Enzymes</span>
          <span className={styles.countBadge}>{selectedEnzymes.length}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSelectorOpen(true)}
          leftIcon={<Plus size={12} />}
        >
          Select Enzymes
        </Button>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className={styles.loadingContainer}>
          <Loader2 size={20} className="animate-spin" />
          <span>Loading enzyme database...</span>
        </div>
      )}

      {/* Error state */}
      {loadError && (
        <div className={styles.emptyState}>
          <p className={styles.emptyStateText}>Error loading enzymes</p>
          <p className={styles.emptyStateSubtext}>{loadError}</p>
        </div>
      )}
      {isAnalyzing && <div className={styles.loadingContainer}><Loader2 size={16} className="animate-spin"/><span>Analyzing restriction sites…</span></div>}
      {analysisError && <div className={styles.emptyState}><p className={styles.emptyStateText}>Analysis failed</p><p className={styles.emptyStateSubtext}>{analysisError}</p></div>}

      {!isLoading && !loadError && (
        <>
          {/* Summary Stats Grid */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={`${styles.statNumber} ${styles.statNumberTotal}`}>
                {totalCutCount}
              </span>
              <span className={styles.statLabel}>Total Cuts</span>
            </div>

            <div className={styles.statCard}>
              <span className={`${styles.statNumber} ${styles.statNumberSingle}`}>
                {singleCutterNames.length}
              </span>
              <span className={styles.statLabel}>1-Cutters</span>
            </div>

            <div className={styles.statCard}>
              <span className={`${styles.statNumber} ${styles.statNumberZero}`}>
                {noCutterNames.length}
              </span>
              <span className={styles.statLabel}>0-Cutters</span>
            </div>
          </div>

          {/* Search / Filter Controls */}
          <div className={styles.filterSection}>
            <EnzymeFilter showPresets={false} />
          </div>

          {/* Enzyme Table or Empty State */}
          <div className={styles.tableSection}>
            {selectedEnzymes.length === 0 ? (
              <div className={styles.emptyState}>
                <Scissors size={24} className={styles.emptyStateIcon} />
                <p className={styles.emptyStateText}>No enzymes selected</p>
                <p className={styles.emptyStateSubtext}>
                  Click "Select Enzymes" above to choose enzymes to analyze.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setSelectorOpen(true)}
                  leftIcon={<Plus size={12} />}
                >
                  Select Enzymes
                </Button>
              </div>
            ) : (
              <EnzymeTable
                analyzedEnzymes={selectedEnzymes}
                cutSitesMap={cutSitesByEnzyme}
                compact={compact}
              />
            )}
          </div>
        </>
      )}

      {/* Enzyme Selection Modal Dialog */}
      <EnzymeSelector
        open={selectorOpen}
        onClose={() => setSelectorOpen(false)}
      />
    </div>
  );
}

export default EnzymePanel;
