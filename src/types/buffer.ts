// 缓冲区数据项
export interface BufferItem {
  id: string;
  status: 'draft' | 'analyzing' | 'ready' | 'saved';
  rawContent: string;
  fileName?: string;
  preprocessed?: PreprocessedResult;
  parsedCompanies: CompanyProposal[];
  createdAt: Date;
  updatedAt: Date;
}

// AI 前置粗剪结果
export interface PreprocessedResult {
  detectedCompanies: string[];
  timeRanges: string[];
  chunks: ContentChunk[];
}

// 内容块
export interface ContentChunk {
  type: 'company_intro' | 'experience' | 'other';
  content: string;
  metadata?: {
    company?: string;
    timeRange?: string;
  };
}

// 公司提案 (LLM 生成)
export interface CompanyProposal {
  id: string;
  name: string;
  description?: string;
  experiences: ExperienceProposal[];
}

// 经历提案 (LLM 生成)
export interface ExperienceProposal {
  id: string;
  title: string;
  content: string;
  confidence?: number;
}
