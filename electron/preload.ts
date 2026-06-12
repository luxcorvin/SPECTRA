// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('spectra', {
  browser: {
    navigate: (url: string) => ipcRenderer.invoke('browser:navigate', url),
    click: (selector: string) => ipcRenderer.invoke('browser:click', selector),
    type: (selector: string, text: string) => ipcRenderer.invoke('browser:type', { selector, text }),
    scroll: (x: number, y: number) => ipcRenderer.invoke('browser:scroll', { x, y }),
    zoom: (level: number) => ipcRenderer.invoke('browser:zoom', level),
    screenshot: (region?: any) => ipcRenderer.invoke('browser:screenshot', region),
    extract: (selector: string) => ipcRenderer.invoke('browser:extract', selector),
    highlight: (selector: string, category: string) => ipcRenderer.invoke('browser:highlight', { selector, category }),
    clearHighlights: () => ipcRenderer.invoke('browser:clear-highlights'),
    newTab: (url?: string) => ipcRenderer.invoke('browser:new-tab', url),
    closeTab: (tabId: string) => ipcRenderer.invoke('browser:close-tab', tabId),
    switchTab: (tabId: string) => ipcRenderer.invoke('browser:switch-tab', tabId),
    getTabs: () => ipcRenderer.invoke('browser:get-tabs'),
    onTabsUpdated: (callback: (tabs: any[]) => void) => {
      const listener = (_event: any, tabs: any[]) => callback(tabs);
      ipcRenderer.on('browser:tabs-updated', listener);
      return () => {
        ipcRenderer.removeListener('browser:tabs-updated', listener);
      };
    },
    onFrame: (callback: (frame: ArrayBuffer) => void) => {
      const listener = (_event: any, frame: ArrayBuffer) => callback(frame);
      ipcRenderer.on('browser:frame', listener);
      return () => {
        ipcRenderer.removeListener('browser:frame', listener);
      };
    }
  },

  // Agent
  agent: {
    start: (prompt: string) => ipcRenderer.invoke('agent:start', prompt),
    stop: () => ipcRenderer.invoke('agent:stop'),
    getStatus: () => ipcRenderer.invoke('agent:get-status'),
    onUpdate: (callback: (session: any) => void) => {
      const listener = (_event: any, session: any) => callback(session);
      ipcRenderer.on('agent:update', listener);
      return () => {
        ipcRenderer.removeListener('agent:update', listener);
      };
    }
  },

  fs: {
    openPicker: (options: any) => ipcRenderer.invoke('fs:open-picker', options),
    readFile: (path: string) => ipcRenderer.invoke('fs:read-file', path),
    openNative: (path: string) => ipcRenderer.invoke('fs:open-native', path),
    saveDialog: (defaultName: string) => ipcRenderer.invoke('fs:save-dialog', defaultName),
    watchFolder: (path: string, callback: (event: any) => void) => {
      const channel = `fs:watch-event:${path}`;
      const listener = (_event: any, ev: any) => callback(ev);
      ipcRenderer.on(channel, listener);
      ipcRenderer.send('fs:watch-folder', path);
      return () => {
        ipcRenderer.removeListener(channel, listener);
        ipcRenderer.send('fs:unwatch-folder', path);
      };
    }
  },

  ai: {
    complete: (provider: string, messages: any[]) => ipcRenderer.invoke('ai:complete', { provider, messages }),
    streamComplete: (provider: string, messages: any[], onChunk: (chunk: string) => void) => {
      const requestId = Math.random().toString(36).substring(7);
      const listener = (_event: any, chunk: string) => onChunk(chunk);
      ipcRenderer.on(`ai:stream-chunk:${requestId}`, listener);
      
      const promise = ipcRenderer.invoke('ai:stream-complete', { requestId, provider, messages });
      return promise.then(() => {
        ipcRenderer.removeListener(`ai:stream-chunk:${requestId}`, listener);
      });
    }
  },

  video: {
    render: (project: any) => ipcRenderer.invoke('video:render', project),
    onProgress: (callback: (progress: number) => void) => {
      const listener = (_event: any, progress: number) => callback(progress);
      ipcRenderer.on('video:progress', listener);
      return () => {
        ipcRenderer.removeListener('video:progress', listener);
      };
    },
    getOutput: () => ipcRenderer.invoke('video:get-output')
  },

  // Window Controls
  win: {
    minimize: () => ipcRenderer.invoke('win:minimize'),
    maximize: () => ipcRenderer.invoke('win:maximize'),
    close: () => ipcRenderer.invoke('win:close')
  }
});
