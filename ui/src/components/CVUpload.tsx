import React, { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';

interface CVUploadProps {
  onUploaded: (preview: string, filename: string) => void;
}

const CVUpload: React.FC<CVUploadProps> = ({ onUploaded }) => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    setError(null);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch('http://localhost:8000/upload-cv', {
        method: 'POST',
        body: form,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setUploaded(file.name);
      onUploaded(data.preview, file.name);
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  if (uploaded) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 18px',
        background: 'rgba(63,185,80,0.06)',
        border: '1px solid rgba(63,185,80,0.2)',
        borderRadius: 10
      }}>
        <CheckCircle size={18} color="var(--success)" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{uploaded}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)' }}>CV loaded and ready for evaluation</div>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => { setUploaded(null); setError(null); }}
        >
          <X size={14} /> Change
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        className={`dropzone ${dragging ? 'drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          style={{ display: 'none' }}
          accept=".pdf,.md,.txt,.docx"
          onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
        />
        {uploading ? (
          <div className="flex items-center" style={{ justifyContent: 'center', gap: 10 }}>
            <div className="spinner" />
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Parsing your CV...</span>
          </div>
        ) : (
          <>
            <div className="dropzone-icon">
              <Upload size={28} color="var(--cyan)" />
            </div>
            <div className="dropzone-title">Drop your CV here</div>
            <div className="dropzone-sub">PDF, Word, Markdown, or plain text · Click to browse</div>
          </>
        )}
      </div>
      {error && (
        <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
};

export default CVUpload;
