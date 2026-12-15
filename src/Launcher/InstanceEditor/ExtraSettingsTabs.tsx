import type { Instance } from '../../types/launcher';
import { Icon } from '../Shared/Icon';
import { Toggle } from '../Shared/Toggle';
import { fieldClass } from '../Shared/styles';

export function LaunchTab({
  draft,
  onChange,
  onAdvancedChange,
}: {
  draft: Instance;
  onChange: (values: Partial<Instance>) => void;
  onAdvancedChange: (key: string, value: string | boolean) => void;
}) {
  return (
    <>
      <label className="block text-sm">
        Window resolution
        <select
          value={draft.resolution || ''}
          onChange={e => onChange({ resolution: e.target.value || undefined })}
          className={fieldClass}
        >
          {['', 'Auto', '1280 × 720', '1920 × 1080', '2560 × 1440'].map(v => (
            <option key={v} value={v}>
              {v || 'Inherit launcher default'}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        Window mode
        <select
          value={draft.fullscreen === undefined ? 'inherit' : String(draft.fullscreen)}
          onChange={e =>
            onChange({
              fullscreen: e.target.value === 'inherit' ? undefined : e.target.value === 'true',
            })
          }
          className={fieldClass}
        >
          <option value="inherit">Inherit launcher default</option>
          <option value="false">Windowed</option>
          <option value="true">Fullscreen</option>
        </select>
      </label>

      <label className="block text-sm">
        Quick-join server
        <input
          value={draft.server || ''}
          onChange={e => onChange({ server: e.target.value })}
          maxLength={255}
          placeholder="play.example.net:25565"
          className={fieldClass}
        />
      </label>

      <label className="block text-sm">
        Additional game arguments
        <input
          value={String(draft.advanced?.gameArgs || '')}
          onChange={e => onAdvancedChange('gameArgs', e.target.value)}
          maxLength={1000}
          placeholder="Optional launch arguments"
          className={fieldClass}
        />
      </label>
    </>
  );
}

export function ConsoleLogsTab({
  draft,
  onChange,
  onAdvancedChange,
}: {
  draft: Instance;
  onChange: (values: Partial<Instance>) => void;
  onAdvancedChange: (key: string, value: string | boolean) => void;
}) {
  return (
    <>
      <h3 className="text-base font-semibold">Console behavior</h3>

      <label className="block text-sm">
        Show game console
        <select
          value={draft.console || ''}
          onChange={e => onChange({ console: e.target.value || undefined })}
          className={fieldClass}
        >
          {['', 'Always', 'On crash', 'Never'].map(v => (
            <option key={v} value={v}>
              {v || 'Inherit launcher default'}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        Maximum retained log lines
        <select
          value={String(draft.advanced?.logLines || '10000')}
          onChange={e => onAdvancedChange('logLines', e.target.value)}
          className={fieldClass}
        >
          {['1000', '5000', '10000', '50000'].map(v => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>

      {[
        ['logTimestamps', 'Include timestamps'],
        ['closeConsole', 'Close console after a successful exit'],
      ].map(([key, label]) => (
        <div
          key={key}
          className="flex items-center justify-between gap-4 rounded-lg border border-[var(--line-strong)] bg-[var(--panel)] p-4"
        >
          <span className="text-sm">{label}</span>
          <Toggle label={label} value={draft.advanced?.[key] === true} change={v => onAdvancedChange(key, v)} />
        </div>
      ))}

      <div className="rounded-lg border border-dashed border-[var(--line-strong)] bg-[var(--inset)] p-6 text-center">
        <Icon name="news" className="mx-auto mb-3 h-7 w-7 text-[var(--muted)]" />
        <p className="text-sm font-medium">No active game logs</p>
        <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
          Live stdout logs stream here while the client is running.
        </p>
      </div>
    </>
  );
}

export function AdvancedTab({
  draft,
  onChange,
  onAdvancedChange,
}: {
  draft: Instance;
  onChange: (values: Partial<Instance>) => void;
  onAdvancedChange: (key: string, value: string | boolean) => void;
}) {
  return (
    <>
      <h3 className="text-base font-semibold">Custom commands & paths</h3>
      <p className="rounded-md border border-amber-300/20 bg-amber-950/20 p-3 text-sm leading-6 text-amber-100">
        Custom shell commands run around game startup in the desktop runtime. Keep tokens and passwords out of command
        flags.
      </p>

      {[
        ['workingDirectory', 'Working directory override', 'Inherit instance directory'],
        ['wrapper', 'Wrapper command', 'Optional command wrapping the Java process'],
        ['preLaunch', 'Pre-launch command', 'Optional command before game startup'],
        ['postExit', 'Post-exit command', 'Optional command after the game exits'],
      ].map(([key, label, placeholder]) => (
        <label key={key} className="block text-sm">
          {label}
          <input
            value={String(draft.advanced?.[key] || '')}
            onChange={e => onAdvancedChange(key, e.target.value)}
            maxLength={1000}
            placeholder={placeholder}
            className={`${fieldClass} font-mono`}
          />
        </label>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange({
            advanced: {
              ...draft.advanced,
              workingDirectory: '',
              wrapper: '',
              preLaunch: '',
              postExit: '',
            },
          })
        }
        className="flint-action text-[var(--gold)]"
      >
        Clear custom commands & path
      </button>
    </>
  );
}

export function ImportExportTab({
  isEditing,
  instances,
  onCopyExisting,
  onImportFile,
  onExport,
}: {
  isEditing: boolean;
  instances: Instance[];
  onCopyExisting: (source: Instance) => void;
  onImportFile: (file?: File) => void;
  onExport: () => void;
}) {
  return (
    <>
      {!isEditing && (
        <label className="block text-sm">
          Start from an existing configuration
          <select
            defaultValue=""
            onChange={e => {
              const source = instances.find(i => i.id === e.target.value);
              if (source) onCopyExisting(source);
            }}
            className={fieldClass}
          >
            <option value="" disabled>
              Choose an instance to copy…
            </option>
            {instances.map(i => (
              <option key={i.id} value={i.id}>
                {i.name} · {i.loader} {i.version}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="rounded-lg border border-dashed border-[var(--line-strong)] bg-[var(--inset)] p-5">
        <Icon name="folder" className="mb-3 text-[var(--gold)]" />
        <h3 className="text-sm font-semibold">Import a Glint configuration</h3>
        <p className="my-2 text-sm leading-6 text-[var(--muted)]">
          Choose an exported .json profile to pre-fill instance settings.
        </p>
        <input
          type="file"
          accept=".json,application/json"
          aria-label="Import Glint instance configuration"
          onChange={e => {
            onImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="min-h-10 w-full text-sm file:mr-3 file:min-h-9 file:rounded-md file:border file:border-[var(--line-strong)] file:bg-[var(--panel-elevated)] file:px-3 file:font-medium file:text-[var(--gold-bright)]"
        />
      </div>

      <button type="button" onClick={onExport} className="flint-action text-[var(--gold)]">
        <Icon name="download" className="h-4 w-4" />
        Export this configuration
      </button>
    </>
  );
}
