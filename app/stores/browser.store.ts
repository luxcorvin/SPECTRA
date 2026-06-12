// app/stores/browser.store.ts
import { create } from 'zustand';

export interface Tab {
  id: string;
  url: string;
  title: string;
  favicon: string;
  zoomLevel: number;
}

interface BrowserState {
  tabs: Tab[];
  activeTabId: string | null;
  urlInput: string;
  isHighlightMode: boolean;
  
  // Actions
  setTabs: (tabs: Tab[]) => void;
  setActiveTabId: (id: string | null) => void;
  setUrlInput: (url: string) => void;
  toggleHighlightMode: () => void;
  
  // IPC Wrappers
  initBrowser: () => Promise<void>;
  navigate: (url: string) => Promise<void>;
  newTab: (url?: string) => Promise<string>;
  closeTab: (id: string) => Promise<void>;
  switchTab: (id: string) => Promise<void>;
  setZoom: (level: number) => Promise<void>;
  highlight: (selector: string, category: string) => Promise<void>;
  clearHighlights: () => Promise<void>;
}

export const useBrowserStore = create<BrowserState>((set, get) => {
  // Listen to tabs update events from Electron main
  if (typeof window !== 'undefined' && (window as any).spectra) {
    (window as any).spectra.browser.getTabs().then((initialTabs: Tab[]) => {
      set({ tabs: initialTabs });
      const active = initialTabs.find(t => t.zoomLevel !== undefined); // find active or first
      if (active) {
        set({ activeTabId: active.id, urlInput: active.url });
      }
    });

    // Handle updates pushed from main process
    (window as any).spectra?.browser?.onTabsUpdated((updatedTabs: Tab[]) => {
      set({ tabs: updatedTabs });
      const currentActiveId = get().activeTabId;
      const activeTab = updatedTabs.find(t => t.id === currentActiveId);
      if (activeTab) {
        set({ urlInput: activeTab.url });
      }
    });
  }

  return {
    tabs: [],
    activeTabId: null,
    urlInput: '',
    isHighlightMode: false,

    setTabs: (tabs) => set({ tabs }),
    setActiveTabId: (activeTabId) => {
      set({ activeTabId });
      const activeTab = get().tabs.find(t => t.id === activeTabId);
      if (activeTab) {
        set({ urlInput: activeTab.url });
      }
    },
    setUrlInput: (urlInput) => set({ urlInput }),
    toggleHighlightMode: () => set((state) => ({ isHighlightMode: !state.isHighlightMode })),

    initBrowser: async () => {
      const initialTabs = await (window as any).spectra.browser.getTabs();
      set({ tabs: initialTabs });
      if (initialTabs.length > 0 && !get().activeTabId) {
        set({ activeTabId: initialTabs[0].id, urlInput: initialTabs[0].url });
      }
    },

    navigate: async (url) => {
      set({ urlInput: url });
      await (window as any).spectra.browser.navigate(url);
    },

    newTab: async (url) => {
      const tabId = await (window as any).spectra.browser.newTab(url);
      set({ activeTabId: tabId, urlInput: url || '' });
      return tabId;
    },

    closeTab: async (id) => {
      await (window as any).spectra.browser.closeTab(id);
    },

    switchTab: async (id) => {
      set({ activeTabId: id });
      await (window as any).spectra.browser.switchTab(id);
      const activeTab = get().tabs.find(t => t.id === id);
      if (activeTab) {
        set({ urlInput: activeTab.url });
      }
    },

    setZoom: async (level) => {
      await (window as any).spectra.browser.zoom(level);
    },

    highlight: async (selector, category) => {
      await (window as any).spectra.browser.highlight(selector, category);
    },

    clearHighlights: async () => {
      await (window as any).spectra.browser.clearHighlights();
    }
  };
});
