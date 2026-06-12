// electron/services/db.service.ts
import path from 'path';
import fs from 'fs';
import { app } from 'electron';
let db = null;
let isFallback = false;
let fallbackPath = '';
let fallbackData = {
    settings: {},
    sessions: [],
    logs: []
};
// Initialize the database
export function initDb() {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'spectra.db');
    fallbackPath = path.join(userDataPath, 'spectra_db.json');
    try {
        // Dynamically require/import better-sqlite3 to catch native module load failures
        // Note: since this is run in Electron's Node environment, we can use require or dynamic import
        // Because better-sqlite3 is a CommonJS module, we can import it.
        const Database = require('better-sqlite3');
        db = new Database(dbPath);
        console.log(`Database initialized successfully with SQLite at: ${dbPath}`);
        // Create tables
        db.prepare(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `).run();
        db.prepare(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        status TEXT,
        steps TEXT,
        currentStep INTEGER,
        sourceBundle TEXT,
        videoProject TEXT,
        created_at TEXT
      )
    `).run();
    }
    catch (err) {
        console.warn('SQLite (better-sqlite3) load failed. Falling back to JSON database:', err);
        isFallback = true;
        // Load JSON file database
        if (fs.existsSync(fallbackPath)) {
            try {
                fallbackData = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
            }
            catch (parseErr) {
                console.error('Failed to parse fallback database, resetting:', parseErr);
            }
        }
        else {
            saveFallbackDb();
        }
    }
}
function saveFallbackDb() {
    try {
        fs.writeFileSync(fallbackPath, JSON.stringify(fallbackData, null, 2), 'utf8');
    }
    catch (err) {
        console.error('Failed to save fallback database:', err);
    }
}
// Settings DB operations
export function getSetting(key, defaultValue = '') {
    if (isFallback) {
        return fallbackData.settings[key] !== undefined ? fallbackData.settings[key] : defaultValue;
    }
    try {
        const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return row ? row.value : defaultValue;
    }
    catch (err) {
        console.error(`Failed to get setting ${key}:`, err);
        return defaultValue;
    }
}
export function setSetting(key, value) {
    if (isFallback) {
        fallbackData.settings[key] = value;
        saveFallbackDb();
        return;
    }
    try {
        db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
    }
    catch (err) {
        console.error(`Failed to set setting ${key}:`, err);
    }
}
// Sessions DB operations
export function saveSession(session) {
    const sessionStr = JSON.stringify(session);
    if (isFallback) {
        const index = fallbackData.sessions.findIndex((s) => s.id === session.id);
        const sessionCopy = {
            id: session.id,
            status: session.status,
            steps: JSON.stringify(session.steps),
            currentStep: session.currentStep,
            sourceBundle: JSON.stringify(session.sourceBundle),
            videoProject: JSON.stringify(session.videoProject),
            created_at: new Date().toISOString()
        };
        if (index >= 0) {
            fallbackData.sessions[index] = sessionCopy;
        }
        else {
            fallbackData.sessions.push(sessionCopy);
        }
        saveFallbackDb();
        return;
    }
    try {
        db.prepare(`
      INSERT OR REPLACE INTO sessions 
      (id, status, steps, currentStep, sourceBundle, videoProject, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(session.id, session.status, JSON.stringify(session.steps), session.currentStep, JSON.stringify(session.sourceBundle), JSON.stringify(session.videoProject), new Date().toISOString());
    }
    catch (err) {
        console.error('Failed to save session:', err);
    }
}
export function getSession(id) {
    if (isFallback) {
        const row = fallbackData.sessions.find((s) => s.id === id);
        if (!row)
            return null;
        return {
            id: row.id,
            status: row.status,
            steps: JSON.parse(row.steps),
            currentStep: row.currentStep,
            sourceBundle: JSON.parse(row.sourceBundle),
            videoProject: JSON.parse(row.videoProject)
        };
    }
    try {
        const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
        if (!row)
            return null;
        return {
            id: row.id,
            status: row.status,
            steps: JSON.parse(row.steps),
            currentStep: row.currentStep,
            sourceBundle: JSON.parse(row.sourceBundle),
            videoProject: JSON.parse(row.videoProject)
        };
    }
    catch (err) {
        console.error('Failed to get session:', err);
        return null;
    }
}
export function getAllSessions() {
    if (isFallback) {
        return fallbackData.sessions.map((row) => ({
            id: row.id,
            status: row.status,
            steps: JSON.parse(row.steps),
            currentStep: row.currentStep,
            sourceBundle: JSON.parse(row.sourceBundle),
            videoProject: JSON.parse(row.videoProject)
        }));
    }
    try {
        const rows = db.prepare('SELECT * FROM sessions ORDER BY created_at DESC').all();
        return rows.map((row) => ({
            id: row.id,
            status: row.status,
            steps: JSON.parse(row.steps),
            currentStep: row.currentStep,
            sourceBundle: JSON.parse(row.sourceBundle),
            videoProject: JSON.parse(row.videoProject)
        }));
    }
    catch (err) {
        console.error('Failed to get all sessions:', err);
        return [];
    }
}
