// app/components/spectra-ui/SButton.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface SButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const SButton = React.forwardRef<HTMLButtonElement, SButtonProps>(
  ({ children, variant = 'primary', size = 'md', loading = false, disabled, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        className="sp-button"
        data-variant={variant}
        data-size={size}
        disabled={disabled || loading}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        {...(props as any)}
      >
        {loading && (
          <svg
            className="anim-spin"
            style={{ width: '12px', height: '12px', marginRight: '6px' }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);

SButton.displayName = 'SButton';
