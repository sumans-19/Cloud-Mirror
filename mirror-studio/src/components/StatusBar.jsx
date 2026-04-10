import { VscRemote, VscFeedback, VscBell, VscSourceControl, VscCheckAll, VscRadioTower, VscCloudUpload } from 'react-icons/vsc';

/**
 * StatusBar — VS Code blue footer bar replica.
 */
export default function StatusBar({
  burstActive, latency, isConnected, isSyncing,
  terminalVisible, onToggleTerminal
}) {
  return (
    <footer className="h-[22px] bg-[#007acc] text-white flex items-center justify-between px-2 text-[12px] shrink-0 z-50 select-none">
      {/* Left side items */}
      <div className="flex items-center h-full">
        {/* Remote Connection */}
        <div className="flex items-center gap-1.5 h-full px-2 bg-[#16825d] hover:bg-[#199169] cursor-pointer mr-0.5">
          <VscRemote className="text-[14px]" />
          <span>mirror (eu-north-1)</span>
        </div>

        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          <VscSourceControl className="text-[13px]" />
          <span>main*</span>
        </div>

        {isSyncing && (
          <div className="flex items-center gap-1.5 h-full px-3 text-[#4ec9b0]" style={{ animation: 'pulse-glow 1.5s infinite' }}>
            <VscCloudUpload className="text-[13px]" />
            <span>Syncing...</span>
          </div>
        )}

        {burstActive && (
          <div className="flex items-center gap-1.5 h-full px-3 bg-white/10" title="BURST Power Active">
             <VscRadioTower className="text-[13px] text-[#f48771]" />
             <span>BURST</span>
          </div>
        )}
      </div>

      {/* Right side items */}
      <div className="flex items-center h-full">
        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          Ln 1, Col 1
        </div>
        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          Spaces: 4
        </div>
        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          UTF-8
        </div>
        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          LF
        </div>
        <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
          {} JavaScript
        </div>

        {latency && (
          <div className="flex items-center gap-1.5 h-full px-3 hover:bg-white/10 cursor-pointer">
             {latency}ms
          </div>
        )}

        <div className="flex items-center h-full px-3 hover:bg-white/10 cursor-pointer">
          <VscFeedback />
        </div>
        <div className="flex items-center h-full px-3 hover:bg-white/10 cursor-pointer relative">
          <VscBell />
          {isConnected && <span className="absolute top-1.5 right-2 w-1.5 h-1.5 bg-[#4ec9b0] rounded-full border border-[#007acc]" />}
        </div>
      </div>
    </footer>
  );
}
