import React, { useEffect, useRef, useState } from 'react';
import styles from './Dropdown.module.css';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
}
export interface DropdownSeparator { type: 'separator' }
export interface DropdownLabel { type: 'label'; label: string }
export type DropdownEntry = DropdownItem | DropdownSeparator | DropdownLabel;

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownEntry[];
  align?: 'start' | 'end' | 'center';
}

export default function Dropdown({ trigger, items, align = 'start' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const closeEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => { document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', closeEscape); };
  }, [open]);

  const triggerElement = React.isValidElement<{ onClick?: (event: React.MouseEvent) => void; 'aria-expanded'?: boolean; 'aria-haspopup'?: 'menu' }>(trigger)
    ? React.cloneElement(trigger, {
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        onClick: (event) => { trigger.props.onClick?.(event); setOpen((value) => !value); },
      })
    : <button type="button" onClick={() => setOpen((value) => !value)} aria-haspopup="menu" aria-expanded={open}>{trigger}</button>;

  return <div className={styles.root} ref={root}>
    {triggerElement}
    {open && <div className={`${styles.content} ${styles[align]}`} role="menu">
      {items.map((item, index) => {
        if ('type' in item) return item.type === 'separator'
          ? <div key={`sep-${index}`} className={styles.separator} role="separator" />
          : <div key={`label-${index}`} className={styles.label}>{item.label}</div>;
        return <button key={item.id} type="button" role="menuitem" className={`${styles.item} ${item.danger ? styles.danger : ''}`} disabled={item.disabled} onClick={() => { setOpen(false); item.onClick?.(); }}>
          <span className={styles.itemLabel}>{item.icon}{item.label}</span>
          {item.shortcut && <span className={styles.shortcut}>{item.shortcut}</span>}
        </button>;
      })}
    </div>}
  </div>;
}
