// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('spectra', {
    browser: {
        navigate: (url) => ipcRenderer.invoke('browser:navigate', url),
        click: (selector) => ipcRenderer.invoke('browser:click', selector),
        type: (selector, text) => ipcRenderer.invoke('browser:type', { selector, text }),
        scroll: (x, y) => ipcRenderer.invoke('browser:scroll', { x, y }),
        zoom: (level) => ipcRenderer.invoke('browser:zoom', level),
        screenshot: (region) => ipcRenderer.invoke('browser:screenshot', region),
        extract: (selector) => ipcRenderer.invoke('browser:extract', selector),
        highlight: (selector, category) => ipcRenderer.invoke('browser:highlight', { selector, category }),
        clearHighlights: () => ipcRenderer.invoke('browser:clear-highlights'),
        newTab: (url) => ipcRenderer.invoke('browser:new-tab', url),
        closeTab: (tabId) => ipcRenderer.invoke('browser:close-tab', tabId),
        switchTab: (tabId) => ipcRenderer.invoke('browser:switch-tab', tabId),
        getTabs: () => ipcRenderer.invoke('browser:get-tabs'),
        onTabsUpdated: (callback) => {
            const listener = (_event, tabs) => callback(tabs);
            ipcRenderer.on('browser:tabs-updated', listener);
            return () => {
                ipcRenderer.removeListener('browser:tabs-updated', listener);
            };
        },
        onFrame: (callback) => {
            const listener = (_event, frame) => callback(frame);
            ipcRenderer.on('browser:frame', listener);
            return () => {
                ipcRenderer.removeListener('browser:frame', listener);
            };
        }
    },
    // Agent
    agent: {
        start: (prompt) => ipcRenderer.invoke('agent:start', prompt),
        stop: () => ipcRenderer.invoke('agent:stop'),
        getStatus: () => ipcRenderer.invoke('agent:get-status'),
        onUpdate: (callback) => {
            const listener = (_event, session) => callback(session);
            ipcRenderer.on('agent:update', listener);
            return () => {
                ipcRenderer.removeListener('agent:update', listener);
            };
        }
    },
    fs: {
        openPicker: (options) => ipcRenderer.invoke('fs:open-picker', options),
        readFile: (path) => ipcRenderer.invoke('fs:read-file', path),
        openNative: (path) => ipcRenderer.invoke('fs:open-native', path),
        saveDialog: (defaultName) => ipcRenderer.invoke('fs:save-dialog', defaultName),
        watchFolder: (path, callback) => {
            const channel = `fs:watch-event:${path}`;
            const listener = (_event, ev) => callback(ev);
            ipcRenderer.on(channel, listener);
            ipcRenderer.send('fs:watch-folder', path);
            return () => {
                ipcRenderer.removeListener(channel, listener);
                ipcRenderer.send('fs:unwatch-folder', path);
            };
        }
    },
    ai: {
        complete: (provider, messages) => ipcRenderer.invoke('ai:complete', { provider, messages }),
        streamComplete: (provider, messages, onChunk) => {
            const requestId = Math.random().toString(36).substring(7);
            const listener = (_event, chunk) => onChunk(chunk);
            ipcRenderer.on(`ai:stream-chunk:${requestId}`, listener);
            const promise = ipcRenderer.invoke('ai:stream-complete', { requestId, provider, messages });
            return promise.then(() => {
                ipcRenderer.removeListener(`ai:stream-chunk:${requestId}`, listener);
            });
        }
    },
    video: {
        render: (project) => ipcRenderer.invoke('video:render', project),
        onProgress: (callback) => {
            const listener = (_event, progress) => callback(progress);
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
