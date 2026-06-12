// app/studio/composition.tsx
import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Sequence,
  Img,
  Audio
} from 'remotion';

interface Scene {
  id: string;
  text: string;
  duration: number;  // seconds
  image: string;
  title: string;
}

export interface SpectraVideoProps {
  scenes: Scene[];
  fps: number;
}

// Single Scene component
const SceneSlide: React.FC<{
  scene: Scene;
  startFrame: number;
  durationFrames: number;
}> = ({ scene, startFrame, durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Local frame within this scene's sequence
  const localFrame = frame - startFrame;

  // Fade in over 15 frames
  const opacity = interpolate(
    localFrame,
    [0, 15, durationFrames - 15, durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Text slides up
  const textY = interpolate(
    localFrame,
    [0, 20],
    [30, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const textOpacity = interpolate(
    localFrame,
    [10, 25, durationFrames - 15, durationFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Subtle Ken Burns zoom effect
  const scale = interpolate(
    localFrame,
    [0, durationFrames],
    [1.0, 1.05],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ opacity }}>
      {/* Background: image or gradient */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center'
        }}
      >
        {scene.image && scene.image.startsWith('data:') ? (
          <Img
            src={scene.image}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background: 'linear-gradient(135deg, #04040A 0%, #12122A 50%, #1a0a2e 100%)'
            }}
          />
        )}
      </AbsoluteFill>

      {/* Cinematic letterbox bars */}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(to bottom, #000000 0%, transparent 8%, transparent 92%, #000000 100%)',
          pointerEvents: 'none'
        }}
      />

      {/* Vignette overlay */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
          pointerEvents: 'none'
        }}
      />

      {/* SPECTRA Scene ID */}
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', padding: '60px 80px' }}>
        <div
          style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: '13px',
            fontWeight: 800,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'rgba(123, 108, 246, 0.9)',
            opacity: textOpacity
          }}
        >
          SCENE {scene.id}
        </div>
      </AbsoluteFill>

      {/* Narration Text */}
      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: '80px 120px',
        }}
      >
        <div
          style={{
            opacity: textOpacity,
            transform: `translateY(${textY}px)`,
            textAlign: 'center',
            maxWidth: '1200px'
          }}
        >
          <p
            style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontStyle: 'italic',
              fontSize: '42px',
              fontWeight: 400,
              lineHeight: 1.4,
              color: 'rgba(255, 255, 255, 0.92)',
              textShadow: '0 4px 30px rgba(0,0,0,0.9)',
              margin: 0
            }}
          >
            {scene.text}
          </p>
        </div>
      </AbsoluteFill>

      {/* SPECTRA branding watermark */}
      <AbsoluteFill
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'flex-end',
          padding: '40px 60px'
        }}
      >
        <div
          style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: '14px',
            letterSpacing: '-0.02em',
            color: 'rgba(255,255,255,0.15)',
            opacity: textOpacity
          }}
        >
          SPECTRA
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Main composition
export const SpectraVideo: React.FC<SpectraVideoProps> = ({ scenes, fps }) => {
  let currentFrame = 0;

  const sceneSequences = scenes.map((scene) => {
    const durationFrames = Math.max(30, Math.round(scene.duration * (fps || 30)));
    const startFrame = currentFrame;
    currentFrame += durationFrames;

    return { scene, startFrame, durationFrames };
  });

  return (
    <AbsoluteFill style={{ background: '#04040A' }}>
      {sceneSequences.map(({ scene, startFrame, durationFrames }) => (
        <Sequence
          key={scene.id}
          from={startFrame}
          durationInFrames={durationFrames}
        >
          <SceneSlide
            scene={scene}
            startFrame={startFrame}
            durationFrames={durationFrames}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
