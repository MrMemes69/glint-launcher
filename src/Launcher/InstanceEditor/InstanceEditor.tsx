import { useState, type FormEvent } from 'react';
import { isValidBackdropId } from '../../data/backdrops';
import { contentCategories } from '../../data/instances';
import type { ContentEntry, Instance } from '../../types/launcher';
import { downloadJsonFile, memoryLabel } from '../../utils/format';
import { Icon } from '../Shared/Icon';
import { InstanceEmblem, instanceIcons } from '../Shared/InstanceEmblem';
import { Modal } from '../Shared/Modal';
import { buttonClass } from '../Shared/styles';
import { ContentInventoryTab } from './ContentInventoryTab';
import { AdvancedTab, ConsoleLogsTab, ImportExportTab, LaunchTab } from './ExtraSettingsTabs';
import { GameVersionTab } from './GameVersionTab';
import { GeneralTab } from './GeneralTab';
import { JavaMemoryTab } from './JavaMemoryTab';

const editorTabs = [
  { label: 'General', icon: 'edit' },
  { label: 'Game version', icon: 'box' },
  { label: 'Mods & packs', icon: 'grid' },
  { label: 'Worlds & files', icon: 'folder' },
  { label: 'Java & memory', icon: 'settings' },
  { label: 'Launch', icon: 'play' },
  { label: 'Console & logs', icon: 'news' },
  { label: 'Advanced', icon: 'settings' },
  { label: 'Import / export', icon: 'download' },
] as const;

interface InstanceEditorProps {
  initial?: Instance;
  instances: Instance[];
  globalMemory: number;
  startTab?: string;
  save: (item: Instance) => void;
  close: () => void;
}

export function InstanceEditor({
  initial,
  instances,
  globalMemory,
  startTab = 'General',
  save,
  close,
}: InstanceEditorProps) {
  const blank: Instance = {
    id: crypto.randomUUID(),
    name: '',
    version: '1.21.4',
    loader: 'Vanilla',
    mods: 0,
    kind: 'grass',
    last: 'Not played yet',
    group: 'Vanilla',
    backup: true,
  };

  const [draft, setDraft] = useState<Instance>(() => ({ ...(initial || blank) }));
  const [tab, setTab] = useState(startTab);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [discardPrompt, setDiscardPrompt] = useState(false);

  const change = (values: Partial<Instance>) => {
    setDraft(d => ({ ...d, ...values }));
    setDirty(true);
    setDiscardPrompt(false);
  };

  const advancedChange = (key: string, value: string | boolean) => {
    change({ advanced: { ...draft.advanced, [key]: value } });
  };

  const duplicateName = instances.some(
    i => i.id !== initial?.id && i.name.toLowerCase() === draft.name.trim().toLowerCase(),
  );
  const incompatible =
    (draft.loader === 'NeoForge' && !/^1\.(20|21)\./.test(draft.version)) ||
    (draft.loader === 'Fabric' && /^1\.(8|12)\./.test(draft.version));

  const minimumMiB = Number(draft.advanced?.minMemoryMiB ?? Number(draft.advanced?.minMemory || 0) * 1024);
  const maximumMiB = Math.round((draft.memory ?? globalMemory) * 1024);

  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('Choose a JSON configuration smaller than 1 MB.');
      const parsed = JSON.parse(await file.text());
      const item = parsed.instance;

      if (
        (parsed.format !== 'glint-instance-v1' && parsed.format !== 'flint-instance-v1') ||
        !item ||
        typeof item.name !== 'string' ||
        !/^\d+\.\d+(\.\d+)?$/.test(item.version) ||
        !['Vanilla', 'Fabric', 'Forge', 'NeoForge'].includes(item.loader)
      ) {
        throw new Error('Choose a Glint instance JSON export, not a modpack archive.');
      }

      const text = (key: string, max = 1000) => (typeof item[key] === 'string' ? item[key].slice(0, max) : '');

      const contents: ContentEntry[] = Array.isArray(item.contents)
        ? item.contents
            .slice(0, 100)
            .filter(
              (c: ContentEntry) =>
                c &&
                typeof c.name === 'string' &&
                contentCategories.some(category => category.type === c.type) &&
                Number.isFinite(c.size) &&
                c.size >= 0,
            )
            .map((c: ContentEntry) => ({
              id: crypto.randomUUID(),
              name: c.name.slice(0, 160),
              type: c.type,
              size: c.size,
              enabled: c.enabled === true && (c.type !== 'mod' || item.loader !== 'Vanilla'),
            }))
        : [];

      const importedAdvanced: Record<string, string | boolean> = {};
      for (const key of [
        'javaVersion',
        'minMemory',
        'minMemoryMiB',
        'gameArgs',
        'preLaunch',
        'wrapper',
        'postExit',
        'workingDirectory',
        'logLines',
        'logTimestamps',
        'closeConsole',
        'javaChecks',
        'backupKeep',
      ]) {
        const value = item.advanced?.[key];
        if (typeof value === 'string' || typeof value === 'boolean') {
          importedAdvanced[key] = typeof value === 'string' ? value.slice(0, 1000) : value;
        }
      }

      change({
        name: text('name', 48),
        version: item.version,
        loader: item.loader,
        mods: contents.filter(c => c.type === 'mod' && c.enabled).length,
        kind: instanceIcons.some(icon => icon.id === item.kind) ? item.kind : 'grass',
        backdrop: isValidBackdropId(item.backdrop) ? item.backdrop : undefined,
        group: text('group', 32) || 'Imported',
        notes: text('notes'),
        tags: text('tags', 100),
        loaderVersion: text('loaderVersion', 64),
        memory:
          Number.isFinite(item.memory) && item.memory >= 0.5 && item.memory <= 16 && Number.isInteger(item.memory * 1024)
            ? item.memory
            : undefined,
        javaPath: text('javaPath'),
        jvm: text('jvm'),
        resolution: ['Auto', '1280 × 720', '1920 × 1080', '2560 × 1440'].includes(item.resolution)
          ? item.resolution
          : undefined,
        fullscreen: item.fullscreen === true,
        server: text('server', 255),
        backup: item.backup !== false,
        console: ['Always', 'On crash', 'Never'].includes(item.console) ? item.console : undefined,
        contents,
        advanced: importedAdvanced,
      });
      setError('');
      setTab('General');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to read this file.');
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim() || duplicateName) {
      setTab('General');
      setError(duplicateName ? 'Use a unique name so your instances are easy to tell apart.' : 'Give your instance a name.');
      return;
    }
    if (incompatible) {
      setTab('Game version');
      setError('This loader is not available for the selected Minecraft version.');
      return;
    }
    if (!Number.isInteger(minimumMiB) || minimumMiB < 0 || minimumMiB > maximumMiB) {
      setTab('Java & memory');
      setError('Minimum memory must be a whole MiB value between 0 and the maximum allocation.');
      return;
    }

    save({
      ...draft,
      advanced: { ...draft.advanced, minMemory: '', minMemoryMiB: String(minimumMiB) },
      name: draft.name.trim(),
      group: draft.group.trim() || (draft.loader === 'Vanilla' ? 'Vanilla' : 'Modded'),
      mods: draft.loader === 'Vanilla' ? 0 : draft.mods,
      contents: draft.contents?.map(c =>
        draft.loader === 'Vanilla' && c.type === 'mod' ? { ...c, enabled: false } : c,
      ),
    });
  }

  return (
    <Modal
      wide
      title={initial ? 'Edit instance' : 'Add an instance'}
      close={() => (dirty ? setDiscardPrompt(true) : close())}
      footer={
        <>
          {error && (
            <p role="alert" className="mb-3 text-sm text-amber-200">
              {error}
            </p>
          )}

          {discardPrompt ? (
            <div className="flex flex-wrap items-center justify-between gap-3" role="alert">
              <div>
                <p className="text-sm font-semibold text-[var(--gold)]">You have unsaved changes</p>
                <p className="mt-1 text-sm text-[var(--muted)]">Save them, discard them, or keep editing.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button autoFocus onClick={() => setDiscardPrompt(false)} className="flint-action">
                  Keep editing
                </button>
                <button onClick={close} className="flint-action flint-danger">
                  Discard
                </button>
                <button form="instance-editor" type="submit" className="flint-action flint-primary">
                  Save changes
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[var(--muted)]">{dirty ? 'Unsaved changes' : 'Stored locally'}</p>
              <div className="flex gap-2">
                <button onClick={() => (dirty ? setDiscardPrompt(true) : close())} className="flint-action">
                  Cancel
                </button>
                <button form="instance-editor" type="submit" className="flint-action flint-primary">
                  <Icon name={initial ? 'check' : 'plus'} className="h-4 w-4" />
                  {initial ? 'Save changes' : 'Create instance'}
                </button>
              </div>
            </div>
          )}
        </>
      }
    >
      <div className="mb-4 flex items-center gap-3.5 rounded-lg border border-[var(--line-strong)] bg-[var(--inset)] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[var(--line-strong)] bg-[var(--panel)]">
          <InstanceEmblem kind={draft.kind} className="h-9 w-9" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-['Outfit'] text-base font-semibold">{draft.name.trim() || 'New instance'}</h3>
          <p className="mt-0.5 font-mono text-xs tabular-nums text-[var(--muted)]">
            {draft.version} · {draft.loader} · {memoryLabel(draft.memory ?? globalMemory)}{' '}
            {draft.memory !== undefined ? 'override' : 'default'} ·{' '}
            {initial ? 'Editing configuration' : 'New configuration'}
          </p>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-[164px_minmax(0,1fr)]">
        <div role="tablist" aria-label="Instance customization" className="flex flex-wrap content-start gap-1 md:flex-col">
          {editorTabs.map(t => (
            <button
              key={t.label}
              role="tab"
              aria-selected={tab === t.label}
              type="button"
              onClick={() => setTab(t.label)}
              className={`${buttonClass} justify-start whitespace-nowrap ${
                tab === t.label
                  ? 'border border-[var(--line-strong)] bg-white/[0.08] text-[var(--gold-bright)]'
                  : 'border border-transparent text-[var(--muted)] hover:bg-white/5 hover:text-[var(--ink)]'
              }`}
            >
              <Icon name={t.icon} className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        <form
          id="instance-editor"
          className="min-w-0 space-y-4 [&>label]:block [&>label]:rounded-lg [&>label]:border [&>label]:border-[var(--line)] [&>label]:bg-[var(--panel)] [&>label]:p-4 [&>div.grid]:rounded-lg [&>div.grid]:border [&>div.grid]:border-[var(--line)] [&>div.grid]:bg-[var(--panel)] [&>div.grid]:p-4"
          onSubmit={handleSubmit}
        >
          {tab === 'General' && <GeneralTab draft={draft} duplicateName={duplicateName} onChange={change} />}

          {tab === 'Game version' && (
            <GameVersionTab
              draft={draft}
              initialVersion={initial?.version}
              incompatible={incompatible}
              onChange={change}
            />
          )}

          {(tab === 'Mods & packs' || tab === 'Worlds & files') && (
            <ContentInventoryTab
              key={tab}
              instance={draft}
              worlds={tab === 'Worlds & files'}
              onChange={change}
              onAdvancedChange={advancedChange}
            />
          )}

          {tab === 'Java & memory' && (
            <JavaMemoryTab
              draft={draft}
              globalMemory={globalMemory}
              minimumMiB={minimumMiB}
              maximumMiB={maximumMiB}
              onChange={change}
              onAdvancedChange={advancedChange}
            />
          )}

          {tab === 'Launch' && <LaunchTab draft={draft} onChange={change} onAdvancedChange={advancedChange} />}

          {tab === 'Console & logs' && (
            <ConsoleLogsTab draft={draft} onChange={change} onAdvancedChange={advancedChange} />
          )}

          {tab === 'Advanced' && <AdvancedTab draft={draft} onChange={change} onAdvancedChange={advancedChange} />}

          {tab === 'Import / export' && (
            <ImportExportTab
              isEditing={Boolean(initial)}
              instances={instances}
              onCopyExisting={source => {
                change({
                  ...source,
                  id: draft.id,
                  name: `${source.name} (copy)`,
                  mods: (source.contents || []).filter(c => c.type === 'mod' && c.enabled).length,
                  last: 'Not played yet',
                });
                setTab('General');
              }}
              onImportFile={file => void importFile(file)}
              onExport={() => downloadJsonFile('glint-instance.json', { format: 'glint-instance-v1', instance: draft })}
            />
          )}
        </form>
      </div>
    </Modal>
  );
}
