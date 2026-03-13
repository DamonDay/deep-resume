import { CompanyProposal, PreprocessedResult } from '../types/buffer';
import { db } from '../db';

export interface LLMConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

/**
 * 调用 LLM 进行简历结构解析
 */
export async function analyzeResumeWithLLM(
  rawContent: string,
  preprocessed: PreprocessedResult,
  config: LLMConfig
): Promise<CompanyProposal[]> {
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(rawContent, preprocessed);

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LLM API 请求失败：${response.status} - ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error('LLM 返回内容为空');
  }

  try {
    const parsed = JSON.parse(content);
    return mapToCompanyProposals(parsed.companies || []);
  } catch (e) {
    throw new Error(`LLM 返回格式解析失败：${content}`);
  }
}

/**
 * 构建 System Prompt
 */
function buildSystemPrompt(): string {
  return `你是一位专业的简历信息抽取专家。你的任务是从用户的原始 Markdown 文本中，识别出公司/组织经历和具体的项目/工作经历，并以结构化的 JSON 格式输出。

输出格式要求：
{
  "companies": [
    {
      "name": "公司名称",
      "description": "公司描述 (如有)",
      "experiences": [
        {
          "title": "职位/项目名称",
          "content": "具体经历内容 (Markdown 格式)"
        }
      ]
    }
  ]
}

注意事项：
1. 按时间顺序或重要性组织公司
2. 同一家公司的多段经历应合并
3. 保持原文的 Markdown 格式
4. 如果某些信息不明确，保持合理推断
5. 只输出 JSON，不要输出其他解释性文字`;
}

/**
 * 构建 User Prompt
 */
function buildUserPrompt(rawContent: string, preprocessed: PreprocessedResult): string {
  const summary = buildPreprocessSummary(preprocessed);

  return `请分析以下简历内容，并提取结构化的公司和经历信息。

【预处理信息】
${summary}

【原始内容】
${rawContent}

请输出 JSON 格式的结构化数据。`;
}

/**
 * 构建预处理摘要
 */
function buildPreprocessSummary(preprocessed: PreprocessedResult): string {
  const parts: string[] = [];

  if (preprocessed.detectedCompanies.length > 0) {
    parts.push(`识别到公司：${preprocessed.detectedCompanies.join('、')}`);
  }

  if (preprocessed.timeRanges.length > 0) {
    parts.push(`时间段：${preprocessed.timeRanges.join('、')}`);
  }

  const expCount = preprocessed.chunks.filter((c) => c.type === 'experience').length;
  if (expCount > 0) {
    parts.push(`经历段落：${expCount} 段`);
  }

  return parts.join('\n') || '无明显结构特征';
}

/**
 * 将 LLM 返回的数据映射为 CompanyProposal
 */
function mapToCompanyProposals(companies: any[]): CompanyProposal[] {
  return companies.map((company, index) => ({
    id: `llm-${index}-${Date.now()}`,
    name: company.name || '未知公司',
    description: company.description,
    experiences: (company.experiences || []).map((exp: any, expIndex: number) => ({
      id: `llm-exp-${index}-${expIndex}-${Date.now()}`,
      title: exp.title || '无标题',
      content: exp.content || '',
      confidence: 1.0,
    })),
  }));
}

/**
 * 从本地存储获取 LLM 配置
 */
export async function getLLMConfig(): Promise<LLMConfig | null> {
  const settings = await db.settings.toArray();
  if (settings.length === 0) {
    return null;
  }

  const s = settings[0];
  return {
    apiKey: s.apiKey,
    baseUrl: s.apiBaseUrl || 'https://api.openai.com/v1',
    model: s.model || 'gpt-3.5-turbo',
  };
}
