import React from 'react';

interface ScoreBarProps {
  label: string;
  value: number; // 0-100
  color?: string;
}

const getColor = (v: number) => {
  if (v >= 80) return '#3fb950';
  if (v >= 60) return '#22d3ee';
  if (v >= 40) return '#d29922';
  return '#f85149';
};

const ScoreBar: React.FC<ScoreBarProps> = ({ label, value, color }) => {
  const c = color || getColor(value);
  return (
    <div className="score-bar-row">
      <div className="score-bar-label">{label}</div>
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{ width: `${value}%`, background: c }}
        />
      </div>
      <div className="score-bar-value" style={{ color: c }}>{value}</div>
    </div>
  );
};

export default ScoreBar;
