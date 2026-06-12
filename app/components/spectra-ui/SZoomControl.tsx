// app/components/spectra-ui/SZoomControl.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SZoomControlProps {
  zoom: number;
  onChange: (zoom: number) => void;
}

export const SZoomControl: React.FC<SZoomControlProps> = ({ zoom, onChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(inputValue);
    if (!isNaN(val)) {
      // Clamp between 0.1 and 4.0
      const clamped = Math.max(0.1, Math.min(4.0, val / 100));
      onChange(clamped);
    }
    setIsEditing(false);
  };

  return (
    <div className="sp-zoom-control">
      <input
        type="range"
        min="0.1"
        max="4.0"
        step="0.05"
        value={zoom}
        onChange={handleSliderChange}
        className="sp-zoom-slider"
      />
      
      {isEditing ? (
        <form onSubmit={handleTextSubmit} style={{ display: 'inline' }}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => setIsEditing(false)}
            autoFocus
            style={{
              width: '40px',
              background: 'var(--void-000)',
              border: '1px solid var(--border-active)',
              borderRadius: '3px',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              textAlign: 'center',
              outline: 'none'
            }}
          />
        </form>
      ) : (
        <motion.span
          className="sp-zoom-badge"
          onClick={() => {
            setInputValue(String(Math.round(zoom * 100)));
            setIsEditing(true);
          }}
          whileHover={{ scale: 1.05 }}
        >
          {Math.round(zoom * 100)}%
        </motion.span>
      )}

      <button
        className="sp-button"
        data-variant="ghost"
        data-size="sm"
        style={{
          fontSize: '9px',
          height: '18px',
          padding: '2px 6px',
          marginLeft: 'var(--space-1)',
          borderRadius: '4px'
        }}
        onClick={() => onChange(1.0)}
      >
        Fit
      </button>
    </div>
  );
};
