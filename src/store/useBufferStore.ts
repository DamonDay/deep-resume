import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { BufferState } from '../types/store';
import { BufferItem, CompanyProposal } from '../types/buffer';

export const useBufferStore = create<BufferState>((set, get) => ({
  // 初始状态
  items: [],
  currentView: 'directory',
  activeBufferId: null,

  // Actions - 缓冲区管理
  addToBuffer: (content: string, fileName?: string) => {
    const newItem: BufferItem = {
      id: uuidv4(),
      status: 'draft',
      rawContent: content,
      fileName,
      parsedCompanies: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    set((state) => ({
      items: [...state.items, newItem],
      currentView: 'buffer',
      activeBufferId: newItem.id,
    }));

    return newItem.id;
  },

  updateBufferContent: (bufferId: string, content: string) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === bufferId
          ? { ...item, rawContent: content, updatedAt: new Date() }
          : item
      ),
    }));
  },

  discard: (bufferId: string) => {
    set((state) => {
      const newItems = state.items.filter((item) => item.id !== bufferId);
      return {
        items: newItems,
        activeBufferId:
          state.activeBufferId === bufferId
            ? newItems.length > 0
              ? newItems[0].id
              : null
            : state.activeBufferId,
      };
    });
  },

  clearAll: () => {
    set({ items: [], activeBufferId: null, currentView: 'directory' });
  },

  // Actions - 分析
  setAnalyzing: (bufferId: string) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === bufferId
          ? { ...item, status: 'analyzing', updatedAt: new Date() }
          : item
      ),
    }));
  },

  setAnalysisResult: (bufferId: string, companies: CompanyProposal[]) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === bufferId
          ? {
              ...item,
              status: 'ready',
              parsedCompanies: companies,
              updatedAt: new Date(),
            }
          : item
      ),
    }));
  },

  // Actions - 视图控制
  switchView: (mode: 'directory' | 'buffer') => {
    set({ currentView: mode });
  },

  setActiveBuffer: (bufferId: string | null) => {
    set({ activeBufferId: bufferId });
  },

  // Getters
  hasUnsavedItems: () => {
    return get().items.some((item) => item.status === 'ready');
  },

  getItemById: (bufferId: string) => {
    return get().items.find((item) => item.id === bufferId);
  },
}));
