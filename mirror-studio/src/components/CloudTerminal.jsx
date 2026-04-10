import { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { VscAdd, VscTrash, VscReply } from 'react-icons/vsc';
import '@xterm/xterm/css/xterm.css';

/**
 * XTermSession — Individual xterm.js terminal instance.
 */
function XTermSession({ isActive, lines, cwd = '~/cloud', onCommand }) {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);
  const printedCountRef = useRef(0);
  const cwdRef = useRef(cwd);

  useEffect(() => { cwdRef.current = cwd; }, [cwd]);

  useEffect(() => {
    if (isActive && xtermRef.current && fitAddonRef.current) {
      setTimeout(() => {
        try { fitAddonRef.current.fit(); } catch (e) {}
      }, 50);
    }
  }, [isActive]);

  useEffect(() => {
    const term = new Terminal({
      theme: {
        background: '#1e1e1e',
        foreground: '#cccccc',
        cursor: '#aeafad',
        selectionBackground: 'rgba(255, 255, 255, 0.1)',
        black: '#000000', red: '#cd3131', green: '#0dbc79',
        yellow: '#e5e510', blue: '#2472c8', magenta: '#bc3fbc',
        cyan: '#11a8cd', white: '#e5e5e5',
      },
      fontFamily: 'Consolas, "Courier New", monospace',
      fontSize: 13,
      cursorBlink: true,
      rows: 10,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    if (isActive) {
      setTimeout(() => {
        try { fitAddon.fit(); } catch (e) {}
        term.writeln('\x1b[1mTerminal\x1b[0m — eu-north-1 (Stockholm)');
        term.write(`\x1b[32mmirror:${cwdRef.current}$ \x1b[0m`);
      }, 50);
    } else {
        term.writeln('\x1b[1mTerminal\x1b[0m — eu-north-1 (Stockholm)');
        term.write(`\x1b[32mmirror:${cwdRef.current}$ \x1b[0m`);
    }

    let currentLine = '';
    term.onKey(({ key, domEvent }) => {
      const printable = !domEvent.altKey && !domEvent.ctrlKey && !domEvent.metaKey && domEvent.key.length === 1;
      if (domEvent.keyCode === 13) {
        term.write('\r\n');
        if (currentLine.trim()) onCommand(currentLine);
        else term.write(`\x1b[32mmirror:${cwdRef.current}$ \x1b[0m`);
        currentLine = '';
      } else if (domEvent.keyCode === 8) {
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          term.write('\b \b');
        }
      } else if (printable) {
        currentLine += key;
        term.write(key);
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      if (isActive) {
        try { fitAddon.fit(); } catch (e) {}
      }
    });
    resizeObserver.observe(terminalRef.current);

    return () => { term.dispose(); resizeObserver.disconnect(); };
  }, []);

  useEffect(() => {
    if (xtermRef.current && lines.length > printedCountRef.current) {
      const newLines = lines.slice(printedCountRef.current);
      newLines.forEach(line => {
        xtermRef.current.writeln(`\r${line.replace(/\r/g, '')}`);
      });
      xtermRef.current.write(`\x1b[32mmirror:${cwdRef.current}$ \x1b[0m`);
      xtermRef.current.scrollToBottom();
      printedCountRef.current = lines.length;
    } else if (xtermRef.current && lines.length === 0 && printedCountRef.current > 0) {
      xtermRef.current.clear();
      xtermRef.current.write(`\x1b[32mmirror:${cwdRef.current}$ \x1b[0m`);
      printedCountRef.current = 0;
    }
  }, [lines]);

  return (
    <div
      ref={terminalRef}
      className="flex-1 min-h-0"
      style={{ background: '#1e1e1e', display: isActive ? 'block' : 'none', width: '100%', height: '100%' }}
    />
  );
}

/**
 * CloudTerminal — VS Code bottom panel with tab management.
 */
export default function CloudTerminal({ terminalsData = [], activeTerminalId, onTerminalChange, onTerminalsUpdate, onCommand, onClose, onUndo }) {
  return (
    <div className="h-[280px] shrink-0 bg-vsc-bg/95 backdrop-blur-2xl border-t border-vsc-accent flex flex-col shadow-[0_-8px_24px_rgba(0,0,0,0.4)]">
      {/* Panel Header */}
      <div className="h-[35px] min-h-[35px] shrink-0 bg-vsc-bg border-b border-[#333] flex items-center px-4">
        {/* Tabs */}
        <span className="text-[11px] font-bold uppercase text-white mr-5 h-full flex items-center border-b border-white">
          Terminal
        </span>
        <span className="text-[11px] font-bold uppercase text-[#969696] mr-5 cursor-pointer hover:text-vsc-text transition-colors">
          Output
        </span>
        <span className="text-[11px] font-bold uppercase text-[#969696] mr-5 cursor-pointer hover:text-vsc-text transition-colors">
          Debug Console
        </span>

        {/* Terminal Instances */}
        <div className="flex items-center ml-auto mr-4 gap-3 text-vsc-text text-xs">
          {terminalsData.map((t, i) => (
            <div
              key={t.id}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded cursor-pointer transition-colors
                ${activeTerminalId === t.id ? 'bg-white/10' : 'hover:bg-white/[0.05]'}`}
              onClick={() => onTerminalChange(t.id)}
            >
              <span>{i + 1}: {t.name}</span>
              {terminalsData.length > 1 && (
                <VscTrash
                  className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    const newTs = terminalsData.filter(x => x.id !== t.id);
                    onTerminalsUpdate(newTs);
                    if (activeTerminalId === t.id) onTerminalChange(newTs[0].id);
                  }}
                />
              )}
            </div>
          ))}
          <VscReply
            className="cursor-pointer text-lg text-vsc-undo-text hover:text-[#ffc964] transition-colors"
            title="Undo / Restore previous version"
            onClick={onUndo}
          />
          <VscAdd
            className="cursor-pointer text-lg text-vsc-text hover:text-white transition-colors"
            title="New Terminal"
            onClick={() => {
              const newId = Date.now();
              onTerminalsUpdate([...terminalsData, { id: newId, name: 'bash', lines: [] }]);
              onTerminalChange(newId);
            }}
          />
        </div>

        {/* Close */}
        <button
          onClick={onClose}
          title="Close Panel"
          className="text-vsc-text-dim hover:text-white hover:bg-white/10 px-2 py-0.5 rounded text-sm font-bold cursor-pointer transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Terminal Bodies */}
      {terminalsData.map(t => (
        <XTermSession
          key={t.id}
          isActive={activeTerminalId === t.id}
          lines={t.lines}
          cwd={t.cwd}
          onCommand={onCommand}
        />
      ))}
    </div>
  );
}

/**
 * Helper to turn Lambda response JSON into ANSI terminal lines.
 */
export function formatTerminalOutput(result) {
  const timestamp = new Date().toLocaleTimeString();

  if (!result.success) {
    return [
      `\x1b[31m[ERROR] (${timestamp})\x1b[0m Cloud-Mirror Execution Failed`,
      `\x1b[90m┌──────────────────────────────────────────────────┐\x1b[0m`,
      `\x1b[90m│\x1b[0m Cause: ${result.error || 'Unknown infrastructure error'}`,
      `\x1b[90m│\x1b[0m Status: 500 External Server Error`,
      `\x1b[90m└──────────────────────────────────────────────────┘\x1b[0m`,
    ];
  }

  const output = [];
  const body = result.data?.body || {};
  const specs = body.cloud_specs || {};

  output.push(`\x1b[32m[SUCCESS] (${timestamp})\x1b[0m Cloud-Mirror Execution Report`);
  output.push(`\x1b[90m┌──────────────────────────────────────────────────┐\x1b[0m`);
  output.push(`\x1b[90m│\x1b[0m Engine:   Mirror-Engine-Core (Node.js 20.x)`);
  output.push(`\x1b[90m│\x1b[0m Compute:  Firecracker MicroVM (${specs.compute_engine || 'Standard'})`);
  output.push(`\x1b[90m│\x1b[0m Memory:   ${specs.memory_used || '—'} / ${specs.total_ram || '—'} allocated`);
  output.push(`\x1b[90m│\x1b[0m Latency:  ${result.latency || result.clientLatency}ms (RTT)`);
  output.push(`\x1b[90m└──────────────────────────────────────────────────┘\x1b[0m`);
  output.push('');
  output.push(`\x1b[1;37mStandard Output:\x1b[0m`);

  const rawOutput = body.result || body.output;
  if (rawOutput) {
    rawOutput.split('\n').forEach(line => {
      if (line.trim()) output.push(`  \x1b[90m>\x1b[0m ${line}`);
    });
  } else {
    output.push(`  \x1b[90m(no output generated)\x1b[0m`);
  }

  output.push('');
  output.push(`\x1b[32m✓ Session finalized.\x1b[0m`);
  return output;
}
