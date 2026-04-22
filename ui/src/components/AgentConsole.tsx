import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Cpu, Activity } from 'lucide-react';

interface AgentConsoleProps {
  logs: { id: number; text: string; type: 'info' | 'warn' | 'success' }[];
  onStartAgent: (url: string) => void;
}

const AgentConsole: React.FC<AgentConsoleProps> = ({ logs, onStartAgent }) => {
  const [urlInput, setUrlInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onStartAgent(urlInput.trim());
      setUrlInput('');
    }
  };

  return (
    <div className="panel flex flex-col h-full">
      <div className="terminal-header">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-purple" />
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-white">Agent Live Console</span>
        </div>
        <form onSubmit={handleStart} className="flex-1 max-w-md mx-4">
          <input 
            type="text" 
            placeholder="Paste Job URL to Evaluate..." 
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-black border border-terminal-border rounded px-3 py-1 text-[11px] font-mono text-cyan-light focus:outline-none focus:border-cyan/50"
          />
        </form>
        <div className="flex items-center gap-2">
          <Activity size={12} className="text-purple animate-pulse" />
          <span className="text-[10px] text-dim font-mono">LIVE FEED</span>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 p-4 font-mono text-[11px] overflow-y-auto scroll-cyan bg-black/40"
      >
        {logs.map(log => (
          <div key={log.id} className="mb-1 flex gap-2">
            <span className="text-dim">[{new Date(log.id).toLocaleTimeString()}]</span>
            <span className={
              log.type === 'success' ? 'text-emerald-400' :
              log.type === 'warn' ? 'text-amber-400' :
              'text-cyan'
            }>
              {log.type === 'info' ? '>>' : log.type === 'success' ? 'OK' : '!!'} {log.text}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-dim animate-pulse">Initializing agent clusters...</div>
        )}
      </div>

      <div className="px-4 py-2 bg-terminal-border/20 border-t border-terminal-border flex justify-between items-center text-[10px] font-mono">
        <div className="flex gap-4">
          <span className="text-cyan">MEM: 1.2GB/16GB</span>
          <span className="text-purple">CPU: 12%</span>
        </div>
        <div className="flex items-center gap-1">
          <Cpu size={10} className="text-dim" />
          <span className="text-dim uppercase">GPT-4o (OpenAI)</span>
        </div>
      </div>
    </div>
  );
};

export default AgentConsole;
