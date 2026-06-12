// app/components/spectra-ui/SAgentLog.tsx
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface AgentLogItem {
  timestamp: string;
  type: 'thinking' | 'navigating' | 'extracting' | 'done' | 'error';
  description: string;
  status: string;
}

interface SAgentLogProps {
  logs: AgentLogItem[];
}

export const SAgentLog: React.FC<SAgentLogProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const getTypeIcon = (type: AgentLogItem['type']) => {
    switch (type) {
      case 'thinking':
        return '🧠';
      case 'navigating':
        return '🌐';
      case 'extracting':
        return '📥';
      case 'done':
        return '✨';
      case 'error':
        return '🚨';
      default:
        return '•';
    }
  };

  return (
    <div ref={containerRef} className="sp-agent-log-container">
      <AnimatePresence initial={false}>
        {logs.map((log, index) => (
          <motion.div
            key={index}
            className="sp-log-entry"
            data-type={log.type}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <span className="sp-log-time">{log.timestamp}</span>
            <span style={{ fontSize: '12px' }}>{getTypeIcon(log.type)}</span>
            <div className="sp-log-desc">
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', marginRight: 'var(--space-2)' }}>
                {log.type.toUpperCase()}:
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>{log.description}</span>
            </div>
            <span className="sp-log-status">{log.status}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
