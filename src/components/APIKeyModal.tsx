import { useAppStore } from '../store/useAppStore';
import { useLLMStore } from '../store/useLLMStore';
import { X, Sparkles, Check } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function APIKeyModal() {
  const { isAPIKeyModalOpen, closeAPIKeyModal, pendingAction } = useAppStore();
  const { setApiKey, setApiBaseUrl, setModel, apiBaseUrl, model } = useLLMStore();

  const [apiKey, setApiKeyInput] = useState('');
  const [baseUrl, setBaseUrl] = useState(apiBaseUrl);
  const [selectedModel, setSelectedModel] = useState(model);
  const [isSaving, setIsSaving] = useState(false);

  // 重置输入
  useEffect(() => {
    if (isAPIKeyModalOpen) {
      setApiKeyInput('');
      setBaseUrl(apiBaseUrl);
      setSelectedModel(model);
    }
  }, [isAPIKeyModalOpen, apiBaseUrl, model]);

  const handleSubmit = async () => {
    if (!apiKey.trim()) return;

    setIsSaving(true);

    try {
      // 保存配置
      setApiKey(apiKey.trim());
      setApiBaseUrl(baseUrl);
      setModel(selectedModel);

      // 执行待处理的操作
      if (pendingAction) {
        await pendingAction();
      }

      closeAPIKeyModal();
    } catch (error) {
      console.error('保存配置失败:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      closeAPIKeyModal();
    }
  };

  if (!isAPIKeyModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景遮罩 */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={closeAPIKeyModal}
      />

      {/* 模态框 */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in duration-200"
        onKeyDown={handleKeyDown}
      >
        {/* 头部 */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  唤醒你的 AI 助手
                </h2>
                <p className="text-sm text-gray-500">
                  输入 API Key 立即开始智能优化
                </p>
              </div>
            </div>
            <button
              onClick={closeAPIKeyModal}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 内容区 */}
        <div className="p-6 space-y-4">
          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              API Key <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="sk-..."
              autoFocus
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              支持 OpenAI / DeepSeek / 通义千问 等兼容 API
            </p>
          </div>

          {/* API Base URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              API Base URL
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:5173/api/llm"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
            />
            <p className="mt-1.5 text-xs text-gray-500">
              开发环境默认使用本地代理
            </p>
          </div>

          {/* 模型名称 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              模型名称
            </label>
            <input
              type="text"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              placeholder="qwen3.5-plus"
              list="model-suggestions"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
            />
            <datalist id="model-suggestions">
              <option value="qwen3.5-plus" />
              <option value="qwen-coder-plus" />
              <option value="gpt-4o" />
              <option value="gpt-4-turbo" />
              <option value="deepseek-chat" />
            </datalist>
            <p className="mt-1.5 text-xs text-gray-500">
              支持任意兼容 OpenAI 格式的模型
            </p>
          </div>
        </div>

        {/* 底部操作区 */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={closeAPIKeyModal}
            className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!apiKey.trim() || isSaving}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                保存并继续
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
