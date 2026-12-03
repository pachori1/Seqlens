import React from 'react';
import styles from './SequenceLine.module.css';

interface BaseCharProps {
  base: string;
  position: number;
  isSelected: boolean;
  isHighlighted: boolean;
  isCursor: boolean;
  onClick: (position: number) => void;
  onMouseEnter: (position: number) => void;
}

const BaseChar = React.memo(function BaseChar({
  base, position, isSelected, isHighlighted, isCursor, onClick, onMouseEnter
}: BaseCharProps) {
  const getBaseClass = (b: string) => {
    switch (b.toUpperCase()) {
      case 'A': return styles.baseA;
      case 'T': return styles.baseT;
      case 'G': return styles.baseG;
      case 'C': return styles.baseC;
      case 'U': return styles.baseU;
      default: return styles.baseN;
    }
  };

  return (
    <span
      className={[
        styles.base,
        getBaseClass(base),
        isSelected ? styles.selected : '',
        isHighlighted ? styles.highlighted : '',
        isCursor ? styles.cursor : '',
      ].join(' ')}
      onClick={() => onClick(position)}
      onMouseEnter={() => onMouseEnter(position)}
      data-pos={position}
    >
      {base.toUpperCase()}
    </span>
  );
});

export default BaseChar;
