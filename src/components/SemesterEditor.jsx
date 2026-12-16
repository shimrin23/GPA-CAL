import {
  calculateSGPA,
  createEmptyModule,
  getDegreeClass,
  getEffectiveGPV,
  getGradeOptions,
  getSemesterWeight,
} from '../utils/gpaCalculator';

function PlusIcon() {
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
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function TrashIcon() {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

/**
 * Reusable Single-Semester GPA Editor.
 * Displays semester stats (SGPA, GPA Credits, Standing) and
 * a clean table to add, edit, and remove modules.
 */
export default function SemesterEditor({ semester, settings, onUpdateModules }) {
  const gradeOptions = getGradeOptions(settings);
  const { sgpa, gpaCredits } = calculateSGPA(semester.modules, settings);
  const degreeClass = getDegreeClass(sgpa);
  const weight = getSemesterWeight(semester.semesterNumber, settings);

  const handleAddModule = () => {
    onUpdateModules([...semester.modules, createEmptyModule()]);
  };

  const handleModuleChange = (moduleId, field, value) => {
    const updated = semester.modules.map((mod) =>
      mod.id === moduleId ? { ...mod, [field]: value } : mod
    );
    onUpdateModules(updated);
  };

  const handleDeleteModule = (moduleId) => {
    onUpdateModules(semester.modules.filter((mod) => mod.id !== moduleId));
  };

  const handleClearSemester = () => {
    onUpdateModules([]);
  };

  return (
    <section className="semester-card">
      <div className="semester-header">
        <div className="semester-title-group">
          <h2>{semester.name}</h2>
          <span className="semester-weight-meta">
            {settings.weightedCGPA
              ? `CGPA Weight · ${weight.toFixed(2)}`
              : 'Unweighted · 1.00'}
          </span>
        </div>

        <div className="sgpa-summary">
          <div className="sgpa-inline-stat">
            <span className="stat-label">SGPA</span>
            <span className="stat-value">
              {sgpa !== null ? sgpa.toFixed(2) : '—'}
            </span>
          </div>
          <div className="sgpa-inline-stat">
            <span className="stat-label">GPA Credits</span>
            <span className="stat-value">{gpaCredits}</span>
          </div>
          <span className={`class-pill tier-${degreeClass.tier}`}>
            {degreeClass.label}
          </span>
        </div>
      </div>

      {semester.modules.length === 0 ? (
        <div className="empty-state">
          <p>No modules recorded for {semester.name}.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleAddModule}
          >
            <PlusIcon />
            <span>Add First Module</span>
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="module-table">
            <thead>
              <tr>
                <th>Module Code / Name</th>
                <th className="align-right" style={{ width: '96px' }}>
                  Credits
                </th>
                <th style={{ width: '168px' }}>Grade</th>
                <th className="align-center" style={{ width: '80px' }}>
                  Repeat
                </th>
                <th className="align-right" style={{ width: '88px' }}>
                  Eff. GPV
                </th>
                <th style={{ width: '48px' }}></th>
              </tr>
            </thead>
            <tbody>
              {semester.modules.map((mod) => {
                const effGpv = getEffectiveGPV(
                  mod.grade,
                  mod.isRepeat,
                  settings
                );

                return (
                  <tr key={mod.id}>
                    <td>
                      <input
                        type="text"
                        className="input-text"
                        placeholder="e.g. EE1301 Electrical Engineering"
                        value={mod.name}
                        onChange={(e) =>
                          handleModuleChange(mod.id, 'name', e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className="input-number"
                        min="0"
                        max="20"
                        step="0.5"
                        value={mod.credits}
                        aria-label="Credits"
                        onChange={(e) =>
                          handleModuleChange(
                            mod.id,
                            'credits',
                            e.target.value === ''
                              ? ''
                              : Math.max(0, parseFloat(e.target.value))
                          )
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="input-select"
                        value={mod.grade}
                        aria-label="Grade"
                        onChange={(e) =>
                          handleModuleChange(mod.id, 'grade', e.target.value)
                        }
                      >
                        {gradeOptions.map((opt) => (
                          <option key={opt.grade} value={opt.grade}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="align-center">
                      <input
                        type="checkbox"
                        className="repeat-checkbox"
                        checked={Boolean(mod.isRepeat)}
                        aria-label="Repeat module"
                        title={`Caps grade at ${settings.repeatMaxGpv.toFixed(2)}`}
                        onChange={(e) =>
                          handleModuleChange(
                            mod.id,
                            'isRepeat',
                            e.target.checked
                          )
                        }
                      />
                    </td>
                    <td
                      className={`align-right gpv-cell ${
                        effGpv === null ? 'gpv-cell-excluded' : ''
                      }`}
                    >
                      {effGpv !== null ? effGpv.toFixed(2) : 'Excl.'}
                    </td>
                    <td className="align-center">
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => handleDeleteModule(mod.id)}
                        aria-label="Remove module"
                        title="Remove module"
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="semester-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleAddModule}
        >
          <PlusIcon />
          <span>Add Module</span>
        </button>
        {semester.modules.length > 0 && (
          <button
            type="button"
            className="btn btn-quiet-danger"
            onClick={handleClearSemester}
          >
            Clear Semester
          </button>
        )}
      </div>
    </section>
  );
}
