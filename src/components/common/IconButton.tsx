import React from 'react';
import styles from './IconButton.module.css';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  tooltip?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'active' | 'danger';
}

export default function IconButton({
  icon,
  tooltip,
  size = 'md',
  variant = 'default',
  className = '',
  ...props
}: IconButtonProps) {
  const btn = (
    <button
      className={`${styles.iconBtn} ${styles[size]} ${styles[variant]} ${className}`}
      title={tooltip}
      {...props}
    >
      {icon}
    </button>
  );

  return btn;
}
