import { PreprocessedResult, ContentChunk } from '../types/buffer';

// 常见公司关键词 (可扩展)
const COMPANY_KEYWORDS = [
  '阿里巴巴',
  '腾讯',
  '字节跳动',
  '百度',
  '美团',
  '京东',
  '网易',
  '华为',
  '小米',
  '快手',
  '拼多多',
  '谷歌',
  '微软',
  '亚马逊',
  'Meta',
  '苹果',
];

// 时间范围正则
const TIME_RANGE_REGEX = /\b(?:20\d{2}[-~至](?:20\d{2}|至今|Present)|\d+[年个]月?半?)\b/g;

// 公司识别正则
const COMPANY_REGEX = /(?:就职于 | 任职于 | 入职 | @|工作于)\s*([^\n,，.]+)/g;

// 标题识别正则 (Markdown 标题)
const MARKDOWN_TITLE_REGEX = /^(#{1,3})\s+(.+)$/gm;

/**
 * AI 前置粗剪 - 本地规则引擎
 * 在调用 LLM 之前，先进行一轮预处理，减少 Token 消耗
 */
export function preprocessMarkdown(content: string): PreprocessedResult {
  // 1. 移除 YAML Front Matter
  const withoutFrontMatter = removeFrontMatter(content);

  // 2. 识别公司
  const detectedCompanies = extractCompanies(withoutFrontMatter);

  // 3. 识别时间范围
  const timeRanges = extractTimeRanges(withoutFrontMatter);

  // 4. 按内容块切分
  const chunks = splitIntoChunks(withoutFrontMatter);

  return {
    detectedCompanies,
    timeRanges,
    chunks,
  };
}

/**
 * 移除 YAML Front Matter
 */
function removeFrontMatter(content: string): string {
  const frontMatterRegex = /^---\n[\s\S]*?\n---\n/;
  return content.replace(frontMatterRegex, '');
}

/**
 * 识别公司名称
 */
function extractCompanies(content: string): string[] {
  const companies = new Set<string>();

  // 从「就职于 XXX」格式提取
  const companyMatches = content.matchAll(COMPANY_REGEX);
  for (const match of companyMatches) {
    companies.add(match[1].trim());
  }

  // 从关键词匹配
  for (const keyword of COMPANY_KEYWORDS) {
    if (content.includes(keyword)) {
      companies.add(keyword);
    }
  }

  return Array.from(companies);
}

/**
 * 识别时间范围
 */
function extractTimeRanges(content: string): string[] {
  const matches = content.match(TIME_RANGE_REGEX);
  return matches ? Array.from(new Set(matches)) : [];
}

/**
 * 将内容切分为块
 */
function splitIntoChunks(content: string): ContentChunk[] {
  const chunks: ContentChunk[] = [];

  // 按 Markdown 标题切分
  const sections = content.split(MARKDOWN_TITLE_REGEX);

  // sections 格式：['', '##', '标题 1', '内容 1', '##', '标题 2', '内容 2', ...]
  for (let i = 0; i < sections.length; i += 3) {
    const title = sections[i + 2]?.trim() || '';
    const body = sections[i + 3] || '';

    if (title || body) {
      // 判断块类型
      const type = classifyChunk(title, body);
      const metadata = extractMetadata(title, body);

      chunks.push({
        type,
        content: body.trim(),
        metadata,
      });
    }
  }

  // 如果没有标题，按段落切分
  if (chunks.length === 0) {
    const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim());
    for (const para of paragraphs) {
      const type = classifyChunk('', para);
      const metadata = extractMetadata('', para);
      chunks.push({ type, content: para.trim(), metadata });
    }
  }

  return chunks;
}

/**
 * 判断块的类型
 */
function classifyChunk(title: string, content: string): 'company_intro' | 'experience' | 'other' {
  const text = (title + ' ' + content).toLowerCase();

  // 公司介绍特征
  if (text.includes('公司介绍') || text.includes('公司简介') || text.includes('规模') || text.includes('行业')) {
    return 'company_intro';
  }

  // 经历特征
  if (
    text.includes('负责') ||
    text.includes('主导') ||
    text.includes('参与') ||
    text.includes('实现') ||
    text.includes('优化') ||
    text.includes('提升')
  ) {
    return 'experience';
  }

  return 'other';
}

/**
 * 提取元数据
 */
function extractMetadata(_title: string, content: string): { company?: string; timeRange?: string } {
  const metadata: { company?: string; timeRange?: string } = {};

  // 尝试从内容中提取公司
  const companyMatch = content.match(COMPANY_REGEX);
  if (companyMatch) {
    metadata.company = companyMatch[0].replace(/(?:就职于 | 任职于 | 入职 | @|工作于)\s*/, '').trim();
  }

  // 尝试从内容中提取时间
  const timeMatch = content.match(TIME_RANGE_REGEX);
  if (timeMatch && timeMatch.length > 0) {
    metadata.timeRange = timeMatch[0];
  }

  return metadata;
}

/**
 * 生成粗剪摘要 (用于展示给用户)
 */
export function generatePreprocessSummary(result: PreprocessedResult): string {
  const parts: string[] = [];

  if (result.detectedCompanies.length > 0) {
    parts.push(`识别到 ${result.detectedCompanies.length} 家公司：${result.detectedCompanies.join('、')}`);
  }

  if (result.timeRanges.length > 0) {
    parts.push(`识别到 ${result.timeRanges.length} 个时间段`);
  }

  const experienceCount = result.chunks.filter((c) => c.type === 'experience').length;
  if (experienceCount > 0) {
    parts.push(`识别到 ${experienceCount} 段工作经历`);
  }

  return parts.join('；') || '未识别到明确的结构信息';
}
