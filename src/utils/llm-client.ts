import { useLLMStore } from '../store/useLLMStore';
import { CompanyProposal } from '../types/buffer';
import { PreprocessedResult } from '../types/buffer';

/**
 * 自定义错误：API Key 未配置
 */
export class LLMKeyRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LLMKeyRequiredError';
  }
}

/**
 * 自定义错误：API 调用失败
 */
export class LLMAPIError extends Error {
  constructor(message: string, public status?: number, public responseBody?: string) {
    super(message);
    this.name = 'LLMAPIError';
  }
}

/**
 * 日志工具
 */
const logger = {
  info: (msg: string, data?: unknown) => {
    console.log(`[LLM INFO] ${new Date().toISOString()} - ${msg}`, data ?? '');
  },
  error: (msg: string, data?: unknown) => {
    console.error(`[LLM ERROR] ${new Date().toISOString()} - ${msg}`, data ?? '');
  },
  debug: (msg: string, data?: unknown) => {
    console.debug(`[LLM DEBUG] ${new Date().toISOString()} - ${msg}`, data ?? '');
  },
};

/**
 * 统一的 LLM 调用函数 (拦截器模式)
 * 自动检查 API Key，抛出特定错误触发 JIT 输入框
 */
export async function callLLM(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  options?: {
    temperature?: number;
    maxTokens?: number;
  }
): Promise<string> {
  const { apiKey, apiBaseUrl, model } = useLLMStore.getState();

  logger.info('=== LLM 调用开始 ===');
  logger.info('配置信息', {
    apiBaseUrl,
    model,
    apiKeyLength: apiKey?.length ?? 0,
    apiKeyPrefix: apiKey?.slice(0, 8) ?? 'empty',
  });

  // 拦截：检查 API Key
  if (!apiKey) {
    logger.error('API Key 未配置');
    throw new LLMKeyRequiredError('API Key 未配置，请先配置 API Key');
  }

  const url = `${apiBaseUrl}/chat/completions`;
  const body = {
    model,
    messages,
    temperature: options?.temperature ?? 0.3,
    max_tokens: options?.maxTokens ?? 2048,
    response_format: { type: 'json_object' },
  };

  logger.info('请求 URL:', url);
  logger.debug('请求 Body:', JSON.stringify(body, null, 2));

  try {
    const startTime = Date.now();
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
    const duration = Date.now() - startTime;

    logger.info(`响应状态：${response.status} (${duration}ms)`);
    logger.debug('响应头:', Object.fromEntries(response.headers.entries()));

    const responseText = await response.text();
    logger.debug('原始响应:', responseText.slice(0, 500) + (responseText.length > 500 ? '...' : ''));

    if (!response.ok) {
      let errorMessage = `API 请求失败：${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage += ` - ${JSON.stringify(errorData.error)}`;
        logger.error('错误详情:', errorData);
      } catch {
        errorMessage += responseText ? ` - ${responseText}` : '';
      }
      throw new LLMAPIError(errorMessage, response.status, responseText);
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      logger.error('响应不是有效的 JSON');
      throw new LLMAPIError(`响应解析失败：${responseText.slice(0, 200)}`, response.status, responseText);
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      logger.error('LLM 返回内容为空', data);
      throw new LLMAPIError('LLM 返回内容为空', response.status, responseText);
    }

    logger.info('LLM 调用成功', {
      contentLength: content.length,
      contentPreview: content.slice(0, 100) + (content.length > 100 ? '...' : ''),
    });

    return content;
  } catch (error) {
    if (error instanceof LLMKeyRequiredError || error instanceof LLMAPIError) {
      throw error;
    }
    logger.error('请求异常:', error);
    throw new LLMAPIError(`请求异常：${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/**
 * 分析简历内容
 */
export async function analyzeResume(
  rawContent: string,
  _preprocessed: PreprocessedResult
): Promise<CompanyProposal[]> {
  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt(rawContent);

  const content = await callLLM([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]);

  try {
    // 清理可能的 Markdown 代码块标记
    const cleanedContent = cleanJsonContent(content);
    logger.debug('清理后的内容:', cleanedContent.slice(0, 200));
    
    const parsed = JSON.parse(cleanedContent);
    return mapToCompanyProposals(parsed.companies || []);
  } catch (e) {
    logger.error('JSON 解析失败', { error: e, rawContent: content.slice(0, 500) });
    throw new LLMAPIError(`LLM 返回格式解析失败：${content.slice(0, 300)}...`);
  }
}

/**
 * 清理 JSON 内容，移除 Markdown 代码块标记
 */
function cleanJsonContent(content: string): string {
  // 移除 ```json 和 ``` 标记
  let cleaned = content.trim();
  
  // 处理 ```json ... ``` 格式
  const jsonBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    cleaned = jsonBlockMatch[1].trim();
  }
  
  // 处理 ``` ... ``` 格式（没有 json 标记）
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  
  return cleaned;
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
function buildUserPrompt(rawContent: string): string {
  return `请分析以下简历内容，并提取结构化的公司和经历信息。

【原始内容】
${rawContent}

请输出 JSON 格式的结构化数据。`;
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
