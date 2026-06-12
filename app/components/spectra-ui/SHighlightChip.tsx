// app/components/spectra-ui/SHighlightChip.tsx
import React from 'react';
import { motion } from 'framer-motion';

export type HighlightCategory = 'KEY FACT' | 'VISUAL ASSET' | 'REFERENCE' | 'QUOTE';

interface SHighlightChipProps {
  category: HighlightCategory;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

export const SHighlightChip: React.FC<SHighlightChipProps> = ({
  category,
  children,
  style
}) => {
  return (
    <motion.div
      className="sp-highlight-chip"
      data-category={category}
      initial={{ scale: 0, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 600, damping: 22 }}
      style={style}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor:
            category === 'KEY FACT'
              ? 'var(--spectra-secondary)'
              : category === 'VISUAL ASSET'
              ? 'var(--spectra-gold)'
              : category === 'REFERENCE'
              ? 'var(--spectra-primary)'
              : 'var(--spectra-tertiary)',
          display: 'inline-block'
        }}
      />
      <span>{category}</span>
      {children && <span style={{ color: 'var(--text-secondary)', marginLeft: 'var(--space-2)' }}>{children}</span>}
    </motion.div>
  );
};
