import { db } from '../db';
import { CompanyProposal, ExperienceProposal } from '../types/buffer';

/**
 * Upsert 操作 - 将解析后的公司/经历保存到数据库
 * 策略：按公司名匹配，存在则更新合并，不存在则插入
 */
export async function upsertCompanies(companies: CompanyProposal[]): Promise<void> {
  for (const company of companies) {
    await upsertSingleCompany(company);
  }
}

/**
 * Upsert 单个公司
 */
async function upsertSingleCompany(proposal: CompanyProposal): Promise<void> {
  const now = new Date();

  // 尝试按名称查找现有公司
  const existingCompany = await db.companies.where('name').equals(proposal.name).first();

  if (existingCompany && existingCompany.id !== undefined) {
    // Update: 更新公司信息
    await db.companies.update(existingCompany.id, {
      name: proposal.name,
      description: proposal.description || existingCompany.description,
      updatedAt: now,
    });

    // 合并经历
    await mergeExperiences(existingCompany.id, proposal.experiences, now);
  } else {
    // Insert: 创建新公司
    const companyId = await db.companies.add({
      name: proposal.name,
      description: proposal.description,
      createdAt: now,
      updatedAt: now,
    });

    // 创建经历
    await createExperiences(companyId, proposal.experiences, now);
  }
}

/**
 * 合并经历到现有公司
 * 策略：按经历 title 匹配，存在则覆盖，不存在则追加
 */
async function mergeExperiences(
  companyId: number,
  proposals: ExperienceProposal[],
  now: Date
): Promise<void> {
  // 获取该公司现有经历
  const existingExperiences = await db.experiences.where('companyId').equals(companyId).toArray();

  for (const proposal of proposals) {
    const existing = existingExperiences.find((exp) => exp.title === proposal.title);

    if (existing && existing.id !== undefined) {
      // 更新现有经历
      await db.experiences.update(existing.id, {
        title: proposal.title,
        content: proposal.content,
        updatedAt: now,
      });
    } else {
      // 添加新经历
      await db.experiences.add({
        companyId,
        title: proposal.title,
        content: proposal.content,
        createdAt: now,
        updatedAt: now,
      });
    }
  }
}

/**
 * 为公司创建经历列表
 */
async function createExperiences(
  companyId: number,
  proposals: ExperienceProposal[],
  now: Date
): Promise<void> {
  for (const proposal of proposals) {
    await db.experiences.add({
      companyId,
      title: proposal.title,
      content: proposal.content,
      createdAt: now,
      updatedAt: now,
    });
  }
}

/**
 * 批量导入结果
 */
export interface UpsertResult {
  insertedCompanies: number;
  updatedCompanies: number;
  insertedExperiences: number;
  updatedExperiences: number;
}

/**
 * 增强的 Upsert 操作 - 返回详细结果
 */
export async function upsertCompaniesWithResult(
  companies: CompanyProposal[]
): Promise<UpsertResult> {
  const result: UpsertResult = {
    insertedCompanies: 0,
    updatedCompanies: 0,
    insertedExperiences: 0,
    updatedExperiences: 0,
  };

  const now = new Date();

  for (const company of companies) {
    const existingCompany = await db.companies.where('name').equals(company.name).first();

    if (existingCompany && existingCompany.id !== undefined) {
      // Update
      await db.companies.update(existingCompany.id, {
        name: company.name,
        description: company.description || existingCompany.description,
        updatedAt: now,
      });
      result.updatedCompanies++;

      // 合并经历
      const existingExperiences = await db.experiences
        .where('companyId')
        .equals(existingCompany.id)
        .toArray();

      for (const exp of company.experiences) {
        const existing = existingExperiences.find((e) => e.title === exp.title);
        if (existing && existing.id !== undefined) {
          await db.experiences.update(existing.id, {
            title: exp.title,
            content: exp.content,
            updatedAt: now,
          });
          result.updatedExperiences++;
        } else {
          await db.experiences.add({
            companyId: existingCompany.id,
            title: exp.title,
            content: exp.content,
            createdAt: now,
            updatedAt: now,
          });
          result.insertedExperiences++;
        }
      }
    } else {
      // Insert
      const companyId = await db.companies.add({
        name: company.name,
        description: company.description,
        createdAt: now,
        updatedAt: now,
      });
      result.insertedCompanies++;

      // 创建经历
      for (const exp of company.experiences) {
        await db.experiences.add({
          companyId,
          title: exp.title,
          content: exp.content,
          createdAt: now,
          updatedAt: now,
        });
        result.insertedExperiences++;
      }
    }
  }

  return result;
}
