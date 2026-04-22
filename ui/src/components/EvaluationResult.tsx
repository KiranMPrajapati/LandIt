import React from 'react';
import { ExternalLink, Building2, MapPin, Calendar, Award } from 'lucide-react';
import ScoreBar from './ScoreBar';

export interface EvalResult {
  company: string;
  role: string;
  score: number;       // 0-5
  grade: string;       // A-F
  legitimacy: string;
  archetype: string;
  fullText: string;
  dimensions: { label: string; value: number }[];
  date: string;
  url?: string;
}

interface EvaluationResultProps {
  result: EvalResult;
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

const scoreClass = (s: number) => {
  if (s >= 4) return 'score-high';
  if (s >= 3) return 'score-mid';
  return 'score-low';
};

const EvaluationResult: React.FC<EvaluationResultProps> = ({ result }) => {
  const [showFull, setShowFull] = React.useState(false);

  return (
    <div className="card animate-in">
      {/* Header */}
      <div className="card-header" style={{ padding: '20px 24px' }}>
        <div className="flex items-center gap-4" style={{ flex: 1, minWidth: 0 }}>
          {/* Grade */}
          <div className={`grade-badge ${gradeClass(result.grade)}`}>
            {result.grade || '?'}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }} className="truncate">
              {result.role}
            </div>
            <div className="flex items-center gap-3" style={{ flexWrap: 'wrap', gap: 8 }}>
              <span className="flex items-center gap-1 text-muted text-sm">
                <Building2 size={12} /> {result.company}
              </span>
              <span className="flex items-center gap-1 text-muted text-sm">
                <Calendar size={12} /> {result.date}
              </span>
              {result.archetype && (
                <span className="tag">{result.archetype}</span>
              )}
            </div>
          </div>

          {/* Score + actions */}
          <div className="flex items-center gap-3" style={{ flexShrink: 0 }}>
            <div style={{ textAlign: 'center' }}>
              <div className={`score-pill ${scoreClass(result.score)}`} style={{ fontSize: 16, padding: '4px 12px' }}>
                {result.score.toFixed(1)}<span style={{ fontSize: 11, opacity: 0.7 }}>/5</span>
              </div>
              <div className="text-xs text-muted" style={{ marginTop: 4 }}>Overall Score</div>
            </div>
            {result.url && (
              <a
                href={result.url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <ExternalLink size={13} /> View JD
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="card-body" style={{ padding: '20px 24px' }}>
        <div className="grid-2" style={{ gap: 28 }}>
          {/* Left: Dimension scores */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Fit Dimensions
            </div>
            {result.dimensions.map(d => (
              <ScoreBar key={d.label} label={d.label} value={d.value} />
            ))}
          </div>

          {/* Right: Summary + legitimacy */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Analysis Summary
            </div>

            {/* Legitimacy pill */}
            <div className="flex items-center gap-2" style={{ marginBottom: 14 }}>
              <div className={`status-badge ${
                result.legitimacy?.toLowerCase().includes('high') ? 'status-interviewing' :
                result.legitimacy?.toLowerCase().includes('caution') ? 'status-evaluated' :
                'status-rejected'
              }`}>
                <div className="status-dot" style={{ background: 'currentColor' }} />
                {result.legitimacy || 'Unknown'}
              </div>
            </div>

            {/* Summary text (first 600 chars of full text) */}
            <div style={{
              fontSize: 13,
              lineHeight: 1.7,
              color: 'var(--muted)',
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: 14,
              maxHeight: showFull ? 'none' : 180,
              overflow: 'hidden',
              position: 'relative',
            }}>
              {result.fullText.slice(0, showFull ? 9999 : 600)}
              {!showFull && result.fullText.length > 600 && '...'}
              {!showFull && (
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 60,
                  background: 'linear-gradient(transparent, var(--surface2))',
                  borderRadius: '0 0 8px 8px',
                }} />
              )}
            </div>

            <button
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => setShowFull(!showFull)}
            >
              {showFull ? '↑ Collapse' : '↓ Read full evaluation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvaluationResult;
