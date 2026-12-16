/**
 * Faculty of Engineering, University of Ruhuna — GPA Calculation Utilities
 * Based on the official 4.0 grading scale and weighted CGPA regulations,
 * with support for custom user settings.
 */

export const LETTER_GRADES = [
  'A+',
  'A',
  'A-',
  'B+',
  'B',
  'B-',
  'C+',
  'C',
  'C-',
  'D+',
  'D',
  'E',
];

export const EXCLUDED_GRADES = [
  { grade: 'NGPA', label: 'NGPA (Non-GPA)' },
  { grade: 'MC', label: 'MC (Medical)' },
  { grade: 'AC', label: 'AC (Academic Concession)' },
  { grade: 'WH', label: 'WH (Withheld)' },
];

export const DEFAULT_GRADE_POINTS = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  E: 0.0,
};

export const DEFAULT_SETTINGS = {
  weightedCGPA: true,
  commonWeight: 0.05, // Semesters 1 & 2 (Common Programme)
  specializedWeight: 0.15, // Semesters 3 to 8
  repeatMaxGpv: 2.0, // Maximum grade C (2.00) for repeated modules
  gradePoints: { ...DEFAULT_GRADE_POINTS },
};

/**
 * Builds dropdown grade options using the active settings' grade point values.
 */
export function getGradeOptions(settings = DEFAULT_SETTINGS) {
  const gradePoints = settings.gradePoints || DEFAULT_GRADE_POINTS;

  const letterOptions = LETTER_GRADES.map((grade) => {
    const gpv = Number(gradePoints[grade] ?? DEFAULT_GRADE_POINTS[grade]);
    return {
      grade,
      gpv,
      label: `${grade} (${gpv.toFixed(2)})`,
    };
  });

  const excludedOptions = EXCLUDED_GRADES.map(({ grade, label }) => ({
    grade,
    gpv: null,
    label,
  }));

  return [...letterOptions, ...excludedOptions];
}

/**
 * Returns the semester weight based on semester number and active settings.
 */
export function getSemesterWeight(semesterNumber, settings = DEFAULT_SETTINGS) {
  if (!settings.weightedCGPA) {
    return 1;
  }
  return semesterNumber <= 2
    ? Number(settings.commonWeight)
    : Number(settings.specializedWeight);
}

/**
 * Returns the effective Grade Point Value for a module, or null if excluded from GPA.
 */
export function getEffectiveGPV(
  grade,
  isRepeat = false,
  settings = DEFAULT_SETTINGS
) {
  const gradePoints = settings.gradePoints || DEFAULT_GRADE_POINTS;
  if (!grade || !(grade in gradePoints)) {
    return null;
  }

  const gpv = Number(gradePoints[grade]);
  if (!Number.isFinite(gpv)) {
    return null;
  }

  if (isRepeat) {
    const cap = Number(settings.repeatMaxGpv ?? DEFAULT_SETTINGS.repeatMaxGpv);
    return Math.min(gpv, cap);
  }

  return gpv;
}

/**
 * Rounds a GPA value to 2 decimal places (standard Ruhuna handbook reporting).
 */
export function roundGPA(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates Semester GPA (SGPA) for a single semester's modules.
 * Formula: sum(credits * GPV) / sum(credits)
 */
export function calculateSGPA(modules = [], settings = DEFAULT_SETTINGS) {
  let totalCredits = 0;
  let totalPoints = 0;

  for (const mod of modules) {
    const credits = Number(mod.credits);
    if (!Number.isFinite(credits) || credits <= 0 || mod.isNonGPA) {
      continue;
    }

    const gpv = getEffectiveGPV(mod.grade, Boolean(mod.isRepeat), settings);
    if (gpv === null) {
      continue;
    }

    totalCredits += credits;
    totalPoints += credits * gpv;
  }

  if (totalCredits === 0) {
    return {
      sgpa: null,
      gpaCredits: 0,
      totalPoints: 0,
    };
  }

  return {
    sgpa: roundGPA(totalPoints / totalCredits),
    gpaCredits: totalCredits,
    totalPoints,
  };
}

/**
 * Calculates Cumulative GPA (CGPA) across multiple semesters.
 * Weighted formula (Ruhuna Engineering): sum(w_i * c_i * GPV_i) / sum(w_i * c_i)
 */
export function calculateCGPA(semesters = [], settings = DEFAULT_SETTINGS) {
  let weightedPointsSum = 0;
  let weightedCreditsSum = 0;
  let totalGpaCredits = 0;
  let activeSemesters = 0;

  for (const semester of semesters) {
    const weight = getSemesterWeight(semester.semesterNumber, settings);
    let semesterHasGpaModule = false;

    for (const mod of semester.modules || []) {
      const credits = Number(mod.credits);
      if (!Number.isFinite(credits) || credits <= 0 || mod.isNonGPA) {
        continue;
      }

      const gpv = getEffectiveGPV(mod.grade, Boolean(mod.isRepeat), settings);
      if (gpv === null) {
        continue;
      }

      semesterHasGpaModule = true;
      totalGpaCredits += credits;
      weightedCreditsSum += weight * credits;
      weightedPointsSum += weight * credits * gpv;
    }

    if (semesterHasGpaModule) {
      activeSemesters += 1;
    }
  }

  if (weightedCreditsSum === 0) {
    return {
      cgpa: null,
      totalGpaCredits: 0,
      activeSemesters: 0,
    };
  }

  return {
    cgpa: roundGPA(weightedPointsSum / weightedCreditsSum),
    totalGpaCredits,
    activeSemesters,
  };
}

/**
 * Determines the B.Sc. Engineering (Hons) Class standing from a GPA/CGPA value.
 */
export function getDegreeClass(gpa) {
  if (gpa === null || gpa === undefined || !Number.isFinite(gpa)) {
    return { label: 'No GPA Yet', tier: 'none' };
  }
  if (gpa >= 3.7) {
    return { label: 'First Class', tier: 'first' };
  }
  if (gpa >= 3.3) {
    return { label: 'Second Class (Upper)', tier: 'upper' };
  }
  if (gpa >= 3.0) {
    return { label: 'Second Class (Lower)', tier: 'lower' };
  }
  if (gpa >= 2.0) {
    return { label: 'Pass', tier: 'pass' };
  }
  return { label: 'Below Pass', tier: 'fail' };
}

/**
 * Creates a blank module object with a unique ID.
 */
export function createEmptyModule() {
  return {
    id: crypto.randomUUID(),
    code: '',
    name: '',
    credits: 3,
    grade: 'A',
    isRepeat: false,
  };
}

/**
 * Creates the initial 8-semester structure for Faculty of Engineering, University of Ruhuna.
 */
export function createInitialSemesters() {
  return Array.from({ length: 8 }, (_, index) => {
    const semesterNumber = index + 1;
    const isCommon = semesterNumber <= 2;

    return {
      id: `sem-${semesterNumber}`,
      semesterNumber,
      name: isCommon
        ? `Semester ${semesterNumber} (Common)`
        : `Semester ${semesterNumber}`,
      modules: semesterNumber === 1 ? [createEmptyModule()] : [],
    };
  });
}
