// app/components/spectra-ui/SPanel.tsx
import React from 'react';

interface SPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  bordered?: boolean;
  glow?: boolean;
}

export const SPanel = React.forwardRef<HTMLDivElement, SPanelProps>(
  ({ children, elevated = false, bordered = false, glow = false, className = '', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`sp-panel noise-overlay-container ${className}`}
        data-elevated={elevated ? 'true' : 'false'}
        data-bordered={bordered ? 'true' : 'false'}
        data-glow={glow ? 'true' : 'false'}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SPanel.displayName = 'SPanel';
