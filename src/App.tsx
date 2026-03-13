import { useBufferStore } from './store/useBufferStore';
import DirectoryView from './components/DirectoryView';
import BufferView from './components/BufferView';
import { Briefcase, Clipboard } from 'lucide-react';

function App() {
  const { currentView, switchView, hasUnsavedItems } = useBufferStore();

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-gray-800">Deep Resume</h1>
          <span className="text-xs text-gray-500">Local-First 简历优化器</span>
        </div>

        {/* 视图切换 Tab */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => switchView('directory')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              currentView === 'directory'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            目录模式
          </button>
          <button
            onClick={() => switchView('buffer')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors relative ${
              currentView === 'buffer'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clipboard className="w-4 h-4" />
            缓冲区
            {hasUnsavedItems() && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
            )}
          </button>
        </div>

        {/* 右侧操作区 */}
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900">
            设置
          </button>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 overflow-hidden">
        {currentView === 'directory' ? <DirectoryView /> : <BufferView />}
      </main>
    </div>
  );
}

export default App;
