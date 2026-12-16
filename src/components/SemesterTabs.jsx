import {
  calculateSGPA,
  getDegreeClass,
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

/**
 * Multi-semester navigation bar and All Semesters Overview.
 * Provides a segmented view mode toggle ("Semester View" vs. "All Semesters"),
 * crisp 8-semester tabs with Common indicator and live SGPA pill, and a
 * clean overview grid with quick-jump edit buttons.
 */
export default function SemesterTabs({
  semesters,
  activeSemesterId,
  onSelectSemester,
  viewMode,
  onChangeViewMode,
  settings,
}) {
  const handleEditSemester = (semesterId) => {
    onSelectSemester(semesterId);
    onChangeViewMode('single');
  };

  return (
    <section className="semester-nav-section" aria-label="Semester Navigation">
      <div className="view-mode-bar">
        <div className="view-switcher" role="tablist" aria-label="View mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'single'}
            className={`view-switch-btn ${
              viewMode === 'single' ? 'active' : ''
            }`}
            onClick={() => onChangeViewMode('single')}
          >
            Semester View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'overview'}
            className={`view-switch-btn ${
              viewMode === 'overview' ? 'active' : ''
            }`}
            onClick={() => onChangeViewMode('overview')}
          >
            All Semesters
          </button>
        </div>
      </div>

      {viewMode === 'single' ? (
        <div
          className="semester-tabs"
          role="tablist"
          aria-label="Semesters 1 to 8"
        >
          {semesters.map((semester) => {
            const { sgpa } = calculateSGPA(semester.modules, settings);
            const isActive = semester.id === activeSemesterId;
            const isCommon = semester.semesterNumber <= 2;

            return (
              <button
                key={semester.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`semester-tab ${isActive ? 'active' : ''}`}
                onClick={() => onSelectSemester(semester.id)}
              >
                <div className="semester-tab-top">
                  <div className="semester-tab-heading">
                    <span className="semester-tab-title">
                      Sem {semester.semesterNumber}
                    </span>
                    {isCommon && <span className="common-tag">Common</span>}
                  </div>
                </div>
                <div className="semester-tab-bottom">
                  {sgpa !== null ? (
                    <span className="sgpa-pill">{sgpa.toFixed(2)}</span>
                  ) : (
                    <span className="sgpa-pill sgpa-pill-empty">—</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="overview-grid">
          {semesters.map((semester) => {
            const { sgpa, gpaCredits } = calculateSGPA(
              semester.modules,
              settings
            );
            const degreeClass = getDegreeClass(sgpa);
            const weight = getSemesterWeight(semester.semesterNumber, settings);
            const moduleCount = semester.modules.length;

            return (
              <article key={semester.id} className="overview-card">
                <div className="overview-card-header">
                  <div>
                    <h3>{semester.name}</h3>
                    <span className="overview-weight-label">
                      {settings.weightedCGPA
                        ? `Weight ${weight.toFixed(2)}`
                        : 'Unweighted (1.00)'}
                    </span>
                  </div>
                  <span className={`class-pill tier-${degreeClass.tier}`}>
                    {degreeClass.label}
                  </span>
                </div>

                <div className="overview-stats">
                  <div className="overview-stat">
                    <span className="overview-stat-label">SGPA</span>
                    <span className="overview-stat-value">
                      {sgpa !== null ? sgpa.toFixed(2) : '—'}
                    </span>
                  </div>
                  <div className="overview-stat">
                    <span className="overview-stat-label">Credits</span>
                    <span className="overview-stat-value">{gpaCredits}</span>
                  </div>
                  <div className="overview-stat">
                    <span className="overview-stat-label">Modules</span>
                    <span className="overview-stat-value">{moduleCount}</span>
                  </div>
                </div>

                <div className="overview-card-footer">
                  <button
                    type="button"
                    className="btn btn-secondary overview-edit-btn"
                    onClick={() => handleEditSemester(semester.id)}
                  >
                    {moduleCount > 0 ? (
                      'Edit Semester'
                    ) : (
                      <>
                        <PlusIcon />
                        <span>Add Modules</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
