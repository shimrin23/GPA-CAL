import { useEffect } from 'react';
import {
  DEFAULT_SETTINGS,
  LETTER_GRADES,
} from '../utils/gpaCalculator';

function CloseIcon() {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * Modal dialog allowing the user to customize GPA calculation settings:
 * - Weighted vs. Unweighted CGPA
 * - Semester weights (Common Sem 1-2 vs. Sem 3-8)
 * - Repeat grade cap
 * - Grade Point Values (A+ to E)
 */
export default function SettingsModal({ isOpen, onClose, settings, onChange }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFieldChange = (field, value) => {
    onChange({
      ...settings,
      [field]: value,
    });
  };

  const handleGradePointChange = (grade, rawValue) => {
    const parsed = parseFloat(rawValue);
    onChange({
      ...settings,
      gradePoints: {
        ...settings.gradePoints,
        [grade]: Number.isFinite(parsed) ? Math.max(0, Math.min(5, parsed)) : 0,
      },
    });
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_SETTINGS,
      gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-title">Calculation Settings</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close settings"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          {/* CGPA Weighting Section */}
          <section className="settings-section">
            <h3>CGPA Weighting</h3>
            <label className="toggle-row">
              <span className="toggle-copy">
                <span className="toggle-title">Weighted CGPA Formula</span>
                <span className="toggle-desc">
                  Apply separate weights for Semesters 1–2 and Semesters 3–8
                </span>
              </span>
              <span className="toggle-switch">
                <input
                  type="checkbox"
                  checked={settings.weightedCGPA}
                  onChange={(e) =>
                    handleFieldChange('weightedCGPA', e.target.checked)
                  }
                />
                <span className="toggle-track" aria-hidden="true" />
              </span>
            </label>

            {settings.weightedCGPA && (
              <div className="settings-grid-2">
                <label className="field-label">
                  <span>Semesters 1–2 (Common)</span>
                  <input
                    type="number"
                    className="field-input"
                    step="0.01"
                    min="0"
                    max="1"
                    value={settings.commonWeight}
                    onChange={(e) =>
                      handleFieldChange(
                        'commonWeight',
                        parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </label>
                <label className="field-label">
                  <span>Semesters 3–8 (Specialized)</span>
                  <input
                    type="number"
                    className="field-input"
                    step="0.01"
                    min="0"
                    max="1"
                    value={settings.specializedWeight}
                    onChange={(e) =>
                      handleFieldChange(
                        'specializedWeight',
                        parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </label>
              </div>
            )}
          </section>

          {/* Repeat Cap Section */}
          <section className="settings-section">
            <h3>Repeat Module Rule</h3>
            <label className="field-label">
              <span>Maximum GPV for Repeated Modules (Default: 2.00 = C)</span>
              <input
                type="number"
                className="field-input"
                step="0.1"
                min="0"
                max="4"
                value={settings.repeatMaxGpv}
                onChange={(e) =>
                  handleFieldChange(
                    'repeatMaxGpv',
                    parseFloat(e.target.value) || 0
                  )
                }
              />
            </label>
          </section>

          {/* Grade Scale Section */}
          <section className="settings-section">
            <h3>4.0 Grading Scale (GPV)</h3>
            <div className="grade-scale-grid">
              {LETTER_GRADES.map((grade) => (
                <label key={grade} className="grade-scale-item">
                  <span className="grade-badge">{grade}</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={settings.gradePoints[grade]}
                    onChange={(e) =>
                      handleGradePointChange(grade, e.target.value)
                    }
                  />
                </label>
              ))}
            </div>
          </section>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-quiet"
            onClick={handleReset}
          >
            Reset to Defaults
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
