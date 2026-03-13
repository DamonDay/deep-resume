import { create } from 'zustand';

export interface AppState {
  // LLM 相关 UI 状态
  isAPIKeyModalOpen: boolean;
  isSettingsPopoverOpen: boolean;
  pendingAction: (() => void) | null; // JIT 拦截后待执行的操作

  // Actions
  openAPIKeyModal: (onSubmit?: () => void) => void;
  closeAPIKeyModal: () => void;
  toggleSettingsPopover: () => void;
  closeSettingsPopover: () => void;
  setPendingAction: (action: (() => void) | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isAPIKeyModalOpen: false,
  isSettingsPopoverOpen: false,
  pendingAction: null,

  openAPIKeyModal: (onSubmit) => {
    set({ isAPIKeyModalOpen: true, pendingAction: onSubmit || null });
  },

  closeAPIKeyModal: () => {
    set({ isAPIKeyModalOpen: false, pendingAction: null });
  },

  toggleSettingsPopover: () => {
    set((state) => ({ isSettingsPopoverOpen: !state.isSettingsPopoverOpen }));
  },

  closeSettingsPopover: () => {
    set({ isSettingsPopoverOpen: false });
  },

  setPendingAction: (action) => {
    set({ pendingAction: action });
  },
}));
