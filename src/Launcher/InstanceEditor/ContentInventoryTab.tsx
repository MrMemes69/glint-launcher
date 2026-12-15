import { useState } from 'react';
import { contentCategories } from '../../data/instances';
import type { ContentEntry, ContentEntryType, Instance } from '../../types/launcher';
import { formatFileSize } from '../../utils/format';
import { Icon } from '../Shared/Icon';
import { Toggle } from '../Shared/Toggle';
import { buttonClass, fieldClass } from '../Shared/styles';

interface ContentInventoryTabProps {
  instance: Instance;
  worlds: boolean;
  onChange: (values: Partial<Instance>) => void;
  onAdvancedChange: (key: string, value: string | boolean) => void;
}

export function ContentInventoryTab({
  instance,
  worlds,
  onChange,
  onAdvancedChange,
}: ContentInventoryTabProps) {
  const [category, setCategory] = useState<ContentEntryType>(worlds ? 'world' : 'mod');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  const spec = contentCategories.find(item => item.type === category)!;
  const contents = instance.contents || [];
  const all = contents.filter(item => item.type === category);
  const filtered = all.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));

  function updateContents(next: ContentEntry[]) {
    const presetCount = Math.max(0, instance.mods - contents.filter(item => item.type === 'mod' && item.enabled).length);
    onChange({
      contents: next,
      mods: presetCount + next.filter(item => item.type === 'mod' && item.enabled).length,
    });
  }

  function registerFiles(files: FileList | null) {
    if (!files) return;
    const next = [...contents];
    let added = 0;

    for (const file of Array.from(files).slice(0, 100)) {
      if (
        !file.name.toLowerCase().endsWith(spec.extension) ||
        next.some(item => item.type === category && item.name === file.name) ||
        next.length >= 100
      ) {
        continue;
      }
      next.push({
        id: crypto.randomUUID(),
        name: file.name.slice(0, 160),
        type: category,
        size: file.size,
        enabled: category !== 'mod' || instance.loader !== 'Vanilla',
      });
      added++;
    }

    updateContents(next);
    setMessage(`${added} file ${added === 1 ? 'entry' : 'entries'} added. Duplicates and unsupported extensions were skipped.`);
  }

  return (
    <>
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold">{worlds ? 'Worlds & instance files' : 'Mods, textures & shaders'}</h3>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
            Manage this instance’s file inventory, toggle mods, and track folder entries.
          </p>
        </div>

        {!worlds && (
          <div className="flex flex-wrap gap-1.5">
            {contentCategories
              .filter(item => item.type !== 'world')
              .map(item => (
                <button
                  key={item.type}
                  type="button"
                  aria-pressed={category === item.type}
                  onClick={() => {
                    setCategory(item.type);
                    setQuery('');
                    setMessage('');
                  }}
                  className={`${buttonClass} ${
                    category === item.type
                      ? 'border border-[var(--line-strong)] bg-white/10 text-[var(--ink)]'
                      : 'border border-[var(--line)] bg-[var(--inset)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                  <span className="font-mono text-xs tabular-nums">
                    {contents.filter(c => c.type === item.type).length}
                  </span>
                </button>
              ))}
          </div>
        )}

        {category === 'mod' && instance.loader === 'Vanilla' && (
          <p className="rounded-lg border border-amber-300/20 bg-amber-950/20 p-3 text-sm text-amber-100">
            Vanilla does not load mods. Switch to Fabric, Forge, or NeoForge in Game version before enabling mod entries.
          </p>
        )}

        {category === 'mod' && instance.mods > contents.filter(item => item.type === 'mod' && item.enabled).length && (
          <p className="text-sm text-[var(--muted)]">
            {instance.mods - contents.filter(item => item.type === 'mod' && item.enabled).length} preset mod entries are
            included in this instance count.
          </p>
        )}

        <label className="flex items-center gap-2 rounded-md border border-[var(--line-strong)] bg-[var(--inset)] px-3 focus-within:border-[var(--gold)]">
          <Icon name="search" className="h-4 w-4 text-[var(--muted)]" />
          <input
            aria-label={`Search ${spec.label.toLowerCase()}`}
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder={`Search ${spec.label.toLowerCase()}…`}
            className="min-h-10 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>

        <div className="overflow-hidden rounded-lg border border-[var(--line-strong)] bg-[var(--panel)]">
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--panel-head)] px-4 py-2.5 text-xs text-[var(--muted)]">
            <span className="tabular-nums">
              {all.length} entries · {all.filter(item => item.enabled).length} enabled
            </span>
            <code>/{spec.directory}</code>
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto p-2">
            {filtered.length ? (
              filtered.map(item => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 rounded-md border border-[var(--line)] bg-[var(--inset)] p-2.5"
                >
                  <Icon name={worlds ? 'folder' : 'box'} className="h-5 w-5 text-[var(--gold)]" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-medium">{item.name}</p>
                    <p className="mt-1 font-mono text-xs tabular-nums text-[var(--muted)]">{formatFileSize(item.size)}</p>
                  </div>
                  {!worlds && (
                    <button
                      type="button"
                      aria-pressed={item.enabled}
                      disabled={category === 'mod' && instance.loader === 'Vanilla'}
                      aria-label={`${item.enabled ? 'Disable' : 'Enable'} ${item.name}`}
                      onClick={() => updateContents(contents.map(c => (c.id === item.id ? { ...c, enabled: !c.enabled } : c)))}
                      className={`${buttonClass} disabled:opacity-60 ${
                        item.enabled ? 'bg-[rgba(124,224,135,0.14)] text-[var(--green)]' : 'bg-white/5 text-[var(--muted)]'
                      }`}
                    >
                      {item.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    title="Remove entry"
                    onClick={() => updateContents(contents.filter(c => c.id !== item.id))}
                    className={`${buttonClass} px-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--ink)]`}
                  >
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-6 text-center">
                <Icon name="folder" className="mx-auto mb-3 h-8 w-8 text-[var(--muted)]" />
                <p className="text-sm text-[var(--muted)]">
                  {query ? 'No matching entries.' : `No ${spec.label.toLowerCase()} added yet.`}
                </p>
              </div>
            )}
          </div>
        </div>

        <label className="block rounded-lg border border-dashed border-[var(--line-strong)] bg-[var(--inset)] p-4 text-sm">
          <span className="mb-3 block font-medium">Add {spec.extension} files</span>
          <input
            type="file"
            multiple
            accept={spec.extension}
            aria-label={`Add ${spec.label.toLowerCase()} files`}
            onChange={event => {
              registerFiles(event.target.files);
              event.target.value = '';
            }}
            className="min-h-10 w-full text-sm file:mr-3 file:min-h-9 file:rounded-md file:border file:border-[var(--line-strong)] file:bg-[var(--panel-elevated)] file:px-3 file:font-medium file:text-[var(--gold-bright)]"
          />
        </label>

        {message && (
          <p role="status" className="text-sm leading-6 text-[var(--green)]">
            {message}
          </p>
        )}
      </section>

      {worlds && (
        <div className="space-y-4 rounded-lg border border-[var(--line-strong)] bg-[var(--panel)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium">Back up before version changes</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Archive world folders automatically before switching versions.
              </p>
            </div>
            <Toggle
              label="Instance backup preference"
              value={instance.backup !== false}
              change={backup => onChange({ backup })}
            />
          </div>

          <label className="block text-sm">
            Backups to retain
            <select
              value={String(instance.advanced?.backupKeep || '5')}
              onChange={e => onAdvancedChange('backupKeep', e.target.value)}
              className={fieldClass}
            >
              {['3', '5', '10', '20'].map(n => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
      )}
    </>
  );
}
