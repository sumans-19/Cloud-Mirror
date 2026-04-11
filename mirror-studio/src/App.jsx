import { useState, useCallback, useEffect, useRef } from 'react';
import { VscClose, VscPlay, VscDiscard, VscLink, VscTerminal, VscSplitHorizontal, VscEllipsis } from 'react-icons/vsc';
import ActivityBar from './components/ActivityBar';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import CodeEditor from './components/CodeEditor';
import CloudTerminal, { formatTerminalOutput } from './components/CloudTerminal';
import StatusBar from './components/StatusBar';
import ShadowMode from './components/ShadowMode';
import ToastContainer from './components/ToastContainer';
import StarField from './components/StarField';
import { api } from './hooks/useApi';
import { useDebounce } from './hooks/useDebounce';

const DEFAULT_CODE = `// @burst
console.log("--- GHOST ENGINE REPORT ---");
console.log("System: " + process.platform + " (" + process.arch + ")");
console.log("Cloud-Mirror is fully operational.");
`;

const DEFAULT_FILES = {
  'app.js': { content: DEFAULT_CODE, isModified: false },
  'response.json': { content: '{\n  "status": "online"\n}', isModified: false },
  'README.md': { content: '# Cloud-Mirror', isModified: false }
};

const STORAGE_KEY = 'mirror-studio-state';

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) { console.error(e); }
  return { filesDict: DEFAULT_FILES, activeFile: 'app.js', openFiles: ['app.js'] };
}

const initState = getInitialState();

export default function App() {
  const [filesDict, setFilesDict] = useState(initState.filesDict);
  const [activeFile, setActiveFile] = useState(initState.activeFile);
  const [openFiles, setOpenFiles] = useState(initState.openFiles);
  const [code, setCode] = useState(initState.filesDict[initState.activeFile]?.content || '');

  const [activeActivityTab, setActiveActivityTab] = useState('Files');
  const [burstActive, setBurstActive] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [latency, setLatency] = useState(null);
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [shadowOpen, setShadowOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [versions, setVersions] = useState([]);
  const [versionIndex, setVersionIndex] = useState(0);

  const [terminalsData, setTerminalsData] = useState([{ id: 1, name: 'bash', lines: [] }]);
  const [activeTerminalId, setActiveTerminalId] = useState(1);

  const codeRef = useRef(code);
  const filesDictRef = useRef(filesDict);
  const activeFileRef = useRef(activeFile);
  const versionsRef = useRef(versions);
  const versionIndexRef = useRef(versionIndex);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ filesDict, activeFile, openFiles }));
  }, [filesDict, activeFile, openFiles]);

  useEffect(() => { codeRef.current = code; }, [code]);
  useEffect(() => { filesDictRef.current = filesDict; }, [filesDict]);
  useEffect(() => { activeFileRef.current = activeFile; }, [activeFile]);
  useEffect(() => { versionsRef.current = versions; }, [versions]);
  useEffect(() => { versionIndexRef.current = versionIndex; }, [versionIndex]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  }, []);

  const appendToTerminal = useCallback((lines) => {
    setTerminalsData(prev => prev.map(t =>
      t.id === activeTerminalId ? { ...t, lines: typeof lines === 'function' ? lines(t.lines) : [...t.lines, ...(Array.isArray(lines) ? lines : [lines])] } : t
    ));
  }, [activeTerminalId]);

  const loadVersions = useCallback(async () => {
    const res = await api.getVersions();
    if (res.success) { setVersions(res.versions); setVersionIndex(0); }
  }, []);

  const syncToCloud = useCallback(async (content, filename, isManual = false) => {
    if (isManual) appendToTerminal(`\x1b[32mmirror:~/cloud$ \x1b[0m./mirror-sync.ps1`);
    setIsSyncing(true);
    const res = await api.sync(filename, content);
    setIsSyncing(false);
    if (res.success) {
      if (isManual) appendToTerminal('\x1b[32m[SUCCESS]\x1b[0m File synchronized to cloud cluster.');
      setFilesDict(prev => ({ ...prev, [filename]: { ...prev[filename], isModified: false } }));
      loadVersions();
    } else {
      if (isManual) appendToTerminal(`\x1b[31m[ERROR]\x1b[0m Sync failed: ${res.error}`);
      addToast(`Sync failed: ${res.error}`, 'error');
    }
  }, [addToast, loadVersions, appendToTerminal]);

  const autoSyncAndRun = useCallback(async (content, filename) => {
    if (filename !== 'app.js') {
       // Regular silent sync for non-app files
       setIsSyncing(true);
       await api.sync(filename, content);
       setIsSyncing(false);
       setFilesDict(prev => ({ ...prev, [filename]: { ...prev[filename], isModified: false } }));
       loadVersions();
       return;
    }
    
    // For app.js, auto-run just like mirror-sync.ps1!
    appendToTerminal(`\n\x1b[33m[Change Detected]\x1b[0m Analyzing Requirements...\n`);
    
    setIsSyncing(true); // Re-using sync state for the spinner
    try {
      const result = await api.run(content, burstActive);
      setIsSyncing(false);
      
      if (result.success) {
        appendToTerminal(formatTerminalOutput(result));
        if (activeFile === 'response.json') setCode(JSON.stringify(result, null, 2));
        setFilesDict(prev => ({ ...prev, [filename]: { ...prev[filename], isModified: false } }));
        loadVersions();
      } else {
        appendToTerminal(formatTerminalOutput(result));
      }
    } catch (err) {
      setIsSyncing(false);
      appendToTerminal(`\x1b[31m[ERROR]\x1b[0m Auto-sync failed: ${err.message}`);
    }
  }, [burstActive, appendToTerminal, loadVersions, activeFile]);

  const [debouncedAutoSyncAndRun] = useDebounce(autoSyncAndRun, 1500);

  const handleCodeChange = useCallback((newCode) => {
    setCode(newCode);
    setFilesDict(prev => ({ ...prev, [activeFile]: { ...prev[activeFile], content: newCode, isModified: true } }));
    debouncedAutoSyncAndRun(newCode, activeFile);
  }, [activeFile, debouncedAutoSyncAndRun]);

  const handleRun = useCallback(async () => {
    console.log('[DEBUG] handleRun triggered');
    if (isRunning) {
      console.log('[DEBUG] Execution already in progress, skipping.');
      return; 
    }
    
    // Ensure we have the absolute latest code from state or editor
    const codeToRun = filesDict[activeFile]?.content || code;
    
    // Immediate terminal feedback
    appendToTerminal(`\x1b[32mmirror:~/cloud$ \x1b[0m./mirror-run.ps1`);
    appendToTerminal(`\x1b[90m[INFO]\x1b[0m Synchronizing live code snapshot and initializing cloud VM...`);
    
    setIsRunning(true);
    try {
      const result = await api.run(codeToRun, burstActive);
      setIsRunning(false);
      
      if (result.success) {
        appendToTerminal(formatTerminalOutput(result));
        if (activeFile === 'response.json') setCode(JSON.stringify(result, null, 2));
        loadVersions();
      } else {
        appendToTerminal(formatTerminalOutput(result));
        addToast(`Run failed: ${result.error}`, 'error');
      }
    } catch (err) {
      setIsRunning(false);
      appendToTerminal(`\x1b[31m[FATAL ERROR]\x1b[0m Could not connect to backend engine: ${err.message}`);
      addToast('Backend connection failed', 'error');
    }
  }, [burstActive, appendToTerminal, loadVersions, addToast, isRunning, filesDict, activeFile, code]);

  const handleUndo = useCallback(async () => {
    if (isSyncing || isRunning) return;
    appendToTerminal(`\x1b[32mmirror:~/cloud$ \x1b[0m./mirror-undo.ps1`);
    appendToTerminal(`Searching Cloud Timeline...`);
    const cv = versionsRef.current, ci = versionIndexRef.current;
    
    if (cv.length > 1 && ci < cv.length - 1) {
      const next = ci + 1;
      const res = await api.restore(cv[next].versionId);
      
      if (res.success) {
        setVersionIndex(next);
        setCode(res.content);
        setFilesDict(prev => ({ ...prev, 'app.js': { content: res.content, isModified: false } }));
        
        // Print the JSON exactly like PS1 script
        const versionDate = cv[next].lastModified || res.metadata?.LastModified || new Date().toISOString();
        appendToTerminal(`Restoring version from: ${versionDate}`);
        
        const metadataJson = JSON.stringify(res.metadata || {}, null, 4);
        metadataJson.split('\n').forEach(line => appendToTerminal(line));
        
        appendToTerminal(`\n\x1b[32mSUCCESS: Time-Travel Complete. app.js reverted.\x1b[0m\n`);
      } else {
        appendToTerminal(`\x1b[31m[ERROR]\x1b[0m Failed to restore: ${res.error}`);
      }
    } else {
      appendToTerminal('\x1b[31m[ERROR]\x1b[0m No previous versions found in cloud history.');
      addToast('No versions to undo', 'warning');
    }
  }, [appendToTerminal, addToast, isSyncing, isRunning]);

  const handleFileSelect = (name) => {
    setActiveFile(name);
    setOpenFiles(prev => prev.includes(name) ? prev : [...prev, name]);
    setCode(filesDict[name]?.content || '');
  };

  const handleCloseTab = (e, name) => {
    e.stopPropagation();
    const next = openFiles.filter(t => t !== name);
    setOpenFiles(next);
    if (activeFile === name && next.length > 0) handleFileSelect(next[next.length - 1]);
    else if (next.length === 0) { setActiveFile(''); setCode(''); }
  };

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] overflow-hidden font-sans">
      <TopBar
        activeFile={activeFile}
        onRun={handleRun}
        onSync={() => syncToCloud(codeRef.current, activeFileRef.current, true)}
        onUndo={handleUndo}
        isSyncing={isSyncing}
        isRunning={isRunning}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          files={Object.keys(filesDict).map(k => ({ name: k, isFolder: filesDict[k].isFolder, isModified: filesDict[k].isModified }))}
          activeFile={activeFile}
          onFileSelect={handleFileSelect}
          onNewFile={(name) => { setFilesDict(p => ({ ...p, [name]: { content: '', isModified: false } })); handleFileSelect(name); }}
          onNewFolder={(name) => setFilesDict(p => ({ ...p, [name]: { isFolder: true } }))}
          onRefresh={loadVersions}
          onDeleteFile={(name) => {
            const next = { ...filesDict };
            delete next[name];
            setFilesDict(next);
            if (openFiles.includes(name)) {
               handleCloseTab({ stopPropagation: () => {} }, name);
            }
          }}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs Bar */}
          <div className="h-[35px] bg-[#252526] flex items-center overflow-x-auto shrink-0 select-none no-scrollbar">
            <div className="flex h-full">
              {openFiles.map(file => {
                const isActive = activeFile === file;
                const isJS = file.endsWith('.js');
                const isJSON = file.endsWith('.json');
                const isMD = file.endsWith('.md');
                const isPython = file.endsWith('.py');

                return (
                  <div
                    key={file}
                    className={`group flex items-center gap-2 px-3 min-w-[120px] max-w-[200px] h-full text-[13px] border-r border-[#1e1e1e] cursor-pointer transition-all relative
                      ${isActive ? 'bg-[#1e1e1e] text-[#ffffff]' : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#2a2d2e] hover:text-[#cccccc]'}`}
                    onClick={() => handleFileSelect(file)}
                  >
                    {/* Top Accent Border (Active) */}
                    {isActive && <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-[#007acc]" />}

                    {/* Simple File Type Indicators */}
                    <span className="flex-shrink-0 opacity-80">
                      {isJS && <span className="text-[#f1e05a]">JS</span>}
                      {isJSON && <span className="text-[#cbcb41] font-bold">JSON</span>}
                      {isMD && <span className="text-[#519aba]">MD</span>}
                      {isPython && <span className="text-[#3572A5]">PY</span>}
                      {!isJS && !isJSON && !isMD && !isPython && <span className="text-[#858585]">📄</span>}
                    </span>

                    <span className="truncate flex-1 font-medium">{file.split('/').pop()}</span>

                    {/* Close Action */}
                    <div
                      className={`ml-1 flex items-center justify-center w-5 h-5 rounded transition-colors hover:bg-white/10 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                      onClick={(e) => handleCloseTab(e, file)}
                    >
                      <VscClose size={16} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Breadcrumbs (Mock) */}
          <div className="h-[22px] bg-[#1e1e1e] flex items-center px-4 text-[11px] text-[#858585] gap-1 select-none">
            <span>cloud-mirror</span>
            <span className="mx-0.5">/</span>
            <span className="text-[#bbbbbb]">{activeFile || 'app.js'}</span>
          </div>

          {/* Editor */}
          <div className="flex-1 relative min-h-0 bg-[#1e1e1e]">
            <CodeEditor
              code={code}
              onChange={handleCodeChange}
              isSyncing={isSyncing}
              language={activeFile.endsWith('.json') ? 'json' : 'javascript'}
            />
          </div>

          {/* Terminal Panel */}
          {terminalVisible && (
            <CloudTerminal
              terminalsData={terminalsData}
              activeTerminalId={activeTerminalId}
              onTerminalChange={setActiveTerminalId}
              onTerminalsUpdate={setTerminalsData}
              onClose={() => setTerminalVisible(false)}
              onCommand={async (cmd) => {
                const trimmed = cmd.trim();
                const lowered = trimmed.toLowerCase();

                if (lowered === 'run' || lowered === 'node app.js' || lowered === 'npm start' || lowered.includes('mirror-run')) {
                  handleRun();
                } else if (lowered === 'undo' || lowered.includes('mirror-undo')) {
                  handleUndo();
                } else if (lowered === 'sync' || lowered === 'npm run sync' || lowered.includes('mirror-sync')) {
                  syncToCloud(codeRef.current, activeFileRef.current);
                } else if (lowered === 'clear' || lowered === 'cls') {
                  setTerminalsData(p => p.map(t => t.id === activeTerminalId ? { ...t, lines: [] } : t));
                } else if (lowered === 'ls' || lowered === 'dir') {
                  const files = Object.keys(filesDictRef.current);
                  if (files.length > 0) appendToTerminal(files.map(f => `\x1b[36m${f}\x1b[0m`).join('  '));
                } else if (lowered === 'pwd') {
                  appendToTerminal('/home/mirror/cloud');
                } else if (lowered.startsWith('cd')) {
                  const target = trimmed.startsWith('cd ') ? trimmed.substring(3).trim() : trimmed.substring(2).trim();
                  if (!target || target === '..' || target === '.' || target === '~' || target === '/') {
                    return true; // Silent success, trigger immediate reprompt
                  } else if (Object.keys(filesDictRef.current).some(f => f.startsWith(target))) {
                    appendToTerminal(`bash: cd: ${target}: Not a directory`);
                  } else {
                    appendToTerminal(`bash: cd: ${target}: No such file or directory`);
                  }
                } else if (lowered.startsWith('npm install') || lowered.startsWith('npm i')) {
                  appendToTerminal([
                    '\x1b[34m[NPM]\x1b[0m Resolving dependencies...',
                    '\x1b[32m[NPM]\x1b[0m Success: cloud-mirror-sdk@1.4.2 installed.',
                    'added 1 package, and audited 47 packages in 842ms'
                  ]);
                } else if (lowered.startsWith('cat ')) {
                  const target = trimmed.split(' ')[1];
                  const content = filesDictRef.current[target]?.content;
                  if (content) appendToTerminal(content.split('\n'));
                  else appendToTerminal(`cat: ${target}: No such file or directory`);
                } else if (lowered === 'help') {
                  appendToTerminal([
                    'Available commands:',
                    '  run, node app.js    Execute current file on cloud',
                    '  sync, npm run sync  Synchronize changes to cloud',
                    '  undo                Revert to previous version',
                    '  ls, cd, cat         Standard shell file operations',
                    '  clear               Clear terminal window'
                  ]);
                } else {
                  appendToTerminal(`bash: ${cmd}: command not found`);
                }
              }}
              onUndo={handleUndo}
            />
          )}
        </div>
      </div>

      <StatusBar
        burstActive={burstActive} latency={latency} isConnected={true} isSyncing={isSyncing}
        terminalVisible={terminalVisible} onToggleTerminal={() => setTerminalVisible(!terminalVisible)}
      />

      <ShadowMode isOpen={shadowOpen} onClose={() => setShadowOpen(false)} onJoin={(b) => { setShadowOpen(false); addToast(`Connected to ${b}`); }} isJoining={false} />
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts(p => p.filter(t => t.id !== id))} />
    </div>
  );
}
