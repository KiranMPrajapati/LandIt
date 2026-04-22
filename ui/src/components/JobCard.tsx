import React from 'react';
import ScoringChart from './ScoringChart';
import { ExternalLink, MapPin, Building2, Calendar } from 'lucide-react';

interface JobCardProps {
  job: {
    company: string;
    role: string;
    location: string;
    grade: string;
    date: string;
    scores: { subject: string; value: number; fullMark: number; }[];
    summary: string;
  };
}

const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const gradeColors: Record<string, string> = {
    'A': 'text-emerald-400 border-emerald-400 bg-emerald-400/10',
    'B': 'text-cyan border-cyan bg-cyan/10',
    'C': 'text-amber-400 border-amber-400 bg-amber-400/10',
    'D': 'text-orange-400 border-orange-400 bg-orange-400/10',
    'F': 'text-rose-400 border-rose-400 bg-rose-400/10',
  };

  return (
    <div className="panel group hover:border-cyan/50 transition-all duration-300">
      <div className="terminal-header">
        <div className="flex items-center gap-2">
          <Building2 size={16} className="text-cyan" />
          <span className="font-mono text-sm font-bold tracking-tight">{job.company}</span>
        </div>
        <div className={`px-2 py-0.5 rounded border text-xs font-bold ${gradeColors[job.grade] || 'text-dim border-dim'}`}>
          GRADE {job.grade}
        </div>
      </div>
      
      <div className="p-4 flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-cyan transition-colors">{job.role}</h3>
          <div className="flex items-center gap-3 mt-1 text-dim text-xs">
            <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
            <span className="flex items-center gap-1"><Calendar size={12} /> {job.date}</span>
          </div>
        </div>

        <ScoringChart scores={job.scores} />

        <div className="text-xs text-dim leading-relaxed border-t border-terminal-border pt-4 italic">
          "{job.summary}"
        </div>

        <button 
          onClick={() => alert(`Opening full evaluation for ${job.company}...`)}
          className="w-full flex items-center justify-center gap-2 text-xs font-bold py-2 border border-terminal-border rounded hover:bg-terminal-border transition-colors uppercase tracking-widest"
        >
          View Full Evaluation <ExternalLink size={12} />
        </button>
      </div>
    </div>
  );
};

export default JobCard;
