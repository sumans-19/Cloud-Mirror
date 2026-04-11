import { useState } from 'react';
import {
  VscChevronDown, VscChevronRight, VscNewFile, VscNewFolder, VscRefresh, VscCollapseAll,
  VscFolderOpened, VscFolder, VscSymbolFile, VscJson, VscMarkdown, VscEllipsis, VscTrash
} from 'react-icons/vsc';

/**
 * Sidebar — VS Code Explorer Panel.
 */
export default function Sidebar({
  files, activeFile, onFileSelect, onNewFile, onNewFolder, onRefresh, onDeleteFile
}) {
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);
  const [isFilesOpen, setIsFilesOpen] = useState(true);
  const [creatingType, setCreatingType] = useState(null);
  const [newInputName, setNewInputName] = useState('');

  const handleInputSubmit = (e) => {
    if (e.key === 'Enter') {
      if (creatingType === 'file') onNewFile(newInputName);
      else if (creatingType === 'folder') onNewFolder(newInputName);
      setCreatingType(null);
      setNewInputName('');
    } else if (e.key === 'Escape') {
      setCreatingType(null);
      setNewInputName('');
    }
  };

  const getFileIcon = (file, isFolder) => {
    if (isFolder) return { Icon: VscFolder, color: '#dcb67a' };
    if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts')) return { Icon: VscSymbolFile, color: '#cbcb41' };
    if (file.endsWith('.json')) return { Icon: VscJson, color: '#cbcb41' };
    if (file.endsWith('.md')) return { Icon: VscMarkdown, color: '#519aba' };
    return { Icon: VscSymbolFile, color: '#519aba' };
  };

  return (
    <div className="w-[260px] h-full bg-[#252526] flex flex-col shrink-0 select-none border-r border-[#1a1a1a]">
      {/* Explorer Header */}
      <div className="h-[35px] flex items-center justify-between px-4 shrink-0">
        <span className="text-[11px] font-normal text-[#bbbbbb] uppercase tracking-wider">Explorer</span>
        <div className="flex items-center gap-1">
           <VscNewFile
             className="text-[13px] text-[#cccccc] cursor-pointer hover:text-white hover:bg-white/10 p-0.5 rounded transition-colors"
             onClick={(e) => { e.stopPropagation(); setCreatingType('file'); setIsFilesOpen(true); }}
             title="New File"
           />
           <VscNewFolder
             className="text-[13px] text-[#cccccc] cursor-pointer hover:text-white hover:bg-white/10 p-0.5 rounded transition-colors"
             onClick={(e) => { e.stopPropagation(); setCreatingType('folder'); setIsFilesOpen(true); }}
             title="New Folder"
           />
           <VscRefresh
             className="text-[13px] text-[#cccccc] cursor-pointer hover:text-white hover:bg-white/10 p-0.5 rounded transition-colors"
             onClick={(e) => { e.stopPropagation(); onRefresh(); }}
             title="Refresh Explorer"
           />
           <VscCollapseAll
             className="text-[13px] text-[#cccccc] cursor-pointer hover:text-white hover:bg-white/10 p-0.5 rounded transition-colors"
             onClick={(e) => { e.stopPropagation(); setIsFilesOpen(false); }}
             title="Collapse Folders"
           />
        </div>
      </div>

      {/* Cloud-Mirror Section Header */}
      <div
        className="h-6 flex items-center bg-[#37373d]/50 px-1 cursor-pointer"
        onClick={() => setIsFilesOpen(!isFilesOpen)}
      >
        {isFilesOpen ? <VscChevronDown className="mr-1" /> : <VscChevronRight className="mr-1" />}
        <span className="text-xs font-bold text-[#bbbbbb] uppercase">Cloud-Mirror</span>
      </div>

      {/* File Tree */}
      {isFilesOpen && (
        <div className="flex-1 overflow-y-auto py-1">
          {/* New Input */}
          {creatingType && (
            <div className="flex items-center h-[22px] px-5 bg-[#37373d]">
              <span className="mr-1.5 shrink-0">
                {creatingType === 'file' ? <VscSymbolFile style={{ color: '#519aba' }} /> : <VscFolder style={{ color: '#dcb67a' }} />}
              </span>
              <input
                autoFocus
                className="flex-1 bg-[#3c3c3c] text-white border border-[#007acc] outline-none px-1 text-xs h-[18px]"
                value={newInputName}
                onChange={(e) => setNewInputName(e.target.value)}
                onKeyDown={handleInputSubmit}
                onBlur={() => { setCreatingType(null); setNewInputName(''); }}
              />
            </div>
          )}

          {/* Files List */}
          {files.map(({ name: file, isFolder, isModified }) => {
            const { Icon, color } = getFileIcon(file, isFolder);
            const isActive = activeFile === file;
            return (
              <div
                key={file}
                className={`group flex items-center h-[22px] px-5 cursor-pointer text-[13px] transition-colors
                  ${isActive ? 'bg-[#37373d] text-white' : 'text-[#cccccc] hover:bg-[#2a2d2e]'}`}
                onClick={() => !isFolder && onFileSelect?.(file)}
              >
                <Icon className="mr-1.5 shrink-0" style={{ color }} />
                <span className="truncate flex-1">{file}</span>
                {isModified ? (
                  <span className="w-[7px] h-[7px] bg-[#cc9b40] rounded-full ml-1 shrink-0 group-hover:hidden" />
                ) : null}
                <VscTrash
                  className="hidden group-hover:block ml-auto shrink-0 text-[#a3a3a3] hover:text-white transition-colors"
                  onClick={(e) => { e.stopPropagation(); onDeleteFile?.(file); }}
                  title="Delete"
                />
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
