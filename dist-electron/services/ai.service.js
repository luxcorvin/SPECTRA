// electron/services/ai.service.ts
import { getSetting } from './db.service.js';
export async function completeAI(provider, messages) {
    const apiKey = getSetting(`${provider.toUpperCase()}_API_KEY`, '');
    if (!apiKey) {
        console.log(`No API key found for ${provider}. Running in Simulation Mode.`);
        return getSimulatedResponse(messages);
    }
    try {
        if (provider.toLowerCase() === 'openai') {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o',
                    messages
                })
            });
            const data = await response.json();
            return data.choices[0].message.content;
        }
        else if (provider.toLowerCase() === 'anthropic') {
            // Map OpenAI messages format to Anthropic
            const systemMessage = messages.find(m => m.role === 'system');
            const userMessages = messages.filter(m => m.role !== 'system').map(m => ({
                role: m.role,
                content: m.content
            }));
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: 'claude-3-5-sonnet-20240620',
                    max_tokens: 4000,
                    system: systemMessage ? systemMessage.content : undefined,
                    messages: userMessages
                })
            });
            const data = await response.json();
            return data.content[0].text;
        }
        else if (provider.toLowerCase() === 'gemini') {
            // Gemini format
            const contents = messages.map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ contents })
            });
            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        }
        throw new Error(`Unsupported AI provider: ${provider}`);
    }
    catch (err) {
        console.error(`AI call to ${provider} failed, falling back to Simulation Mode:`, err);
        return getSimulatedResponse(messages);
    }
}
export async function streamCompleteAI(provider, messages, onChunk) {
    const apiKey = getSetting(`${provider.toUpperCase()}_API_KEY`, '');
    if (!apiKey) {
        // Simulate streaming by breaking the simulated response into words
        const responseText = getSimulatedResponse(messages);
        const words = responseText.split(' ');
        for (let i = 0; i < words.length; i++) {
            onChunk(words[i] + ' ');
            await new Promise(resolve => setTimeout(resolve, 80));
        }
        return;
    }
    // Fallback to completeAI if stream connection fails, streaming can be verbose
    try {
        const text = await completeAI(provider, messages);
        const chunks = text.split(/(?<=[\s,;.])/);
        for (const chunk of chunks) {
            onChunk(chunk);
            await new Promise(resolve => setTimeout(resolve, 30));
        }
    }
    catch (err) {
        const text = getSimulatedResponse(messages);
        onChunk(text);
    }
}
// Generate highly relevant simulated content based on keywords
function getSimulatedResponse(messages) {
    const userMessage = messages.find(m => m.role === 'user')?.content || '';
    const text = userMessage.toLowerCase();
    // 1. Sumerian Kings
    if (text.includes('sumerian') || text.includes('king')) {
        return JSON.stringify({
            plan: [
                { type: 'navigate', url: 'https://en.wikipedia.org/wiki/Sumerian_King_List' },
                { type: 'extract', selector: '#mw-content-text' },
                { type: 'highlight', selector: 'table.wikitable', category: 'KEY FACT' },
                { type: 'type', selector: '#search', text: 'Alulim' }
            ],
            script: [
                { id: '1', text: 'Deep in the sands of modern-day Iraq lies the Sumerian King List, an ancient clay tablet recording dynasties that ruled for tens of thousands of years.', duration: 5 },
                { id: '2', text: 'Before the great flood, kings like Alulim and Alalngar were said to have reigned for eight sars—equal to twenty-eight thousand, eight hundred years.', duration: 6 },
                { id: '3', text: 'Is this list historical truth, or mythological exaggeration? Archaeologists still debate the origins of humanity\'s first recorded empire.', duration: 5 }
            ],
            scenes: [
                { id: '1', title: 'Clay Tablet of Sumerian Kings', url: 'https://en.wikipedia.org/wiki/Sumerian_King_List' },
                { id: '2', title: 'Ancient Mesopotamian Ruins', url: 'https://en.wikipedia.org/wiki/Eridu' },
                { id: '3', title: 'Cuneiform Script closeup', url: 'https://en.wikipedia.org/wiki/Cuneiform' }
            ]
        });
    }
    // 2. Quantum Entanglement
    if (text.includes('quantum') || text.includes('entanglement') || text.includes('physics')) {
        return JSON.stringify({
            plan: [
                { type: 'navigate', url: 'https://en.wikipedia.org/wiki/Quantum_entanglement' },
                { type: 'extract', selector: '.mw-parser-output' },
                { type: 'highlight', selector: 'p:nth-of-type(3)', category: 'KEY FACT' }
            ],
            script: [
                { id: '1', text: 'Quantum entanglement is a physical phenomenon that occurs when a pair of particles are generated, interact, or share spatial proximity.', duration: 5 },
                { id: '2', text: 'Einstein famously called this "spooky action at a distance," because changing one particle instantly affects the other, regardless of separation.', duration: 6 },
                { id: '3', text: 'Today, it forms the foundation of quantum computing and encryption, paving the way for the future of information security.', duration: 5 }
            ],
            scenes: [
                { id: '1', title: 'Quantum Particles Orbiting', url: 'https://en.wikipedia.org/wiki/Quantum_mechanics' },
                { id: '2', title: 'Spooky Action concept art', url: 'https://en.wikipedia.org/wiki/Albert_Einstein' },
                { id: '3', title: 'Quantum Computer Core', url: 'https://en.wikipedia.org/wiki/Quantum_computing' }
            ]
        });
    }
    // 3. Ancient Rome
    if (text.includes('rome') || text.includes('roman') || text.includes('history')) {
        return JSON.stringify({
            plan: [
                { type: 'navigate', url: 'https://en.wikipedia.org/wiki/History_of_Rome' },
                { type: 'extract', selector: 'h2' },
                { type: 'highlight', selector: 'img[alt="Colosseum"]', category: 'VISUAL ASSET' }
            ],
            script: [
                { id: '1', text: 'Founded in 753 BC by Romulus, Rome grew from a tiny agricultural community into one of the largest empires of the ancient world.', duration: 5 },
                { id: '2', text: 'Under the republic, Rome expanded its dominion, building colossal arenas like the Colosseum and mastering military engineering.', duration: 6 },
                { id: '3', text: 'Even after its fall, the architecture, laws, and language of Rome continue to shape Western civilization today.', duration: 5 }
            ],
            scenes: [
                { id: '1', title: 'Founding of Rome painting', url: 'https://en.wikipedia.org/wiki/Founding_of_Rome' },
                { id: '2', title: 'The Colosseum interior', url: 'https://en.wikipedia.org/wiki/Colosseum' },
                { id: '3', title: 'Roman Legion banners', url: 'https://en.wikipedia.org/wiki/Roman_legion' }
            ]
        });
    }
    // Default fallback
    return JSON.stringify({
        plan: [
            { type: 'navigate', url: 'https://www.google.com' },
            { type: 'type', selector: 'textarea', text: 'AI Agent Video' },
            { type: 'click', selector: 'input[value="Google Search"]' }
        ],
        script: [
            { id: '1', text: 'This is SPECTRA, the AI browser agent that converts prompts into animated video assets.', duration: 5 },
            { id: '2', text: 'By scanning the web and extracting valuable information, it synthesizes scripts and automates visual scene compositions.', duration: 6 },
            { id: '3', text: 'Creating videos has never been more straightforward. Design, record, and render with ease.', duration: 5 }
        ],
        scenes: [
            { id: '1', title: 'SPECTRA Interface Overview', url: 'https://spectra-agent.ai' },
            { id: '2', title: 'Data Extraction Dashboard', url: 'https://spectra-agent.ai/dashboard' },
            { id: '3', title: 'Render Queue complete', url: 'https://spectra-agent.ai/render' }
        ]
    });
}
