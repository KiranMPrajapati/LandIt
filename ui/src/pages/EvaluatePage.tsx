import React, { useState, useEffect, useRef } from 'react';
import { Link2, Zap, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import CVUpload from '../components/CVUpload';
import EvaluationResult, { type EvalResult } from '../components/EvaluationResult';

interface Log { id: number; text: string; type: 'info' | 'warn' | 'success'; }

interface EvaluatePageProps {
  logs: Log[];
  onStartAgent: (url: string) => void;
  isRunning: boolean;
}

const EvaluatePage: React.FC<EvaluatePageProps> = ({ logs, onStartAgent, isRunning }) => {
  const [url, setUrl] = useState('');
  const [cvReady, setCvReady] = useState(false);
  const [cvFilename, setCvFilename] = useState('');
  const [showLogs, setShowLogs] = useState(false);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [polling, setPolling] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  // Poll for result when agent is running
  useEffect(() => {
    if (!isRunning) return;
    setResult(null);
    setShowLogs(true);
    setPolling(true);
  }, [isRunning]);

  useEffect(() => {
    if (!polling) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:8000/latest-result');
        if (res.ok) {
          const data = await res.json();
          if (data && data.company) {
            setResult(data);
            setPolling(false);
          }
        }
      } catch {}
    }, 2000);
    return () => clearInterval(interval);
  }, [polling]);

  // Stop polling when evaluation complete log appears
  useEffect(() => {
    const last = logs[logs.length - 1];
    if (last?.text?.includes('Evaluation complete') || last?.text?.includes('complete')) {
      setTimeout(async () => {
        try {
          const res = await fetch('http://localhost:8000/latest-result');
          if (res.ok) {
            const data = await res.json();
            if (data?.company) { setResult(data); setPolling(false); }
          }
        } catch {}
      }, 1000);
    }
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || isRunning) return;
    onStartAgent(url.trim());
  };

  const progress = isRunning ? (logs.length > 5 ? 80 : logs.length * 15) : (result ? 100 : 0);

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -0.5, marginBottom: 6 }}>
          Evaluate Any Job in Seconds
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          Paste a job posting URL below. Our AI will analyze it against your CV and give you a detailed fit score.
        </p>
      </div>

      {/* URL Input Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="field-label">Job Posting URL</div>
            <div className="url-input-wrap" style={{ marginTop: 8 }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Link2 size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input
                  className="url-input"
                  style={{ paddingLeft: 40 }}
                  placeholder="https://company.com/jobs/..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  disabled={isRunning}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={!url.trim() || isRunning}
                style={{ whiteSpace: 'nowrap' }}
              >
                {isRunning ? (
                  <><div className="spinner" style={{ borderTopColor: '#000' }} /> Analyzing…</>
                ) : (
                  <><Zap size={16} /> Analyze Job</>
                )}
              </button>
            </div>

            {/* Progress bar */}
            {(isRunning || result) && (
              <div className="progress-bar" style={{ marginTop: 14 }}>
                <div
                  className={`progress-fill ${isRunning && !result ? 'indeterminate' : ''}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </form>
        </div>
      </div>

      {/* CV Upload Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title">📄 Your CV</div>
          {cvReady && <span className="tag">✓ Ready</span>}
        </div>
        <div className="card-body">
          <CVUpload
            onUploaded={(preview, filename) => {
              setCvReady(true);
              setCvFilename(filename);
            }}
          />
          {!cvReady && (
            <div className="flex items-center gap-2" style={{ marginTop: 12 }}>
              <AlertCircle size={13} color="var(--muted)" />
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                No CV uploaded — evaluator will use the existing <code>cv.md</code> if available
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Live Logs (collapsible) */}
      {logs.length > 3 && (
        <div style={{ marginBottom: 20 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowLogs(!showLogs)}
            style={{ marginBottom: 8 }}
          >
            {showLogs ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {showLogs ? 'Hide' : 'Show'} agent logs ({logs.length})
          </button>

          {showLogs && (
            <div className="log-panel animate-in">
              <div className="log-panel-header">
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>LIVE OUTPUT</span>
                {isRunning && <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--cyan)' }}><div className="spinner" style={{ width: 10, height: 10, borderWidth: 1.5 }} /> Running</div>}
              </div>
              <div className="log-entries" ref={logRef}>
                {logs.map(log => (
                  <div key={log.id} className="log-entry">
                    <span className="log-time">{new Date(log.id).toLocaleTimeString()}</span>
                    <span className={`log-text-${log.type}`}>{log.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Result */}
      {result && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Evaluation Result
          </div>
          <EvaluationResult result={result} />
        </div>
      )}
    </div>
  );
};

export default EvaluatePage;
