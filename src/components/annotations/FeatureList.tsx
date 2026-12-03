import { useState, useMemo } from 'react';
import { Search, X, Pencil, Trash2, BookmarkCheck, Plus } from 'lucide-react';
import { useSequenceStore, useSelectionStore } from '@/stores';
import type { Feature } from '@/types/sequence';
import { formatBP, formatRange } from '@/lib/utils';
import { Button } from '@/components/common';
import FeatureTypeIcon from './FeatureTypeIcon';
import styles from './FeatureList.module.css';

export interface FeatureListProps {
  onEditFeature: (feature: Feature) => void;
  onAddAnnotation?: () => void;
  searchQuery?: string;
  typeFilter?: string;
  onSearchChange?: (query: string) => void;
  onTypeFilterChange?: (filter: string) => void;
  showControls?: boolean;
}

type FilterCategory = 'all' | 'CDS' | 'promoter' | 'rep_origin' | 'resistance' | 'other';

const FILTER_OPTIONS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'CDS', label: 'CDS' },
  { id: 'promoter', label: 'Promoters' },
  { id: 'rep_origin', label: 'Origins' },
  { id: 'resistance', label: 'Resistance' },
  { id: 'other', label: 'Other' },
];

export function FeatureList({
  onEditFeature,
  onAddAnnotation,
  searchQuery: externalSearch,
  typeFilter: externalFilter,
  onSearchChange,
  onTypeFilterChange,
  showControls = true,
}: FeatureListProps) {
  const { sequence, removeFeature } = useSequenceStore();
  const {
    selectedFeatureId,
    hoveredFeatureId,
    setSelectedFeature,
    setHoveredFeature,
    revealRange,
  } = useSelectionStore();

  const [internalSearch, setInternalSearch] = useState('');
  const [internalFilter, setInternalFilter] = useState<FilterCategory>('all');

  const search = externalSearch !== undefined ? externalSearch : internalSearch;
  const filter = (externalFilter !== undefined ? externalFilter : internalFilter) as FilterCategory;

  const handleSearchChange = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    else setInternalSearch(val);
  };

  const handleFilterChange = (cat: FilterCategory) => {
    if (onTypeFilterChange) onTypeFilterChange(cat);
    else setInternalFilter(cat);
  };

  const features = sequence?.features || [];

  const filteredFeatures = useMemo(() => {
    return features.filter((feature) => {
      // 1. Type Filter
      if (filter === 'CDS' && feature.type !== 'CDS') return false;
      if (filter === 'promoter' && feature.type !== 'promoter') return false;
      if (filter === 'rep_origin' && feature.type !== 'rep_origin') return false;
      if (filter === 'resistance' && feature.type !== 'resistance') return false;
      if (
        filter === 'other' &&
        ['CDS', 'promoter', 'rep_origin', 'resistance'].includes(feature.type)
      ) {
        return false;
      }

      // 2. Search Query Filter
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName = feature.name.toLowerCase().includes(query);
        const matchesType = feature.type.toLowerCase().includes(query);
        const matchesNotes = feature.notes?.toLowerCase().includes(query);
        if (!matchesName && !matchesType && !matchesNotes) return false;
      }

      return true;
    });
  }, [features, filter, search]);

  const handleFeatureClick = (feature: Feature) => {
    revealRange(feature.start, feature.end, feature.id);
  };

  const handleDelete = (e: React.MouseEvent, featureId: string) => {
    e.stopPropagation();
    removeFeature(featureId);
    if (selectedFeatureId === featureId) {
      setSelectedFeature(null);
    }
  };

  const handleEdit = (e: React.MouseEvent, feature: Feature) => {
    e.stopPropagation();
    onEditFeature(feature);
  };

  const calculateLength = (feature: Feature) => {
    if (feature.start <= feature.end) {
      return feature.end - feature.start + 1;
    }
    if (sequence) {
      return sequence.sequence.length - feature.start + feature.end + 1;
    }
    return 0;
  };

  return (
    <div className={styles.container}>
      {showControls && (
        <div className={styles.controls}>
          {/* Search Bar */}
          <div className={styles.searchContainer}>
            <Search className={styles.searchIcon} size={13} />
            <input
              type="text"
              placeholder="Search features..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className={styles.searchInput}
            />
            {search && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => handleSearchChange('')}
                title="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Type Filter Pills */}
          <div className={styles.filterTabs}>
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`${styles.filterTab} ${filter === opt.id ? styles.filterTabActive : ''}`}
                onClick={() => handleFilterChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Feature List */}
      {features.length === 0 ? (
        <div className={styles.emptyState}>
          <BookmarkCheck className={styles.emptyIcon} size={32} />
          <div className={styles.emptyText}>
            No annotations yet. Select a region in the sequence or click + Add Annotation.
          </div>
          {onAddAnnotation && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={onAddAnnotation}
            >
              Add Annotation
            </Button>
          )}
        </div>
      ) : filteredFeatures.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyText}>No matching annotations found.</div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              handleSearchChange('');
              handleFilterChange('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className={styles.list}>
          {filteredFeatures.map((feature) => {
            const isSelected = selectedFeatureId === feature.id;
            const isHovered = hoveredFeatureId === feature.id;
            const length = calculateLength(feature);

            return (
              <div
                key={feature.id}
                className={`${styles.item} ${isSelected ? styles.selectedItem : ''} ${
                  isHovered && !isSelected ? styles.hoveredItem : ''
                }`}
                onClick={() => handleFeatureClick(feature)}
                onMouseEnter={() => setHoveredFeature(feature.id)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div className={styles.itemMain}>
                  <div className={styles.itemHeaderLeft}>
                    <FeatureTypeIcon type={feature.type} color={feature.color} badge size={13} />
                    <span className={styles.itemName} title={feature.name}>
                      {feature.name}
                    </span>
                    <span className={styles.typeBadge}>{feature.type}</span>
                    <span
                      className={styles.strandBadge}
                      title={feature.strand === '+' ? "Forward strand (5'→3')" : "Reverse strand (3'→5')"}
                    >
                      {feature.strand === '+' ? '→' : '←'}
                    </span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={(e) => handleEdit(e, feature)}
                      title="Edit annotation"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.actionButton} ${styles.actionDelete}`}
                      onClick={(e) => handleDelete(e, feature.id)}
                      title="Delete annotation"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className={styles.itemMeta}>
                  <span className={styles.rangeText}>
                    {formatRange(feature.start + 1, feature.end + 1)}
                  </span>
                  <span className={styles.lengthText}>{formatBP(length)}</span>
                </div>

                {feature.notes && (
                  <div className={styles.notesSnippet} title={feature.notes}>
                    {feature.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FeatureList;
