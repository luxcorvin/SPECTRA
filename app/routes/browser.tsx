// app/routes/browser.tsx
import React, { useEffect, useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { motion } from 'framer-motion';

import { STabBar, SZoomControl, SButton } from '../components/spectra-ui';
import type { TabItem } from '../components/spectra-ui/STabBar';
import { useBrowserStore } from '../stores/browser.store';

export const Route = createFileRoute('/browser')({
  component: BrowserPanel,
});

function BrowserPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const { tabs, activeTabId, urlInput, setUrlInput, switchTab, closeTab, newTab, navigate, setZoom, isHighlightMode, toggleHighlightMode } = useBrowserStore();
  const [fps, setFps] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(Date.now());
  const selectionRef = useRef<{ startX: number; startY: number } | null>(null);
  const [selection, setSelection] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // Initialize browser and stream frames into canvas
  useEffect(() => {
    const spectra = (window as any).spectra;
    if (!spectra) return;

    // Register live frame streaming
    const cleanup = spectra.browser.onFrame((frameBuffer: ArrayBuffer) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const blob = new Blob([frameBuffer], { type: 'image/jpeg' });
      createImageBitmap(blob).then((bitmap) => {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        ctx.drawImage(bitmap, 0, 0);
        bitmap.close();

        // FPS counter
        frameCountRef.current++;
        const now = Date.now();
        if (now - lastFpsTimeRef.current >= 1000) {
          setFps(frameCountRef.current);
          frameCountRef.current = 0;
          lastFpsTimeRef.current = now;
        }
      });
    });

    // Listen for tab updates
    const tabsCleanup = spectra.browser.onTabsUpdated((updatedTabs: any[]) => {
      useBrowserStore.getState().setTabs(updatedTabs);
    });

    // Fetch initial tabs
    spectra.browser.getTabs().then((initialTabs: any[]) => {
      useBrowserStore.getState().setTabs(initialTabs);
    });

    return () => {
      cleanup();
      tabsCleanup();
    };
  }, []);

  // Handle keyboard shortcuts within the browser panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      if (isCmdOrCtrl && e.key === 'l') {
        e.preventDefault();
        urlInputRef.current?.select();
      } else if (isCmdOrCtrl && e.key === 'r') {
        e.preventDefault();
        if (urlInput) navigate(urlInput);
      } else if (isCmdOrCtrl && e.key === '=') {
        const newZoom = Math.min(4.0, zoomLevel + 0.1);
        setZoomLevel(newZoom);
        setZoom(newZoom);
      } else if (isCmdOrCtrl && e.key === '-') {
        const newZoom = Math.max(0.1, zoomLevel - 0.1);
        setZoomLevel(newZoom);
        setZoom(newZoom);
      } else if (isCmdOrCtrl && e.key === '0') {
        setZoomLevel(1.0);
        setZoom(1.0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [urlInput, zoomLevel]);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(urlInput);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isHighlightMode) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    selectionRef.current = {
      startX: e.clientX - rect.left,
      startY: e.clientY - rect.top
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isHighlightMode || !selectionRef.current) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = Math.min(selectionRef.current.startX, e.clientX - rect.left);
    const y = Math.min(selectionRef.current.startY, e.clientY - rect.top);
    const w = Math.abs((e.clientX - rect.left) - selectionRef.current.startX);
    const h = Math.abs((e.clientY - rect.top) - selectionRef.current.startY);
    setSelection({ x, y, w, h });
  };

  const handleCanvasMouseUp = async (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isHighlightMode || !selectionRef.current || !selection) return;
    selectionRef.current = null;

    // Capture the selected viewport region
    const spectra = (window as any).spectra;
    if (spectra) {
      const shot = await spectra.browser.screenshot({
        x: Math.round(selection.x),
        y: Math.round(selection.y),
        width: Math.round(selection.w),
        height: Math.round(selection.h)
      });
      console.log('Region captured:', shot.substring(0, 50));
    }
    setSelection(null);
  };

  const handleZoomChange = (z: number) => {
    setZoomLevel(z);
    setZoom(z);
  };

  const tabItems: TabItem[] = tabs.map((t) => ({
    id: t.id,
    url: t.url,
    title: t.title || 'New Tab',
    favicon: t.favicon || ''
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      
      {/* Tab Bar */}
      <STabBar
        tabs={tabItems}
        activeId={activeTabId}
        onTabChange={switchTab}
        onTabClose={closeTab}
        onNewTab={() => newTab('about:blank')}
        onReorder={(reordered) => {
          const mapped = reordered.map((item) => {
            const original = tabs.find((t) => t.id === item.id);
            return {
              ...item,
              zoomLevel: original ? original.zoomLevel : 1.0
            };
          });
          useBrowserStore.getState().setTabs(mapped);
        }}
      />

      {/* Browser Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: '0 var(--space-4)',
          height: '42px',
          background: 'var(--void-200)',
          borderBottom: '1px solid var(--border-subtle)',
          flexShrink: 0
        }}
      >
        {/* Nav Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
          <SButton variant="ghost" size="sm" style={{ borderRadius: '50%', width: '28px', height: '28px', padding: 0 }}
            onClick={() => window.history.back()}>←</SButton>
          <SButton variant="ghost" size="sm" style={{ borderRadius: '50%', width: '28px', height: '28px', padding: 0 }}
            onClick={() => window.history.forward()}>→</SButton>
          <SButton variant="ghost" size="sm" style={{ borderRadius: '50%', width: '28px', height: '28px', padding: 0 }}
            onClick={() => navigate(urlInput)}>↺</SButton>
        </div>

        {/* URL Bar */}
        <form onSubmit={handleUrlSubmit} style={{ flexGrow: 1 }}>
          <input
            ref={urlInputRef}
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Enter URL or search..."
            style={{
              width: '100%',
              height: '28px',
              background: 'var(--void-400)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--border-radius-xl)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              padding: '0 var(--space-4)',
              outline: 'none',
              transition: 'border-color var(--duration-base) var(--ease-smooth)',
            }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--border-active)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--border-default)'; }}
          />
        </form>

        {/* Zoom Control */}
        <SZoomControl zoom={zoomLevel} onChange={handleZoomChange} />

        {/* Highlight Toggle */}
        <SButton
          variant={isHighlightMode ? 'secondary' : 'ghost'}
          size="sm"
          onClick={toggleHighlightMode}
          style={{ fontSize: '11px' }}
        >
          {isHighlightMode ? '✦ Extract ON' : '✦ Extract'}
        </SButton>
      </div>

      {/* Browser Viewport (Canvas stream) */}
      <div
        style={{
          flexGrow: 1,
          overflow: 'hidden',
          position: 'relative',
          background: 'var(--void-000)',
          cursor: isHighlightMode ? 'crosshair' : 'default'
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            maxWidth: '100%',
            maxHeight: '100%',
            margin: '0 auto',
            transformOrigin: 'top left'
          }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
        />

        {/* Region Selection Overlay */}
        {isHighlightMode && selection && (
          <div
            style={{
              position: 'absolute',
              left: selection.x,
              top: selection.y,
              width: selection.w,
              height: selection.h,
              border: '2px solid var(--spectra-secondary)',
              background: 'rgba(0, 212, 255, 0.08)',
              boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)',
              pointerEvents: 'none'
            }}
          />
        )}

        {/* Empty State / No stream */}
        {tabs.length === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-4)',
              color: 'var(--text-muted)'
            }}
          >
            <div style={{ fontSize: '40px' }}>🌐</div>
            <p style={{ fontSize: '14px' }}>No browser session active</p>
            <SButton variant="primary" size="sm" onClick={() => newTab('https://www.google.com')}>
              Open Browser
            </SButton>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div
        style={{
          height: '22px',
          background: 'var(--void-100)',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 var(--space-4)',
          gap: 'var(--space-6)',
          fontSize: '9px',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)'
        }}
      >
        <span>
          <span style={{ color: 'var(--spectra-primary)' }}>◉</span>{' '}
          {tabs.length > 0 ? 'Connected' : 'Idle'}
        </span>
        <span>{fps} fps</span>
        <span>Zoom: {Math.round(zoomLevel * 100)}%</span>
        {isHighlightMode && (
          <span style={{ color: 'var(--spectra-secondary)' }}>✦ Highlight Mode Active</span>
        )}
        <span style={{ flexGrow: 1 }} />
        <span>{tabs.length} tabs open</span>
      </div>
    </div>
  );
}
