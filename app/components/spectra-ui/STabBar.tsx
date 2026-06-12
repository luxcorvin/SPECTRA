// app/components/spectra-ui/STabBar.tsx
import React from 'react';
import { Reorder, motion, AnimatePresence } from 'framer-motion';

export interface TabItem {
  id: string;
  url: string;
  title: string;
  favicon: string;
}

interface STabBarProps {
  tabs: TabItem[];
  activeId: string | null;
  onTabChange: (id: string) => void;
  onTabClose: (id: string) => void;
  onNewTab: () => void;
  onReorder: (tabs: TabItem[]) => void;
}

export const STabBar: React.FC<STabBarProps> = ({
  tabs,
  activeId,
  onTabChange,
  onTabClose,
  onNewTab,
  onReorder
}) => {
  return (
    <div className="sp-tabbar-wrapper" style={{ display: 'flex', width: '100%', alignItems: 'center', background: 'var(--void-100)' }}>
      <Reorder.Group
        axis="x"
        values={tabs}
        onReorder={onReorder}
        className="sp-tabbar"
        style={{ flexGrow: 1, listStyle: 'none', display: 'flex' }}
      >
        <AnimatePresence initial={false}>
          {tabs.map((tab) => (
            <Reorder.Item
              key={tab.id}
              value={tab}
              onClick={() => onTabChange(tab.id)}
              className="sp-tab"
              data-active={activeId === tab.id ? 'true' : 'false'}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, width: 0, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              style={{ position: 'relative' }}
            >
              {tab.favicon ? (
                <img
                  src={tab.favicon}
                  alt=""
                  style={{ width: '14px', height: '14px', borderRadius: '2px' }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '1px solid var(--text-muted)' }} />
              )}
              
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {tab.title || 'New Tab'}
              </span>

              <span
                className="sp-tab-close"
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.id);
                }}
              >
                ✕
              </span>

              {activeId === tab.id && (
                <motion.div
                  layoutId="active-tab-underline"
                  className="sp-tab-underline"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      
      <button
        className="sp-button"
        data-variant="ghost"
        data-size="sm"
        style={{
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          padding: 0,
          marginRight: 'var(--space-2)',
          flexShrink: 0
        }}
        onClick={onNewTab}
      >
        ＋
      </button>
    </div>
  );
};
