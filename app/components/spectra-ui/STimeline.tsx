// app/components/spectra-ui/STimeline.tsx
import React from 'react';
import { Reorder, AnimatePresence } from 'framer-motion';

export interface SceneItem {
  id: string;
  image: string;
  text: string;
  duration: number;
  title: string;
}

interface STimelineProps {
  scenes: SceneItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReorder: (scenes: SceneItem[]) => void;
  onDurationChange: (id: string, duration: number) => void;
}

export const STimeline: React.FC<STimelineProps> = ({
  scenes,
  selectedId,
  onSelect,
  onReorder,
  onDurationChange
}) => {
  const handleDurationDrag = (e: React.MouseEvent, sceneId: string, currentDuration: number) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      // 15 pixels matches 1 second duration
      const deltaSec = Math.round((deltaX / 15) * 2) / 2; // snap to 0.5s increments
      const newDur = Math.max(1.0, currentDuration + deltaSec);
      onDurationChange(sceneId, newDur);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="sp-timeline-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
          TIMELINE ({scenes.length} Scenes)
        </span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
          Drag cards to reorder • Drag right edge of card to change duration
        </span>
      </div>

      <Reorder.Group
        axis="x"
        values={scenes}
        onReorder={onReorder}
        className="sp-timeline-track"
        style={{ listStyle: 'none' }}
      >
        <AnimatePresence initial={false}>
          {scenes.map((scene) => (
            <Reorder.Item
              key={scene.id}
              value={scene}
              onClick={() => onSelect(scene.id)}
              className="sp-scene-card"
              data-active={selectedId === scene.id ? 'true' : 'false'}
              style={{ position: 'relative' }}
              whileDrag={{ scale: 1.05, boxShadow: 'var(--glow-primary)', zIndex: 100 }}
            >
              {/* Image Preview */}
              {scene.image && scene.image.startsWith('data:') ? (
                <img src={scene.image} alt="" className="sp-scene-card-img" />
              ) : (
                <div className="sp-scene-card-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--void-300)' }}>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>{scene.title}</span>
                </div>
              )}

              {/* Scene Title */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flexGrow: 1, marginTop: 'var(--space-2)' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Scene {scene.id}
                </span>
                <span className="sp-scene-card-desc">{scene.text}</span>
              </div>

              {/* Bottom Metadata */}
              <div className="sp-scene-card-info">
                <span style={{ color: 'var(--spectra-gold)', fontFamily: 'var(--font-mono)' }}>
                  {scene.duration.toFixed(1)}s
                </span>
                <span style={{ fontSize: '8px', color: 'var(--text-muted)' }}>REORDER</span>
              </div>

              {/* Edge Duration Resizer */}
              <div
                className="sp-scene-resize-handle"
                onMouseDown={(e) => handleDurationDrag(e, scene.id, scene.duration)}
                title="Drag to resize scene duration"
              />
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
    </div>
  );
};
