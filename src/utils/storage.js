import {
  createInitialSemesters,
  DEFAULT_SETTINGS,
} from './gpaCalculator';

const SEMESTERS_STORAGE_KEY = 'ruhuna_gpa_semesters_v1';
const SETTINGS_STORAGE_KEY = 'ruhuna_gpa_settings_v1';
const BACKUP_FILENAME = 'gpa-cal-backup.json';

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mod-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function cloneDefaultSettings() {
  return {
    ...DEFAULT_SETTINGS,
    gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
  };
}

function mergeSettings(rawSettings) {
  const defaults = cloneDefaultSettings();
  if (!rawSettings || typeof rawSettings !== 'object' || Array.isArray(rawSettings)) {
    return defaults;
  }

  const mergedGradePoints = { ...defaults.gradePoints };
  if (
    rawSettings.gradePoints &&
    typeof rawSettings.gradePoints === 'object' &&
    !Array.isArray(rawSettings.gradePoints)
  ) {
    for (const [grade, value] of Object.entries(rawSettings.gradePoints)) {
      const num = Number(value);
      if (Number.isFinite(num) && num >= 0) {
        mergedGradePoints[grade] = num;
      }
    }
  }

  const commonWeight = Number(rawSettings.commonWeight);
  const specializedWeight = Number(rawSettings.specializedWeight);
  const repeatMaxGpv = Number(rawSettings.repeatMaxGpv);

  return {
    weightedCGPA:
      typeof rawSettings.weightedCGPA === 'boolean'
        ? rawSettings.weightedCGPA
        : defaults.weightedCGPA,
    commonWeight:
      Number.isFinite(commonWeight) && commonWeight >= 0
        ? commonWeight
        : defaults.commonWeight,
    specializedWeight:
      Number.isFinite(specializedWeight) && specializedWeight >= 0
        ? specializedWeight
        : defaults.specializedWeight,
    repeatMaxGpv:
      Number.isFinite(repeatMaxGpv) && repeatMaxGpv >= 0
        ? repeatMaxGpv
        : defaults.repeatMaxGpv,
    gradePoints: mergedGradePoints,
  };
}

function normalizeModule(mod) {
  if (!mod || typeof mod !== 'object' || Array.isArray(mod)) {
    throw new Error('Invalid backup format: each module must be an object.');
  }

  const credits = Number(mod.credits);
  return {
    ...mod,
    id: typeof mod.id === 'string' && mod.id.trim() ? mod.id : generateId(),
    code: typeof mod.code === 'string' ? mod.code : '',
    name: typeof mod.name === 'string' ? mod.name : '',
    credits: Number.isFinite(credits) && credits >= 0 ? credits : 3,
    grade: typeof mod.grade === 'string' && mod.grade ? mod.grade : 'A',
    isRepeat: Boolean(mod.isRepeat),
  };
}

function isValidSemesterList(list) {
  if (!Array.isArray(list) || list.length !== 8) {
    return false;
  }

  return list.every(
    (sem) =>
      sem &&
      typeof sem === 'object' &&
      !Array.isArray(sem) &&
      typeof sem.semesterNumber === 'number' &&
      Number.isInteger(sem.semesterNumber) &&
      sem.semesterNumber >= 1 &&
      sem.semesterNumber <= 8 &&
      Array.isArray(sem.modules)
  );
}

/**
 * Safely loads the 8-semester array from localStorage.
 * Falls back to createInitialSemesters() when missing or corrupt.
 */
export function loadSemesters() {
  try {
    const raw = window.localStorage.getItem(SEMESTERS_STORAGE_KEY);
    if (!raw) {
      return createInitialSemesters();
    }

    const parsed = JSON.parse(raw);
    if (!isValidSemesterList(parsed)) {
      return createInitialSemesters();
    }

    return parsed.map((sem) => {
      const isCommon = sem.semesterNumber <= 2;
      const defaultName = isCommon
        ? `Semester ${sem.semesterNumber} (Common)`
        : `Semester ${sem.semesterNumber}`;

      return {
        ...sem,
        id:
          typeof sem.id === 'string' && sem.id.trim()
            ? sem.id
            : `sem-${sem.semesterNumber}`,
        name:
          typeof sem.name === 'string' && sem.name.trim()
            ? sem.name
            : defaultName,
        modules: sem.modules.map(normalizeModule),
      };
    });
  } catch {
    return createInitialSemesters();
  }
}

/**
 * Safely saves semesters to localStorage.
 */
export function saveSemesters(semesters) {
  try {
    window.localStorage.setItem(
      SEMESTERS_STORAGE_KEY,
      JSON.stringify(semesters)
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Safely loads settings from localStorage, deeply merging gradePoints with DEFAULT_SETTINGS.
 */
export function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return cloneDefaultSettings();
    }

    const parsed = JSON.parse(raw);
    return mergeSettings(parsed);
  } catch {
    return cloneDefaultSettings();
  }
}

/**
 * Safely saves settings to localStorage.
 */
export function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Triggers a JSON backup download named 'gpa-cal-backup.json'.
 */
export function exportDataToJson(semesters, settings) {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    semesters,
    settings,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = BACKUP_FILENAME;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parses and validates imported JSON backup text, merging missing fields with defaults.
 * Returns { semesters, settings } or throws a descriptive Error.
 */
export function parseImportedJson(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    throw new Error('The selected file is empty.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Invalid JSON file. Please select a valid backup file.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid backup format: root value must be a JSON object.');
  }

  if (!Array.isArray(parsed.semesters) || parsed.semesters.length === 0) {
    throw new Error(
      'Invalid backup format: "semesters" must be a non-empty array.'
    );
  }

  if (
    parsed.settings !== undefined &&
    (typeof parsed.settings !== 'object' ||
      parsed.settings === null ||
      Array.isArray(parsed.settings))
  ) {
    throw new Error('Invalid backup format: "settings" must be an object.');
  }

  const importedByNumber = new Map();
  for (const sem of parsed.semesters) {
    if (!sem || typeof sem !== 'object' || Array.isArray(sem)) {
      throw new Error(
        'Invalid backup format: each semester entry must be an object.'
      );
    }

    const semNum = Number(sem.semesterNumber);
    if (!Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
      throw new Error(
        'Invalid backup format: each semester must have a semesterNumber between 1 and 8.'
      );
    }

    if (!Array.isArray(sem.modules)) {
      throw new Error(
        `Invalid backup format: Semester ${semNum} is missing a "modules" array.`
      );
    }

    const isCommon = semNum <= 2;
    const defaultName = isCommon
      ? `Semester ${semNum} (Common)`
      : `Semester ${semNum}`;

    importedByNumber.set(semNum, {
      ...sem,
      id: typeof sem.id === 'string' && sem.id.trim() ? sem.id : `sem-${semNum}`,
      semesterNumber: semNum,
      name:
        typeof sem.name === 'string' && sem.name.trim()
          ? sem.name
          : defaultName,
      modules: sem.modules.map(normalizeModule),
    });
  }

  const semesters = createInitialSemesters().map((defaultSem) => {
    if (importedByNumber.has(defaultSem.semesterNumber)) {
      return importedByNumber.get(defaultSem.semesterNumber);
    }
    return {
      ...defaultSem,
      modules: [],
    };
  });

  const settings = mergeSettings(parsed.settings);

  return { semesters, settings };
}
