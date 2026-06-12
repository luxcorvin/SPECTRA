// app/studio/video.tsx
import { Composition } from 'remotion';
import { SpectraVideo, SpectraVideoProps } from './composition';

// This is the entry point that @remotion/bundler bundles.
// Register all compositions here.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SpectraVideo"
        component={SpectraVideo as any}
        durationInFrames={150}  // default 5s at 30fps; overridden by inputProps
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          scenes: [
            {
              id: '1',
              text: 'Welcome to SPECTRA — AI Video Platform',
              duration: 5,
              image: '',
              title: 'Intro'
            }
          ],
          fps: 30
        }}
        calculateMetadata={({ props }) => {
          const typedProps = props as SpectraVideoProps;
          const totalFrames = typedProps.scenes.reduce(
            (acc: number, s: any) => acc + Math.round(s.duration * (typedProps.fps || 30)),
            0
          );
          return { durationInFrames: totalFrames || 30 };
        }}
      />
    </>
  );
};
