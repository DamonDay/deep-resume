import { BufferItem, CompanyProposal } from './buffer';

export type ViewMode = 'directory' | 'buffer';

export interface BufferState {
  // 状态
  items: BufferItem[];
  currentView: ViewMode;
  activeBufferId: string | null;

  // Actions - 缓冲区管理
  addToBuffer: (content: string, fileName?: string) => string;
  updateBufferContent: (bufferId: string, content: string) => void;
  discard: (bufferId: string) => void;
  clearAll: () => void;

  // Actions - 分析
  setAnalyzing: (bufferId: string) => void;
  setAnalysisResult: (bufferId: string, companies: CompanyProposal[]) => void;

  // Actions - 视图控制
  switchView: (mode: ViewMode) => void;
  setActiveBuffer: (bufferId: string | null) => void;

  // Getters
  hasUnsavedItems: () => boolean;
  getItemById: (bufferId: string) => BufferItem | undefined;
}
