import { useRef } from 'react';
import styles from './ColorPicker.module.css';
import Button from './Button';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
}

const PRESET_COLORS = [
  '#39D353', '#58A6FF', '#BC8CFF', '#FFA657', 
  '#FF7B72', '#E3B341', '#4ECDC4', '#96CEB4', 
  '#FF6B6B', '#45B7D1', '#8B949E', '#FFFFFF'
];

export default function ColorPicker({ value, onChange, label }: ColorPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.container}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.swatchGrid}>
        {PRESET_COLORS.map(color => (
          <div
            key={color}
            className={`${styles.swatch} ${value === color ? styles.selected : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => onChange(color)}
            title={color}
          />
        ))}
      </div>
      <div className={styles.customContainer}>
        <Button size="sm" variant="ghost" onClick={() => inputRef.current?.click()}>
          Custom
        </Button>
        <input
          type="color"
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={styles.customInput}
        />
        <div 
          className={styles.swatch} 
          style={{ backgroundColor: value, marginLeft: 'auto' }} 
        />
      </div>
    </div>
  );
}
