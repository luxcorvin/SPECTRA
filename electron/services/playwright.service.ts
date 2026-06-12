// electron/services/playwright.service.ts
import { chromium, Browser, BrowserContext, Page, CDPSession } from 'playwright';
import { BrowserWindow } from 'electron';
import path from 'path';

export interface Tab {
  id: string;
  url: string;
  title: string;
  favicon: string;
  zoomLevel: number;
}

let browser: Browser | null = null;
let context: BrowserContext | null = null;
let tabs: Tab[] = [];
const pageMap = new Map<string, Page>();
let activeTabId: string | null = null;
let activeCdpSession: CDPSession | null = null;
let mainWindow: BrowserWindow | null = null;

// LLM Automation selector configurations
export interface LLMWebTarget {
  name: string;
  url: string;
  inputSelector: string;
  submitSelector: string;
  responseSelector: string;
  streamIndicator?: string;
}

export const LLM_TARGETS: Record<string, LLMWebTarget> = {
  chatgpt: {
    name: 'ChatGPT',
    url: 'https://chat.openai.com',
    inputSelector: '#prompt-textarea',
    submitSelector: 'button[data-testid="send-button"]',
    responseSelector: '.markdown.prose',
    streamIndicator: 'button[data-testid="stop-button"]'
  },
  claude: {
    name: 'Claude.ai',
    url: 'https://claude.ai',
    inputSelector: 'div[contenteditable="true"]',
    submitSelector: 'button[aria-label="Send Message"]',
    responseSelector: '.font-claude-message',
    streamIndicator: 'button[aria-label="Stop generating"]'
  },
  gemini: {
    name: 'Gemini',
    url: 'https://gemini.google.com',
    inputSelector: 'textarea[placeholder*="Ask Gemini"]',
    submitSelector: 'button[aria-label="Send message"]',
    responseSelector: 'message-content',
    streamIndicator: '.generating-indicator'
  }
};

export function setMainWindow(win: BrowserWindow) {
  mainWindow = win;
}

export async function initBrowser() {
  if (browser) return;

  console.log('Initializing Playwright Chromium...');
  browser = await chromium.launch({
    headless: false, // Must be false so it runs a full visual browser page
    args: ['--disable-blink-features=AutomationControlled'] // Avoid detection
  });

  context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });

  // Create initial tab
  await createNewTab('about:blank');
}

export async function closeBrowser() {
  if (activeCdpSession) {
    await activeCdpSession.detach().catch(() => {});
    activeCdpSession = null;
  }
  if (context) {
    await context.close();
    context = null;
  }
  if (browser) {
    await browser.close();
    browser = null;
  }
  tabs = [];
  pageMap.clear();
  activeTabId = null;
}

export async function createNewTab(url: string = 'about:blank'): Promise<string> {
  if (!context) await initBrowser();
  if (!context) throw new Error('Failed to initialize browser context');

  const page = await context.newPage();
  const id = Math.random().toString(36).substring(7);

  // Setup tab metadata
  const tab: Tab = {
    id,
    url: url === 'about:blank' ? 'spectra://newtab' : url,
    title: url === 'about:blank' ? 'New Tab' : 'Loading...',
    favicon: '',
    zoomLevel: 1.0
  };

  tabs.push(tab);
  pageMap.set(id, page);
  activeTabId = id;

  // Listen to page navigation to update URL, title, and favicon
  page.on('framenavigated', async (frame) => {
    if (frame === page.mainFrame()) {
      const currentUrl = page.url();
      tab.url = currentUrl === 'about:blank' ? 'spectra://newtab' : currentUrl;
      tab.title = await page.title().catch(() => 'New Tab');
      
      // Resolve favicon
      try {
        const hostname = new URL(currentUrl).hostname;
        tab.favicon = `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`;
      } catch {
        tab.favicon = '';
      }

      // Notify renderer of tabs update
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('browser:tabs-updated', tabs);
      }
    }
  });

  // Start navigation
  if (url && url !== 'about:blank') {
    await navigateTab(id, url);
  } else {
    // Notify renderer immediately for blank tab
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('browser:tabs-updated', tabs);
    }
  }

  // Stream this new tab
  await startScreencast(id);

  return id;
}

export async function closeTab(id: string): Promise<void> {
  const page = pageMap.get(id);
  if (page) {
    await page.close();
    pageMap.delete(id);
  }

  const index = tabs.findIndex(t => t.id === id);
  if (index >= 0) {
    tabs.splice(index, 1);
  }

  if (activeTabId === id) {
    if (tabs.length > 0) {
      // Switch to the next available tab
      const nextIndex = Math.min(index, tabs.length - 1);
      activeTabId = tabs[nextIndex].id;
      await startScreencast(activeTabId);
    } else {
      activeTabId = null;
      if (activeCdpSession) {
        await activeCdpSession.detach().catch(() => {});
        activeCdpSession = null;
      }
      // Create a new blank tab if no tabs are left
      await createNewTab('about:blank');
    }
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('browser:tabs-updated', tabs);
  }
}

export async function switchTab(id: string): Promise<void> {
  if (!pageMap.has(id)) return;
  activeTabId = id;
  await startScreencast(id);

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('browser:tabs-updated', tabs);
  }
}

export function getTabsList(): Tab[] {
  return tabs;
}

export function getActiveTab(): Page | null {
  if (!activeTabId) return null;
  return pageMap.get(activeTabId) || null;
}

export function getActiveTabId(): string | null {
  return activeTabId;
}

// Start CDP screencast on active tab
async function startScreencast(tabId: string) {
  const page = pageMap.get(tabId);
  if (!page) return;

  if (activeCdpSession) {
    try {
      await activeCdpSession.detach();
    } catch {}
    activeCdpSession = null;
  }

  try {
    const client = await page.context().newCDPSession(page);
    activeCdpSession = client;
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 65 });
    
    client.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      if (activeTabId === tabId && mainWindow && !mainWindow.isDestroyed()) {
        const buffer = Buffer.from(data, 'base64');
        mainWindow.webContents.send('browser:frame', buffer.buffer);
      }
      client.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
  } catch (err) {
    console.error(`Failed to start CDP screencast on tab ${tabId}:`, err);
  }
}

// Navigation & Interactivity helpers
export async function navigateTab(id: string, url: string): Promise<void> {
  const page = pageMap.get(id);
  if (!page) return;

  let targetUrl = url;
  if (!/^https?:\/\//i.test(url) && url !== 'about:blank') {
    targetUrl = 'https://' + url;
  }

  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(err => {
    console.warn(`Navigation to ${url} failed or timed out:`, err.message);
  });
}

export async function clickSelector(selector: string | { x: number, y: number }): Promise<void> {
  const page = getActiveTab();
  if (!page) return;

  if (typeof selector === 'object') {
    // Coordinate click
    await page.mouse.click(selector.x, selector.y);
  } else {
    // DOM selector click
    await page.click(selector, { timeout: 5000 });
  }
}

export async function typeSelector(selector: string, text: string): Promise<void> {
  const page = getActiveTab();
  if (!page) return;
  await page.fill(selector, text, { timeout: 5000 });
}

export async function scrollPage(x: number, y: number): Promise<void> {
  const page = getActiveTab();
  if (!page) return;
  await page.evaluate(({ dx, dy }) => {
    window.scrollBy(dx, dy);
  }, { dx: x, dy: y });
}

export async function zoomTab(level: number): Promise<void> {
  const page = getActiveTab();
  if (!page) return;
  const tab = tabs.find(t => t.id === activeTabId);
  if (tab) {
    tab.zoomLevel = level;
  }
  
  // Apply zoom on page via CSS transforms
  await page.evaluate((z) => {
    document.body.style.transform = `scale(${z})`;
    document.body.style.transformOrigin = 'top left';
    document.body.style.width = `${100 / z}%`;
  }, level);

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('browser:tabs-updated', tabs);
  }
}

export async function capturePageScreenshot(region?: { x: number, y: number, width: number, height: number }): Promise<string> {
  const page = getActiveTab();
  if (!page) return '';

  let buffer: Buffer;
  if (region) {
    buffer = await page.screenshot({
      clip: region,
      type: 'jpeg',
      quality: 80
    });
  } else {
    buffer = await page.screenshot({
      type: 'jpeg',
      quality: 80
    });
  }

  return buffer.toString('base64');
}

export async function extractDOMContent(selector: string): Promise<any> {
  const page = getActiveTab();
  if (!page) return { text: '', html: '' };

  try {
    const result = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return { text: '', html: '' };
      return {
        text: (el as HTMLElement).innerText || '',
        html: el.innerHTML || ''
      };
    }, selector);
    return result;
  } catch (err: any) {
    console.error('Extraction failed:', err);
    return { text: `Extraction failed: ${err.message}`, html: '' };
  }
}

export async function highlightElement(selector: string, category: string): Promise<void> {
  const page = getActiveTab();
  if (!page) return;

  const categoryColors: Record<string, string> = {
    'KEY FACT': '#00D4FF',     // Photon Cyan
    'VISUAL ASSET': '#E8B84B', // Amber Gold
    'REFERENCE': '#7B6CF6',    // Electric Violet
    'QUOTE': '#FF6B9D'         // Signal Rose
  };

  const color = categoryColors[category] || '#7B6CF6';

  await page.evaluate(({ sel, cat, col }) => {
    const el = document.querySelector(sel) as HTMLElement;
    if (!el) return;

    // Apply glowing crystalline outline
    el.style.outline = `3px solid ${col}`;
    el.style.boxShadow = `0 0 15px ${col}`;
    el.style.position = 'relative';

    // Append label
    const labelId = `spectra-highlight-label-${cat.replace(/\s+/g, '-')}`;
    let label = document.getElementById(labelId);
    if (!label) {
      label = document.createElement('div');
      label.id = labelId;
      label.style.position = 'absolute';
      label.style.top = '-22px';
      label.style.left = '0';
      label.style.backgroundColor = col;
      label.style.color = '#04040A';
      label.style.fontSize = '9px';
      label.style.fontWeight = 'bold';
      label.style.padding = '2px 6px';
      label.style.borderRadius = '4px';
      label.style.zIndex = '99999';
      label.style.fontFamily = 'sans-serif';
      label.innerText = cat;
      el.appendChild(label);
    }
  }, { sel: selector, cat: category, col: color });
}

export async function clearAllHighlights(): Promise<void> {
  const page = getActiveTab();
  if (!page) return;

  await page.evaluate(() => {
    const elements = document.querySelectorAll('*') as NodeListOf<HTMLElement>;
    elements.forEach(el => {
      if (el.style.outline && el.style.outline.includes('solid')) {
        el.style.outline = '';
        el.style.boxShadow = '';
      }
    });

    // Remove labels
    const labels = document.querySelectorAll('[id^="spectra-highlight-label-"]');
    labels.forEach(l => l.remove());
  });
}

// LLM Web Interface Operator Action
export async function automateLLMChat(provider: string, prompt: string): Promise<string> {
  const target = LLM_TARGETS[provider.toLowerCase()];
  if (!target) throw new Error(`Unknown LLM provider target: ${provider}`);

  // Create a new tab for this LLM chat automation
  const tabId = await createNewTab(target.url);
  const page = pageMap.get(tabId)!;

  try {
    // Wait for the input field to be visible
    await page.waitForSelector(target.inputSelector, { timeout: 15000 });

    // Focus input and type the prompt
    await page.click(target.inputSelector);
    await page.fill(target.inputSelector, prompt);

    // Press enter or click submit
    await page.click(target.submitSelector);

    // Wait for stream to finish
    if (target.streamIndicator) {
      // Wait for stream to start (e.g. stop button appears)
      try {
        await page.waitForSelector(target.streamIndicator, { state: 'visible', timeout: 5000 });
        // Wait for stream to end (e.g. stop button disappears / switches back)
        await page.waitForSelector(target.streamIndicator, { state: 'hidden', timeout: 60000 });
      } catch {
        // Fallback wait
        await page.waitForTimeout(5000);
      }
    } else {
      // Standard timeout delay if no stream indicator is set
      await page.waitForTimeout(8000);
    }

    // Extract the latest response
    const responses = await page.locator(target.responseSelector).all();
    if (responses.length > 0) {
      const lastResponse = responses[responses.length - 1];
      const text = await lastResponse.innerText();
      
      // Close the LLM tab to keep it clean
      await closeTab(tabId);
      
      return text;
    } else {
      throw new Error('Could not extract responses from the chat DOM.');
    }
  } catch (err: any) {
    console.error(`LLM Web Chat automation failed for ${target.name}:`, err);
    throw new Error(`Automation error on ${target.name}: ${err.message}. Make sure you are logged into the web interface.`);
  }
}
