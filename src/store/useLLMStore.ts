import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LLMConfig {
  apiKey: string;
  apiBaseUrl: string;
  model: string;
}

export interface LLMState extends LLMConfig {
  // 状态标记
  isConfigured: boolean;

  // Actions
  setApiKey: (apiKey: string) => void;
  setApiBaseUrl: (baseUrl: string) => void;
  setModel: (model: string) => void;
  updateConfig: (config: Partial<LLMConfig>) => void;
  clearConfig: () => void;
}

const DEFAULT_CONFIG: LLMConfig = {
  apiKey: '',
  apiBaseUrl: 'http://localhost:5173/api/llm', // 开发环境使用本地代理
  model: 'qwen3.5-plus',
};

export const useLLMStore = create<LLMState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      isConfigured: false,

      setApiKey: (apiKey: string) => {
        set({ apiKey, isConfigured: apiKey.length > 0 && get().isConfigured });
      },

      setApiBaseUrl: (baseUrl: string) => {
        set({ apiBaseUrl: baseUrl });
      },

      setModel: (model: string) => {
        set({ model });
      },

      updateConfig: (config: Partial<LLMConfig>) => {
        set((state) => ({
          ...config,
          isConfigured: (config.apiKey ?? state.apiKey).length > 0,
        }));
      },

      clearConfig: () => {
        set({ ...DEFAULT_CONFIG, isConfigured: false });
      },
    }),
    {
      name: 'llm-config',
      partialize: (state) => ({
        apiKey: state.apiKey,
        apiBaseUrl: state.apiBaseUrl,
        model: state.model,
      }),
    }
  )
);
