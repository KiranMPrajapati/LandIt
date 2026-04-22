import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import HistoryTable from '../components/HistoryTable';

interface HistoryPageProps {
  applications: any[];
  onRefresh: () => void;
  isSyncing: boolean;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ applications, onRefresh, isSyncing }) => {
  // Stat cards
  const total = applications.length;
  const applied = applications.filter(a => a.status?.toLowerCase() === 'applied').length;
  const interviewing = applications.filter(a => a.status?.toLowerCase() === 'interviewing').length;
  const avgScore = applications.length
    ? (applications.reduce((sum, a) => sum + (parseFloat(a.score) || 0), 0) / applications.length).toFixed(1)
    : '—';

  return (
    <div>
      {/* Header row */}
      <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.4 }}>Application History</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
            All evaluated and tracked job applications
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={isSyncing}
        >
          <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
          {isSyncing ? 'Syncing…' : 'Sync Data'}
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid-3" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-value">{total}</div>
          <div className="stat-label">Total Tracked</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--cyan)' }}>{applied}</div>
          <div className="stat-label">Applied</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{interviewing}</div>
          <div className="stat-label">Interviewing</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--purple)' }}>{avgScore}</div>
          <div className="stat-label">Avg Score</div>
        </div>
      </div>

      {/* Table */}
      <HistoryTable applications={applications} />
    </div>
  );
};

export default HistoryPage;
