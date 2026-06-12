// app/routes/studio.tsx
import React, { useRef, useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';

import { SButton, SPanel, STimeline, useToast } from '../components/spectra-ui';
import { useStudioStore } from '../stores/studio.store';
import type { Scene } from '../stores/studio.store';

export const Route = createFileRoute('/studio')({
  component: StudioPanel,
});

function StudioPanel() {
  const {
    project, selectedSceneId, isPlaying, currentTime,
    isRendering, renderProgress, renderedPath,
    setSelectedSceneId, setIsPlaying, setCurrentTime,
    updateScene, reorderScenes, exportVideo, setProject
  } = useStudioStore();

  const { addToast } = useToast();
  const previewRef = useRef<HTMLDivElement>(null);
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Demo project loader for testing without agent
  const loadDemoProject = () => {
    setProject({
      scenes: [
        {
          id: '1',
          title: 'Opening Title',
          text: 'Deep in the sands of ancient Mesopotamia, civilizations rose that would shape the world forever.',
          duration: 5,
          image: ''
        },
        {
          id: '2',
          title: 'Core Narrative',
          text: 'The Sumerian King List records dynasties stretching back tens of thousands of years, blurring the boundary between history and mythology.',
          duration: 6,
          image: ''
        },
        {
          id: '3',
          title: 'Visual Climax',
          text: 'These clay tablets, baked by time, carry the names of kings who ruled before the flood — and after.',
          duration: 5,
          image: ''
        },
        {
          id: '4',
          title: 'Closing Statement',
          text: 'SPECTRA — where every prompt becomes a film.',
          duration: 4,
          image: ''
        }
      ],
      resolution: '1080p',
      fps: 30
    });
  };

  const handleExport = async () => {
    setShowExportDialog(false);
    const result = await exportVideo();
    if (result) {
      addToast({ title: 'Export Complete!', message: `Video saved to: ${result}`, variant: 'success', duration: 8000 });
    } else {
      addToast({ title: 'Export Failed', message: 'Could not render video. Check console.', variant: 'error' });
    }
  };

  const selectedScene = project?.scenes.find(s => s.id === selectedSceneId);
  const totalDuration = project?.scenes.reduce((acc, s) => acc + s.duration, 0) ?? 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      {/* Studio Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 var(--space-5)', height: '48px',
        background: 'var(--void-100)', borderBottom: '1px solid var(--border-subtle)',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
            VIDEO STUDIO
          </span>
          {project && (
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {project.scenes.length} scenes · {totalDuration.toFixed(1)}s · {project.resolution} · {project.fps}fps
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {!project && (
            <SButton variant="ghost" size="sm" onClick={loadDemoProject}>Load Demo</SButton>
          )}
          <SButton
            variant="gold"
            size="sm"
            loading={isRendering}
            disabled={!project || isRendering}
            onClick={() => setShowExportDialog(true)}
          >
            {isRendering ? `Rendering ${Math.round(renderProgress * 100)}%` : '⬡ Export Video'}
          </SButton>
        </div>
      </div>

      {/* Main Studio Area */}
      {project ? (
        <div style={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left: Preview Player */}
          <div style={{
            width: '55%', display: 'flex', flexDirection: 'column',
            borderRight: '1px solid var(--border-subtle)',
            background: 'var(--void-000)'
          }}>
            {/* Preview Screen */}
            <div style={{
              flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: '#000', position: 'relative', overflow: 'hidden'
            }}>
              {selectedScene ? (
                <div style={{
                  width: '100%', height: '100%', position: 'relative',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
                  background: selectedScene.image && selectedScene.image.startsWith('data:')
                    ? `url(${selectedScene.image}) center/cover no-repeat`
                    : 'linear-gradient(135deg, var(--void-300), var(--void-400))',
                  padding: 'var(--space-8)'
                }}>
                  {/* Cinematic letter-box bars */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '8%', background: '#000' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '8%', background: '#000' }} />

                  {/* Scene label */}
                  <motion.div
                    key={selectedScene.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    style={{
                      position: 'absolute',
                      bottom: 'calc(8% + 16px)',
                      left: 0,
                      right: 0,
                      textAlign: 'center',
                      padding: '0 var(--space-8)'
                    }}
                  >
                    <p style={{
                      fontFamily: 'var(--font-editorial)',
                      fontStyle: 'italic',
                      fontSize: 'clamp(14px, 2vw, 22px)',
                      color: 'rgba(255,255,255,0.92)',
                      textShadow: '0 2px 12px rgba(0,0,0,0.8)',
                      lineHeight: 1.5
                    }}>
                      {selectedScene.text}
                    </p>
                  </motion.div>

                  {/* Scene ID badge */}
                  <div style={{
                    position: 'absolute', top: 'calc(8% + 8px)', left: 'var(--space-4)',
                    background: 'rgba(0,0,0,0.5)', borderRadius: '4px', padding: '3px 8px'
                  }}>
                    <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--spectra-gold)' }}>
                      SCENE {selectedScene.id}
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                  <div style={{ fontSize: '40px', marginBottom: 'var(--space-3)' }}>🎬</div>
                  <p>Select a scene from the timeline</p>
                </div>
              )}
            </div>

            {/* Playback Controls */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 'var(--space-3)', padding: 'var(--space-3)',
              background: 'var(--void-100)', borderTop: '1px solid var(--border-subtle)'
            }}>
              <SButton variant="ghost" size="sm" onClick={() => setCurrentTime(0)}>⏮</SButton>
              <SButton variant="primary" size="md" style={{ borderRadius: '50%', width: '36px', height: '36px', padding: 0 }}
                onClick={() => setIsPlaying(!isPlaying)}>
                {isPlaying ? '⏸' : '▶'}
              </SButton>
              <SButton variant="ghost" size="sm">⏭</SButton>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-secondary)' }}>
                {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* Right: Script Editor + Assets */}
          <div style={{
            width: '45%', display: 'flex', flexDirection: 'column',
            background: 'var(--void-200)', overflow: 'hidden'
          }}>
            {/* Script Editor */}
            <div style={{ flexGrow: 1, padding: 'var(--space-4)', overflowY: 'auto' }}>
              <h3 style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                Scene Script
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {project.scenes.map((scene) => (
                  <div
                    key={scene.id}
                    onClick={() => setSelectedSceneId(scene.id)}
                    style={{
                      background: scene.id === selectedSceneId ? 'rgba(123, 108, 246, 0.08)' : 'var(--void-300)',
                      border: `1px solid ${scene.id === selectedSceneId ? 'var(--border-active)' : 'var(--border-subtle)'}`,
                      borderRadius: 'var(--border-radius-md)',
                      padding: 'var(--space-3)',
                      cursor: 'pointer',
                      transition: 'all var(--duration-base) var(--ease-smooth)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                      <span style={{ fontSize: '10px', color: 'var(--spectra-primary)', fontWeight: 700 }}>
                        Scene {scene.id}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--spectra-gold)', fontFamily: 'var(--font-mono)' }}>
                        {scene.duration.toFixed(1)}s
                      </span>
                    </div>
                    <textarea
                      value={scene.text}
                      onChange={(e) => updateScene(scene.id, { text: e.target.value })}
                      onClick={(e) => e.stopPropagation()}
                      rows={3}
                      style={{
                        width: '100%', background: 'transparent', border: 'none', outline: 'none',
                        color: 'var(--text-primary)', fontFamily: 'var(--font-editorial)',
                        fontStyle: 'italic', fontSize: '13px', lineHeight: 1.5, resize: 'none'
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Assets Panel */}
            <div style={{
              height: '120px', borderTop: '1px solid var(--border-subtle)',
              padding: 'var(--space-3)', background: 'var(--void-100)'
            }}>
              <h3 style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 'var(--space-2)' }}>
                Scene Assets
              </h3>
              <div style={{ display: 'flex', gap: 'var(--space-2)', overflowX: 'auto' }}>
                {project.scenes.filter(s => s.image).map((scene) => (
                  <img
                    key={scene.id}
                    src={scene.image}
                    alt=""
                    style={{
                      width: '60px', height: '45px', objectFit: 'cover',
                      borderRadius: '4px', border: '1px solid var(--border-subtle)',
                      flexShrink: 0, cursor: 'pointer'
                    }}
                    onClick={() => setSelectedSceneId(scene.id)}
                  />
                ))}
                <div style={{
                  width: '60px', height: '45px', borderRadius: '4px',
                  border: '2px dashed var(--border-default)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--text-muted)', fontSize: '18px',
                  flexShrink: 0
                }}
                  onClick={async () => {
                    const paths = await (window as any).spectra?.fs?.openPicker({ properties: ['openFile'] });
                    if (paths?.[0] && selectedSceneId) updateScene(selectedSceneId, { image: `file://${paths[0]}` });
                  }}
                >
                  +
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div style={{
          flexGrow: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 'var(--space-5)',
          color: 'var(--text-muted)'
        }}>
          <div style={{ fontSize: '60px' }}>🎬</div>
          <h2 style={{ fontSize: '20px', color: 'var(--text-secondary)', fontWeight: 700 }}>
            No Video Project
          </h2>
          <p style={{ textAlign: 'center', maxWidth: '400px', lineHeight: 1.6 }}>
            Run the AI Agent from the home screen, or load a demo project to explore the Studio.
          </p>
          <SButton variant="primary" size="lg" onClick={loadDemoProject}>
            Load Demo Project
          </SButton>
        </div>
      )}

      {/* Timeline (only when project exists) */}
      {project && (
        <STimeline
          scenes={project.scenes}
          selectedId={selectedSceneId}
          onSelect={setSelectedSceneId}
          onReorder={(reordered) => {
            setProject({
              ...project,
              scenes: reordered
            });
          }}
          onDurationChange={(id, dur) => updateScene(id, { duration: dur })}
        />
      )}

      {/* Export Confirmation Dialog */}
      <AnimatePresence>
        {showExportDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute', inset: 0, background: 'rgba(4, 4, 10, 0.7)',
              backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', zIndex: 1000
            }}
            onClick={() => setShowExportDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              style={{
                background: 'var(--void-300)', border: '1px solid var(--border-active)',
                borderRadius: 'var(--border-radius-xl)', padding: 'var(--space-8)',
                boxShadow: 'var(--glow-primary)', maxWidth: '400px', width: '90%'
              }}
              onClick={e => e.stopPropagation()}
            >
              <h2 style={{ fontSize: '18px', marginBottom: 'var(--space-3)', color: 'var(--text-primary)' }}>
                Export Video
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 'var(--space-6)' }}>
                This will render {project?.scenes.length} scenes into a {project?.resolution} MP4 file using Remotion. The process may take several minutes.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <SButton variant="ghost" size="md" onClick={() => setShowExportDialog(false)} style={{ flexGrow: 1 }}>
                  Cancel
                </SButton>
                <SButton variant="gold" size="md" onClick={handleExport} style={{ flexGrow: 1 }}>
                  ⬡ Render Now
                </SButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
