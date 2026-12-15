import { useEffect, useState } from 'react';
import { defaultInstances, launcherPages, newsUpdates } from '../data/instances';
import { preferenceDefaults } from '../data/preferences';
import type {
  ActivityIcon,
  ActivityLog,
  CreateModpackInstancePayload,
  Instance,
  LauncherPageId,
} from '../types/launcher';
import { downloadJsonFile, memoryLabel } from '../utils/format';
import { readLocalStorage, writeLocalStorage } from '../utils/storage';
import { AccountDialog } from './AccountDialog/AccountDialog';
import { InstanceEditor } from './InstanceEditor/InstanceEditor';
import { LaunchDialog } from './LaunchDialog/LaunchDialog';
import { LaunchDock } from './LaunchDock/LaunchDock';
import { MainContent } from './MainContent/MainContent';
import { ToastNotification } from './Shared/ToastNotification';
import { Sidebar } from './Sidebar/Sidebar';

export function Launcher() {
  const [view, setView] = useState<LauncherPageId>(() => {
    const saved = readLocalStorage('flint-preferences', preferenceDefaults);
    const page = String(saved.startPage || 'Play');
    const matched = launcherPages.find(item => item.id === page);
    return matched ? matched.id : 'Play';
  });

  const [preferences, setPreferences] = useState<Record<string, string | boolean>>(() => ({
    ...preferenceDefaults,
    ...readLocalStorage('flint-preferences', {}),
  }));
  const [instances, setInstances] = useState<Instance[]>(() => {
    const saved = readLocalStorage<unknown>('flint-instances', defaultInstances);
    return Array.isArray(saved) && saved.length > 0 ? (saved as Instance[]) : defaultInstances;
  });
  const [selectedId, setSelectedId] = useState(() => readLocalStorage('flint-selected-instance', 'vanilla'));
  const [memory, setMemory] = useState(() => {
    const saved = readLocalStorage<unknown>('flint-memory', 4);
    return typeof saved === 'number' && Number.isFinite(saved) && saved >= 0.5 && saved <= 16 ? saved : 4;
  });
  const [checks, setChecks] = useState(() => readLocalStorage('flint-checks', true));
  const [libraryView, setLibraryView] = useState<'grid' | 'list'>(() =>
    readLocalStorage<string>('flint-library-view', 'grid') === 'list' ? 'list' : 'grid',
  );

  const [overlay, setOverlay] = useState<'create' | 'edit' | 'launch' | 'account' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState('General');
  const [notice, setNotice] = useState('');
  const [logs, setLogs] = useState<ActivityLog[]>(() => readLocalStorage('flint-activity', []));
  const [readUpdates, setReadUpdates] = useState<string[]>(() => readLocalStorage('flint-read-updates', []));

  const selected = instances.find(i => i.id === selectedId) || instances[0];
  const launchMemory = selected.memory ?? memory;

  useEffect(() => {
    writeLocalStorage('flint-selected-instance', selected.id);
  }, [selected.id]);

  useEffect(() => {
    if (!writeLocalStorage('flint-preferences', preferences)) {
      setNotice('Preferences will last for this session only.');
    }
  }, [preferences]);

  useEffect(() => {
    writeLocalStorage('flint-library-view', libraryView);
  }, [libraryView]);

  useEffect(() => {
    writeLocalStorage('flint-activity', logs);
  }, [logs]);

  useEffect(() => {
    const savedInstances = writeLocalStorage('flint-instances', instances);
    const savedMemory = writeLocalStorage('flint-memory', memory);
    const savedChecks = writeLocalStorage('flint-checks', checks);
    if (!savedInstances || !savedMemory || !savedChecks) {
      setNotice('Local storage unavailable. Changes will last for this session.');
    }
  }, [instances, memory, checks]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  function openCreateModal() {
    setEditingId(null);
    setEditorTab('General');
    setOverlay('create');
  }

  function openEditor(id: string, tab = 'General') {
    setEditingId(id);
    setEditorTab(tab);
    setOverlay('edit');
  }

  function recordActivity(name: string, detail: string, icon: ActivityIcon) {
    setLogs(previous =>
      [
        {
          id: crypto.randomUUID(),
          name,
          detail,
          icon,
          time: new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
        },
        ...previous,
      ].slice(0, 50),
    );
  }

  function duplicateInstance(source: Instance) {
    let name = `${source.name} (copy)`;
    let suffix = 2;
    while (instances.some(i => i.name.toLowerCase() === name.toLowerCase())) {
      name = `${source.name} (copy ${suffix++})`;
    }
    const copy = { ...source, id: crypto.randomUUID(), name, last: 'Not played yet' };
    setInstances([...instances, copy]);
    setNotice(`Duplicated “${name}”.`);
    recordActivity(name, `Copied settings from ${source.name}`, 'copy');
  }

  function deleteInstance(target: Instance) {
    if (instances.length <= 1) return;
    const remaining = instances.filter(i => i.id !== target.id);
    setInstances(remaining);
    if (selectedId === target.id && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
    setNotice(`Removed “${target.name}”.`);
    recordActivity(target.name, 'Removed instance from library', 'trash');
  }

  function installModpackInstance(payload: CreateModpackInstancePayload) {
    let name = payload.name.slice(0, 48).trim() || 'Modpack instance';
    let suffix = 2;
    while (instances.some(i => i.name.toLowerCase() === name.toLowerCase())) {
      name = `${payload.name.slice(0, 40).trim()} (${suffix++})`;
    }
    const created: Instance = {
      id: crypto.randomUUID(),
      name,
      version: payload.version,
      loader: payload.loader,
      mods: 1,
      kind: payload.kind,
      last: 'Not played yet',
      group: 'Modpacks',
      notes: payload.notes,
      backup: true,
    };
    setInstances(prev => [created, ...prev]);
    setSelectedId(created.id);
    setNotice(`Added “${created.name}” to your instances and selected it.`);
    recordActivity(created.name, `Created ${created.loader} ${created.version} instance from modpack`, 'plus');
  }

  function markArticleRead(id: string) {
    if (readUpdates.includes(id)) return;
    const next = [...readUpdates, id];
    setReadUpdates(next);
    writeLocalStorage('flint-read-updates', next);
  }

  function markAllUpdatesRead() {
    const allIds = newsUpdates.map(u => u.id);
    setReadUpdates(allIds);
    writeLocalStorage('flint-read-updates', allIds);
  }

  function exportLauncherConfig() {
    downloadJsonFile('glint-configuration.json', {
      application: 'Glint',
      version: '0.2.0',
      instances,
      preferences,
      memory,
      checks,
    });
    setNotice('Exported launcher settings to glint-configuration.json.');
  }

  return (
    <div className={`flint-shell ${preferences.reducedMotion ? '[&_*]:!transition-none [&_*]:!animate-none' : ''}`}>
      <Sidebar
        activeView={view}
        instances={instances}
        selectedInstanceId={selected.id}
        activityCount={logs.length}
        onNavigate={setView}
        onSelectInstance={setSelectedId}
        onLaunchInstance={id => {
          setSelectedId(id);
          setOverlay('launch');
        }}
        onCreateInstance={openCreateModal}
        onOpenAccount={() => setOverlay('account')}
      />

      <div className="flint-workspace">
        <MainContent
          view={view}
          instances={instances}
          selected={selected}
          launchMemory={launchMemory}
          globalMemory={memory}
          libraryView={libraryView}
          readUpdates={readUpdates}
          logs={logs}
          preferences={preferences}
          checks={checks}
          onNavigate={setView}
          onSelectInstance={setSelectedId}
          onCreateInstance={openCreateModal}
          onOpenEditor={openEditor}
          onLaunchInstance={id => {
            setSelectedId(id);
            setOverlay('launch');
          }}
          onDuplicateInstance={duplicateInstance}
          onDeleteInstance={deleteInstance}
          onChangeLibraryView={setLibraryView}
          onInstallModpack={installModpackInstance}
          onPackDownloaded={(name, file) => recordActivity(name, `Downloaded ${file}`, 'download')}
          onMarkArticleRead={markArticleRead}
          onMarkAllUpdatesRead={markAllUpdatesRead}
          onClearHistory={() => {
            setLogs([]);
            setNotice('Cleared activity history.');
          }}
          onUpdatePreference={(key, value) => setPreferences(p => ({ ...p, [key]: value }))}
          onChangeMemory={setMemory}
          onChangeChecks={setChecks}
          onOpenAccount={() => setOverlay('account')}
          onExportConfig={exportLauncherConfig}
          onResetPreferences={() => {
            setPreferences({ ...preferenceDefaults });
            setMemory(4);
            setChecks(true);
            setNotice('Launcher preferences reset. Your instances were kept.');
          }}
        />

        <LaunchDock
          instances={instances}
          selected={selected}
          launchMemory={launchMemory}
          onSelectInstance={setSelectedId}
          onManageInstances={() => setView('Instances')}
          onOpenEditor={openEditor}
          onLaunch={() => setOverlay('launch')}
        />
      </div>

      <ToastNotification message={notice} />

      {(overlay === 'create' || overlay === 'edit') && (
        <InstanceEditor
          initial={overlay === 'edit' ? instances.find(i => i.id === editingId) : undefined}
          startTab={editorTab}
          instances={instances}
          globalMemory={memory}
          close={() => setOverlay(null)}
          save={item => {
            setInstances(overlay === 'edit' ? instances.map(i => (i.id === item.id ? item : i)) : [...instances, item]);
            setOverlay(null);
            setNotice(`Saved “${item.name}”.`);
            recordActivity(
              item.name,
              overlay === 'edit' ? 'Saved configuration changes' : 'Created a new instance',
              overlay === 'edit' ? 'edit' : 'plus',
            );
          }}
        />
      )}

      {overlay === 'launch' && (
        <LaunchDialog
          instance={selected}
          memory={launchMemory}
          checks={checks}
          reducedMotion={Boolean(preferences.reducedMotion)}
          close={() => setOverlay(null)}
          onStarted={() => {
            setInstances(prev => prev.map(i => (i.id === selected.id ? { ...i, last: 'Just now' } : i)));
            recordActivity(selected.name, `Launched ${selected.loader} ${selected.version} · ${memoryLabel(launchMemory)} RAM`, 'play');
          }}
        />
      )}

      {overlay === 'account' && <AccountDialog onClose={() => setOverlay(null)} />}
    </div>
  );
}
