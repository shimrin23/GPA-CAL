import { useEffect, useState } from 'react';
import CGPADashboard from './components/CGPADashboard';
import DataActionsBar from './components/DataActionsBar';
import SemesterEditor from './components/SemesterEditor';
import SemesterTabs from './components/SemesterTabs';
import SettingsModal from './components/SettingsModal';
import {
  createInitialSemesters,
  DEFAULT_SETTINGS,
} from './utils/gpaCalculator';
import {
  exportDataToJson,
  loadSemesters,
  loadSettings,
  saveSemesters,
  saveSettings,
} from './utils/storage';
import './App.css';

function SettingsIcon() {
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
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export default function App() {
  const [semesters, setSemesters] = useState(() => loadSemesters());
  const [settings, setSettings] = useState(() => loadSettings());
  const [activeSemesterId, setActiveSemesterId] = useState(
    () => semesters[0]?.id ?? 'sem-1'
  );
  const [viewMode, setViewMode] = useState('single');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    saveSemesters(semesters);
  }, [semesters]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const activeSemester =
    semesters.find((sem) => sem.id === activeSemesterId) ?? semesters[0];

  const handleUpdateModules = (semesterId, updatedModules) => {
    setSemesters((prev) =>
      prev.map((sem) =>
        sem.id === semesterId ? { ...sem, modules: updatedModules } : sem
      )
    );
  };

  const handleExport = () => {
    exportDataToJson(semesters, settings);
  };

  const handleImportData = (imported) => {
    if (Array.isArray(imported?.semesters) && imported.semesters.length > 0) {
      setSemesters(imported.semesters);
      setActiveSemesterId(imported.semesters[0].id);
    }
    if (imported?.settings) {
      setSettings(imported.settings);
    }
  };

  const handleResetAll = () => {
    const freshSemesters = createInitialSemesters();
    setSemesters(freshSemesters);
    setSettings({
      ...DEFAULT_SETTINGS,
      gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
    });
    setActiveSemesterId(freshSemesters[0].id);
    setViewMode('single');
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <h1>GPA CAL</h1>
        </div>

        <div className="top-bar-actions">
          <DataActionsBar
            onExport={handleExport}
            onImportData={handleImportData}
            onResetAll={handleResetAll}
          />
          <span className="header-divider" aria-hidden="true" />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsSettingsOpen(true)}
          >
            <SettingsIcon />
            <span>Settings</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        <CGPADashboard semesters={semesters} settings={settings} />

        <SemesterTabs
          semesters={semesters}
          activeSemesterId={activeSemester?.id}
          onSelectSemester={setActiveSemesterId}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          settings={settings}
        />

        {viewMode === 'single' && activeSemester && (
          <SemesterEditor
            semester={activeSemester}
            settings={settings}
            onUpdateModules={(updatedModules) =>
              handleUpdateModules(activeSemester.id, updatedModules)
            }
          />
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onChange={setSettings}
      />
    </div>
  );
}
