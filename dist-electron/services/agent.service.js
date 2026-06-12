import { completeAI } from './ai.service.js';
import * as playwrightService from './playwright.service.js';
import * as videoService from './video.service.js';
import { saveSession } from './db.service.js';
let activeSession = null;
let mainWindow = null;
let isStopping = false;
export function setAgentMainWindow(win) {
    mainWindow = win;
}
function notifyAgentUpdate() {
    if (mainWindow && !mainWindow.isDestroyed() && activeSession) {
        mainWindow.webContents.send('agent:update', activeSession);
    }
}
function addLog(type, description, status = 'INFO') {
    if (!activeSession)
        return;
    const log = {
        timestamp: new Date().toLocaleTimeString(),
        type,
        description,
        status
    };
    activeSession.logs.push(log);
    notifyAgentUpdate();
}
export function stopAgent() {
    isStopping = true;
    addLog('error', 'Agent stop requested by user', 'STOPPED');
    if (activeSession) {
        activeSession.status = 'idle';
        notifyAgentUpdate();
    }
}
export async function runAgent(prompt) {
    isStopping = false;
    const sessionId = Math.random().toString(36).substring(7);
    activeSession = {
        id: sessionId,
        prompt,
        status: 'planning',
        steps: [],
        currentStep: 0,
        sourceBundle: [],
        videoProject: null,
        logs: []
    };
    notifyAgentUpdate();
    addLog('thinking', `Starting agent session for prompt: "${prompt}"`, 'START');
    try {
        // 1. PLAN PHASE
        addLog('thinking', 'Generating step-by-step browsing and research plan...', 'PLANNING');
        const systemPrompt = `You are the SPECTRA Agent Planner.
Given a video creation prompt, outline a step-by-step web browsing research and content collection plan.
Return a JSON object with:
1. "plan": Array of steps, each step has "description" and "action" (an object representing browser actions: navigate, click, type, highlight, extract).
Example:
{
  "plan": [
    { "description": "Navigate to Wikipedia article", "action": { "type": "navigate", "url": "https://en.wikipedia.org/wiki/Sumerian_King_List" } },
    { "description": "Highlight the King List table data", "action": { "type": "highlight", "selector": "table.wikitable", "category": "KEY FACT" } },
    { "description": "Extract cuneiform archaeological details", "action": { "type": "extract", "selector": "table.wikitable" } }
  ]
}`;
        const aiResponseStr = await completeAI('openai', [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Create a video about: ${prompt}` }
        ]);
        let parsedPlan;
        try {
            parsedPlan = JSON.parse(aiResponseStr);
        }
        catch {
            // Direct parser fallback
            parsedPlan = {
                plan: [
                    { description: 'Navigate to research page', action: { type: 'navigate', url: 'https://en.wikipedia.org' } },
                    { description: 'Highlight and extract facts', action: { type: 'highlight', selector: 'p', category: 'KEY FACT' } }
                ]
            };
        }
        activeSession.steps = parsedPlan.plan.map((step, idx) => ({
            id: String(idx + 1),
            description: step.description,
            status: 'pending',
            action: step.action
        }));
        notifyAgentUpdate();
        addLog('thinking', `Plan generated successfully: ${activeSession.steps.length} steps scheduled.`, 'PLAN_DONE');
        // 2. EXECUTE & COLLECT PHASE
        activeSession.status = 'executing';
        notifyAgentUpdate();
        for (let i = 0; i < activeSession.steps.length; i++) {
            if (isStopping)
                return;
            activeSession.currentStep = i;
            const step = activeSession.steps[i];
            step.status = 'active';
            notifyAgentUpdate();
            addLog('thinking', `Executing step ${i + 1}/${activeSession.steps.length}: ${step.description}`, 'RUNNING');
            try {
                const action = step.action;
                if (action.type === 'navigate') {
                    addLog('navigating', `Navigating to ${action.url}`, 'NAVIGATING');
                    await playwrightService.initBrowser();
                    const activePage = playwrightService.getActiveTab();
                    if (activePage) {
                        await playwrightService.navigateTab(playwrightService.getTabsList()[0].id, action.url);
                    }
                    else {
                        await playwrightService.createNewTab(action.url);
                    }
                    await new Promise(resolve => setTimeout(resolve, 3000)); // wait for page draw
                }
                else if (action.type === 'click') {
                    addLog('navigating', `Clicking element: ${action.selector}`, 'CLICKING');
                    await playwrightService.clickSelector(action.selector);
                    await new Promise(resolve => setTimeout(resolve, 1500));
                }
                else if (action.type === 'type') {
                    addLog('navigating', `Typing into selector: ${action.selector}`, 'TYPING');
                    await playwrightService.typeSelector(action.selector, action.text);
                }
                else if (action.type === 'highlight') {
                    addLog('extracting', `Highlighting elements matching: ${action.selector}`, 'HIGHLIGHTING');
                    await playwrightService.highlightElement(action.selector, action.category || 'KEY FACT');
                    // Take screenshot of highlight region or viewport
                    const screenshotB64 = await playwrightService.capturePageScreenshot();
                    // Add to source bundle
                    const source = {
                        id: Math.random().toString(36).substring(7),
                        type: 'image',
                        title: `Visual Highlight: ${action.category || 'KEY FACT'}`,
                        content: screenshotB64,
                        category: action.category || 'KEY FACT'
                    };
                    activeSession.sourceBundle.push(source);
                    addLog('extracting', `Captured visual screenshot asset for: ${action.category || 'KEY FACT'}`, 'ASSET_COLLECTED');
                }
                else if (action.type === 'extract') {
                    addLog('extracting', `Extracting structured text from: ${action.selector}`, 'EXTRACTING');
                    const ext = await playwrightService.extractDOMContent(action.selector);
                    if (ext.text) {
                        const source = {
                            id: Math.random().toString(36).substring(7),
                            type: 'text',
                            title: `Text Snippet (${action.selector})`,
                            content: ext.text.substring(0, 1000), // limit length
                            category: 'KEY FACT'
                        };
                        activeSession.sourceBundle.push(source);
                        addLog('extracting', `Collected text: "${ext.text.substring(0, 60)}..."`, 'DATA_COLLECTED');
                    }
                }
                step.status = 'completed';
                notifyAgentUpdate();
            }
            catch (stepErr) {
                console.error('Step execution failed:', stepErr);
                step.status = 'failed';
                addLog('error', `Step ${i + 1} failed: ${stepErr.message}`, 'FAILED');
            }
        }
        // 3. SYNTHESIZE PHASE
        if (isStopping)
            return;
        activeSession.status = 'synthesizing';
        notifyAgentUpdate();
        addLog('thinking', 'Synthesizing source bundle and writing video script...', 'SYNTHESIS');
        const sourcesSummary = activeSession.sourceBundle
            .filter(s => s.type === 'text')
            .map(s => `[${s.category}] ${s.content}`)
            .join('\n\n');
        const synthSystemPrompt = `You are the SPECTRA Video Scriptwriter.
Based on the researched facts, write a concise video script matching the scenes.
Return a JSON object with:
1. "script": Array of scenes. Each scene has:
   - "id": number string
   - "text": narration text (1-2 sentences)
   - "duration": number (duration of this scene in seconds, e.g. 5)
   - "imageTitle": brief description of visual layout/concept
Example:
{
  "script": [
    { "id": "1", "text": "Deep in the sands of modern Iraq lies...", "duration": 5, "imageTitle": "Cuneiform Tablet Ruins" }
  ]
}`;
        const synthResponseStr = await completeAI('openai', [
            { role: 'system', content: synthSystemPrompt },
            { role: 'user', content: `Source bundle:\n${sourcesSummary || 'No text sources collected, write a general overview.'}\n\nOriginal prompt: ${prompt}` }
        ]);
        let parsedScript;
        try {
            parsedScript = JSON.parse(synthResponseStr);
        }
        catch {
            // Fallback script
            parsedScript = {
                script: [
                    { id: '1', text: `This is a research documentary about ${prompt}.`, duration: 5, imageTitle: 'Intro Title Card' },
                    { id: '2', text: `We gathered factual details and visual recordings to analyze this topic.`, duration: 6, imageTitle: 'Documentary Research' },
                    { id: '3', text: `The synthesis of our browsing agent concludes this presentation.`, duration: 5, imageTitle: 'Ending Credits' }
                ]
            };
        }
        // Map script to video project scenes
        const videoScenes = parsedScript.script.map((scene, idx) => {
            // Find corresponding image in sourceBundle, or fallback to placeholder/mock image
            const imgSource = activeSession?.sourceBundle.find(s => s.type === 'image');
            return {
                id: scene.id || String(idx + 1),
                text: scene.text,
                duration: scene.duration || 5,
                image: imgSource ? `data:image/jpeg;base64,${imgSource.content}` : '/textures/noise.png', // use noise as background
                title: scene.imageTitle || 'Scene Visual'
            };
        });
        activeSession.videoProject = {
            scenes: videoScenes,
            resolution: '1080p',
            fps: 30
        };
        notifyAgentUpdate();
        addLog('thinking', 'Video script and scene layout synthesized successfully.', 'SYNTHESIS_DONE');
        // 4. RENDER PHASE
        if (isStopping)
            return;
        activeSession.status = 'rendering';
        notifyAgentUpdate();
        addLog('thinking', 'Compiling and rendering final MP4 video output using Remotion...', 'RENDERING');
        const compiledPath = await videoService.renderVideo(activeSession.videoProject, (prog) => {
            if (activeSession) {
                addLog('thinking', `Render progress: ${Math.round(prog * 100)}%`, 'RENDERING');
            }
        });
        // 5. DONE PHASE
        activeSession.status = 'done';
        notifyAgentUpdate();
        addLog('done', `Video rendered successfully and saved to: ${compiledPath}`, 'COMPLETED');
        // Save session to SQLite database
        saveSession(activeSession);
    }
    catch (err) {
        console.error('Agent execution failed:', err);
        if (activeSession) {
            activeSession.status = 'error';
            notifyAgentUpdate();
            addLog('error', `Agent execution failed: ${err.message}`, 'ERROR');
            saveSession(activeSession);
        }
    }
}
export function getActiveSession() {
    return activeSession;
}
