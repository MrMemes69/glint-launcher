import { useEffect, useRef, useState } from 'react';
import { launcherPages } from '../../data/instances';
import type {
  ActivityLog,
  CreateModpackInstancePayload,
  Instance,
  LauncherPageId,
  ModpackSelection,
} from '../../types/launcher';
import { Visuals } from '../../../Visuals';
import { Activity } from './Activity/Activity';
import { Home } from './Home/Home';
import { Instances } from './Instances/Instances';
import { Modpacks } from './Modpacks/Modpacks';
import { PackDetails } from './PackDetails/PackDetails';
import { Settings } from './Settings/Settings';

interface MainContentProps {
  view: LauncherPageId;
  instances: Instance[];
  selected: Instance;
  launchMemory: number;
  globalMemory: number;
  libraryView: 'grid' | 'list';
  readUpdates: string[];
  logs: ActivityLog[];
  preferences: Record<string, string | boolean>;
  checks: boolean;
  onNavigate: (page: LauncherPageId) => void;
  onSelectInstance: (id: string) => void;
  onCreateInstance: () => void;
  onOpenEditor: (id: string, tab?: string) => void;
  onLaunchInstance: (id: string) => void;
  onDuplicateInstance: (instance: Instance) => void;
  onDeleteInstance: (instance: Instance) => void;
  onChangeLibraryView: (view: 'grid' | 'list') => void;
  onInstallModpack: (payload: CreateModpackInstancePayload) => void;
  onPackDownloaded: (name: string, file: string) => void;
  onMarkArticleRead: (id: string) => void;
  onMarkAllUpdatesRead: () => void;
  onClearHistory: () => void;
  onUpdatePreference: (key: string, value: string | boolean) => void;
  onChangeMemory: (memory: number) => void;
  onChangeChecks: (checks: boolean) => void;
  onOpenAccount: () => void;
  onExportConfig: () => void;
  onResetPreferences: () => void;
}

export function MainContent({
  view,
  instances,
  selected,
  launchMemory,
  globalMemory,
  libraryView,
  readUpdates,
  logs,
  preferences,
  checks,
  onNavigate,
  onSelectInstance,
  onCreateInstance,
  onOpenEditor,
  onLaunchInstance,
  onDuplicateInstance,
  onDeleteInstance,
  onChangeLibraryView,
  onInstallModpack,
  onPackDownloaded,
  onMarkArticleRead,
  onMarkAllUpdatesRead,
  onClearHistory,
  onUpdatePreference,
  onChangeMemory,
  onChangeChecks,
  onOpenAccount,
  onExportConfig,
  onResetPreferences,
}: MainContentProps) {
  const [selectedPack, setSelectedPack] = useState<ModpackSelection | null>(null);
  const workspaceRef = useRef<HTMLElement>(null);
  const pageTitle = view === 'Visuals' ? 'Visuals' : (launcherPages.find(page => page.id === view)?.title ?? 'Home');

  useEffect(() => {
    workspaceRef.current?.scrollTo(0, 0);
  }, [view]);

  return (
    <>
      <main ref={workspaceRef} className="workspace-scroll" aria-label={pageTitle}>
        <div hidden={view !== 'Modpacks'} className="workspace-content">
          <Modpacks active={view === 'Modpacks'} onOpenPack={setSelectedPack} />
        </div>

        {view === 'Play' && (
          <Home
            active={view === 'Play'}
            instances={instances}
            selected={selected}
            launchMemory={launchMemory}
            readUpdates={readUpdates}
            onSelectInstance={onSelectInstance}
            onCreateInstance={onCreateInstance}
            onOpenEditor={onOpenEditor}
            onNavigate={onNavigate}
            onOpenPack={setSelectedPack}
            onMarkArticleRead={onMarkArticleRead}
            onMarkAllUpdatesRead={onMarkAllUpdatesRead}
          />
        )}

        {view === 'Instances' && (
          <Instances
            instances={instances}
            selectedId={selected.id}
            globalMemory={globalMemory}
            libraryView={libraryView}
            onChangeLibraryView={onChangeLibraryView}
            onSelectInstance={onSelectInstance}
            onCreateInstance={onCreateInstance}
            onLaunchInstance={onLaunchInstance}
            onEditInstance={id => onOpenEditor(id)}
            onDuplicateInstance={onDuplicateInstance}
            onDeleteInstance={onDeleteInstance}
          />
        )}

        {view === 'Activity' && (
          <Activity
            logs={logs}
            onClearHistory={onClearHistory}
            onGoHome={() => onNavigate('Play')}
            onBrowseModpacks={() => onNavigate('Modpacks')}
          />
        )}

        {view === 'Settings' && (
          <Settings
            preferences={preferences}
            update={onUpdatePreference}
            memory={globalMemory}
            setMemory={onChangeMemory}
            checks={checks}
            setChecks={onChangeChecks}
            account={onOpenAccount}
            exportConfig={onExportConfig}
            reset={onResetPreferences}
          />
        )}

        {view === 'Visuals' && <Visuals />}
      </main>

      {selectedPack && (
        <PackDetails
          selection={selectedPack}
          onClose={() => setSelectedPack(null)}
          onDownloaded={onPackDownloaded}
          onCreateInstance={payload => {
            onInstallModpack(payload);
            setSelectedPack(null);
          }}
        />
      )}
    </>
  );
}
