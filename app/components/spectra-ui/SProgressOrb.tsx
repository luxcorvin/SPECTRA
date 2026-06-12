// app/components/spectra-ui/SProgressOrb.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface SProgressOrbProps {
  status?: 'idle' | 'planning' | 'executing' | 'collecting' | 'synthesizing' | 'rendering' | 'done' | 'error';
  progress?: number; // 0 to 1, used in rendering status
  onClick?: () => void;
}

export const SProgressOrb: React.FC<SProgressOrbProps> = ({
  status = 'idle',
  progress = 0,
  onClick
}) => {
  // Map agent statuses to orb visual statuses
  const getOrbStatus = () => {
    if (status === 'collecting') return 'executing';
    if (status === 'error') return 'idle';
    return status;
  };

  const orbStatus = getOrbStatus();

  return (
    <div
      className="sp-progress-orb-wrapper"
      data-status={orbStatus}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Layer 1: Glowing Orb Center */}
      <div className="sp-progress-orb" />

      {/* Layer 2: Animated SVG Orbital Rings */}
      <svg className="sp-progress-orb-svg" viewBox="0 0 140 140">
        {/* Outer Ring */}
        <motion.circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke={
            orbStatus === 'executing'
              ? 'var(--spectra-secondary)'
              : orbStatus === 'planning'
              ? 'var(--spectra-primary)'
              : orbStatus === 'rendering'
              ? 'var(--spectra-gold)'
              : orbStatus === 'done'
              ? 'var(--spectra-green)'
              : 'rgba(123, 108, 246, 0.2)'
          }
          strokeWidth="1.5"
          strokeDasharray="10 40 50 20"
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: orbStatus === 'executing' ? 3 : orbStatus === 'planning' ? 6 : 12,
            ease: 'linear'
          }}
        />

        {/* Inner Ring */}
        <motion.circle
          cx="70"
          cy="70"
          r="48"
          fill="none"
          stroke={
            orbStatus === 'executing'
              ? 'rgba(0, 212, 255, 0.4)'
              : orbStatus === 'synthesizing'
              ? 'var(--spectra-tertiary)'
              : 'rgba(255, 255, 255, 0.05)'
          }
          strokeWidth="1"
          strokeDasharray="40 10 20 30"
          animate={{ rotate: -360 }}
          transition={{
            repeat: Infinity,
            duration: orbStatus === 'executing' ? 2 : orbStatus === 'synthesizing' ? 4 : 10,
            ease: 'linear'
          }}
        />

        {/* Rendering Progress Ring */}
        {orbStatus === 'rendering' && (
          <circle
            cx="70"
            cy="70"
            r="54"
            fill="none"
            stroke="var(--spectra-gold)"
            strokeWidth="3"
            strokeDasharray={`${progress * 339.29} 339.29`}
            transform="rotate(-90 70 70)"
            style={{ transition: 'stroke-dasharray 0.3s ease' }}
          />
        )}
      </svg>

      {/* Center content depending on status */}
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
          zIndex: 5
        }}
      >
        <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.7)' }}>
          {status === 'idle' ? 'Spectra' : status}
        </span>
        {status === 'rendering' && (
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--spectra-gold)', marginTop: '2px' }}>
            {Math.round(progress * 100)}%
          </span>
        )}
      </div>
    </div>
  );
};
