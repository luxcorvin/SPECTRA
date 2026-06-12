// app/components/spectra-ui/SCommandPalette.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CommandItem {
  id: string;
  category: string;
  name: string;
  shortcut?: string;
  action: () => void;
}

interface SCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SCommandPalette: React.FC<SCommandPaletteProps> = ({ isOpen, onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = [
    {
      id: 'nav-wiki',
      category: 'Browser',
      name: 'Navigate to Wikipedia',
      shortcut: '⌘L',
      action: () => {
        (window as any).spectra.browser.navigate('https://en.wikipedia.org');
        onClose();
      }
    },
    {
      id: 'nav-google',
      category: 'Browser',
      name: 'Navigate to Google',
      shortcut: '⌘G',
      action: () => {
        (window as any).spectra.browser.navigate('https://www.google.com');
        onClose();
      }
    },
    {
      id: 'agent-rome',
      category: 'Agent',
      name: 'Run Agent: Ancient Rome Documentary',
      shortcut: '⌘Enter',
      action: () => {
        (window as any).spectra.agent.start('History of ancient Rome in 60 seconds');
        onClose();
      }
    },
    {
      id: 'agent-sumer',
      category: 'Agent',
      name: 'Run Agent: Sumerian Kings History',
      action: () => {
        (window as any).spectra.agent.start('A documentary about the Sumerian Kings');
        onClose();
      }
    },
    {
      id: 'zoom-reset',
      category: 'Browser',
      name: 'Reset Zoom to 100%',
      shortcut: '⌘0',
      action: () => {
        (window as any).spectra.browser.zoom(1.0);
        onClose();
      }
    },
    {
      id: 'fs-picker',
      category: 'System',
      name: 'Open Native File Picker',
      action: async () => {
        await (window as any).spectra.fs.openPicker({ properties: ['openFile'] });
        onClose();
      }
    },
    {
      id: 'route-studio',
      category: 'Navigation',
      name: 'Switch to Video Studio',
      shortcut: '⇧S',
      action: () => {
        window.location.hash = '#/studio';
        onClose();
      }
    },
    {
      id: 'route-settings',
      category: 'Navigation',
      name: 'Open App Settings',
      shortcut: '⌘,',
      action: () => {
        window.location.hash = '#/settings';
        onClose();
      }
    }
  ];

  // Fuzzy filter and character highlight helper
  const getFilteredCommands = () => {
    if (!search) return commands;

    const query = search.toLowerCase();
    return commands.filter((cmd) => {
      return cmd.name.toLowerCase().includes(query) || cmd.category.toLowerCase().includes(query);
    });
  };

  const filtered = getFilteredCommands();

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  // Render text highlighting matched query character positions
  const renderHighlightedName = (name: string) => {
    if (!search) return name;
    const regex = new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
    const parts = name.split(regex);
    return parts.map((part, idx) =>
      regex.test(part) ? (
        <span key={idx} className="sp-palette-match">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="sp-palette-overlay" onClick={onClose}>
          <motion.div
            className="sp-palette"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          >
            <div className="sp-palette-input-wrapper">
              <span style={{ color: 'var(--text-muted)', marginRight: 'var(--space-2)' }}>🔍</span>
              <input
                ref={inputRef}
                className="sp-palette-input"
                placeholder="Type a command or search..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSelectedIndex(0);
                }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>ESC to close</span>
            </div>

            <div className="sp-palette-list">
              {filtered.length > 0 ? (
                filtered.map((cmd, idx) => (
                  <div
                    key={cmd.id}
                    className="sp-palette-item"
                    data-selected={idx === selectedIndex ? 'true' : 'false'}
                    onClick={cmd.action}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          padding: '2px 5px',
                          borderRadius: '3px',
                          background: 'rgba(255,255,255,0.05)',
                          color: 'var(--text-muted)'
                        }}
                      >
                        {cmd.category}
                      </span>
                      <span>{renderHighlightedName(cmd.name)}</span>
                    </div>

                    {cmd.shortcut && <span className="sp-palette-shortcut">{cmd.shortcut}</span>}
                  </div>
                ))
              ) : (
                <div style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No commands matched your query.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
