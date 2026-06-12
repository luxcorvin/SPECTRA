// app/routes/settings.tsx
import React, { useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { SButton, SInput, SPanel, useToast } from '../components/spectra-ui';

export const Route = createFileRoute('/settings')({
  component: SettingsPanel,
});

type SettingsTab = 'ai' | 'browser' | 'video' | 'agent' | 'shortcuts' | 'about';

function SettingsPanel() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('ai');
  const { addToast } = useToast();

  // AI Provider settings
  const [openaiKey, setOpenaiKey] = useState('');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [activeProvider, setActiveProvider] = useState('openai');

  // Browser settings
  const [searchEngine, setSearchEngine] = useState('Google');
  const [userAgent, setUserAgent] = useState('Default');

  // Video settings
  const [defaultRes, setDefaultRes] = useState('1080p');
  const [defaultFps, setDefaultFps] = useState('30');
  const [outputFolder, setOutputFolder] = useState('~/Videos');

  // Agent settings
  const [maxSteps, setMaxSteps] = useState('10');
  const [timeout, setTimeout_] = useState('60');

  // Load settings from IPC on mount
  useEffect(() => {
    const spectra = (window as any).spectra;
    if (!spectra) return;
    const load = async () => {
      try {
        setOpenaiKey(await spectra.db?.getSetting?.('OPENAI_API_KEY', '') ?? '');
        setAnthropicKey(await spectra.db?.getSetting?.('ANTHROPIC_API_KEY', '') ?? '');
        setGeminiKey(await spectra.db?.getSetting?.('GEMINI_API_KEY', '') ?? '');
        setActiveProvider(await spectra.db?.getSetting?.('ACTIVE_PROVIDER', 'openai') ?? 'openai');
      } catch {}
    };
    load();
  }, []);

  const saveSettings = async () => {
    const spectra = (window as any).spectra;
    if (spectra?.db?.setSetting) {
      await spectra.db.setSetting('OPENAI_API_KEY', openaiKey);
      await spectra.db.setSetting('ANTHROPIC_API_KEY', anthropicKey);
      await spectra.db.setSetting('GEMINI_API_KEY', geminiKey);
      await spectra.db.setSetting('ACTIVE_PROVIDER', activeProvider);
    }
    addToast({ title: 'Settings Saved', message: 'Your configuration has been persisted.', variant: 'success' });
  };

  const tabs: { id: SettingsTab; label: string; icon: string }[] = [
    { id: 'ai', label: 'AI Providers', icon: '🧠' },
    { id: 'browser', label: 'Browser', icon: '🌐' },
    { id: 'video', label: 'Video', icon: '🎬' },
    { id: 'agent', label: 'Agent', icon: '⚡' },
    { id: 'shortcuts', label: 'Shortcuts', icon: '⌨️' },
    { id: 'about', label: 'About', icon: 'ℹ️' },
  ];

  const shortcuts = [
    { key: 'Ctrl+K', action: 'Open Command Palette' },
    { key: 'Ctrl+T', action: 'New Browser Tab' },
    { key: 'Ctrl+W', action: 'Close Current Tab' },
    { key: 'Ctrl+R', action: 'Reload Page' },
    { key: 'Ctrl+L', action: 'Focus URL Bar' },
    { key: 'Ctrl++', action: 'Zoom In' },
    { key: 'Ctrl+-', action: 'Zoom Out' },
    { key: 'Ctrl+0', action: 'Reset Zoom to 100%' },
    { key: 'Ctrl+Enter', action: 'Submit Agent Prompt' },
    { key: 'Ctrl+.', action: 'Stop Agent' },
    { key: 'Ctrl+Shift+H', action: 'Toggle Highlight Mode' },
    { key: 'Escape', action: 'Close Modal / Palette' },
  ];

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Settings Sidebar */}
      <div style={{
        width: '200px', background: 'var(--void-100)',
        borderRight: '1px solid var(--border-subtle)',
        padding: 'var(--space-4) 0', display: 'flex', flexDirection: 'column', gap: 'var(--space-1)'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
              padding: 'var(--space-3) var(--space-4)', background: 'transparent',
              border: 'none', cursor: 'pointer', textAlign: 'left',
              color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderLeft: `2px solid ${activeTab === tab.id ? 'var(--spectra-primary)' : 'transparent'}`,
              transition: 'all var(--duration-fast) var(--ease-smooth)',
              fontFamily: 'var(--font-body)', fontSize: '13px'
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Settings Content */}
      <div style={{ flexGrow: 1, overflowY: 'auto', padding: 'var(--space-8)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.2 }}
          >
            {/* AI Providers */}
            {activeTab === 'ai' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <div>
                  <h2 style={{ fontSize: '18px', marginBottom: 'var(--space-2)' }}>AI Providers</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: 'var(--space-6)' }}>
                    Configure API keys to enable direct AI calls. Without keys, SPECTRA runs in Simulation Mode.
                  </p>
                </div>

                {[
                  { label: 'OpenAI API Key', value: openaiKey, setter: setOpenaiKey, id: 'openai', hint: 'sk-...' },
                  { label: 'Anthropic API Key', value: anthropicKey, setter: setAnthropicKey, id: 'anthropic', hint: 'sk-ant-...' },
                  { label: 'Google Gemini API Key', value: geminiKey, setter: setGeminiKey, id: 'gemini', hint: 'AIza...' }
                ].map(provider => (
                  <SPanel key={provider.id} style={{ padding: 'var(--space-5)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700 }}>{provider.label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Active Provider</span>
                        <button
                          onClick={() => setActiveProvider(provider.id)}
                          style={{
                            width: '36px', height: '20px', borderRadius: '10px',
                            background: activeProvider === provider.id ? 'var(--spectra-primary)' : 'var(--void-500)',
                            border: 'none', cursor: 'pointer', transition: 'background var(--duration-base)',
                            position: 'relative'
                          }}
                        >
                          <div style={{
                            width: '14px', height: '14px', borderRadius: '50%', background: '#fff',
                            position: 'absolute', top: '3px',
                            left: activeProvider === provider.id ? '19px' : '3px',
                            transition: 'left var(--duration-base) var(--ease-smooth)'
                          }} />
                        </button>
                      </div>
                    </div>
                    <input
                      type="password"
                      value={provider.value}
                      onChange={e => provider.setter(e.target.value)}
                      placeholder={provider.hint}
                      style={{
                        width: '100%', height: '36px', background: 'var(--void-000)',
                        border: '1px solid var(--border-default)', borderRadius: 'var(--border-radius-md)',
                        color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px',
                        padding: '0 var(--space-4)', outline: 'none'
                      }}
                    />
                    {provider.value && (
                      <span style={{ fontSize: '11px', color: 'var(--spectra-green)', marginTop: 'var(--space-1)', display: 'block' }}>
                        ✓ Key configured — Direct API calls enabled
                      </span>
                    )}
                  </SPanel>
                ))}

                <SButton variant="primary" size="md" onClick={saveSettings} style={{ alignSelf: 'flex-start' }}>
                  Save Configuration
                </SButton>
              </div>
            )}

            {/* Browser Settings */}
            {activeTab === 'browser' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <h2 style={{ fontSize: '18px' }}>Browser Settings</h2>
                <SPanel style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Default Search Engine</label>
                    <select value={searchEngine} onChange={e => setSearchEngine(e.target.value)} style={{ background: 'var(--void-400)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', padding: 'var(--space-2) var(--space-3)', width: '200px', fontFamily: 'var(--font-body)' }}>
                      <option>Google</option><option>DuckDuckGo</option><option>Bing</option><option>Brave Search</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>User Agent</label>
                    <select value={userAgent} onChange={e => setUserAgent(e.target.value)} style={{ background: 'var(--void-400)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', padding: 'var(--space-2) var(--space-3)', width: '200px', fontFamily: 'var(--font-body)' }}>
                      <option>Default</option><option>Chrome macOS</option><option>Chrome Windows</option><option>Firefox</option><option>Mobile Safari</option>
                    </select>
                  </div>
                </SPanel>
                <SButton variant="primary" size="md" onClick={saveSettings} style={{ alignSelf: 'flex-start' }}>Save</SButton>
              </div>
            )}

            {/* Video Settings */}
            {activeTab === 'video' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <h2 style={{ fontSize: '18px' }}>Video Settings</h2>
                <SPanel style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-6)' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Default Resolution</label>
                      <select value={defaultRes} onChange={e => setDefaultRes(e.target.value)} style={{ background: 'var(--void-400)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', padding: 'var(--space-2) var(--space-3)', fontFamily: 'var(--font-body)' }}>
                        <option>720p</option><option>1080p</option><option>4k</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Frame Rate</label>
                      <select value={defaultFps} onChange={e => setDefaultFps(e.target.value)} style={{ background: 'var(--void-400)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', padding: 'var(--space-2) var(--space-3)', fontFamily: 'var(--font-body)' }}>
                        <option>24</option><option>30</option><option>60</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Default Output Folder</label>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <input value={outputFolder} onChange={e => setOutputFolder(e.target.value)} style={{ flexGrow: 1, height: '32px', background: 'var(--void-000)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px', padding: '0 var(--space-3)', outline: 'none' }} />
                      <SButton variant="ghost" size="sm" onClick={async () => {
                        const paths = await (window as any).spectra?.fs?.openPicker({ properties: ['openDirectory'] });
                        if (paths?.[0]) setOutputFolder(paths[0]);
                      }}>Browse</SButton>
                    </div>
                  </div>
                </SPanel>
                <SButton variant="primary" size="md" onClick={saveSettings} style={{ alignSelf: 'flex-start' }}>Save</SButton>
              </div>
            )}

            {/* Agent Settings */}
            {activeTab === 'agent' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <h2 style={{ fontSize: '18px' }}>Agent Settings</h2>
                <SPanel style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-6)' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Max Execution Steps</label>
                      <input type="number" value={maxSteps} onChange={e => setMaxSteps(e.target.value)} style={{ width: '80px', height: '32px', background: 'var(--void-000)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px', padding: '0 var(--space-3)', outline: 'none', textAlign: 'center' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: 'var(--space-2)' }}>Step Timeout (seconds)</label>
                      <input type="number" value={timeout} onChange={e => setTimeout_(e.target.value)} style={{ width: '80px', height: '32px', background: 'var(--void-000)', border: '1px solid var(--border-default)', borderRadius: '6px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px', padding: '0 var(--space-3)', outline: 'none', textAlign: 'center' }} />
                    </div>
                  </div>
                </SPanel>
                <SButton variant="primary" size="md" onClick={saveSettings} style={{ alignSelf: 'flex-start' }}>Save</SButton>
              </div>
            )}

            {/* Shortcuts */}
            {activeTab === 'shortcuts' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <h2 style={{ fontSize: '18px' }}>Keyboard Shortcuts</h2>
                <SPanel style={{ padding: 'var(--space-5)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {shortcuts.map(s => (
                      <div key={s.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--border-subtle)' }}>
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{s.action}</span>
                        <kbd style={{ background: 'var(--void-400)', border: '1px solid var(--border-default)', borderRadius: '4px', padding: '2px 8px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--spectra-secondary)' }}>{s.key}</kbd>
                      </div>
                    ))}
                  </div>
                </SPanel>
              </div>
            )}

            {/* About */}
            {activeTab === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <polygon points="12,3 2,21 22,21" stroke="var(--spectra-primary)" strokeWidth="1.5" />
                    <line x1="12" y1="3" x2="12" y2="21" stroke="var(--spectra-secondary)" strokeWidth="1" />
                  </svg>
                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.04em' }}>SPECTRA</h2>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>v1.0.0 · AI Browser-Agent Video Platform</p>
                  </div>
                </div>
                <SPanel style={{ padding: 'var(--space-5)', width: '100%' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {[
                      ['Platform', 'Electron 31 + TanStack Start'],
                      ['Animation', 'Framer Motion v12'],
                      ['State', 'Zustand 5 + TanStack Query v5'],
                      ['Browser Automation', 'Playwright CDP'],
                      ['Video Engine', 'Remotion 4 + FFmpeg.wasm'],
                      ['Database', 'SQLite (better-sqlite3)'],
                      ['Design System', 'VOID UI — Crystalline'],
                    ].map(([label, value]) => (
                      <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{label}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>{value}</span>
                      </div>
                    ))}
                  </div>
                </SPanel>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  "Prompt the world. Render the impossible."
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
