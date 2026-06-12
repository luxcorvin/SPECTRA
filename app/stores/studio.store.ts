// app/stores/studio.store.ts
import { create } from 'zustand';

export interface Scene {
  id: string;
  image: string; // base64 data URL or local filepath
  text: string;  // narration text
  duration: number; // in seconds
  title: string;
}

export interface VideoProject {
  scenes: Scene[];
  resolution: '720p' | '1080p' | '4k';
  outputPath?: string;
  fps: number;
}

interface StudioState {
  project: VideoProject | null;
  selectedSceneId: string | null;
  isPlaying: boolean;
  currentTime: number; // in seconds
  isRendering: boolean;
  renderProgress: number; // 0 to 1
  renderedPath: string | null;

  // Actions
  setProject: (project: VideoProject | null) => void;
  setSelectedSceneId: (id: string | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  updateScene: (id: string, updates: Partial<Scene>) => void;
  reorderScenes: (startIndex: number, endIndex: number) => void;
  exportVideo: () => Promise<string | null>;
}

export const useStudioStore = create<StudioState>((set, get) => {
  // Listen to rendering progress events
  if (typeof window !== 'undefined' && (window as any).spectra) {
    (window as any).spectra.video.onProgress((progress: number) => {
      set({ renderProgress: progress });
    });
  }

  return {
    project: null,
    selectedSceneId: null,
    isPlaying: false,
    currentTime: 0,
    isRendering: false,
    renderProgress: 0,
    renderedPath: null,

    setProject: (project) => {
      set({
        project,
        selectedSceneId: project && project.scenes.length > 0 ? project.scenes[0].id : null,
        currentTime: 0,
        isPlaying: false,
        renderedPath: null
      });
    },

    setSelectedSceneId: (selectedSceneId) => set({ selectedSceneId }),
    
    setIsPlaying: (isPlaying) => set({ isPlaying }),
    
    setCurrentTime: (currentTime) => set({ currentTime }),

    updateScene: (id, updates) => {
      const proj = get().project;
      if (!proj) return;

      const updatedScenes = proj.scenes.map((scene) => {
        if (scene.id === id) {
          return { ...scene, ...updates };
        }
        return scene;
      });

      set({
        project: {
          ...proj,
          scenes: updatedScenes
        }
      });
    },

    reorderScenes: (startIndex, endIndex) => {
      const proj = get().project;
      if (!proj) return;

      const result = Array.from(proj.scenes);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);

      set({
        project: {
          ...proj,
          scenes: result
        }
      });
    },

    exportVideo: async () => {
      const proj = get().project;
      if (!proj) return null;

      set({ isRendering: true, renderProgress: 0, renderedPath: null });

      try {
        const path = await (window as any).spectra.video.render(proj);
        set({ isRendering: false, renderProgress: 1.0, renderedPath: path });
        return path;
      } catch (err) {
        console.error('Export failed:', err);
        set({ isRendering: false, renderProgress: 0 });
        return null;
      }
    }
  };
});
