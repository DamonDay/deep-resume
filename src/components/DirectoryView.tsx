import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Briefcase, FileText, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function DirectoryView() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);

  const companies = useLiveQuery(() => db.companies.toArray());
  const experiences = useLiveQuery(() => {
    if (!selectedCompanyId) return [];
    return db.experiences.where('companyId').equals(selectedCompanyId).toArray();
  }, [selectedCompanyId]);

  const selectedCompany = companies?.find((c) => c.id === selectedCompanyId);

  return (
    <div className="h-full flex">
      {/* 左侧：公司列表 */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-3 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-medium text-gray-700">公司/组织</h2>
          <button
            className="p-1 hover:bg-gray-100 rounded"
            title="添加公司"
            onClick={() => handleAddCompany()}
          >
            <Plus className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {companies?.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              暂无公司
              <br />
              点击 + 添加或从缓冲区导入
            </div>
          ) : (
            <ul className="py-2">
              {companies?.map((company) => (
                <li key={company.id}>
                  <button
                    onClick={() => setSelectedCompanyId(company.id!)}
                    className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                      selectedCompanyId === company.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span className="truncate">{company.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 中间：经历列表 */}
      <div className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-3 border-b border-gray-100">
          <h2 className="font-medium text-gray-700">
            {selectedCompany ? selectedCompany.name : '选择公司'}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {!selectedCompany ? (
            <div className="p-4 text-center text-sm text-gray-500">
              请先选择公司
            </div>
          ) : experiences?.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              暂无经历
            </div>
          ) : (
            <ul className="py-2">
              {experiences?.map((exp) => (
                <li key={exp.id}>
                  <button
                    className="w-full flex items-start gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                  >
                    <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="truncate">{exp.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 右侧：详情/编辑区 */}
      <div className="flex-1 bg-gray-50 p-6 overflow-y-auto">
        {!selectedCompany ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>选择一家公司查看详情</p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedCompany.name}</h2>
                  {selectedCompany.description && (
                    <p className="text-sm text-gray-500 mt-1">{selectedCompany.description}</p>
                  )}
                </div>
                <button
                  className="p-2 text-red-500 hover:bg-red-50 rounded"
                  title="删除公司"
                  onClick={() => handleDeleteCompany(selectedCompany.id!)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-gray-700 border-b border-gray-100 pb-2">
                  经历列表 ({experiences?.length || 0})
                </h3>
                {experiences?.map((exp, index) => (
                  <div key={exp.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{exp.title}</h4>
                      <span className="text-xs text-gray-400">#{index + 1}</span>
                    </div>
                    <div className="text-sm text-gray-600 whitespace-pre-wrap">
                      {exp.content.slice(0, 200)}
                      {exp.content.length > 200 && '...'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

async function handleAddCompany() {
  const name = prompt('请输入公司名称：');
  if (name) {
    await db.companies.add({
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
}

async function handleDeleteCompany(companyId: number) {
  if (confirm('确定要删除这家公司及其所有经历吗？此操作不可恢复。')) {
    await db.transaction('rw', db.companies, db.experiences, async () => {
      await db.companies.delete(companyId);
      await db.experiences.where('companyId').equals(companyId).delete();
    });
  }
}
