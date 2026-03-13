import { useBufferStore } from '../store/useBufferStore';
import { useState } from 'react';
import { preprocessMarkdown, generatePreprocessSummary } from '../utils/ai-preprocess';
import { analyzeResumeWithLLM, getLLMConfig } from '../utils/llm-analyzer';
import { upsertCompaniesWithResult } from '../utils/upsert';
import { Upload, FileText, Sparkles, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function BufferView() {
  const { items, activeBufferId, setActiveBuffer, addToBuffer, updateBufferContent } =
    useBufferStore();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 当前选中的缓冲区项
  const activeItem = items.find((item) => item.id === activeBufferId);

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const content = await file.text();
    addToBuffer(content, file.name);
    setError(null);
  };

  // 处理粘贴上传
  const handlePasteUpload = async () => {
    const content = await navigator.clipboard.readText();
    if (content) {
      addToBuffer(content, '剪贴板内容');
      setError(null);
    }
  };

  // 智能生成目录
  const handleAnalyze = async () => {
    if (!activeItem) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      // 1. AI 前置粗剪
      const preprocessed = preprocessMarkdown(activeItem.rawContent);
      console.log('预处理结果：', preprocessed);

      // 2. 获取 LLM 配置
      const config = await getLLMConfig();
      if (!config) {
        throw new Error('请先在设置中配置 LLM API Key');
      }

      // 3. 调用 LLM 分析
      const companies = await analyzeResumeWithLLM(
        activeItem.rawContent,
        preprocessed,
        config
      );

      // 4. 更新状态
      useBufferStore.getState().setAnalysisResult(activeItem.id, companies);
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败，请重试');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 确认入库
  const handleSave = async () => {
    if (!activeItem || activeItem.parsedCompanies.length === 0) return;

    setIsSaving(true);
    setError(null);

    try {
      const result = await upsertCompaniesWithResult(activeItem.parsedCompanies);
      console.log('入库结果：', result);

      // 更新状态为已保存
      useBufferStore.getState().discard(activeItem.id);

      // 切换到目录模式
      useBufferStore.getState().switchView('directory');

      // 显示成功提示
      alert(
        `✅ 入库成功！\n\n新增公司：${result.insertedCompanies}\n更新公司：${result.updatedCompanies}\n新增经历：${result.insertedExperiences}\n更新经历：${result.updatedExperiences}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full flex">
      {/* 左侧：缓冲区列表 */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-3 border-b border-gray-100">
          <h2 className="font-medium text-gray-700">缓冲区</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="text-center text-sm text-gray-500 py-8">
              <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>暂无内容</p>
              <p className="text-xs mt-1">上传 MD 文件或粘贴文本</p>
            </div>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveBuffer(item.id)}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                      activeBufferId === item.id
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{item.fileName || '未命名'}</div>
                      <div className="text-xs opacity-60">
                        {item.status === 'draft' && '待处理'}
                        {item.status === 'analyzing' && '分析中...'}
                        {item.status === 'ready' && '已解析'}
                        {item.status === 'saved' && '已入库'}
                      </div>
                    </div>
                    {item.status === 'ready' && (
                      <span className="w-2 h-2 bg-green-500 rounded-full shrink-0" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 底部上传按钮 */}
        <div className="p-3 border-t border-gray-100 space-y-2">
          <label className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            <span className="text-sm font-medium">上传 MD 文件</span>
            <input
              type="file"
              accept=".md,.markdown,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            onClick={handlePasteUpload}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span className="text-sm font-medium">粘贴文本</span>
          </button>
        </div>
      </div>

      {/* 右侧：工作区 */}
      <div className="flex-1 bg-gray-50 flex flex-col overflow-hidden">
        {!activeItem ? (
          <div className="h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>选择一个缓冲区项或上传新内容</p>
            </div>
          </div>
        ) : (
          <>
            {/* 顶部状态栏 */}
            <div className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">{activeItem.fileName}</span>
                <span
                  className={`px-2 py-0.5 text-xs rounded-full ${
                    activeItem.status === 'draft' && 'bg-gray-100 text-gray-600'
                  } ${
                    activeItem.status === 'analyzing' && 'bg-blue-100 text-blue-600'
                  } ${
                    activeItem.status === 'ready' && 'bg-green-100 text-green-600'
                  } ${activeItem.status === 'saved' && 'bg-gray-100 text-gray-500'}`}
                >
                  {activeItem.status === 'draft' && '待处理'}
                  {activeItem.status === 'analyzing' && '分析中'}
                  {activeItem.status === 'ready' && '已解析'}
                  {activeItem.status === 'saved' && '已入库'}
                </span>
              </div>

              {activeItem.status === 'draft' && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span className="text-sm font-medium">智能生成目录</span>
                </button>
              )}

              {activeItem.status === 'ready' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAnalyze}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    重新分析
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">确认入库</span>
                  </button>
                </div>
              )}
            </div>

            {/* 内容区 */}
            <div className="flex-1 flex overflow-hidden">
              {/* 左侧：原始内容 */}
              <div className="flex-1 flex flex-col border-r border-gray-200 overflow-hidden">
                <div className="h-8 bg-gray-100 border-b border-gray-200 flex items-center px-3">
                  <span className="text-xs font-medium text-gray-600">原始内容</span>
                </div>
                <textarea
                  value={activeItem.rawContent}
                  onChange={(e) => updateBufferContent(activeItem.id, e.target.value)}
                  className="flex-1 w-full p-4 resize-none focus:outline-none font-mono text-sm"
                  placeholder="在此编辑 Markdown 内容..."
                />
              </div>

              {/* 右侧：解析结果 */}
              <div className="w-80 flex flex-col overflow-hidden">
                <div className="h-8 bg-gray-100 border-b border-gray-200 flex items-center px-3">
                  <span className="text-xs font-medium text-gray-600">解析结果</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  {activeItem.status === 'draft' && (
                    <div className="text-center text-sm text-gray-500 py-8">
                      <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>点击"智能生成目录"开始分析</p>
                    </div>
                  )}

                  {activeItem.status === 'analyzing' && (
                    <div className="text-center text-sm text-gray-500 py-8">
                      <Loader2 className="w-8 h-8 mx-auto mb-2 animate-spin opacity-50" />
                      <p>正在分析内容...</p>
                    </div>
                  )}

                  {activeItem.status === 'ready' && (
                    <div className="space-y-3">
                      <div className="text-xs text-gray-500">
                        {generatePreprocessSummary(
                          activeItem.preprocessed || {
                            detectedCompanies: [],
                            timeRanges: [],
                            chunks: [],
                          }
                        )}
                      </div>

                      <div className="border-t border-gray-200 pt-3">
                        <h3 className="text-sm font-medium text-gray-700 mb-2">
                          识别到的公司 ({activeItem.parsedCompanies.length})
                        </h3>
                        <ul className="space-y-2">
                          {activeItem.parsedCompanies.map((company) => (
                            <li
                              key={company.id}
                              className="bg-white border border-gray-200 rounded-lg p-2"
                            >
                              <div className="font-medium text-gray-900 text-sm">
                                {company.name}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {company.experiences.length} 段经历
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="flex items-start gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
                      <XCircle className="w-5 h-5 shrink-0" />
                      <div className="text-sm">{error}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
