import React, { useState } from 'react';
import { Search, ChevronUp, ChevronDown, ExternalLink, Eye } from 'lucide-react';
import type { EvalResult } from './EvaluationResult';

interface HistoryTableProps {
  applications: any[];
  onViewResult?: (result: EvalResult) => void;
}

const gradeClass = (g: string) => {
  switch (g?.toUpperCase()) {
    case 'A': return 'grade-a';
    case 'B': return 'grade-b';
    case 'C': return 'grade-c';
    case 'D': return 'grade-d';
    default:  return 'grade-f';
  }
};

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    'interviewing': 'status-interviewing',
    'applied':      'status-applied',
    'offer received': 'status-offer',
    'rejected':     'status-rejected',
    'ghosted':      'status-ghosted',
    'evaluated':    'status-evaluated',
  };
  const cls = map[(s || '').toLowerCase()] || 'status-evaluated';
  return (
    <span className={`status-badge ${cls}`}>
      <span className="status-dot" style={{ background: 'currentColor' }} />
      {s || 'Evaluated'}
    </span>
  );
};

const scoreColor = (s: string) => {
  const n = parseFloat(s);
  if (isNaN(n)) return 'var(--muted)';
  if (n >= 4) return 'var(--success)';
  if (n >= 3) return 'var(--cyan)';
  return 'var(--warning)';
};

const HistoryTable: React.FC<HistoryTableProps> = ({ applications, onViewResult }) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const SortIcon = ({ k }: { k: string }) => (
    sortKey === k
      ? (sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />)
      : <ChevronDown size={12} style={{ opacity: 0.3 }} />
  );

  const filtered = applications
    .filter(a =>
      [a.company, a.role, a.status].join(' ').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const va = a[sortKey] ?? '';
      const vb = b[sortKey] ?? '';
      const res = va < vb ? -1 : va > vb ? 1 : 0;
      return sortAsc ? res : -res;
    });

  return (
    <div className="card">
      {/* Header */}
      <div className="card-header">
        <div className="card-title">
          📋 Application History
          <span className="chip" style={{ marginLeft: 4 }}>{applications.length}</span>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            className="text-input"
            style={{ paddingLeft: 30, width: 220, fontSize: 12, padding: '6px 10px 6px 30px' }}
            placeholder="Filter by company, role…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">No applications yet</div>
          <div className="empty-state-sub">Evaluate a job above to add your first entry</div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {[
                  { k: 'company', label: 'Company' },
                  { k: 'role',    label: 'Role' },
                  { k: 'score',   label: 'Score' },
                  { k: 'status',  label: 'Status' },
                  { k: 'date',    label: 'Date' },
                ].map(col => (
                  <th key={col.k} onClick={() => toggleSort(col.k)} style={{ cursor: 'pointer', userSelect: 'none' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {col.label} <SortIcon k={col.k} />
                    </span>
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{app.company}</div>
                  </td>
                  <td style={{ maxWidth: 260 }}>
                    <div className="truncate" style={{ fontSize: 13 }}>{app.role}</div>
                  </td>
                  <td>
                    <span style={{
                      fontWeight: 700,
                      fontSize: 13,
                      color: scoreColor(app.score),
                    }}>
                      {app.score}
                    </span>
                  </td>
                  <td>{statusBadge(app.status)}</td>
                  <td className="text-muted text-sm">{app.date}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      {app.report && (
                        <button className="btn btn-ghost btn-sm" title="View report">
                          <Eye size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HistoryTable;
