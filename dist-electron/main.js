// electron/main.ts
import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { fork } from 'child_process';
// Get current filename in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Import Services
import { initDb, getSetting, setSetting, getAllSessions } from './services/db.service.js';
import * as playwrightService from './services/playwright.service.js';
import * as agentService from './services/agent.service.js';
import * as videoService from './services/video.service.js';
import { completeAI, streamCompleteAI } from './services/ai.service.js';
let win = null;
let serverProcess = null;
const watchers = new Map();
async function createWindow() {
    win = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        frame: false, // Frameless custom window
        transparent: false,
        backgroundColor: '#04040A', // --void-000
        vibrancy: undefined,
        titleBarStyle: 'hidden',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false
        }
    });
    // Assign window to services requiring it
    playwrightService.setMainWindow(win);
    agentService.setAgentMainWindow(win);
    // Load app depending on environment
    if (app.isPackaged) {
        // Start production Vinxi node-server preset
        const serverPath = path.join(app.getAppPath(), '.output', 'server', 'index.mjs');
        if (fs.existsSync(serverPath)) {
            const port = 3000;
            process.env.PORT = String(port);
            serverProcess = fork(serverPath, [], {
                env: { ...process.env, PORT: String(port) }
            });
            // Wait for server to boot up
            await new Promise(resolve => setTimeout(resolve, 2000));
            await win.loadURL(`http://localhost:${port}`);
        }
        else {
            await win.loadFile(path.join(__dirname, 'index.html'));
        }
    }
    else {
        // In dev, load local Vinxi server
        await win.loadURL('http://localhost:3000');
    }
    win.on('closed', () => {
        win = null;
    });
}
// IPC Handlers Registration
function registerIpcHandlers() {
    // Window Management
    ipcMain.handle('win:minimize', () => win?.minimize());
    ipcMain.handle('win:maximize', () => {
        if (win?.isMaximized()) {
            win.unmaximize();
        }
        else {
            win?.maximize();
        }
    });
    ipcMain.handle('win:close', () => win?.close());
    // Browser Automation
    ipcMain.handle('browser:navigate', async (_, url) => {
        const activeTabId = playwrightService.getActiveTabId();
        if (activeTabId) {
            await playwrightService.navigateTab(activeTabId, url);
        }
    });
    ipcMain.handle('browser:click', async (_, selector) => {
        await playwrightService.clickSelector(selector);
    });
    ipcMain.handle('browser:type', async (_, { selector, text }) => {
        await playwrightService.typeSelector(selector, text);
    });
    ipcMain.handle('browser:scroll', async (_, { x, y }) => {
        await playwrightService.scrollPage(x, y);
    });
    ipcMain.handle('browser:zoom', async (_, level) => {
        await playwrightService.zoomTab(level);
    });
    ipcMain.handle('browser:screenshot', async (_, region) => {
        return await playwrightService.capturePageScreenshot(region);
    });
    ipcMain.handle('browser:extract', async (_, selector) => {
        return await playwrightService.extractDOMContent(selector);
    });
    ipcMain.handle('browser:highlight', async (_, { selector, category }) => {
        await playwrightService.highlightElement(selector, category);
    });
    ipcMain.handle('browser:clear-highlights', async () => {
        await playwrightService.clearAllHighlights();
    });
    ipcMain.handle('browser:new-tab', async (_, url) => {
        return await playwrightService.createNewTab(url || 'about:blank');
    });
    ipcMain.handle('browser:close-tab', async (_, tabId) => {
        await playwrightService.closeTab(tabId);
    });
    ipcMain.handle('browser:switch-tab', async (_, tabId) => {
        await playwrightService.switchTab(tabId);
    });
    ipcMain.handle('browser:get-tabs', () => {
        return playwrightService.getTabsList();
    });
    // File System
    ipcMain.handle('fs:open-picker', async (_, options) => {
        if (!win)
            return [];
        const result = await dialog.showOpenDialog(win, options);
        return result.filePaths;
    });
    ipcMain.handle('fs:read-file', async (_, filePath) => {
        const buffer = await fs.promises.readFile(filePath);
        return buffer.buffer; // Return ArrayBuffer
    });
    ipcMain.handle('fs:open-native', async (_, filePath) => {
        await shell.openPath(filePath);
    });
    ipcMain.handle('fs:save-dialog', async (_, defaultName) => {
        if (!win)
            return null;
        const result = await dialog.showSaveDialog(win, { defaultPath: defaultName });
        return result.filePath;
    });
    ipcMain.on('fs:watch-folder', (event, folderPath) => {
        if (watchers.has(folderPath))
            return;
        const watcher = fs.watch(folderPath, (eventType, filename) => {
            event.sender.send(`fs:watch-event:${folderPath}`, { eventType, filename });
        });
        watchers.set(folderPath, watcher);
    });
    ipcMain.on('fs:unwatch-folder', (_, folderPath) => {
        const watcher = watchers.get(folderPath);
        if (watcher) {
            watcher.close();
            watchers.delete(folderPath);
        }
    });
    // AI APIs
    ipcMain.handle('ai:complete', async (_, { provider, messages }) => {
        return await completeAI(provider, messages);
    });
    ipcMain.handle('ai:stream-complete', async (event, { requestId, provider, messages }) => {
        await streamCompleteAI(provider, messages, (chunk) => {
            if (win && !win.isDestroyed()) {
                win.webContents.send(`ai:stream-chunk:${requestId}`, chunk);
            }
        });
    });
    // Video Rendering
    ipcMain.handle('video:render', async (event, project) => {
        return await videoService.renderVideo(project, (progress) => {
            if (win && !win.isDestroyed()) {
                win.webContents.send('video:progress', progress);
            }
        });
    });
    ipcMain.handle('video:get-output', () => {
        return videoService.getLastRenderedVideoPath();
    });
    // Database / Settings IPC mapping
    ipcMain.handle('db:get-setting', (_, { key, defaultValue }) => {
        return getSetting(key, defaultValue);
    });
    ipcMain.handle('db:set-setting', (_, { key, value }) => {
        setSetting(key, value);
    });
    ipcMain.handle('db:get-sessions', () => {
        return getAllSessions();
    });
    // Agent Operations
    ipcMain.handle('agent:start', (_, prompt) => {
        agentService.runAgent(prompt);
    });
    ipcMain.handle('agent:stop', () => {
        agentService.stopAgent();
    });
    ipcMain.handle('agent:get-status', () => {
        return agentService.getActiveSession();
    });
}
// App lifecycle hooks
app.whenReady().then(async () => {
    initDb();
    registerIpcHandlers();
    await playwrightService.initBrowser();
    await createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0)
            createWindow();
    });
});
app.on('window-all-closed', async () => {
    // Clean up Playwright
    await playwrightService.closeBrowser();
    if (serverProcess) {
        serverProcess.kill();
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
