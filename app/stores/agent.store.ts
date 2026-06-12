// app/stores/agent.store.ts
import { create } from 'zustand';

export interface AgentStep {
  id: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
}

export interface SourceItem {
  id: string;
  type: 'text' | 'image';
  title: string;
  content: string;
  category: 'KEY FACT' | 'VISUAL ASSET' | 'REFERENCE' | 'QUOTE';
}

export interface AgentLog {
  timestamp: string;
  type: 'thinking' | 'navigating' | 'extracting' | 'done' | 'error';
  description: string;
  status: string;
}

export interface AgentSession {
  id: string;
  prompt: string;
  status: 'idle' | 'planning' | 'executing' | 'collecting' | 'synthesizing' | 'rendering' | 'done' | 'error';
  steps: AgentStep[];
  currentStep: number;
  sourceBundle: SourceItem[];
  videoProject: any | null;
  logs: AgentLog[];
}

interface AgentState {
  session: AgentSession | null;
  setSession: (session: AgentSession | null) => void;
  startAgent: (prompt: string) => Promise<void>;
  stopAgent: () => Promise<void>;
  initAgent: () => Promise<void>;
}

export const useAgentStore = create<AgentState>((set, get) => {
  // Listen to agent updates from Electron main
  if (typeof window !== 'undefined' && (window as any).spectra) {
    // Initial fetch
    (window as any).spectra.agent.getStatus().then((status: AgentSession | null) => {
      set({ session: status });
    });

    // Handle real-time updates
    (window as any).spectra.agent.onUpdate((session: AgentSession) => {
      set({ session });
    });
  }

  return {
    session: null,

    setSession: (session) => set({ session }),

    startAgent: async (prompt) => {
      // Set local planning state immediately for visual responsiveness
      set({
        session: {
          id: 'temp',
          prompt,
          status: 'planning',
          steps: [],
          currentStep: 0,
          sourceBundle: [],
          videoProject: null,
          logs: [
            {
              timestamp: new Date().toLocaleTimeString(),
              type: 'thinking',
              description: `Initializing agent workflow for: "${prompt}"`,
              status: 'START'
            }
          ]
        }
      });
      await (window as any).spectra.agent.start(prompt);
    },

    stopAgent: async () => {
      await (window as any).spectra.agent.stop();
    },

    initAgent: async () => {
      const status = await (window as any).spectra.agent.getStatus();
      set({ session: status });
    }
  };
});
