import React from 'react';
import { Settings, User, Target, CreditCard, Save } from 'lucide-react';

const ConfigPanel: React.FC = () => {
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  return (
    <div className="panel h-full flex flex-col">
      <div className="terminal-header">
        <div className="flex items-center gap-2 text-white">
          <Settings size={16} className="text-purple" />
          <span className="font-mono text-sm font-bold uppercase tracking-tight">System Configuration</span>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-auto scroll-cyan space-y-8">
        {/* Profile Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <User size={14} className="text-cyan" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-dim">Personal Narrative</h3>
          </div>
          <textarea 
            rows={4}
            className="w-full bg-black border border-terminal-border rounded p-3 text-sm font-mono text-cyan-light focus:outline-none focus:border-cyan/50 transition-colors"
            defaultValue="I am a Senior Software Engineer with 8+ years of experience specializing in Agentic AI and Full-Stack development. I focus on building scalable pipelines that automate complex decision-making processes."
          />
        </section>

        {/* Archetypes Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Target size={14} className="text-cyan" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-dim">Target Archetypes</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['LLMOps Engineer', 'Agentic Systems Architect', 'Senior AI Product Manager', 'Distributed Systems Specialist'].map((role) => (
              <div key={role} className="flex items-center gap-3 bg-terminal-border/30 border border-terminal-border p-3 rounded group hover:border-cyan/30 transition-colors cursor-pointer">
                <input type="checkbox" defaultChecked className="accent-cyan h-4 w-4" />
                <span className="text-xs text-white group-hover:text-cyan transition-colors">{role}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Compensation Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <CreditCard size={14} className="text-cyan" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-dim">Compensation Floors</h3>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-[10px] text-dim mb-1 uppercase">Minimum Base (USD)</label>
              <input type="text" defaultValue="180,000" className="w-full bg-black border border-terminal-border rounded px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-cyan/50" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] text-dim mb-1 uppercase">Target OTE (USD)</label>
              <input type="text" defaultValue="250,000" className="w-full bg-black border border-terminal-border rounded px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-cyan/50" />
            </div>
          </div>
        </section>
      </div>

      <div className="p-4 bg-terminal-border/20 border-t border-terminal-border flex justify-end">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className={`btn-purple flex items-center gap-2 text-xs py-2 px-6 transition-all ${isSaving ? 'opacity-70 animate-pulse' : ''}`}
        >
          <Save size={14} className={isSaving ? 'animate-bounce' : ''} />
          {isSaving ? 'SAVED TO DISK' : 'Sync to profile.yml'}
        </button>
      </div>
    </div>
  );
};

export default ConfigPanel;
