import { VscSearch, VscDiscard, VscCloudUpload, VscPlay } from 'react-icons/vsc';

/**
 * TopBar — VS Code Title Bar replica.
 */
export default function TopBar({ activeFile, onRun, onSync, onUndo, isSyncing, isRunning }) {
  const menuItems = ['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'];

  return (
    <div className="h-[35px] bg-[#3c3c3c] flex items-center shrink-0 select-none border-b border-[#2b2b2b] z-50 px-2">
      {/* Menu & Logo */}
      <div className="flex items-center h-full gap-2 shrink-0">
        <div className="flex items-center justify-center w-8 h-full">
          <svg width="18" height="18" viewBox="0 0 1024 1024">
            <path d="M784.8 193.2L612.3 20 188.7 325 352 460l215.1-165.2L738.5 450 566.9 730l-164.7-124-113.1 90.9L566.9 1004l441.2-220.4z" fill="#007acc" />
            <path d="M188.7 325L14.7 450l441.2 220.4L188.7 325z" fill="#007acc" />
          </svg>
        </div>

        <div className="flex items-center h-full gap-0.5 ml-1">
          {menuItems.map(item => (
            <span
              key={item}
              className="text-[12px] text-[#cccccc] px-2.5 py-1 rounded hover:bg-[#ffffff0f] cursor-default transition-colors"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Center — EMPTY per user request */}
      <div className="flex-1" />

      {/* Right Controls — Run, Sync, Undo */}
      <div className="flex items-center gap-2 h-full px-4 shrink-0">
        <button
          onClick={() => onUndo?.()}
          className="flex items-center gap-1.5 px-3 py-1 text-[#cccccc] hover:bg-[#ffffff0f] rounded text-[12px] border border-[#454545] transition-colors"
          title="Restore Previous Version"
        >
          <VscDiscard className="text-[14px]" />
          <span>Undo</span>
        </button>
        <button
          onClick={() => !isSyncing && onSync?.()}
          disabled={isSyncing}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-[12px] border border-[#454545] transition-colors
            ${isSyncing ? 'text-[#858585] cursor-wait' : 'text-[#cccccc] hover:bg-[#ffffff0f]'}`}
          title="Sync to Cloud"
        >
          {isSyncing ? (
            <div className="w-3.5 h-3.5 border-2 border-[#858585] border-t-white rounded-full animate-spin" />
          ) : (
            <VscCloudUpload className="text-[14px]" />
          )}
          <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
        </button>
        <button
          onClick={() => !isRunning && onRun?.()}
          disabled={isRunning}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-[12px] font-medium transition-colors
            ${isRunning ? 'bg-[#3b3b3b] text-[#858585] cursor-wait' : 'bg-[#007acc] hover:bg-[#1177bb] text-white'}`}
          title="Run on Firecracker Cloud"
        >
          {isRunning ? (
            <div className="w-3.5 h-3.5 border-2 border-[#858585] border-t-white rounded-full animate-spin" />
          ) : (
            <VscPlay className="text-[14px]" />
          )}
          <span>{isRunning ? 'Running...' : 'Run'}</span>
        </button>
      </div>
    </div>
  );
}
