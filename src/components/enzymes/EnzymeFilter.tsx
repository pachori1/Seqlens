import { Search, X } from 'lucide-react';
import { useEnzymeStore } from '@/stores';
import type { EnzymeFilterPreset } from '@/types/enzyme';
import styles from './EnzymeFilter.module.css';

interface PresetOption {
  id: EnzymeFilterPreset;
  label: string;
}

const PRESETS: PresetOption[] = [
  { id: 'all', label: 'All' },
  { id: 'common', label: 'Common' },
  { id: 'six-cutters', label: '6-Cutters' },
  { id: 'four-cutters', label: '4-Cutters' },
  { id: 'single-cutters', label: 'Single Cutters' },
  { id: 'blunt', label: 'Blunt' },
  { id: 'commercial', label: 'Commercial' },
];

interface EnzymeFilterProps {
  showPresets?: boolean;
  className?: string;
}

/**
 * Filter controls for enzyme presets and search.
 */
export function EnzymeFilter({ showPresets = true, className = '' }: EnzymeFilterProps) {
  const { activePreset, setActivePreset, searchQuery, setSearchQuery } = useEnzymeStore();

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <div className={`${styles.container} ${className}`}>
      <div className={styles.searchWrapper}>
        <span className={styles.searchIcon}>
          <Search size={13} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search enzyme or site..."
          className={styles.searchInput}
          aria-label="Search restriction enzymes"
        />
        {searchQuery && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={handleClearSearch}
            title="Clear search"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {showPresets && (
        <div className={styles.presetList}>
          {PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                className={`${styles.pill} ${isActive ? styles.pillActive : ''}`}
                onClick={() => setActivePreset(preset.id)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default EnzymeFilter;
