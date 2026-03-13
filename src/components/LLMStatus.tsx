import { useLLMStore } from '../store/useLLMStore';
import { useAppStore } from '../store/useAppStore';
import { Settings, Check, LogOut } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function LLMStatus() {
  const { apiKey, model, isConfigured } = useLLMStore();
  const { isSettingsPopoverOpen, toggleSettingsPopover, closeSettingsPopover } = useAppStore();
  const [tempModel, setTempModel] = useState(model);
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const popoverRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭 Popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        closeSettingsPopover();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeSettingsPopover]);

  const { setApiKey, setModel, setApiBaseUrl } = useLLMStore();

  const handleSave = () => {
    setApiKey(tempApiKey);
    setModel(tempModel);
    closeSettingsPopover();
  };

  const handleClear = () => {
    setApiKey('');
    closeSettingsPopover();
  };

  return (
    <div className="relative" ref={popoverRef}>
      {/* 状态栏按钮 */}
      <button
        onClick={toggleSettingsPopover}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
          isConfigured
            ? 'bg-green-50 text-green-700 hover:bg-green-100'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isConfigured ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
        <span className="font-medium">
          {isConfigured ? model : '未配置 AI'}
        </span>
        <Settings className="w-3.5 h-3.5 opacity-70" />
      </button>

      {/* Popover 设置面板 */}
      {isSettingsPopoverOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50 overflow-hidden">
          {/* 头部 */}
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <h3 className="font-medium text-gray-900">AI 模型设置</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {isConfigured ? '已配置 API Key' : '未配置，请输入 API Key'}
            </p>
          </div>

          {/* 内容区 */}
          <div className="p-4 space-y-4">
            {/* API Key */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <input
                type="password"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* 模型名称 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                模型名称
              </label>
              <input
                type="text"
                value={tempModel}
                onChange={(e) => setTempModel(e.target.value)}
                placeholder="qwen3.5-plus"
                list="model-suggestions"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <datalist id="model-suggestions">
                <option value="qwen3.5-plus" />
                <option value="qwen-coder-plus" />
                <option value="gpt-4o" />
                <option value="gpt-4-turbo" />
                <option value="deepseek-chat" />
              </datalist>
              <p className="text-xs text-gray-500 mt-1">
                支持任意兼容 OpenAI 格式的模型
              </p>
            </div>

            {/* API Base URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Base URL
              </label>
              <input
                type="url"
                value={useLLMStore.getState().apiBaseUrl}
                onChange={(e) => setApiBaseUrl(e.target.value)}
                placeholder="http://localhost:5173/api/llm"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                开发环境默认使用本地代理，生产环境可填写直连地址
              </p>
            </div>
          </div>

          {/* 底部操作区 */}
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            {isConfigured ? (
              <button
                onClick={handleClear}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                清除配置
              </button>
            ) : (
              <span />
            )}
            <button
              onClick={handleSave}
              disabled={!tempApiKey}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              保存
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
