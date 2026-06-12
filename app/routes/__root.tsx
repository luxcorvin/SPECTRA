// app/routes/__root.tsx
import React, { useState, useEffect, useRef } from 'react';
import { createRootRoute, Link, Outlet, useRouterState, HeadContent, Scripts } from '@tanstack/react-router';

// Styling imports (imported directly for Vinxi/Vite to process)
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/animations.css';

// Component imports
import { SToastContainer, SCommandPalette, useToast } from '../components/spectra-ui';

export const Route = createRootRoute({
  component: RootComponent,
});

// Canvas animated particle background
const VoidBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{ x: number; y: number; vx: number; vy: number; r: number; color: string }> = [];
    const colors = ['#7B6CF6', '#00D4FF', '#FF6B9D', '#E8B84B', '#00E5A0'];

    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        r: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      // Dark Base
      ctx.fillStyle = '#04040A';
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.12;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, pointerEvents: 'none' }} />;
};

function RootComponent() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const routerState = useRouterState();
  const activePath = routerState.location.pathname;
  const { addToast } = useToast();

  // Handle global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      if (isCmdOrCtrl && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 't') {
        e.preventDefault();
        // Trigger browser tab open
        if ((window as any).spectra?.browser) {
          (window as any).spectra.browser.newTab('about:blank').then(() => {
            addToast({ title: 'New Tab', message: 'Created a blank browser tab.', variant: 'info' });
          });
        }
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        // Trigger browser tab close
        if ((window as any).spectra?.browser) {
          (window as any).spectra.browser.getTabs().then((tabs: any[]) => {
            if (tabs.length > 0) {
              const activeTab = tabs[tabs.length - 1]; // fallback or active
              (window as any).spectra.browser.closeTab(activeTab.id);
            }
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Titlebar window action handlers
  const handleMinimize = () => (window as any).spectra?.win?.minimize();
  const handleMaximize = () => (window as any).spectra?.win?.maximize();
  const handleClose = () => (window as any).spectra?.win?.close();

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <VoidBackground />
        
        {/* Main Application Shell */}
        <div className="noise-overlay-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw' }}>
          
          {/* Draggable Titlebar */}
          <header className="spectra-titlebar">
            <div className="spectra-titlebar-left">
              {/* Triangular Prism Logo */}
              <svg className="spectra-titlebar-logo" viewBox="0 0 24 24" fill="none">
                <polygon points="12,3 2,21 22,21" stroke="var(--spectra-primary)" strokeWidth="2" strokeLinejoin="miter" />
                <line x1="12" y1="3" x2="12" y2="21" stroke="var(--spectra-secondary)" strokeWidth="1.5" />
              </svg>
              <h1 className="spectra-titlebar-title">SPECTRA</h1>
            </div>

            <div className="spectra-titlebar-center" />

            <div className="spectra-titlebar-right">
              <button className="spectra-win-btn" onClick={handleMinimize} title="Minimize">─</button>
              <button className="spectra-win-btn" onClick={handleMaximize} title="Maximize">⬜</button>
              <button className="spectra-win-btn" data-action="close" onClick={handleClose} title="Close">✕</button>
            </div>
          </header>

          {/* Lower layout content */}
          <div className="spectra-app-shell">
            
            {/* Sidebar Navigation */}
            <aside className="spectra-sidebar">
              <Link to="/">
                <button
                  className="spectra-sidebar-btn"
                  data-active={activePath === '/' ? 'true' : 'false'}
                  title="Agent Dashboard"
                >
                  🧠
                </button>
              </Link>
              <Link to="/browser">
                <button
                  className="spectra-sidebar-btn"
                  data-active={activePath === '/browser' ? 'true' : 'false'}
                  title="Browser Viewport"
                >
                  🌐
                </button>
              </Link>
              <Link to="/studio">
                <button
                  className="spectra-sidebar-btn"
                  data-active={activePath === '/studio' ? 'true' : 'false'}
                  title="Video Studio"
                >
                  🎬
                </button>
              </Link>
              <div style={{ flexGrow: 1 }} />
              <Link to="/settings">
                <button
                  className="spectra-sidebar-btn"
                  data-active={activePath === '/settings' ? 'true' : 'false'}
                  title="App Configurations"
                >
                  ⚙️
                </button>
              </Link>
            </aside>

            {/* View container */}
            <main className="spectra-main-content">
              <Outlet />
            </main>
          </div>
        </div>

        {/* Global Modal dialogs & notification layers */}
        <SToastContainer />
        <SCommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />

        <Scripts />
      </body>
    </html>
  );
}
