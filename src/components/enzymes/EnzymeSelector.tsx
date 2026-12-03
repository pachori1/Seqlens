import { useState, useMemo } from 'react';
import { Search, X, CheckSquare, Square, Check } from 'lucide-react';
import { useEnzymeStore } from '@/stores';
import { COMMON_ENZYMES, filterEnzymes, searchEnzymes } from '@/lib/enzymes';
import type { EnzymeFilterPreset } from '@/types/enzyme';
import { Modal, Button } from '@/components/common';
import styles from './EnzymeSelector.module.css';

interface EnzymeSelectorProps {
  open: boolean;
  onClose: () => void;
}

const SELECTOR_PRESETS: { id: EnzymeFilterPreset; label: string }[] = [
  { id: 'common', label: 'Common' },
  { id: 'six-cutters', label: '6-Cutters' },
  { id: 'four-cutters', label: '4-Cutters' },
  { id: 'blunt', label: 'Blunt' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'all', label: 'All' },
];

/**
 * Modal dialog for selecting which restriction enzymes to analyze.
 */
export function EnzymeSelector({ open, onClose }: EnzymeSelectorProps) {
  const allEnzymes = useEnzymeStore((state) => state.allEnzymes);
  const selectedEnzymeNames = useEnzymeStore((state) => state.selectedEnzymeNames);
  const toggleEnzyme = useEnzymeStore((state) => state.toggleEnzyme);
  const selectPresetEnzymes = useEnzymeStore((state) => state.selectPresetEnzymes);
  const clearSelectedEnzymes = useEnzymeStore((state) => state.clearSelectedEnzymes);

  const [activePreset, setActivePreset] = useState<EnzymeFilterPreset>('common');
  const [localSearch, setLocalSearch] = useState('');

  // Selected names set for fast lookup
  const selectedSet = useMemo(() => new Set(selectedEnzymeNames), [selectedEnzymeNames]);

  // Filtered enzyme list based on active preset and search
  const visibleEnzymes = useMemo(() => {
    let filtered = filterEnzymes(allEnzymes, activePreset);
    if (localSearch.trim()) {
      filtered = searchEnzymes(filtered, localSearch.trim());
    }
    return filtered;
  }, [allEnzymes, activePreset, localSearch]);

  const handleSelectAllCommon = () => {
    selectPresetEnzymes(COMMON_ENZYMES);
  };

  const handleSelectAllVisible = () => {
    const visibleNames = visibleEnzymes.map((e) => e.name);
    const newSelected = Array.from(new Set([...selectedEnzymeNames, ...visibleNames]));
    selectPresetEnzymes(newSelected);
  };

  const handleDeselectAllVisible = () => {
    const visibleNamesSet = new Set(visibleEnzymes.map((e) => e.name));
    const newSelected = selectedEnzymeNames.filter((name) => !visibleNamesSet.has(name));
    selectPresetEnzymes(newSelected);
  };

  const formatOverhang = (type: string) => {
    switch (type) {
      case '5prime':
        return <span className={`${styles.overhangBadge} ${styles.overhang5}`}>5'</span>;
      case '3prime':
        return <span className={`${styles.overhangBadge} ${styles.overhang3}`}>3'</span>;
      case 'blunt':
        return <span className={`${styles.overhangBadge} ${styles.overhangBlunt}`}>Blunt</span>;
      default:
        return <span className={styles.overhangBadge}>{type}</span>;
    }
  };

  const allVisibleSelected =
    visibleEnzymes.length > 0 &&
    visibleEnzymes.every((e) => selectedSet.has(e.name));

  const modalFooter = (
    <div className={styles.footer}>
      <div className={styles.footerCount}>
        <span className={styles.footerCountHighlight}>{selectedEnzymeNames.length}</span> of{' '}
        {allEnzymes.length} enzymes selected
      </div>
      <div className={styles.footerActions}>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={onClose}
          leftIcon={<Check size={14} />}
        >
          Apply ({selectedEnzymeNames.length})
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Restriction Enzymes"
      description="Choose which enzymes to analyze and display on sequence and maps."
      size="lg"
      footer={modalFooter}
    >
      <div className={styles.container}>
        {/* Top Controls: Search + Presets + Quick Actions */}
        <div className={styles.topControls}>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}>
              <Search size={14} />
            </span>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search enzymes by name or recognition sequence..."
              className={styles.searchInput}
            />
            {localSearch && (
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => setLocalSearch('')}
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className={styles.presetsAndActions}>
            <div className={styles.presetPills}>
              {SELECTOR_PRESETS.map((preset) => {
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

            <div className={styles.actionButtons}>
              <button
                type="button"
                className={styles.actionBtn}
                onClick={handleSelectAllCommon}
                title="Select all standard common cloning enzymes"
              >
                Select Common
              </button>

              <button
                type="button"
                className={styles.actionBtn}
                onClick={
                  allVisibleSelected
                    ? handleDeselectAllVisible
                    : handleSelectAllVisible
                }
              >
                {allVisibleSelected ? (
                  <>
                    <Square size={12} /> Deselect Filtered
                  </>
                ) : (
                  <>
                    <CheckSquare size={12} /> Select Filtered
                  </>
                )}
              </button>

              <button
                type="button"
                className={styles.actionBtn}
                onClick={clearSelectedEnzymes}
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable list of enzymes */}
        <div className={styles.listContainer}>
          <table className={styles.listTable}>
            <thead>
              <tr>
                <th className={`${styles.th} ${styles.thCheckbox}`}>
                  <input
                    type="checkbox"
                    className={styles.checkboxInput}
                    checked={allVisibleSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleSelectAllVisible();
                      } else {
                        handleDeselectAllVisible();
                      }
                    }}
                    aria-label="Select all visible enzymes"
                  />
                </th>
                <th className={styles.th}>Enzyme Name</th>
                <th className={styles.th}>Recognition Site</th>
                <th className={styles.th}>Overhang</th>
                <th className={styles.th}>Suppliers</th>
              </tr>
            </thead>
            <tbody>
              {visibleEnzymes.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.emptyState}>
                    No enzymes match the current filter or search.
                  </td>
                </tr>
              ) : (
                visibleEnzymes.map((enzyme) => {
                  const isSelected = selectedSet.has(enzyme.name);
                  return (
                    <tr
                      key={enzyme.name}
                      className={`${styles.tr} ${isSelected ? styles.trSelected : ''}`}
                      onClick={() => toggleEnzyme(enzyme.name)}
                    >
                      <td
                        className={`${styles.td} ${styles.tdCheckbox}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          className={styles.checkboxInput}
                          checked={isSelected}
                          onChange={() => toggleEnzyme(enzyme.name)}
                          aria-label={`Select ${enzyme.name}`}
                        />
                      </td>
                      <td className={styles.td}>
                        <span className={styles.enzymeName}>{enzyme.name}</span>
                        {enzyme.isCommon && (
                          <span className={styles.commonBadge}>Common</span>
                        )}
                      </td>
                      <td className={styles.td}>
                        <span className={styles.recSeq}>
                          {enzyme.recognitionSeq}
                        </span>
                      </td>
                      <td className={styles.td}>
                        {formatOverhang(enzyme.overhangType)}
                      </td>
                      <td className={styles.td}>
                        <div className={styles.suppliersList}>
                          {enzyme.suppliers && enzyme.suppliers.length > 0 ? (
                            enzyme.suppliers.map((supplier) => (
                              <span key={supplier} className={styles.supplierTag}>
                                {supplier}
                              </span>
                            ))
                          ) : (
                            <span className={styles.supplierTag}>Standard</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

export default EnzymeSelector;
