import React, { useState, useEffect } from 'react';
import { Zap, ClipboardList, Settings, User } from 'lucide-react';
import EvaluatePage from './pages/EvaluatePage';
import HistoryPage from './pages/HistoryPage';

interface Log { id: number; text: string; type: 'info' | 'warn' | 'success'; }

const INIT_LOGS: Log[] = [
  { id: 1, text: 'Career-Ops initialized.', type: 'success' },
  { id: 2, text: 'Connecting to agent backend…', type: 'info' },
];

function App() {
  const [tab, setTab] = useState<'evaluate' | 'history' | 'settings'>('evaluate');
  const [applications, setApplications] = useState<any[]>([]);
  const [logs, setLogs] = useState<Log[]>(INIT_LOGS);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const addLog = (text: string, type: Log['type'] = 'info') =>
    setLogs(prev => [...prev.slice(-99), { id: Date.now() + Math.random(), text, type }]);

  const fetchApplications = async () => {
    try {
      setIsSyncing(true);
      const res = await fetch('http://localhost:8000/applications');
      if (res.ok) setApplications(await res.json());
    } catch { addLog('Could not reach backend.', 'warn'); }
    finally { setIsSyncing(false); }
  };

  useEffect(() => {
    fetchApplications();

    let sse: EventSource | null = null;
    const connect = () => {
      sse = new EventSource('http://localhost:8000/sse/logs');
      sse.onopen = () => addLog('🟢 Connected to agent backend.', 'success');
      sse.onmessage = (e) => {
        try {
          const d = JSON.parse(e.data);
          addLog(d.text, d.type);
          if (d.type === 'success' && d.text.includes('complete')) {
            setIsRunning(false);
            fetchApplications();
          }
          if (d.text?.includes('Fetching JD')) setIsRunning(true);
        } catch {}
      };
      sse.onerror = () => {
        sse?.close();
        setIsRunning(false);
        addLog('Backend disconnected. Retrying in 3s…', 'warn');
        setTimeout(connect, 3000);
      };
    };
    connect();
    return () => sse?.close();
  }, []);

  const startAgent = async (url: string) => {
    addLog(`⚡ Starting evaluation for: ${url}`, 'info');
    setIsRunning(true);
    setTab('evaluate');
    try {
      const res = await fetch('http://localhost:8000/score-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!res.ok) {
        addLog(`Error: ${res.statusText}`, 'warn');
        setIsRunning(false);
      }
    } catch {
      addLog('Could not reach backend. Is bridge.py running?', 'warn');
      setIsRunning(false);
    }
  };

  const navItems = [
    { id: 'evaluate', label: 'Evaluate', icon: Zap },
    { id: 'history',  label: 'History',  icon: ClipboardList },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎯</div>
          <div>
            <div className="sidebar-logo-text">Career-Ops</div>
            <div className="sidebar-logo-sub">AI Job Evaluator</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              {label}
              {id === 'evaluate' && isRunning && (
                <span style={{
                  marginLeft: 'auto',
                  width: 7, height: 7,
                  borderRadius: '50%',
                  background: 'var(--cyan)',
                  animation: 'spin 1s linear infinite',
                  boxShadow: '0 0 6px var(--cyan)',
                }} />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">K</div>
            <div>
              <div className="user-name">Kiran Prajapati</div>
              <div className="user-tier">Pro Plan</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        {/* Topbar */}
        <div className="topbar">
          <div>
            <div className="topbar-title">
              {tab === 'evaluate' && 'Job Evaluator'}
              {tab === 'history'  && 'History'}
              {tab === 'settings' && 'Settings'}
            </div>
            <div className="topbar-sub">
              {tab === 'evaluate' && 'AI-powered job fit analysis'}
              {tab === 'history'  && `${applications.length} applications tracked`}
              {tab === 'settings' && 'Configure your profile'}
            </div>
          </div>
          <div className="topbar-actions">
            {isRunning && (
              <div className="flex items-center gap-2" style={{ fontSize: 12, color: 'var(--cyan)' }}>
                <div className="spinner" />
                Evaluating…
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="page">
          {tab === 'evaluate' && (
            <EvaluatePage
              logs={logs}
              onStartAgent={startAgent}
              isRunning={isRunning}
            />
          )}
          {tab === 'history' && (
            <HistoryPage
              applications={applications}
              onRefresh={fetchApplications}
              isSyncing={isSyncing}
            />
          )}
          {tab === 'settings' && (
            <div style={{ maxWidth: 600 }}>
              <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Settings</h1>
              <div className="card">
                <div className="card-header"><div className="card-title">👤 Profile</div></div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { label: 'Full Name', placeholder: 'Kiran Prajapati', defaultValue: 'Kiran Prajapati' },
                    { label: 'Target Role', placeholder: 'Senior AI Engineer', defaultValue: 'Senior AI Engineer' },
                    { label: 'Min. Base Salary (USD)', placeholder: '180,000', defaultValue: '180,000' },
                  ].map(f => (
                    <div key={f.label}>
                      <div className="field-label">{f.label}</div>
                      <input className="text-input" placeholder={f.placeholder} defaultValue={f.defaultValue} />
                    </div>
                  ))}
                  <div>
                    <div className="field-label">Personal Narrative</div>
                    <textarea className="text-input" rows={4} defaultValue="Senior AI/ML Engineer specializing in agentic systems and LLM pipelines." />
                  </div>
                  <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save Profile</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
