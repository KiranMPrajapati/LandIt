import React from 'react';
import { FileText, ArrowUpRight, Search, Filter } from 'lucide-react';

interface PipelineTableProps {
  applications: any[];
}

const PipelineTable: React.FC<PipelineTableProps> = ({ applications }) => {
  const statusColors: Record<string, string> = {
    'Interviewing': 'text-cyan bg-cyan/10 border-cyan/20',
    'Applied': 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    'Ghosted': 'text-dim bg-dim/10 border-dim/20',
    'Offer Received': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    'Rejected': 'text-rose-400 bg-rose-400/10 border-rose-400/20',
  };

  return (
    <div className="panel h-full flex flex-col">
      <div className="terminal-header">
        <div className="flex items-center gap-2 text-white">
          <FileText size={16} />
          <span className="font-mono text-sm font-bold uppercase tracking-tight">Application Pipeline</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-dim" size={12} />
            <input 
              type="text" 
              placeholder="Filter by company/role..." 
              className="bg-black border border-terminal-border rounded pl-8 pr-3 py-1 text-[11px] focus:outline-none focus:border-cyan/50 transition-colors w-48"
            />
          </div>
          <button className="p-1 hover:bg-terminal-border rounded transition-colors text-dim">
            <Filter size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto scroll-cyan">
        <table className="w-full text-left text-[11px] font-mono border-collapse">
          <thead className="sticky top-0 bg-terminal-panel z-10">
            <tr className="border-b border-terminal-border">
              <th className="px-4 py-3 text-dim uppercase font-bold">Company</th>
              <th className="px-4 py-3 text-dim uppercase font-bold">Role</th>
              <th className="px-4 py-3 text-dim uppercase font-bold text-center">Score</th>
              <th className="px-4 py-3 text-dim uppercase font-bold text-center">Status</th>
              <th className="px-4 py-3 text-dim uppercase font-bold">Date</th>
              <th className="px-4 py-3 text-dim uppercase font-bold text-right">PDF</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id} className="border-b border-terminal-border/50 hover:bg-white/[0.02] transition-colors group">
                <td className="px-4 py-3 font-bold text-white">{app.company}</td>
                <td className="px-4 py-3 text-dim group-hover:text-cyan transition-colors">{app.role}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`font-bold ${app.score?.startsWith('9') || app.score?.startsWith('4.5') ? 'text-emerald-400' : 'text-cyan'}`}>
                    {app.score}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded border text-[10px] ${statusColors[app.status] || 'text-dim border-dim'}`}>
                    {app.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-dim">{app.date}</td>
                <td className="px-4 py-3 text-right">
                  <button className="text-cyan hover:text-white transition-colors p-1">
                    <ArrowUpRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PipelineTable;
