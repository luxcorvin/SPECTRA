import { create } from "zustand";
//#region app/stores/studio.store.ts
var useStudioStore = create((set, get) => {
	if (typeof window !== "undefined" && window.spectra) window.spectra.video.onProgress((progress) => {
		set({ renderProgress: progress });
	});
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
				if (scene.id === id) return {
					...scene,
					...updates
				};
				return scene;
			});
			set({ project: {
				...proj,
				scenes: updatedScenes
			} });
		},
		reorderScenes: (startIndex, endIndex) => {
			const proj = get().project;
			if (!proj) return;
			const result = Array.from(proj.scenes);
			const [removed] = result.splice(startIndex, 1);
			result.splice(endIndex, 0, removed);
			set({ project: {
				...proj,
				scenes: result
			} });
		},
		exportVideo: async () => {
			const proj = get().project;
			if (!proj) return null;
			set({
				isRendering: true,
				renderProgress: 0,
				renderedPath: null
			});
			try {
				const path = await window.spectra.video.render(proj);
				set({
					isRendering: false,
					renderProgress: 1,
					renderedPath: path
				});
				return path;
			} catch (err) {
				console.error("Export failed:", err);
				set({
					isRendering: false,
					renderProgress: 0
				});
				return null;
			}
		}
	};
});
//#endregion
export { useStudioStore as t };
