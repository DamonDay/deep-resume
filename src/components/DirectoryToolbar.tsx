import { Plus, Download, Upload } from 'lucide-react';
import { db } from '../db';

export default function DirectoryToolbar() {
  const handleAddCompany = async () => {
    const name = prompt('请输入公司名称：');
    if (name) {
      await db.companies.add({
        name,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  };

  const handleExport = async () => {
    try {
      const companies = await db.companies.toArray();
      const experiences = await db.experiences.toArray();

      const data = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        companies,
        experiences,
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert(`✅ 导出成功！\n\n公司：${companies.length} 家\n经历：${experiences.length} 段`);
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败，请重试');
    }
  };

  const handleImport = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const content = await file.text();
        const data = JSON.parse(content);

        if (!data.companies || !data.experiences) {
          throw new Error('无效的数据格式');
        }

        // 事务性导入
        await db.transaction('rw', db.companies, db.experiences, async () => {
          let importedCompanies = 0;
          let importedExperiences = 0;

          // 导入公司
          for (const company of data.companies) {
            const { id, ...companyData } = company;
            const companyId = await db.companies.add(companyData);
            importedCompanies++;

            // 导入该公司的经历
            const companyExperiences = data.experiences.filter(
              (e: any) => e.companyId === id
            );
            for (const exp of companyExperiences) {
              const { id: expId, ...expData } = exp;
              await db.experiences.add({
                ...expData,
                companyId,
              });
              importedExperiences++;
            }
          }

          alert(
            `✅ 导入成功！\n\n导入公司：${importedCompanies} 家\n导入经历：${importedExperiences} 段`
          );
        });
      } catch (error) {
        console.error('导入失败:', error);
        alert(
          `❌ 导入失败：${error instanceof Error ? error.message : '请检查文件格式'}`
        );
      }
    };

    input.click();
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={handleAddCompany}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        title="新建公司"
      >
        <Plus className="w-3.5 h-3.5" />
        新建
      </button>
      <button
        onClick={handleImport}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        title="导入数据库"
      >
        <Download className="w-3.5 h-3.5" />
        导入
      </button>
      <button
        onClick={handleExport}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        title="备份数据库"
      >
        <Upload className="w-3.5 h-3.5" />
        备份
      </button>
    </div>
  );
}
