import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useViewStore, useAuthStore, useSequenceStore, useSelectionStore } from '@/stores';
import { Dropdown, Button } from '@/components/common';
import { FileImportDialog, ImportTabId } from '@/components/import';
import { ExportDialog } from '@/components/export';
import { AuthModal } from '@/components/auth';
import { useFirebaseAuth } from '@/hooks/useFirebaseAuth';
import { Share2, ChevronDown, Dna, LogOut, User as UserIcon, BookOpen, Layers } from 'lucide-react';
import styles from './Navbar.module.css';
import { DropdownEntry } from '@/components/common/Dropdown';

export default function Navbar() {
  const { user } = useAuthStore();
  const { signOutUser } = useFirebaseAuth();
  const { toggleLeftPanel, toggleBottomPanel, setActiveView } = useViewStore();
  const { sequence, undo, redo, canUndo, canRedo } = useSequenceStore();
  const { setSelection, selectionStart, selectionEnd } = useSelectionStore();
  const location = useLocation();

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importTab, setImportTab] = useState<ImportTabId>('upload');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const openImport = (tab: ImportTabId) => {
    setImportTab(tab);
    setIsImportOpen(true);
  };

  const handleCopySelection = () => {
    if (!sequence) return;
    if (selectionStart !== null && selectionEnd !== null) {
      const selectedBases = sequence.sequence.slice(selectionStart, selectionEnd + 1);
      navigator.clipboard.writeText(selectedBases);
    } else {
      navigator.clipboard.writeText(sequence.sequence);
    }
  };

  const handleSelectAll = () => {
    if (!sequence || !sequence.sequence) return;
    setSelection(0, sequence.sequence.length - 1);
  };

  const fileMenu: DropdownEntry[] = [
    { id: 'new', label: 'New Sequence', onClick: () => openImport('paste') },
    { id: 'open', label: 'Open File (.gb/.fasta)', onClick: () => openImport('upload') },
    { id: 'import-ncbi', label: 'Import from NCBI', onClick: () => openImport('ncbi') },
    { type: 'separator' },
    { id: 'export', label: 'Export…', onClick: () => setIsExportOpen(true) },
  ];

  const editMenu: DropdownEntry[] = [
    {
      id: 'undo',
      label: 'Undo',
      shortcut: 'Ctrl+Z',
      disabled: !canUndo(),
      onClick: undo
    },
    {
      id: 'redo',
      label: 'Redo',
      shortcut: 'Ctrl+Y',
      disabled: !canRedo(),
      onClick: redo
    },
    { type: 'separator' },
    { id: 'copy', label: 'Copy Sequence', onClick: handleCopySelection },
    { id: 'select-all', label: 'Select All', onClick: handleSelectAll },
  ];

  const toolsMenu: DropdownEntry[] = [
    { id: 'restriction', label: 'Restriction Analysis', onClick: () => setActiveView('enzymes') },
    { id: 'orf', label: 'ORF Finder', onClick: () => setActiveView('analysis') },
    { id: 'gc', label: 'GC Content', onClick: () => setActiveView('analysis') },
  ];

  const viewMenu: DropdownEntry[] = [
    { id: 'circular', label: 'Circular Map', onClick: () => setActiveView('circular') },
    { id: 'linear', label: 'Linear View', onClick: () => setActiveView('linear') },
    { id: 'sequence', label: 'Sequence', onClick: () => setActiveView('sequence') },
    { id: 'features', label: 'Features', onClick: () => setActiveView('features') },
    { id: 'enzymes', label: 'Enzymes', onClick: () => setActiveView('enzymes') },
    { type: 'separator' },
    { id: 'toggle-left', label: 'Toggle Left Panel', onClick: toggleLeftPanel },
    { id: 'toggle-bottom', label: 'Toggle Bottom Panel', onClick: toggleBottomPanel },
  ];

  const userMenu: DropdownEntry[] = [
    { id: 'profile', label: user?.displayName || user?.email || 'User Account', disabled: true, icon: <UserIcon size={14} /> },
    { type: 'separator' },
    { id: 'signout', label: 'Sign Out', icon: <LogOut size={14} />, onClick: () => signOutUser() }
  ];

  return (
    <>
      <div className={styles.navbar}>
        <Link to="/" className={styles.logo}>
          <Dna size={20} color="var(--blue)" />
          <span className={styles.logoText}>SeqLens</span>
        </Link>

        {location.pathname === '/app' && (
          <>
            <Dropdown 
              trigger={<Button variant="ghost" size="sm" rightIcon={<ChevronDown size={14}/>}>File</Button>}
              items={fileMenu} 
            />
            <Dropdown 
              trigger={<Button variant="ghost" size="sm" rightIcon={<ChevronDown size={14}/>}>Edit</Button>}
              items={editMenu} 
            />
            <Dropdown 
              trigger={<Button variant="ghost" size="sm" rightIcon={<ChevronDown size={14}/>}>Tools</Button>}
              items={toolsMenu} 
            />
            <Dropdown 
              trigger={<Button variant="ghost" size="sm" rightIcon={<ChevronDown size={14}/>}>View</Button>}
              items={viewMenu} 
            />
          </>
        )}

        <div className={styles.navLinks}>
          <Link
            to="/app"
            className={`${styles.navLink} ${location.pathname === '/app' ? styles.navLinkActive : ''}`}
          >
            Workspace
          </Link>
          <Link
            to="/templates"
            className={`${styles.navLink} ${location.pathname === '/templates' ? styles.navLinkActive : ''}`}
          >
            <BookOpen size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            Templates
          </Link>
          <Link
            to="/library"
            className={`${styles.navLink} ${location.pathname === '/library' ? styles.navLinkActive : ''}`}
          >
            <Layers size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            Library
          </Link>
        </div>

        <div className={styles.rightSection}>
          {location.pathname === '/app' && (
            <>
              <Button variant="secondary" size="sm" leftIcon={<Share2 size={14} />} onClick={() => setIsExportOpen(true)}>Export</Button>
            </>
          )}
          {user ? (
            <Dropdown
              trigger={
                <div className={styles.avatar} title={user.displayName || user.email || 'User'}>
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              }
              items={userMenu}
            />
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setIsAuthOpen(true)}>
              Sign In
            </Button>
          )}
        </div>
      </div>

      {/* Import Dialog */}
      <FileImportDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        initialTab={importTab}
      />

      {/* Export Dialog */}
      <ExportDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      {/* Auth Modal */}
      <AuthModal
        open={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </>
  );
}
