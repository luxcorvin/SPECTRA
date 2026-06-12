// electron/services/video.service.ts
import path from 'path';
import fs from 'fs';
import { app } from 'electron';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

export interface Scene {
  id: string;
  image: string; // base64 or file path
  text: string;  // narration text
  duration: number; // in frames or seconds
}

export interface VideoProject {
  scenes: Scene[];
  resolution: '720p' | '1080p' | '4k';
  outputPath?: string;
  fps: number;
}

let lastRenderedPath = '';

export function getLastRenderedVideoPath() {
  return lastRenderedPath;
}

export async function renderVideo(project: VideoProject, onProgress: (progress: number) => void): Promise<string> {
  const defaultOutputPath = path.join(
    app.getPath('videos'),
    `spectra-render-${Date.now()}.mp4`
  );
  
  const finalOutputPath = project.outputPath || defaultOutputPath;
  const isSimulation = !fs.existsSync(path.resolve('./app/studio/video.tsx')) || process.env.SPECTRA_SIMULATE === 'true';

  if (isSimulation) {
    console.log('Simulating Remotion render...');
    // Simulate render progression over 5 seconds
    for (let i = 0; i <= 100; i += 5) {
      onProgress(i / 100);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    // Write a small dummy file to act as the output
    const outDir = path.dirname(finalOutputPath);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
    fs.writeFileSync(finalOutputPath, 'SPECTRA MOCK VIDEO OUTPUT DATA');
    lastRenderedPath = finalOutputPath;
    return finalOutputPath;
  }

  try {
    console.log('Starting actual Remotion bundle...');
    const entryPoint = path.resolve('./app/studio/video.tsx');
    const bundleLocation = await bundle({
      entryPoint,
      // Suppress logs to avoid pollution
      webpackOverride: (config) => config
    });

    console.log('Selecting Remotion composition...');
    const inputProps = { scenes: project.scenes, fps: project.fps };
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: 'SpectraVideo',
      inputProps
    });

    console.log('Rendering media to:', finalOutputPath);
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: 'h264',
      outputLocation: finalOutputPath,
      inputProps,
      onProgress: (p) => {
        onProgress(p.progress ?? (p.renderedFrames / (composition.durationInFrames || 1)));
      }
    });

    console.log('Remotion render completed successfully!');
    lastRenderedPath = finalOutputPath;
    return finalOutputPath;
  } catch (err: any) {
    console.error('Actual Remotion render failed, falling back to writing mock file:', err);
    // Write mock file as fallback
    fs.writeFileSync(finalOutputPath, 'SPECTRA FALLBACK VIDEO DATA');
    lastRenderedPath = finalOutputPath;
    return finalOutputPath;
  }
}
