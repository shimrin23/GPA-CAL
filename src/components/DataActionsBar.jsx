import { useEffect, useRef, useState } from 'react';
import { parseImportedJson } from '../utils/storage';

function ExportIcon() {
  return (
    <svg
      className="icon-svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function ImportIcon() {
  return (
    <svg
      className="icon-svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg
      className="icon-svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export default function DataActionsBar({ onExport, onImportData, onResetAll }) {
  const fileInputRef = useRef(null);
  const timerRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showFeedback = (type, message) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setFeedback({ type, message });
    timerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 4500);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseImportedJson(text);
      onImportData?.(parsed);
      showFeedback('success', 'Backup imported successfully.');
    } catch (error) {
      showFeedback(
        'error',
        error instanceof Error ? error.message : 'Failed to import backup file.'
      );
    }
  };

  const handleResetClick = () => {
    const confirmed = window.confirm(
      'Reset all semesters and settings to default? This cannot be undone.'
    );
    if (confirmed) {
      onResetAll?.();
      showFeedback('success', 'All data reset to defaults.');
    }
  };

  return (
    <div className="data-actions-wrapper">
      <div className="data-actions-bar">
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => onExport?.()}
          title="Export backup as JSON"
        >
          <ExportIcon />
          <span>Export</span>
        </button>

        <button
          type="button"
          className="btn btn-quiet"
          onClick={handleImportClick}
          title="Import backup from JSON"
        >
          <ImportIcon />
          <span>Import</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          aria-label="Import GPA backup JSON file"
        />

        <button
          type="button"
          className="btn btn-quiet-danger"
          onClick={handleResetClick}
          title="Reset all semesters and settings"
        >
          <ResetIcon />
          <span>Reset</span>
        </button>
      </div>

      {feedback && (
        <span
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`data-feedback-toast ${feedback.type}`}
        >
          {feedback.message}
        </span>
      )}
    </div>
  );
}
