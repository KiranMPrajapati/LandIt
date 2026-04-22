import React, { useState } from 'react';
import { FileSearch, Sparkles, Layout, Split } from 'lucide-react';

const CVPreviewer: React.FC = () => {
  const [view, setView] = useState<'split' | 'cv'>('split');
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleRegenerate = () => {
    setIsRegenerating(true);
    setTimeout(() => setIsRegenerating(false), 2000);
  };

  return (
    <div className="panel h-full flex flex-col">
      <div className="terminal-header">
        <div className="flex items-center gap-2 text-white">
          <FileSearch size={16} className="text-cyan" />
          <span className="font-mono text-sm font-bold uppercase tracking-tight">AI CV Previewer & Tailor</span>
        </div>
        <div className="flex bg-black border border-terminal-border rounded p-0.5">
          <button 
            onClick={() => setView('split')}
            className={`p-1 rounded ${view === 'split' ? 'bg-cyan text-white' : 'text-dim hover:text-white'}`}
          >
            <Split size={14} />
          </button>
          <button 
            onClick={() => setView('cv')}
            className={`p-1 rounded ${view === 'cv' ? 'bg-cyan text-white' : 'text-dim hover:text-white'}`}
          >
            <Layout size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* JD Side */}
        {view === 'split' && (
          <div className="w-1/2 border-r border-terminal-border p-6 overflow-auto scroll-cyan bg-black/20">
            <h4 className="text-dim uppercase text-[10px] font-mono mb-4 tracking-[0.2em]">Source Job Description</h4>
            <div className="prose prose-invert prose-sm">
              <h2 className="text-white text-lg">Senior Machine Learning Engineer</h2>
              <p className="text-dim text-xs leading-relaxed">
                As a Senior ML Engineer, you will lead the development of our next-gen agentic framework. 
                Requirements include:
                - Proficiency in <span className="text-cyan font-bold border-b border-cyan/50">PyTorch</span> and Distributed Training.
                - Experience with <span className="text-cyan font-bold border-b border-cyan/50">LLM Fine-tuning</span> (PEFT/LoRA).
                - Strong understanding of <span className="text-cyan font-bold border-b border-cyan/50">Vector Databases</span>.
                - Ability to work in a fast-paced environment.
              </p>
            </div>
          </div>
        )}

        {/* CV Side */}
        <div className={`flex-1 p-8 overflow-auto scroll-cyan bg-white text-slate-800 relative`}>
          {/* Watermark Overlay for Agentic Feel */}
          <div className="absolute top-0 right-0 p-4 pointer-events-none">
            <div className="flex items-center gap-2 text-cyan/20 border border-cyan/20 rounded px-2 py-1 rotate-12">
              <Sparkles size={12} />
              <span className="text-[10px] font-bold">AI TAILORED</span>
            </div>
          </div>

          <div className="max-w-2xl mx-auto font-serif">
            <header className="border-b-2 border-slate-900 pb-4 mb-6">
              <h1 className="text-3xl font-bold uppercase tracking-tight text-slate-900">Kiran M. Prajapati</h1>
              <p className="text-sm text-slate-600 mt-1 uppercase tracking-widest">Full-Stack AI Engineer | Agentic Systems Specialist</p>
            </header>

            <section className="mb-6">
              <h3 className="text-xs font-bold uppercase text-slate-900 bg-slate-100 px-2 py-1 mb-3">Professional Summary</h3>
              <p className="text-sm leading-relaxed text-slate-700">
                Strategic engineer with deep expertise in building <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">LLM-driven agentic architectures</span>. 
                Proven track record of optimizing <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">PyTorch</span> workflows and implementing 
                robust RAG pipelines using <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">Pinecone</span>.
              </p>
            </section>

            <section>
              <h3 className="text-xs font-bold uppercase text-slate-900 bg-slate-100 px-2 py-1 mb-3">Core Contributions</h3>
              <ul className="list-disc pl-5 text-sm space-y-2 text-slate-700">
                <li>Spearheaded development of an autonomous job pipeline processing 100+ URLs hourly using <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">LLM Orchestration</span>.</li>
                <li>Engineered custom <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">LoRA adapters</span> for domain-specific fine-tuning, reducing inference latency by 40%.</li>
                <li>Implemented distributed training patterns using Ray and <span className="bg-cyan/10 text-cyan px-1 rounded font-bold">PyTorch Lightning</span>.</li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div className="p-4 bg-terminal-border/20 border-t border-terminal-border flex justify-between items-center">
        <div className="flex items-center gap-4 text-[10px] font-mono">
          <span className="text-emerald-400">KEYWORDS: 94% MATCH</span>
          <span className="text-dim">TEMPLATE: ATS-OPTIMIZED-MODERN</span>
        </div>
        <button 
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className={`btn-cyan flex items-center gap-2 text-xs py-1.5 ${isRegenerating ? 'animate-pulse opacity-70' : ''}`}
        >
          <Sparkles size={14} className={isRegenerating ? 'animate-spin' : ''} />
          {isRegenerating ? 'REGENERATING...' : 'Regenerate Tailored CV'}
        </button>
      </div>
    </div>
  );
};

export default CVPreviewer;
