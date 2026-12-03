import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useEnzymeStore, useSelectionStore } from '@/stores';
import type { RestrictionEnzyme, CutSite } from '@/types/enzyme';
import styles from './EnzymeTable.module.css';

type QuickFilterType = 'all' | 'single' | 'multi' | 'none';
type SortColumn = 'name' | 'seq' | 'cuts' | 'position' | 'overhang';
type SortDirection = 'asc' | 'desc';

interface TableRowData {
  enzyme: RestrictionEnzyme;
  sites: CutSite[];
  cutCount: number;
  firstPos: number;
}

interface EnzymeTableProps {
  analyzedEnzymes?: RestrictionEnzyme[];
  cutSitesMap?: Map<string, CutSite[]>;
  compact?: boolean;
}

/**
 * Sortable table of restriction enzyme cut results.
 */
export function EnzymeTable({
  analyzedEnzymes,
  cutSitesMap,
  compact = false,
}: EnzymeTableProps) {
  const storeSelectedEnzymes = useEnzymeStore((state) => state.getSelectedEnzymes());
  const storeCutSites = useEnzymeStore((state) => state.cutSitesByEnzyme);
  const highlightedEnzymeName = useEnzymeStore((state) => state.highlightedEnzymeName);
  const setHighlightedEnzyme = useEnzymeStore((state) => state.setHighlightedEnzyme);
  const searchQuery = useEnzymeStore((state) => state.searchQuery);

  const { revealRange } = useSelectionStore();

  const [quickFilter, setQuickFilter] = useState<QuickFilterType>('all');
  const [sortColumn, setSortColumn] = useState<SortColumn>('cuts');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [detailName, setDetailName] = useState<string | null>(null);
  const [sitePage, setSitePage] = useState(0);

  const enzymes = analyzedEnzymes || storeSelectedEnzymes;
  const cutSites = cutSitesMap || storeCutSites;

  // Build row data for each enzyme
  const rowData: TableRowData[] = useMemo(() => {
    return enzymes.map((enzyme) => {
      const sites = cutSites.get(enzyme.name) || [];
      const firstPos = sites.length > 0 ? sites[0].position : -1;
      return {
        enzyme,
        sites,
        cutCount: sites.length,
        firstPos,
      };
    });
  }, [enzymes, cutSites]);

  // Counts for quick filters
  const counts = useMemo(() => {
    let single = 0;
    let multi = 0;
    let none = 0;
    rowData.forEach((row) => {
      if (row.cutCount === 1) single++;
      else if (row.cutCount > 1) multi++;
      else none++;
    });
    return {
      all: rowData.length,
      single,
      multi,
      none,
    };
  }, [rowData]);

  // Filter rows by quick filter & search query
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rowData.filter((row) => {
      // 1. Quick filter
      if (quickFilter === 'single' && row.cutCount !== 1) return false;
      if (quickFilter === 'multi' && row.cutCount <= 1) return false;
      if (quickFilter === 'none' && row.cutCount !== 0) return false;

      // 2. Search query
      if (q) {
        const nameMatch = row.enzyme.name.toLowerCase().includes(q);
        const seqMatch = row.enzyme.recognitionSeq.toLowerCase().includes(q);
        const overhangMatch = row.enzyme.overhangType.toLowerCase().includes(q);
        if (!nameMatch && !seqMatch && !overMatch(row.enzyme, q) && !overhangMatch) {
          return false;
        }
      }
      return true;
    });
  }, [rowData, quickFilter, searchQuery]);

  function overMatch(enzyme: RestrictionEnzyme, q: string): boolean {
    return enzyme.suppliers.some((s) => s.toLowerCase().includes(q));
  }

  // Sort rows
  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'name':
          cmp = a.enzyme.name.localeCompare(b.enzyme.name);
          break;
        case 'seq':
          cmp = a.enzyme.recognitionSeq.localeCompare(b.enzyme.recognitionSeq);
          break;
        case 'cuts':
          cmp = a.cutCount - b.cutCount;
          if (cmp === 0) {
            cmp = a.enzyme.name.localeCompare(b.enzyme.name);
          }
          break;
        case 'position':
          cmp = a.firstPos - b.firstPos;
          break;
        case 'overhang':
          cmp = a.enzyme.overhangType.localeCompare(b.enzyme.overhangType);
          break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [filteredRows, sortColumn, sortDirection]);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      setSortDirection(col === 'cuts' ? 'desc' : 'asc');
    }
  };

  const handleRowClick = (row: TableRowData) => {
    setDetailName(row.enzyme.name);
    setSitePage(0);
    if (row.sites.length > 0) {
      const firstSite = row.sites[0];
      const start = firstSite.position;
      const end = start + row.enzyme.recognitionLength - 1;
      revealRange(start, end);
    }
  };

  const handlePositionClick = (
    e: React.MouseEvent,
    row: TableRowData,
    site: CutSite
  ) => {
    e.stopPropagation();
    const start = site.position;
    const end = start + row.enzyme.recognitionLength - 1;
    setDetailName(row.enzyme.name);
    revealRange(start, end);
  };

  const renderSortIcon = (col: SortColumn) => {
    if (sortColumn !== col) return null;
    return (
      <span className={styles.sortIcon}>
        {sortDirection === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </span>
    );
  };

  const formatOverhang = (type: string) => {
    switch (type) {
      case '5prime':
        return <span className={`${styles.overhangBadge} ${styles.overhang5}`}>5' ovh</span>;
      case '3prime':
        return <span className={`${styles.overhangBadge} ${styles.overhang3}`}>3' ovh</span>;
      case 'blunt':
        return <span className={`${styles.overhangBadge} ${styles.overhangBlunt}`}>Blunt</span>;
      default:
        return <span className={styles.overhangBadge}>{type}</span>;
    }
  };

  const detail = detailName ? rowData.find((row) => row.enzyme.name === detailName) : null;

  return (
    <div className={styles.container}>
      {/* Quick filter tabs */}
      <div className={styles.quickFilters}>
        <button
          type="button"
          className={`${styles.filterTab} ${quickFilter === 'all' ? styles.filterTabActive : ''}`}
          onClick={() => setQuickFilter('all')}
        >
          <span>All</span>
          <span className={styles.filterTabCount}>{counts.all}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterTab} ${quickFilter === 'single' ? styles.filterTabActive : ''}`}
          onClick={() => setQuickFilter('single')}
        >
          <span>Single (1)</span>
          <span className={styles.filterTabCount}>{counts.single}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterTab} ${quickFilter === 'multi' ? styles.filterTabActive : ''}`}
          onClick={() => setQuickFilter('multi')}
        >
          <span>Multi (&gt;1)</span>
          <span className={styles.filterTabCount}>{counts.multi}</span>
        </button>

        <button
          type="button"
          className={`${styles.filterTab} ${quickFilter === 'none' ? styles.filterTabActive : ''}`}
          onClick={() => setQuickFilter('none')}
        >
          <span>Non-cutters (0)</span>
          <span className={styles.filterTabCount}>{counts.none}</span>
        </button>
      </div>

      {/* Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th} onClick={() => handleSort('name')}>
                <div className={styles.thContent}>
                  <span>Enzyme</span>
                  {renderSortIcon('name')}
                </div>
              </th>
              <th className={styles.th} onClick={() => handleSort('seq')}>
                <div className={styles.thContent}>
                  <span>Site</span>
                  {renderSortIcon('seq')}
                </div>
              </th>
              <th className={styles.th} onClick={() => handleSort('cuts')}>
                <div className={styles.thContent}>
                  <span>Cuts</span>
                  {renderSortIcon('cuts')}
                </div>
              </th>
              {!compact && (
                <th className={styles.th} onClick={() => handleSort('overhang')}>
                  <div className={styles.thContent}>
                    <span>Type</span>
                    {renderSortIcon('overhang')}
                  </div>
                </th>
              )}
              <th className={styles.th} onClick={() => handleSort('position')}>
                <div className={styles.thContent}>
                  <span>Recognition sites (1-based)</span>
                  {renderSortIcon('position')}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRows.length === 0 ? (
              <tr>
                <td colSpan={compact ? 4 : 5} className={styles.emptyState}>
                  No restriction enzymes match criteria.
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => {
                const isHighlighted = highlightedEnzymeName === row.enzyme.name;
                return (
                  <tr
                    key={row.enzyme.name}
                    className={`${styles.tr} ${isHighlighted ? styles.trHighlighted : ''}`}
                    onClick={() => handleRowClick(row)}
                    onMouseEnter={() => setHighlightedEnzyme(row.enzyme.name)}
                    onMouseLeave={() => setHighlightedEnzyme(null)}
                  >
                    <td className={styles.td}>
                      <span className={styles.enzymeName}>{row.enzyme.name}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.recSeq}>{row.enzyme.recognitionSeq}</span>
                    </td>
                    <td className={styles.td}>
                      {row.cutCount === 1 ? (
                        <span className={`${styles.badgeCut} ${styles.badgeCutSingle}`}>
                          1 cut
                        </span>
                      ) : row.cutCount > 1 ? (
                        <span className={`${styles.badgeCut} ${styles.badgeCutMulti}`}>
                          {row.cutCount} cuts
                        </span>
                      ) : (
                        <span className={`${styles.badgeCut} ${styles.badgeCutZero}`}>
                          0 cuts
                        </span>
                      )}
                    </td>
                    {!compact && (
                      <td className={styles.td}>
                        {formatOverhang(row.enzyme.overhangType)}
                      </td>
                    )}
                    <td className={styles.td}>
                      {row.sites.length === 0 ? (
                        <span className={styles.noCutText}>None</span>
                      ) : (
                        <div className={styles.posList}>
                          {row.sites.slice(0, 6).map((site, idx) => (
                            <button
                              key={`${row.enzyme.name}-${site.position}-${idx}`}
                              type="button"
                              className={styles.posChip}
                              title={`Jump to ${site.position + 1}`}
                              onClick={(e) => handlePositionClick(e, row, site)}
                            >
                              {site.position + 1}
                            </button>
                          ))}
                          {row.sites.length > 6 && (
                            <span className={styles.noCutText}>
                              +{row.sites.length - 6} more
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {!compact && detail && <section className={styles.detail} aria-label={`${detail.enzyme.name} details`}>
        <div className={styles.detailTitle}><strong>{detail.enzyme.name}</strong><span>{detail.cutCount.toLocaleString()} site{detail.cutCount === 1 ? '' : 's'}</span><button onClick={() => setDetailName(null)} aria-label="Close enzyme details">×</button></div>
        <div className={styles.detailGrid}><div><small>Recognition</small><code>{detail.enzyme.recognitionSeq}</code></div><div><small>Top strand cut</small><strong>{detail.enzyme.cutTop} bases from motif start</strong></div><div><small>Bottom strand cut</small><strong>{detail.enzyme.cutBottom} bases from motif start</strong></div><div><small>Ends</small><strong>{detail.enzyme.overhangType === 'blunt' ? 'Blunt' : `${detail.enzyme.overhangType === '5prime' ? '5′' : '3′'} overhang · ${detail.enzyme.overhangLength} bases`}</strong></div><div><small>Suppliers in dataset</small><strong>{detail.enzyme.suppliers.join(', ') || 'Unknown'}</strong></div></div>
        <div className={styles.cutDiagram}><code>5′ {detail.enzyme.recognitionSeq.slice(0, detail.enzyme.cutTop)}│{detail.enzyme.recognitionSeq.slice(detail.enzyme.cutTop)} 3′</code><code>3′ {detail.enzyme.recognitionSeq.slice(0, detail.enzyme.cutBottom)}│{detail.enzyme.recognitionSeq.slice(detail.enzyme.cutBottom)} 5′</code></div>
        <div className={styles.detailPositions}><strong>Recognition sites</strong>{detail.sites.slice(sitePage * 40, sitePage * 40 + 40).map((site, index) => <button key={`${site.position}-${index}`} onClick={() => revealRange(site.position, site.position + detail.enzyme.recognitionLength - 1)}>{(site.position + 1).toLocaleString()}</button>)}{detail.sites.length === 0 && <span>No sites in this sequence</span>}</div>
        {detail.sites.length > 40 && <div className={styles.detailPaging}><button disabled={sitePage === 0} onClick={() => setSitePage(sitePage - 1)}>Previous</button><span>Page {sitePage + 1} of {Math.ceil(detail.sites.length / 40)}</span><button disabled={(sitePage + 1) * 40 >= detail.sites.length} onClick={() => setSitePage(sitePage + 1)}>Next</button></div>}
      </section>}
    </div>
  );
}

export default EnzymeTable;
