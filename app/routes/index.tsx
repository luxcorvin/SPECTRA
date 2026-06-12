// app/routes/index.tsx
import React, { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';

// UI and stores
import { SButton, SPanel, SProgressOrb, SAgentLog, SHighlightChip, useToast } from '../components/spectra-ui';
import { useAgentStore } from '../stores/agent.store';
import { useStudioStore } from '../stores/studio.store';

export const Route = createFileRoute('/')({
  component: AgentDashboard,
});

function AgentDashboard() {
  const [promptInput, setPromptInput] = useState('');
  const { session, startAgent, stopAgent } = useAgentStore();
  const { setProject } = useStudioStore();
  const { addToast } = useToast();

  const handleCast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    
    startAgent(promptInput.trim());
    addToast({
      title: 'Agent Launched',
      message: 'Browsing research agent is compiling research...',
      variant: 'info'
    });
  };

  const selectSuggestion = (text: string) => {
    setPromptInput(text);
    startAgent(text);
    addToast({
      title: 'Agent Launched',
      message: `Running workflow for suggestion: "${text}"`,
      variant: 'info'
    });
  };

  // Listen to session changes to sync video projects when complete
  useEffect(() => {
    if (session?.status === 'done' && session.videoProject) {
      setProject(session.videoProject);
      addToast({
        title: 'Video Composed!',
        message: 'Agent research and synthesis is complete. Switch to the Studio panel to preview.',
        variant: 'success',
        duration: 6000
      });
    } else if (session?.status === 'error') {
      addToast({
        title: 'Agent Failure',
        message: 'An error occurred during agent research. Check logs.',
        variant: 'error'
      });
    }
  }, [session?.status, session?.videoProject]);

  const suggestions = [
    'A documentary about the Sumerian Kings',
    'Explain quantum entanglement visually',
    'History of ancient Rome in 60 seconds'
  ];

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', position: 'relative' }}>
      
      {/* ── CENTRAL INTRO (Visible when idle) ────────────────── */}
      <AnimatePresence>
        {(!session || session.status === 'idle') && (
          <motion.div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              padding: 'var(--space-12) var(--space-4)',
              zIndex: 10
            }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {/* Wordmark */}
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '64px',
                letterSpacing: '-0.04em',
                lineHeight: 1,
                background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0.4) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 'var(--space-2)'
              }}
            >
              SPECTRA
            </h1>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '14px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                marginBottom: 'var(--space-8)'
              }}
            >
              Prompt the world. Render the impossible.
            </p>

            {/* Prompt Form */}
            <form
              onSubmit={handleCast}
              style={{
                display: 'flex',
                width: '100%',
                maxWidth: '650px',
                gap: 'var(--space-3)',
                background: 'rgba(25, 25, 50, 0.4)',
                border: '1px solid var(--border-default)',
                borderRadius: '50px',
                padding: 'var(--space-2) var(--space-3)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                position: 'relative'
              }}
            >
              <input
                type="text"
                style={{
                  flexGrow: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '16px',
                  fontFamily: 'var(--font-editorial)',
                  fontStyle: 'italic',
                  paddingLeft: 'var(--space-4)'
                }}
                placeholder="Describe the video you want to create..."
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
              />
              <SButton
                type="submit"
                variant="primary"
                size="md"
                style={{
                  borderRadius: '30px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.05em'
                }}
              >
                <span>CAST</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
              </SButton>
            </form>

            {/* Suggestions Chips */}
            <div
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-5)',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}
            >
              {suggestions.map((sug, idx) => (
                <motion.div
                  key={sug}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx, type: 'spring', stiffness: 500, damping: 25 }}
                  onClick={() => selectSuggestion(sug)}
                  style={{ cursor: 'pointer' }}
                >
                  <SHighlightChip category={idx === 0 ? 'REFERENCE' : idx === 1 ? 'KEY FACT' : 'VISUAL ASSET'}>
                    {sug}
                  </SHighlightChip>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── AGENT ACTIVE WORKSPACE (Visible when running/completed) ── */}
      <AnimatePresence>
        {session && session.status !== 'idle' && (
          <motion.div
            style={{
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
              height: '100%',
              zIndex: 10
            }}
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          >
            {/* Left status & checklist panel */}
            <div
              style={{
                width: '380px',
                borderRight: '1px solid var(--border-subtle)',
                background: 'rgba(8, 8, 18, 0.95)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--space-4)',
                  borderBottom: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span className="anim-pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--spectra-primary)', boxShadow: '0 0 8px var(--spectra-primary)' }} />
                  <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em' }}>AGENT SESSION</span>
                </div>
                <SButton variant="danger" size="sm" onClick={stopAgent}>
                  STOP
                </SButton>
              </div>

              {/* Progress Orb Visual */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: 'var(--space-6) 0',
                  gap: 'var(--space-3)'
                }}
              >
                <SProgressOrb status={session.status} progress={session.status === 'rendering' ? 0.6 : 0} />
                <div style={{ textAlign: 'center', padding: '0 var(--space-4)' }}>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Status: {session.status}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', fontStyle: 'italic' }}>
                    "{session.prompt}"
                  </p>
                </div>
              </div>

              {/* Plan Checklist */}
              <div
                style={{
                  flexGrow: 1,
                  borderTop: '1px solid var(--border-subtle)',
                  overflowY: 'auto',
                  padding: 'var(--space-4)'
                }}
              >
                <h3 style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                  Execution Plan
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {session.steps.map((step, idx) => (
                    <div
                      key={step.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        padding: 'var(--space-2) var(--space-3)',
                        background: idx === session.currentStep ? 'rgba(123, 108, 246, 0.08)' : 'transparent',
                        borderRadius: '6px',
                        border: idx === session.currentStep ? '1px solid rgba(123, 108, 246, 0.2)' : '1px solid transparent'
                      }}
                    >
                      <span style={{ fontSize: '12px' }}>
                        {step.status === 'completed' && '✓'}
                        {step.status === 'active' && '◉'}
                        {step.status === 'pending' && '○'}
                        {step.status === 'failed' && '✕'}
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          color: step.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)',
                          textDecoration: step.status === 'completed' ? 'line-through' : 'none'
                        }}
                      >
                        {step.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right log and source bundle panel */}
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
              
              {/* Agent Log Viewport */}
              <div style={{ flexGrow: 3, borderBottom: '1px solid var(--border-subtle)', background: 'var(--void-100)' }}>
                <SAgentLog logs={session.logs} />
              </div>

              {/* Source Bundle Shelf */}
              <div
                style={{
                  flexGrow: 2,
                  background: 'rgba(4, 4, 10, 0.95)',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 'var(--space-4)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)' }}>
                    SOURCE BUNDLE ({session.sourceBundle.length} items collected)
                  </span>
                  <Link to="/browser">
                    <span style={{ fontSize: '11px', color: 'var(--spectra-secondary)' }}>View Web Browser ➔</span>
                  </Link>
                </div>
                
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-3)',
                    overflowX: 'auto',
                    paddingBottom: 'var(--space-2)'
                  }}
                >
                  {session.sourceBundle.length > 0 ? (
                    session.sourceBundle.map((source) => (
                      <SPanel
                        key={source.id}
                        style={{
                          width: '180px',
                          height: '110px',
                          padding: 'var(--space-2)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          flexShrink: 0
                        }}
                      >
                        {source.type === 'image' ? (
                          <img
                            src={`data:image/jpeg;base64,${source.content}`}
                            alt=""
                            style={{ width: '100%', height: '55px', objectFit: 'cover', borderRadius: '4px' }}
                          />
                        ) : (
                          <div style={{ height: '55px', overflow: 'hidden', fontSize: '9px', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                            {source.content}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'var(--space-1)' }}>
                          <span style={{ fontSize: '8px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90px' }}>
                            {source.title}
                          </span>
                          <span
                            style={{
                              fontSize: '8px',
                              fontWeight: 800,
                              color:
                                source.category === 'KEY FACT'
                                  ? 'var(--spectra-secondary)'
                                  : source.category === 'VISUAL ASSET'
                                  ? 'var(--spectra-gold)'
                                  : 'var(--spectra-primary)'
                            }}
                          >
                            {source.category}
                          </span>
                        </div>
                      </SPanel>
                    ))
                  ) : (
                    <div style={{ display: 'flex', width: '100%', height: '80px', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                      Waiting to collect assets from browser...
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
