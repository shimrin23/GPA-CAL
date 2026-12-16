import { calculateCGPA, getDegreeClass } from '../utils/gpaCalculator';

/**
 * Cumulative GPA (CGPA) Dashboard.
 * Displays overall CGPA (weighted or unweighted per settings), honours class
 * badge, secondary metrics (GPA credits, active semesters, unweighted ref),
 * and a refined 0.00–4.00 progress bar.
 */
export default function CGPADashboard({ semesters, settings }) {
  const { cgpa, totalGpaCredits, activeSemesters } = calculateCGPA(
    semesters,
    settings
  );

  const unweightedResult = settings.weightedCGPA
    ? calculateCGPA(semesters, { ...settings, weightedCGPA: false })
    : null;

  const degreeClass = getDegreeClass(cgpa);
  const progressPercent =
    cgpa !== null ? Math.min(100, Math.max(0, (cgpa / 4) * 100)) : 0;

  return (
    <section className="cgpa-dashboard" aria-label="Cumulative GPA Summary">
      <div className="cgpa-top-row">
        <div className="cgpa-hero">
          <div className="cgpa-label-row">
            <span className="cgpa-eyebrow">
              {settings.weightedCGPA ? 'Weighted CGPA' : 'Unweighted CGPA'}
            </span>
            <span className={`class-pill tier-${degreeClass.tier}`}>
              {degreeClass.label}
            </span>
          </div>

          <div className="cgpa-score-row">
            <span className="cgpa-value">
              {cgpa !== null ? cgpa.toFixed(2) : '—'}
            </span>
            <span className="cgpa-scale">/ 4.00</span>
          </div>
        </div>

        <div className="cgpa-metrics">
          <div className="metric-item">
            <span className="stat-label">GPA Credits</span>
            <span className="stat-value">{totalGpaCredits}</span>
          </div>

          <div className="metric-item">
            <span className="stat-label">Active Semesters</span>
            <span className="stat-value">
              {activeSemesters}
              <span className="stat-value-muted"> / {semesters.length}</span>
            </span>
          </div>

          {settings.weightedCGPA && (
            <div className="metric-item">
              <span className="stat-label">Unweighted Ref</span>
              <span className="stat-value">
                {unweightedResult?.cgpa !== null
                  ? unweightedResult.cgpa.toFixed(2)
                  : '—'}
              </span>
              <span className="metric-sub">
                {Number(settings.commonWeight).toFixed(2)} ·{' '}
                {Number(settings.specializedWeight).toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="cgpa-progress-section">
        <div
          className="cgpa-progress-track"
          role="progressbar"
          aria-label="CGPA progress out of 4.00"
          aria-valuenow={cgpa !== null ? cgpa : 0}
          aria-valuemin={0}
          aria-valuemax={4}
        >
          <div
            className={`cgpa-progress-fill tier-bar-${degreeClass.tier}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="cgpa-progress-labels">
          <span>0.00</span>
          <span>2.00 Pass</span>
          <span>3.00 2nd Lower</span>
          <span>3.30 2nd Upper</span>
          <span>3.70 First</span>
          <span>4.00</span>
        </div>
      </div>
    </section>
  );
}
